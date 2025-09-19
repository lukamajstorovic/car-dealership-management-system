CREATE TABLE system_config (
    id BIGSERIAL PRIMARY KEY,
    config_key VARCHAR(255) NOT NULL UNIQUE,
    config_value VARCHAR(1000),
    description VARCHAR(500),
    config_type VARCHAR(50),
    is_system BOOLEAN NOT NULL DEFAULT FALSE,
    is_encrypted BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_by VARCHAR(255)
);

CREATE INDEX idx_config_key ON system_config (config_key);
CREATE INDEX idx_config_type ON system_config (config_type);
CREATE INDEX idx_is_system ON system_config (is_system);

-- Insert some default system configurations
INSERT INTO system_config (config_key, config_value, description, config_type, is_system) VALUES
('app.name', 'Car Dealership Management System', 'Application name', 'STRING', TRUE),
('app.version', '1.0.0', 'Application version', 'STRING', TRUE),
('security.session_timeout', '3600', 'Session timeout in seconds', 'INTEGER', TRUE),
('security.password_policy.min_length', '8', 'Minimum password length', 'INTEGER', TRUE),
('security.password_policy.require_special_chars', 'true', 'Require special characters in password', 'BOOLEAN', TRUE),
('notification.email_enabled', 'true', 'Enable email notifications', 'BOOLEAN', FALSE),
('notification.sms_enabled', 'false', 'Enable SMS notifications', 'BOOLEAN', FALSE),
('backup.auto_backup_enabled', 'true', 'Enable automatic database backups', 'BOOLEAN', FALSE),
('backup.backup_retention_days', '30', 'Number of days to retain backups', 'INTEGER', FALSE);