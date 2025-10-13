USE fashion_db;

-- Insert Roles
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
)
ON DUPLICATE KEY UPDATE 
  name = VALUES(name),
  email = VALUES(email),
  password = VALUES(password),
  roleId = VALUES(roleId);

-- Set AUTO_INCREMENT to 2 so next registered user will have id = 2
ALTER TABLE users AUTO_INCREMENT = 2;

-- Note: Removing all sample data except admin user
-- Categories, Products, Addresses, Carts, Orders will be empty
-- Users can add these through the application interface
