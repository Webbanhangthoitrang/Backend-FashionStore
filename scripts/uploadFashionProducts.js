const fs = require('fs');
const path = require('path');
const { uploadImage } = require('../utils/cloudUtils');
const db = require('../models');
const { Product, ProductVariant, Category } = db;

// Đường dẫn thư mục chứa ảnh
const IMAGES_FOLDER = path.join(__dirname, '../../anhupload/fashion_images');

// Danh sách màu sắc ngẫu nhiên
const COLORS = ['Đen', 'Trắng', 'Xám', 'Navy', 'Be', 'Xanh', 'Đỏ', 'Hồng'];

// Danh sách size
const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];

// Hàm random giá
const randomPrice = (min, max) => {
  return Math.floor(Math.random() * (max - min + 1) + min) * 1000;
};

// Hàm random stock
const randomStock = (min, max) => {
  return Math.floor(Math.random() * (max - min + 1) + min);
};

// Hàm lấy tất cả file ảnh
const getAllImages = (folderPath) => {
  try {
    const files = fs.readdirSync(folderPath);
    return files
      .filter((file) => {
        const ext = path.extname(file).toLowerCase();
        return ['.jpg', '.jpeg', '.png', '.webp'].includes(ext);
      })
      .sort(); // Sắp xếp theo tên file
  } catch (error) {
    console.error('Error reading images folder:', error);
    return [];
  }
};

// Hàm chính: Upload ảnh và tạo products
async function uploadFashionProducts() {
  try {
    console.log('🚀 Starting fashion products upload...\n');

    // Kiểm tra kết nối database
    await db.sequelize.authenticate();
    console.log('✅ Database connected\n');

    // Lấy danh sách ảnh
    const imageFiles = getAllImages(IMAGES_FOLDER);
    
    if (imageFiles.length === 0) {
      console.log('❌ No images found in folder:', IMAGES_FOLDER);
      return;
    }

    console.log(`📸 Found ${imageFiles.length} images\n`);

    // Kiểm tra/Tạo category mặc định
    let category = await Category.findOne({ where: { name: 'Thời trang' } });
    if (!category) {
      category = await Category.create({
        name: 'Thời trang',
        parentId: null
      });
      console.log('✅ Created default category: Thời trang\n');
    }

    let successCount = 0;
    let errorCount = 0;

    // Upload từng ảnh
    for (let i = 0; i < imageFiles.length; i++) {
      const file = imageFiles[i];
      const filePath = path.join(IMAGES_FOLDER, file);
      const fileNumber = path.basename(file, path.extname(file));

      try {
        console.log(`[${i + 1}/${imageFiles.length}] Processing ${file}...`);

        // Upload ảnh lên Cloudinary
        console.log('  ⬆️  Uploading to Cloudinary...');
        const imageUrl = await uploadImage(filePath, {
          folder: 'fashion_products',
        });
        console.log('  ✅ Uploaded:', imageUrl.substring(0, 60) + '...');

        // Tạo product
        const productName = `Sản phẩm thời trang ${fileNumber}`;
        const product = await Product.create({
          name: productName,
          description: `Mô tả chi tiết cho ${productName}. Sản phẩm chất lượng cao, thiết kế hiện đại.`,
          categoryId: category.id,
        });
        console.log(`  ✅ Created product: ${product.name} (ID: ${product.id})`);

        // Tạo 2-4 variants cho mỗi product (khác màu, size)
        const numVariants = Math.floor(Math.random() * 3) + 2; // 2-4 variants
        for (let v = 0; v < numVariants; v++) {
          const color = COLORS[Math.floor(Math.random() * COLORS.length)];
          const size = SIZES[Math.floor(Math.random() * SIZES.length)];
          const price = randomPrice(200, 800); // 200k - 800k
          const stock = randomStock(10, 100);

          await ProductVariant.create({
            productId: product.id,
            sku: `SKU-${fileNumber}-${color.substring(0,2).toUpperCase()}-${size}`,
            color,
            size,
            price,
            stock,
            imageUrl, // Dùng cùng 1 ảnh cho tất cả variants
          });
          console.log(`    ➕ Variant: ${color} - ${size} - ${price.toLocaleString()}đ (Stock: ${stock})`);
        }

        successCount++;
        console.log('  ✅ Done!\n');

      } catch (error) {
        errorCount++;
        console.error(`  ❌ Error processing ${file}:`, error.message);
        console.log('');
      }
    }

    console.log('\n========================================');
    console.log('🎉 UPLOAD COMPLETED!');
    console.log('========================================');
    console.log(`✅ Success: ${successCount}/${imageFiles.length} products`);
    console.log(`❌ Errors: ${errorCount}/${imageFiles.length} products`);
    console.log('========================================\n');

    process.exit(0);
  } catch (error) {
    console.error('\n❌ Fatal error:', error);
    process.exit(1);
  }
}

// Chạy script
console.log('\n========================================');
console.log('📦 FASHION PRODUCTS UPLOADER');
console.log('========================================\n');

uploadFashionProducts();
