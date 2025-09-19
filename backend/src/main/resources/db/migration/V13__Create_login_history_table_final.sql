-- Remove last_login column if it exists
ALTER TABLE users DROP COLUMN IF EXISTS last_login;

-- Create login_history table
CREATE TABLE login_history (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT,
    username VARCHAR(255) NOT NULL,
    login_type VARCHAR(50) NOT NULL CHECK (login_type IN ('SUCCESS', 'FAILED_INVALID_CREDENTIALS', 'FAILED_ACCOUNT_DISABLED', 'FAILED_ACCOUNT_LOCKED', 'FAILED_ACCOUNT_EXPIRED', 'FAILED_CREDENTIALS_EXPIRED', 'FAILED_OTHER')),
    ip_address VARCHAR(45),
    user_agent VARCHAR(500),
    failure_reason VARCHAR(255),
    login_time TIMESTAMP NOT NULL,
    session_id VARCHAR(36),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Create indexes for better performance
CREATE INDEX idx_login_history_user_id ON login_history(user_id);
CREATE INDEX idx_login_history_username ON login_history(username);
CREATE INDEX idx_login_history_login_time ON login_history(login_time);
CREATE INDEX idx_login_history_login_type ON login_history(login_type);
CREATE INDEX idx_login_history_ip_address ON login_history(ip_address);
CREATE INDEX idx_login_history_session_id ON login_history(session_id);
CREATE INDEX idx_login_history_username_time ON login_history(username, login_time);
CREATE INDEX idx_login_history_type_time ON login_history(login_type, login_time);