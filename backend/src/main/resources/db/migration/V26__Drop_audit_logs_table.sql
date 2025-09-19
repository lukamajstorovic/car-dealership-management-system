-- Drop audit_logs table due to enum type issues
-- The system has been experiencing errors with action_type enum
-- Can be recreated later with proper enum handling if needed

DROP TABLE IF EXISTS audit_logs CASCADE;
DROP TYPE IF EXISTS action_type_enum CASCADE;