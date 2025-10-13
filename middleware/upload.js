const multer = require('multer');
const path = require('path');
const fs = require('fs');
const cloudinary = require('../config/cloudinary');
const { getPublicIdFromUrl } = require('../utils/cloudUtils');
const responseHelper = require('../utils/responseHelper');

// Thư mục upload local fallback
const uploadDir = process.env.UPLOAD_PATH || './uploads';
const productUploadDir = path.join(uploadDir, 'products');

if (!fs.existsSync(productUploadDir)) {
  fs.mkdirSync(productUploadDir, { recursive: true });
}

// Storage local (fallback)
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, productUploadDir),
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

// Lọc file
const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (allowedTypes.includes(file.mimetype)) cb(null, true);
  else cb(new Error('Invalid file type. Only JPEG, PNG, WebP are allowed'), false);
};

// Multer config
const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024 } // 5MB
});

// Middleware upload 1 ảnh → auto upload lên Cloudinary
const uploadSingleCloud = async (req, res, next) => {
  upload.single('image')(req, res, async (err) => {
    if (err) return handleMulterError(err, req, res, next);

    if (!req.file) return next(); // không có file thì bỏ qua

    try {
      const uploadResult = await cloudinary.uploader.upload(req.file.path, {
        folder: 'fashion-products',
        use_filename: true,
        unique_filename: false,
        resource_type: 'image',
      });
      req.file.cloudUrl = uploadResult.secure_url;

      // Xóa file local sau khi upload Cloudinary
      try { fs.unlinkSync(req.file.path); } catch (e) {}
      next();
    } catch (error) {
      next(error);
    }
  });
};

// Middleware upload nhiều ảnh → auto upload Cloudinary
const uploadMultipleCloud = async (req, res, next) => {
  upload.array('images', 5)(req, res, async (err) => {
    if (err) return handleMulterError(err, req, res, next);
    if (!req.files || req.files.length === 0) return next();

    try {
      const uploadedFiles = [];
      for (const file of req.files) {
        const result = await cloudinary.uploader.upload(file.path, {
          folder: 'fashion-products',
          use_filename: true,
          unique_filename: false,
          resource_type: 'image',
        });
        uploadedFiles.push({ ...file, cloudUrl: result.secure_url });
        try { fs.unlinkSync(file.path); } catch (e) {}
      }
      req.files = uploadedFiles;
      next();
    } catch (error) {
      next(error);
    }
  });
};

// Xử lý lỗi Multer
const handleMulterError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') return responseHelper.error(res, 'File too large', 400);
    if (err.code === 'LIMIT_UNEXPECTED_FILE') return responseHelper.error(res, 'Too many files', 400);
  }
  if (err.message === 'Invalid file type. Only JPEG, PNG, WebP are allowed') {
    return responseHelper.error(res, err.message, 400);
  }
  next(err);
};

// Xóa ảnh Cloudinary cũ
const deleteCloudImage = async (url) => {
  const publicId = getPublicIdFromUrl(url);
  if (publicId) {
    try { await cloudinary.uploader.destroy(publicId); } catch (e) {}
  }
};

module.exports = {
  uploadSingleCloud,
  uploadMultipleCloud,
  handleMulterError,
  deleteCloudImage
};
