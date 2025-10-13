# 🧹 CLEANUP GUIDE - Hướng dẫn dọn dẹp Backend

## 📋 Files có thể xóa an toàn

### 1. Test SQL Scripts (3 files)
Các file này chỉ để test database, không cần trong production:

```bash
# Xóa các file test
del test-user-id.sql
del test-user-timestamps.sql
del verify-database.sql
```

**Lý do:** Đã tạo `database/cleanup-duplicates.sql` thay thế.

---

### 2. Cleanup database duplicates

**Kiểm tra trước khi xóa:**
```bash
mysql -u root -p fashion_db < database/cleanup-duplicates.sql
```

Script này sẽ:
1. Kiểm tra các bảng trùng lặp
2. Đếm số records trong mỗi bảng
3. Hiện thị cảnh báo nếu có data

**Sau khi xác nhận bảng rỗng, uncomment các dòng DROP TABLE:**
```sql
DROP TABLE IF EXISTS productvariants;
DROP TABLE IF EXISTS orderitems;
```

---

### 3. Xóa scripts utilities (tùy chọn)

Sau khi đã chạy xong, có thể xóa:
```bash
# Xóa script fix (đã chạy rồi)
del fix-response-helper.js

# Giữ test-endpoints.js để test sau này
```

---

### 4. Logs cũ (tùy chọn)

Nếu file log quá lớn:
```bash
# Backup logs cũ
copy logs\combined.log logs\combined.log.bak
copy logs\error.log logs\error.log.bak

# Xóa logs cũ
echo. > logs\combined.log
echo. > logs\error.log
```

---

## ✅ Checklist sau khi cleanup

- [ ] Database không còn bảng trùng lặp
- [ ] Xóa 3 test SQL scripts
- [ ] Giữ lại `test-endpoints.js` để test
- [ ] Backup logs nếu cần
- [ ] Kiểm tra server vẫn chạy OK: `npm start`
- [ ] Test các endpoints quan trọng

---

## 🚨 Files KHÔNG được xóa

### Quan trọng:
- ✅ `.env` - Environment variables
- ✅ `package.json` - Dependencies
- ✅ `server.js` - Entry point
- ✅ `app.js` - Express app
- ✅ `README.md` - Documentation

### Database:
- ✅ `database/schema.sql` - Database schema
- ✅ `database/seeds.sql` - Seed data
- ✅ `*.bat` files - Setup scripts

### Documentation:
- ✅ `BACKEND_AUDIT_REPORT.md` - Báo cáo rà soát
- ✅ `FINAL_REPORT.md` - Báo cáo cuối cùng
- ✅ `DATABASE_RESET.md` - Hướng dẫn reset DB
- ✅ `FRONTEND_INTEGRATION.md` - Hướng dẫn tích hợp

### Code:
- ✅ Tất cả files trong `controllers/`, `models/`, `routes/`, `middleware/`, `services/`, `utils/`

---

## 📊 Kích thước dự kiến sau cleanup

**Trước cleanup:** ~50MB (có node_modules)  
**Sau cleanup:** ~45MB (giảm ~5MB logs + test files)

---

**Lưu ý:** Luôn backup trước khi xóa!
