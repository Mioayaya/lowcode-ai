UPDATE users
SET email = CONCAT(username, '@local.lowcode')
WHERE email IS NULL OR email = '';

ALTER TABLE users
  MODIFY email VARCHAR(255) NOT NULL;
