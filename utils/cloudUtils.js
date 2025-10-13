const cloudinary = require('../config/cloudinary');

/**
 * Upload ảnh lên Cloudinary
 * @param {string} filePath - Đường dẫn file ảnh cần upload
 * @param {object} options - Các tùy chọn cho Cloudinary upload
 * @returns {Promise<string>} - URL ảnh đã upload
 */
async function uploadImage(filePath, options = {}) {
  try {
    const result = await cloudinary.uploader.upload(filePath, {
      folder: options.folder || 'products',
      use_filename: true,
      unique_filename: true,
      overwrite: false,
      ...options
    });
    return result.secure_url;
  } catch (error) {
    console.error('Error uploading to Cloudinary:', error);
    throw error;
  }
}

/**
 * Lấy public_id từ URL Cloudinary
 */
function getPublicIdFromUrl(url) {
  if (!url) return null;
  try {
    const parts = url.split('/');
    const uploadIndex = parts.findIndex(p => p === 'upload');
    if (uploadIndex === -1) return null;

    const afterUpload = parts.slice(uploadIndex + 1).join('/');
    const cleaned = afterUpload.replace(/^v\d+\//, '');
    const withoutExt = cleaned.replace(/\.[^.]+$/, '');
    return withoutExt;
  } catch (e) {
    return null;
  }
}

module.exports = { uploadImage, getPublicIdFromUrl };
