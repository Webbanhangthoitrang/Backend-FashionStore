# Database Schema Updates - Fashion Store

## Tổng quan
Đã cập nhật cấu trúc database để đồng bộ với ERD design, bao gồm thêm mới các bảng và cải thiện mối quan hệ.

## Các bảng mới được thêm

### 1. cart_items
- **Mục đích**: Lưu trữ chi tiết sản phẩm trong giỏ hàng của từng user
- **Cấu trúc**:
  - `id` (PK): Auto increment
  - `cartId` (FK): Tham chiếu đến bảng carts
  - `productVariantId` (FK): Tham chiếu đến bảng product_variants  
  - `quantity`: Số lượng sản phẩm
  - `createdAt`, `updatedAt`: Timestamps

### 2. payments
- **Mục đích**: Quản lý thông tin thanh toán cho mỗi đơn hàng
- **Cấu trúc**:
  - `id` (PK): Auto increment
  - `orderId` (FK unique): Tham chiếu đến bảng orders
  - `amount`: Số tiền thanh toán
  - `method`: Phương thức thanh toán (COD, Credit Card, etc.)
  - `status`: Trạng thái thanh toán (Pending, Success, Failed, Cancelled)
  - `transactionId`: Mã giao dịch (nullable)
  - `provider`: Nhà cung cấp thanh toán (nullable)
  - `paidAt`: Thời gian thanh toán (nullable)
  - `createdAt`, `updatedAt`: Timestamps

### 3. order_status_history
- **Mục đích**: Theo dõi lịch sử thay đổi trạng thái đơn hàng
- **Cấu trúc**:
  - `id` (PK): Auto increment
  - `orderId` (FK): Tham chiếu đến bảng orders
  - `fromStatus`: Trạng thái cũ (nullable cho lần đầu)
  - `toStatus`: Trạng thái mới
  - `changedBy` (FK): User thực hiện thay đổi
  - `changedAt`: Thời gian thay đổi

## Cập nhật các bảng hiện tại

### Orders table
- **Thay đổi enum status**: 
  - Từ: `('pending', 'paid', 'shipped', 'delivered', 'cancelled')`
  - Thành: `('Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled')`

## Models và Associations

### Các model mới:
1. **CartItem** (`models/cartitem.js`)
2. **Payment** (`models/payment.js`) 
3. **OrderStatusHistory** (`models/orderstatushistory.js`)

### Cập nhật Associations:

#### User Model:
- `belongsTo(Role)`
- `hasMany(Address)`
- `hasOne(Cart)`
- `hasMany(Order)`
- `hasMany(OrderStatusHistory)`

#### Cart Model:
- `belongsTo(User)`
- `hasMany(CartItem)`

#### Product Model:
- `belongsTo(Category)`
- `hasMany(ProductVariant)`

#### ProductVariant Model:
- `belongsTo(Product)`
- `hasMany(CartItem)`
- `hasMany(OrderItem)`

#### Order Model:
- `belongsTo(User)`
- `belongsTo(Address)`
- `hasMany(OrderItem)`
- `hasOne(Payment)`
- `hasMany(OrderStatusHistory)`

#### Category Model (Self-referencing):
- `belongsTo(Category)` (parent)
- `hasMany(Category)` (children)
- `hasMany(Product)`

## Migration Files
1. `20251008141715-create-cart-item.js`
2. `20251008141716-create-payment.js`
3. `20251008141717-create-order-status-history.js`
4. `20251008141718-update-order-status-enum.js`

## Configuration Updates
- Tạo `config/config.js` để đọc environment variables đúng cách
- Tạo `.sequelizerc` để cấu hình Sequelize CLI
- Cập nhật `database/schema.sql` với cấu trúc mới
- Cập nhật `database/seeds.sql` với dữ liệu mẫu

## Dữ liệu mẫu
Database đã được seed với:
- 3 roles (Admin, Customer, Guest)
- Users mẫu (admin và customer)
- Categories phân cấp
- Products và variants
- Addresses, carts, orders mẫu
- Cart items, payments, và order status history

## Chạy migrations
```bash
# Di chuyển vào thư mục backend
cd "backend"

# Chạy migrations
npx sequelize-cli db:migrate

# Import dữ liệu mẫu
mysql -u root -p[password] -h localhost fashion_db < database/seeds.sql
```

## Verification
Sử dụng script `verify-database.sql` để kiểm tra cấu trúc và dữ liệu database.

## Kết quả
✅ Database đã được đồng bộ hoàn toàn với ERD design
✅ Tất cả relationships đã được thiết lập đúng
✅ Foreign key constraints đã được áp dụng
✅ Dữ liệu mẫu đã được thêm thành công
✅ Models đã có đầy đủ associations

## Hotfix: Thiếu cột createdAt/updatedAt ở bảng users

Trong một số môi trường cũ, lỗi 500 khi đăng ký có thể do thiếu hai cột `createdAt` và `updatedAt` trong bảng `users` (Sequelize mặc định sử dụng timestamps).

Đã thêm patch an toàn, idempotent:

- SQL: `database/patches/2025-10-12-add-missing-timestamps.sql`
- Batch: `apply-db-patches.bat`

Cách chạy trên Windows:

```
apply-db-patches.bat
```

Batch sẽ yêu cầu mật khẩu MySQL root (sử dụng biến môi trường `DB_PASSWORD` nếu đã đặt) và áp dụng tất cả file `.sql` trong thư mục `database/patches` theo thứ tự tên file.

Sau khi chạy, kiểm tra lại bằng:

```
mysql -u root -p -h localhost fashion_db < verify-database.sql
```