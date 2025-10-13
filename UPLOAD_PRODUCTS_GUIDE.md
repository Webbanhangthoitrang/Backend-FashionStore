# 📦 Hướng Dẫn Upload Sản Phẩm Lên Cloudinary

## 🎯 Mục Đích
Script tự động:
1. ✅ Tải tất cả ảnh từ thư mục `anhupload/fashion_images/` lên Cloudinary
2. ✅ Tạo sản phẩm trong database với đầy đủ thông tin
3. ✅ Tạo các biến thể (variants) cho mỗi sản phẩm (màu sắc, size, giá, tồn kho)

---

## 📋 Thông Tin Được Tạo

### 1. **Products** (Bảng `products`)
- `name`: Tên sản phẩm (ví dụ: "Sản phẩm thời trang 000001")
- `description`: Mô tả chi tiết
- `categoryId`: Danh mục "Thời trang" (tự động tạo nếu chưa có)

### 2. **Product Variants** (Bảng `product_variants`)
Mỗi sản phẩm có **2-4 biến thể** với:
- `sku`: Mã SKU duy nhất (ví dụ: "SKU-000001-ĐE-M")
- `color`: Màu sắc ngẫu nhiên (Đen, Trắng, Xám, Navy, Be, Xanh, Đỏ, Hồng)
- `size`: Kích thước ngẫu nhiên (S, M, L, XL, XXL)
- `price`: Giá ngẫu nhiên từ 200,000đ - 800,000đ
- `stock`: Tồn kho ngẫu nhiên từ 10-100
- `imageUrl`: Link ảnh từ Cloudinary

---

## 🚀 Cách Sử Dụng

### Bước 1: Kiểm Tra Cấu Hình Cloudinary
Mở file `.env` và đảm bảo có đầy đủ thông tin:

```env
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

**Lấy thông tin Cloudinary**:
1. Đăng nhập https://cloudinary.com
2. Vào Dashboard
3. Copy Cloud Name, API Key, API Secret

---

### Bước 2: Kiểm Tra Ảnh
Đảm bảo thư mục `anhupload/fashion_images/` có ảnh:
- ✅ Hiện có: **75 ảnh** (000001.jpg → 000075.jpg)
- ✅ Format hỗ trợ: `.jpg`, `.jpeg`, `.png`, `.webp`

---

### Bước 3: Chạy Script Upload

**Mở terminal và chạy lệnh**:

```bash
cd "d:\test\OneShop\Project_CDCNPM\New folder\backend"
node scripts/uploadFashionProducts.js
```

---

## 📊 Quá Trình Thực Hiện

Script sẽ thực hiện các bước sau:

1. **Kết nối database** ✅
2. **Đọc tất cả ảnh** trong thư mục (75 ảnh)
3. **Tạo/Kiểm tra category** "Thời trang"
4. **Cho mỗi ảnh**:
   - Upload ảnh lên Cloudinary (folder: `fashion_products`)
   - Tạo 1 product trong database
   - Tạo 2-4 variants với thông tin ngẫu nhiên
   - Hiển thị progress: `[1/75] Processing 000001.jpg...`

---

## 📈 Output Mẫu

```
========================================
📦 FASHION PRODUCTS UPLOADER
========================================

🚀 Starting fashion products upload...

✅ Database connected

📸 Found 75 images

[1/75] Processing 000001.jpg...
  ⬆️  Uploading to Cloudinary...
  ✅ Uploaded: https://res.cloudinary.com/.../fashion_products/000001.jpg
  ✅ Created product: Sản phẩm thời trang 000001 (ID: 1)
    ➕ Variant: Đen - M - 450,000đ (Stock: 45)
    ➕ Variant: Trắng - L - 320,000đ (Stock: 78)
    ➕ Variant: Navy - XL - 560,000đ (Stock: 23)
  ✅ Done!

[2/75] Processing 000002.jpg...
  ...

========================================
🎉 UPLOAD COMPLETED!
========================================
✅ Success: 75/75 products
❌ Errors: 0/75 products
========================================
```

---

## 🎲 Dữ Liệu Ngẫu Nhiên

### Màu sắc (Random)
- Đen, Trắng, Xám, Navy, Be, Xanh, Đỏ, Hồng

### Kích thước (Random)
- S, M, L, XL, XXL

### Giá (Random)
- Từ 200,000đ → 800,000đ (bội số 1,000)

### Tồn kho (Random)
- Từ 10 → 100 sản phẩm

### Số lượng variants
- Mỗi product: 2-4 variants

---

## ✅ Kết Quả Mong Đợi

Sau khi script chạy xong, bạn sẽ có:

### Trong Cloudinary:
- **75 ảnh** trong folder `fashion_products`
- URL format: `https://res.cloudinary.com/<cloud_name>/image/upload/v<version>/fashion_products/000001.jpg`

### Trong Database:
- **75 products** trong bảng `products`
- **150-300 variants** trong bảng `product_variants` (mỗi product có 2-4 variants)
- **1 category** "Thời trang" (nếu chưa có)

---

## 🔍 Kiểm Tra Kết Quả

### 1. Kiểm tra trong database:
```sql
-- Xem tổng số products
SELECT COUNT(*) FROM products;

-- Xem tổng số variants
SELECT COUNT(*) FROM product_variants;

-- Xem chi tiết 5 products đầu tiên
SELECT p.id, p.name, COUNT(pv.id) as variant_count
FROM products p
LEFT JOIN product_variants pv ON p.id = pv.productId
GROUP BY p.id
LIMIT 5;
```

### 2. Test API:
```bash
# Lấy danh sách products
curl http://localhost:5000/api/products

# Lấy chi tiết 1 product
curl http://localhost:5000/api/products/1
```

### 3. Kiểm tra Cloudinary:
- Đăng nhập https://cloudinary.com
- Vào Media Library
- Tìm folder `fashion_products`
- Xem 75 ảnh đã upload

---

## ⚠️ Lưu Ý Quan Trọng

1. **Script chỉ chạy 1 lần**: Nếu chạy lại, sẽ tạo thêm products mới (duplicate)
2. **Cần kết nối internet**: Để upload ảnh lên Cloudinary
3. **Thời gian chạy**: ~5-10 phút cho 75 ảnh (tùy tốc độ mạng)
4. **Cloudinary Free Tier**: Giới hạn 25GB storage và 25GB bandwidth/tháng
5. **Database phải đang chạy**: MySQL server phải running

---

## 🐛 Xử Lý Lỗi

### Lỗi: "Database connection failed"
**Giải pháp**: Kiểm tra MySQL server đang chạy, config database trong `.env`

### Lỗi: "Cloudinary upload failed"
**Giải pháp**: Kiểm tra thông tin CLOUDINARY_* trong `.env`, kiểm tra kết nối internet

### Lỗi: "No images found"
**Giải pháp**: Kiểm tra đường dẫn thư mục `anhupload/fashion_images/`

### Script bị dừng giữa chừng
**Giải pháp**: Script sẽ tiếp tục với ảnh tiếp theo, không ảnh hưởng các ảnh đã upload thành công

---

## 🎉 Hoàn Thành

Sau khi script chạy xong:
1. ✅ Tất cả ảnh đã lên Cloudinary
2. ✅ Database đã có đầy đủ products và variants
3. ✅ Có thể test API ngay lập tức
4. ✅ Frontend có thể hiển thị sản phẩm

---

**Chúc bạn upload thành công! 🚀**
