USE fashion_db;

-- Disable foreign key checks temporarily
SET FOREIGN_KEY_CHECKS = 0;

-- Clear all tables (except roles)
TRUNCATE TABLE order_status_history;
TRUNCATE TABLE payments;
TRUNCATE TABLE order_items;
TRUNCATE TABLE orders;
TRUNCATE TABLE cart_items;
TRUNCATE TABLE carts;
TRUNCATE TABLE addresses;
TRUNCATE TABLE product_variants;
TRUNCATE TABLE products;
TRUNCATE TABLE categories;
TRUNCATE TABLE users;

-- Re-enable foreign key checks
SET FOREIGN_KEY_CHECKS = 1;

-- Reset AUTO_INCREMENT for users table to start from 1
ALTER TABLE users AUTO_INCREMENT = 1;

-- Insert only default roles
INSERT INTO roles (id, name) VALUES
(1, 'Admin'),
(2, 'Customer'),
(3, 'Guest')
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- Insert ONLY default admin user with id = 1
INSERT INTO users (id, name, email, password, roleId, createdAt, updatedAt)
VALUES (
  1,
  'admin',
  'admin@example.com',
  -- Mật khẩu: admin123 (đã được hash bằng bcrypt 10 rounds)
  '$2b$10$CwTycUXWue0Thq9StjUM0uJ8ZlQxYcN.8U4AO3aP8J1V3s4pT9S6',
  1,
  NOW(),
  NOW()
);

-- Reset AUTO_INCREMENT for users to 2 (next user will have id = 2)
ALTER TABLE users AUTO_INCREMENT = 2;

-- Reset AUTO_INCREMENT for all other tables
ALTER TABLE addresses AUTO_INCREMENT = 1;
ALTER TABLE categories AUTO_INCREMENT = 1;
ALTER TABLE products AUTO_INCREMENT = 1;
ALTER TABLE product_variants AUTO_INCREMENT = 1;
ALTER TABLE carts AUTO_INCREMENT = 1;
ALTER TABLE cart_items AUTO_INCREMENT = 1;
ALTER TABLE orders AUTO_INCREMENT = 1;
ALTER TABLE order_items AUTO_INCREMENT = 1;
ALTER TABLE payments AUTO_INCREMENT = 1;
ALTER TABLE order_status_history AUTO_INCREMENT = 1;

-- Verify the reset
SELECT 'USERS TABLE AFTER RESET:' as '';
SELECT id, name, email, roleId, createdAt FROM users;

SELECT 'NEXT AUTO_INCREMENT VALUES:' as '';
SELECT 
    TABLE_NAME, 
    AUTO_INCREMENT 
FROM INFORMATION_SCHEMA.TABLES 
WHERE TABLE_SCHEMA = 'fashion_db' 
    AND AUTO_INCREMENT IS NOT NULL
ORDER BY TABLE_NAME;