-- V18__Create_leave_requests_table.sql

-- Add annual leave fields to users table
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS annual_leave_days INTEGER DEFAULT 20;

ALTER TABLE users 
ADD COLUMN IF NOT EXISTS used_leave_days INTEGER DEFAULT 0;

-- Create leave_requests table
CREATE TABLE IF NOT EXISTS leave_requests (
    id BIGSERIAL PRIMARY KEY,
    requester_id BIGINT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    request_reason TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    approved_by BIGINT,
    rejection_reason TEXT,
    requested_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    responded_at TIMESTAMP,
    total_days INTEGER,
    
    CONSTRAINT fk_leave_requests_requester 
        FOREIGN KEY (requester_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_leave_requests_approved_by 
        FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT chk_leave_requests_status 
        CHECK (status IN ('PENDING', 'APPROVED', 'DENIED')),
    CONSTRAINT chk_leave_requests_dates 
        CHECK (start_date <= end_date),
    CONSTRAINT chk_leave_requests_total_days 
        CHECK (total_days > 0)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_leave_requests_requester ON leave_requests(requester_id);
CREATE INDEX IF NOT EXISTS idx_leave_requests_status ON leave_requests(status);
CREATE INDEX IF NOT EXISTS idx_leave_requests_dates ON leave_requests(start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_leave_requests_requested_at ON leave_requests(requested_at);

-- Add comments
COMMENT ON TABLE leave_requests IS 'Table storing employee leave requests';
COMMENT ON COLUMN leave_requests.requester_id IS 'ID of the employee requesting leave';
COMMENT ON COLUMN leave_requests.start_date IS 'Start date of the requested leave period';
COMMENT ON COLUMN leave_requests.end_date IS 'End date of the requested leave period';
COMMENT ON COLUMN leave_requests.request_reason IS 'Reason for the leave request';
COMMENT ON COLUMN leave_requests.status IS 'Status of the request: PENDING, APPROVED, or DENIED';
COMMENT ON COLUMN leave_requests.approved_by IS 'ID of the user who approved/denied the request';
COMMENT ON COLUMN leave_requests.rejection_reason IS 'Reason for rejection if the request was denied';
COMMENT ON COLUMN leave_requests.total_days IS 'Total number of days requested';

COMMENT ON COLUMN users.annual_leave_days IS 'Total annual leave days allocated to the user';
COMMENT ON COLUMN users.used_leave_days IS 'Number of leave days already used this year';