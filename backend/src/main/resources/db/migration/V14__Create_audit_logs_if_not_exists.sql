-- Create action_type enum if not exists
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'action_type_enum') THEN
        CREATE TYPE action_type_enum AS ENUM ('CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT', 'SYSTEM', 'SECURITY', 'CONFIGURATION');
    END IF;
END$$;

-- Create audit_logs table if not exists
CREATE TABLE IF NOT EXISTS audit_logs (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT,
    username VARCHAR(255),
    action VARCHAR(255) NOT NULL,
    entity_type VARCHAR(255),
    entity_id BIGINT,
    details VARCHAR(1000),
    ip_address VARCHAR(255),
    user_agent VARCHAR(500),
    action_type action_type_enum,
    timestamp TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes if not exists
CREATE INDEX IF NOT EXISTS idx_timestamp ON audit_logs (timestamp);
CREATE INDEX IF NOT EXISTS idx_username ON audit_logs (username);
CREATE INDEX IF NOT EXISTS idx_action_type ON audit_logs (action_type);
CREATE INDEX IF NOT EXISTS idx_entity_type ON audit_logs (entity_type);