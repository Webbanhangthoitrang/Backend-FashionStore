# Database Reset - Fashion Store

## Tổng quan
Database đã được reset về trạng thái mặc định với chỉ admin user và cấu hình AUTO_INCREMENT để user đăng ký mới bắt đầu từ id=2.

## Trạng thái hiện tại

### Users Table
- **Admin duy nhất**: 
  - ID: `1` 
  - Name: `admin`
  - Email: `admin@example.com`
  - Password: `admin123` (đã hash)
  - Role: `Admin` (roleId=1)

### AUTO_INCREMENT Settings
- **Users table**: Bắt đầu từ `2` (user đăng ký tiếp theo sẽ có id=2)
- **Tất cả bảng khác**: Reset về `1`

### Dữ liệu
- ✅ **Roles**: Admin, Customer, Guest (được giữ lại)
- ✅ **Users**: Chỉ admin (id=1)
- 🗑️ **Categories**: Trống
- 🗑️ **Products**: Trống  
- 🗑️ **Product Variants**: Trống
- 🗑️ **Addresses**: Trống
- 🗑️ **Carts**: Trống
- 🗑️ **Cart Items**: Trống
- 🗑️ **Orders**: Trống
- 🗑️ **Order Items**: Trống
- 🗑️ **Payments**: Trống
- 🗑️ **Order Status History**: Trống

## Scripts đã tạo

### 1. `reset-data.sql`
- Reset tất cả dữ liệu
- Giữ lại chỉ admin user với id=1
- Cài đặt AUTO_INCREMENT cho users = 2

### 2. `reset-database.bat`
- Script Windows batch để reset database dễ dàng
- Có xác nhận trước khi thực hiện
- Hiển thị kết quả sau khi hoàn thành

### 3. `test-user-id.sql`
- Script test để verify AUTO_INCREMENT hoạt động đúng
- Tạo user test với id=2, sau đó xóa

## Cách sử dụng

### Reset Database
```bash
# Cách 1: Chạy trực tiếp SQL
mysql -u root -p[password] -h localhost fashion_db < reset-data.sql

# Cách 2: Sử dụng batch file (Windows)
reset-database.bat
```

### Kiểm tra trạng thái
```sql
-- Xem users hiện tại
SELECT id, name, email, roleId FROM users;

-- Xem AUTO_INCREMENT
SHOW TABLE STATUS WHERE name='users';
```

## Xác nhận hoạt động

### Test đã thực hiện:
1. ✅ Reset database thành công
2. ✅ Chỉ còn admin user với id=1  
3. ✅ AUTO_INCREMENT được set thành 2
4. ✅ User mới sẽ có id bắt đầu từ 2
5. ✅ Tất cả bảng khác đã trống

### Kết quả test:
```
USERS AFTER INSERTING TEST USER:
id      name         email              roleId
1       admin        admin@example.com  1
2       Test User    test@example.com   2

FINAL STATE - ONLY ADMIN:
id      name    email              roleId  
1       admin   admin@example.com  1
```

## Lưu ý quan trọng

1. **Mật khẩu admin**: `admin123`
2. **Email admin**: `admin@example.com`
3. **User đăng ký mới**: Sẽ bắt đầu từ id=2
4. **Backup**: Luôn backup trước khi reset
5. **Foreign Keys**: Script tự động disable/enable foreign key constraints

## File cấu hình liên quan

- `database/seeds.sql` - Đã cập nhật chỉ có admin
- `reset-data.sql` - Script reset chính
- `test-user-id.sql` - Script test
- `reset-database.bat` - Script Windows tiện lợi