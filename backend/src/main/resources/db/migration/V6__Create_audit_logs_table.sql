CREATE TYPE action_type_enum AS ENUM ('CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT', 'SYSTEM', 'SECURITY', 'CONFIGURATION');

CREATE TABLE audit_logs (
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

CREATE INDEX idx_timestamp ON audit_logs (timestamp);
CREATE INDEX idx_username ON audit_logs (username);
CREATE INDEX idx_action_type ON audit_logs (action_type);
CREATE INDEX idx_entity_type ON audit_logs (entity_type);