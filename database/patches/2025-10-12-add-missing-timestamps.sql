USE fashion_db;

-- Add createdAt/updatedAt to users if missing
SET @has_createdAt := (
  SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS 
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users' AND COLUMN_NAME = 'createdAt'
);
SET @has_updatedAt := (
  SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS 
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users' AND COLUMN_NAME = 'updatedAt'
);

SET @sql := NULL;

-- createdAt
IF @has_createdAt = 0 THEN
  SET @sql = 'ALTER TABLE users ADD COLUMN createdAt TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP';
  PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
END IF;

-- updatedAt
IF @has_updatedAt = 0 THEN
  SET @sql = 'ALTER TABLE users ADD COLUMN updatedAt TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP';
  PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
END IF;

-- Normalize nulls to now to satisfy NOT NULL app-level expectations
UPDATE users SET createdAt = IFNULL(createdAt, NOW()), updatedAt = IFNULL(updatedAt, NOW());

-- Verification output
SELECT 'USERS COLUMNS AFTER PATCH' as '';
SHOW COLUMNS FROM users LIKE 'createdAt';
SHOW COLUMNS FROM users LIKE 'updatedAt';
