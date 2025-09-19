-- V19__Insert_sample_leave_requests.sql

-- Update existing users with leave days
UPDATE users SET annual_leave_days = 20, used_leave_days = 0 WHERE annual_leave_days IS NULL;
UPDATE users SET annual_leave_days = 25, used_leave_days = 5 WHERE role = 'ADMIN';
UPDATE users SET annual_leave_days = 22, used_leave_days = 3 WHERE role = 'REGIONAL_MANAGER';
UPDATE users SET annual_leave_days = 21, used_leave_days = 2 WHERE role = 'DEALERSHIP_MANAGER';
UPDATE users SET annual_leave_days = 20, used_leave_days = 1 WHERE role = 'SALESPERSON';

-- Insert sample leave requests
INSERT INTO leave_requests (
    requester_id, 
    start_date, 
    end_date, 
    request_reason, 
    status, 
    approved_by, 
    rejection_reason, 
    requested_at, 
    responded_at, 
    total_days
) VALUES
-- Approved requests
(
    (SELECT id FROM users WHERE role = 'SALESPERSON' LIMIT 1),
    '2024-12-23',
    '2024-12-30',
    'Božićni odmor s obitelji',
    'APPROVED',
    (SELECT id FROM users WHERE role = 'ADMIN' LIMIT 1),
    NULL,
    '2024-11-15 10:00:00',
    '2024-11-16 09:30:00',
    8
),
(
    (SELECT id FROM users WHERE role = 'DEALERSHIP_MANAGER' LIMIT 1),
    '2025-01-15',
    '2025-01-19',
    'Godišnji odmor',
    'APPROVED',
    (SELECT id FROM users WHERE role = 'ADMIN' LIMIT 1),
    NULL,
    '2024-12-01 14:20:00',
    '2024-12-02 11:15:00',
    5
),

-- Pending requests
(
    (SELECT id FROM users WHERE role = 'SALESPERSON' LIMIT 1 OFFSET 1),
    '2025-02-10',
    '2025-02-14',
    'Zimski odmor',
    'PENDING',
    NULL,
    NULL,
    '2025-01-20 09:15:00',
    NULL,
    5
),
(
    (SELECT id FROM users WHERE role = 'REGIONAL_MANAGER' LIMIT 1),
    '2025-03-01',
    '2025-03-07',
    'Obiteljska obveza',
    'PENDING',
    NULL,
    NULL,
    '2025-01-25 16:45:00',
    NULL,
    7
),
(
    (SELECT id FROM users WHERE role = 'DEALERSHIP_MANAGER' LIMIT 1 OFFSET 1),
    '2025-04-15',
    '2025-04-20',
    'Proljetni odmor',
    'PENDING',
    NULL,
    NULL,
    '2025-02-01 11:30:00',
    NULL,
    6
),

-- Denied request
(
    (SELECT id FROM users WHERE role = 'SALESPERSON' LIMIT 1 OFFSET 2),
    '2024-12-15',
    '2024-12-22',
    'Godišnji odmor',
    'DENIED',
    (SELECT id FROM users WHERE role = 'DEALERSHIP_MANAGER' LIMIT 1),
    'U tom periodu imamo puno posla zbog blagdana. Molim odaberite drugi termin.',
    '2024-11-10 13:20:00',
    '2024-11-12 10:00:00',
    8
),

-- More recent requests
(
    (SELECT id FROM users WHERE role = 'SALESPERSON' LIMIT 1 OFFSET 3),
    '2025-05-01',
    '2025-05-03',
    'Produženi vikend',
    'PENDING',
    NULL,
    NULL,
    '2025-02-15 08:45:00',
    NULL,
    3
),
(
    (SELECT id FROM users WHERE role = 'REGIONAL_MANAGER' LIMIT 1 OFFSET 1),
    '2025-06-10',
    '2025-06-20',
    'Ljetni odmor s djecom',
    'APPROVED',
    (SELECT id FROM users WHERE role = 'ADMIN' LIMIT 1),
    NULL,
    '2025-01-30 12:00:00',
    '2025-02-01 14:20:00',
    11
),

-- Future requests
(
    (SELECT id FROM users WHERE role = 'DEALERSHIP_MANAGER' LIMIT 1 OFFSET 2),
    '2025-07-15',
    '2025-07-25',
    'Ljetni odmor',
    'PENDING',
    NULL,
    NULL,
    '2025-03-01 15:30:00',
    NULL,
    11
),
(
    (SELECT id FROM users WHERE role = 'SALESPERSON' LIMIT 1 OFFSET 4),
    '2025-08-05',
    '2025-08-09',
    'Kratki ljetni odmor',
    'PENDING',
    NULL,
    NULL,
    '2025-03-10 09:00:00',
    NULL,
    5
);

-- Update used_leave_days for users with approved requests
UPDATE users 
SET used_leave_days = used_leave_days + (
    SELECT COALESCE(SUM(lr.total_days), 0) 
    FROM leave_requests lr 
    WHERE lr.requester_id = users.id 
    AND lr.status = 'APPROVED' 
    AND EXTRACT(YEAR FROM lr.start_date) = 2024
);

-- Add some comments for context
COMMENT ON TABLE leave_requests IS 'Sample leave requests for testing the leave management system';