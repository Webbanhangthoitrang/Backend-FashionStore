-- =============================================
-- SCRIPT DỌN DẸP DATABASE - FASHION_DB
-- Mục đích: Fix bảng trùng lặp và optimize schema
-- =============================================

USE fashion_db;

-- ===== BƯỚC 1: KIỂM TRA BẢNG TRÙNG LẶP =====
SELECT 'Checking duplicate tables...' as '';

SELECT 
  TABLE_NAME, 
  TABLE_ROWS,
  CREATE_TIME
FROM information_schema.TABLES
WHERE TABLE_SCHEMA = 'fashion_db'
  AND TABLE_NAME IN ('product_variants', 'productvariants', 'order_items', 'orderitems')
ORDER BY TABLE_NAME;

-- ===== BƯỚC 2: KIỂM TRA DỮ LIỆU =====
SELECT 'Checking data in tables...' as '';

SELECT 'product_variants count:' as '', COUNT(*) as count FROM product_variants;
SELECT 'productvariants count:' as '', COUNT(*) as count FROM productvariants;
SELECT 'order_items count:' as '', COUNT(*) as count FROM order_items;
SELECT 'orderitems count:' as '', COUNT(*) as count FROM orderitems;

-- ===== BƯỚC 3: XÓA BẢNG TRÙNG (NẾU RỖNG) =====
-- Uncomment các dòng dưới sau khi đã kiểm tra:

-- DROP TABLE IF EXISTS productvariants;
-- DROP TABLE IF EXISTS orderitems;

-- ===== BƯỚC 4: XÓA BẢNG SEQUELIZE META CŨ =====
-- DELETE FROM sequelizemeta WHERE name LIKE '%productvariants%';
-- DELETE FROM sequelizemeta WHERE name LIKE '%orderitems%';

SELECT 'Cleanup completed! Uncomment DROP TABLE commands if tables are empty.' as '';
