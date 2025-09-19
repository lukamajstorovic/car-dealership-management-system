-- Update admin password to a known value for testing
-- Password: "admin123" - hashed with BCrypt
UPDATE users
SET password = '$2a$10$rXxGRXWhd5hfMqgMy.QV4.j6NV7Nfr.Z4XnhBhgFrDaVzPOgQN.Km'
WHERE username = 'admin';