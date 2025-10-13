USE fashion_db;

-- Disable foreign key checks to allow truncating tables with foreign keys
SET FOREIGN_KEY_CHECKS = 0;

-- Clear all data from tables (except roles)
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

-- Reset auto increment for users table to start from 1
ALTER TABLE users AUTO_INCREMENT = 1;

-- Insert only default admin user with id = 1
INSERT INTO users (id, name, email, password, roleId, createdAt, updatedAt) VALUES
(1, 'admin', 'admin@example.com', '$2b$10$CwTycUXWue0Thq9StjUM0uJ8ZlQxYcN.8U4AO3aP8J1V3s4pT9S6', 1, NOW(), NOW());

-- Reset auto increment to start next user registration from id = 2
ALTER TABLE users AUTO_INCREMENT = 2;

-- Verify the result
SELECT 'Admin user created:' as '';
SELECT id, name, email, roleId, createdAt FROM users;

SELECT 'Next user ID will be:' as '';
SELECT AUTO_INCREMENT FROM INFORMATION_SCHEMA.TABLES 
WHERE TABLE_SCHEMA = 'fashion_db' AND TABLE_NAME = 'users';

SELECT 'Database reset completed successfully!' as 'Status';