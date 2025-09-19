-- Insert sample quota data for testing
-- Note: These reference existing users and dealerships from V10 sample data

-- Insert sample sales quotas using existing salespeople and dealerships
INSERT INTO sales_quotas (
    employee_id,
    dealership_id, 
    created_by_id,
    period,
    target_year,
    target_month,
    target_quarter,
    cars_target,
    profit_target,
    revenue_target,
    period_start,
    period_end,
    is_active,
    description,
    created_at,
    updated_at
) VALUES
-- Monthly quota for January 2025 - Jennifer Lee (Downtown Auto Center)
(
    (SELECT id FROM users WHERE username = 'sp_downtown1'), -- Jennifer Lee (SALESPERSON)
    (SELECT id FROM dealerships WHERE name = 'Downtown Auto Center'),
    (SELECT id FROM users WHERE username = 'admin'), -- System Administrator created it
    'MONTHLY',
    2025,
    1,
    NULL,
    5,
    25000.00,
    150000.00,
    '2025-01-01',
    '2025-01-31',
    true,
    'January 2025 target - post-holiday sales boost',
    '2024-12-20 10:00:00',
    '2024-12-20 10:00:00'
),
-- Quarterly quota for Q1 2025 - Mark Taylor (Downtown Auto Center)
(
    (SELECT id FROM users WHERE username = 'sp_downtown2'), -- Mark Taylor (SALESPERSON)
    (SELECT id FROM dealerships WHERE name = 'Downtown Auto Center'),
    (SELECT id FROM users WHERE username = 'dmgr_downtown'), -- Downtown manager created it
    'QUARTERLY',
    2025,
    NULL,
    1,
    12,
    60000.00,
    400000.00,
    '2025-01-01',
    '2025-03-31',
    true,
    'Q1 2025 quarterly target - focus on luxury models',
    '2024-12-15 14:30:00',
    '2024-12-15 14:30:00'
),
-- Monthly quota for Westside Motors - Lisa Garcia
(
    (SELECT id FROM users WHERE username = 'sp_westside1'), -- Lisa Garcia (SALESPERSON)
    (SELECT id FROM dealerships WHERE name = 'Westside Motors'),
    (SELECT id FROM users WHERE username = 'dmgr_westside'), -- Westside manager created it
    'MONTHLY',
    2025,
    1,
    NULL,
    4,
    20000.00,
    120000.00,
    '2025-01-01',
    '2025-01-31',
    true,
    'January 2025 - West Coast market focus',
    '2024-12-18 09:15:00',
    '2024-12-18 09:15:00'
),
-- February quota for Metro Car Sales - Amanda White
(
    (SELECT id FROM users WHERE username = 'sp_metro1'), -- Amanda White (SALESPERSON)
    (SELECT id FROM dealerships WHERE name = 'Metro Car Sales'),
    (SELECT id FROM users WHERE username = 'dmgr_metro'), -- Metro manager created it
    'MONTHLY',
    2025,
    2,
    NULL,
    6,
    30000.00,
    180000.00,
    '2025-02-01',
    '2025-02-28',
    true,
    'February 2025 - Valentine promotion campaign',
    '2024-12-22 16:45:00',
    '2024-12-22 16:45:00'
),
-- Q2 quarterly quota for Jennifer Lee (high performer)
(
    (SELECT id FROM users WHERE username = 'sp_downtown1'), -- Jennifer Lee again
    (SELECT id FROM dealerships WHERE name = 'Downtown Auto Center'),
    (SELECT id FROM users WHERE username = 'admin'), -- Admin created it
    'QUARTERLY',
    2025,
    NULL,
    2,
    15,
    75000.00,
    500000.00,
    '2025-04-01',
    '2025-06-30',
    true,
    'Q2 2025 - Spring sales campaign',
    '2024-12-25 11:20:00',
    '2024-12-25 11:20:00'
);

-- Insert sample quota performance data using quota IDs from the previously inserted quotas
-- Note: These will be automatically created when quotas are created, but we can insert some test data

INSERT INTO quota_performance (
    quota_id,
    cars_sold,
    total_profit,
    total_revenue,
    cars_achievement_percentage,
    profit_achievement_percentage,
    revenue_achievement_percentage,
    overall_achievement_percentage,
    achievement_status,
    last_calculated,
    created_at,
    updated_at
) VALUES
-- Performance for Jennifer Lee's January quota
(
    (SELECT id FROM sales_quotas WHERE employee_id = (SELECT id FROM users WHERE username = 'sp_downtown1') AND period = 'MONTHLY' AND target_year = 2025 AND target_month = 1),
    3, -- Cars sold so far
    18500.00, -- Total profit achieved
    95000.00, -- Total revenue achieved
    60.00, -- 3/5 = 60% cars achievement
    74.00, -- 18500/25000 = 74% profit achievement  
    63.33, -- 95000/150000 = 63.33% revenue achievement
    65.78, -- Average of the three percentages
    'BEHIND',
    '2025-01-15 12:00:00',
    '2024-12-20 10:00:00',
    '2025-01-15 12:00:00'
),
-- Performance for Mark Taylor's Q1 quota
(
    (SELECT id FROM sales_quotas WHERE employee_id = (SELECT id FROM users WHERE username = 'sp_downtown2') AND period = 'QUARTERLY' AND target_year = 2025 AND target_quarter = 1),
    8, -- Cars sold so far in Q1
    45200.00, -- Total profit achieved
    285000.00, -- Total revenue achieved
    66.67, -- 8/12 = 66.67% cars achievement
    75.33, -- 45200/60000 = 75.33% profit achievement
    71.25, -- 285000/400000 = 71.25% revenue achievement
    71.08, -- Average achievement
    'BEHIND',
    '2025-01-15 12:00:00',
    '2024-12-15 14:30:00',
    '2025-01-15 12:00:00'
),
-- Performance for Lisa Garcia's January quota - Excellent performer
(
    (SELECT id FROM sales_quotas WHERE employee_id = (SELECT id FROM users WHERE username = 'sp_westside1') AND period = 'MONTHLY' AND target_year = 2025 AND target_month = 1),
    5, -- Cars sold - exceeded target!
    28000.00, -- Total profit achieved - exceeded!
    155000.00, -- Total revenue achieved - exceeded!
    125.00, -- 5/4 = 125% cars achievement
    140.00, -- 28000/20000 = 140% profit achievement
    129.17, -- 155000/120000 = 129.17% revenue achievement
    131.39, -- Average achievement - exceeded target!
    'EXCEEDED',
    '2025-01-15 12:00:00',
    '2024-12-18 09:15:00',
    '2025-01-15 12:00:00'
),
-- Performance for Amanda White's February quota - Not started yet
(
    (SELECT id FROM sales_quotas WHERE employee_id = (SELECT id FROM users WHERE username = 'sp_metro1') AND period = 'MONTHLY' AND target_year = 2025 AND target_month = 2),
    0, -- No cars sold yet (future month)
    0.00, -- No profit yet
    0.00, -- No revenue yet
    0.00, -- 0% achievement
    0.00, -- 0% achievement
    0.00, -- 0% achievement
    0.00, -- Overall 0%
    'NOT_STARTED',
    '2025-01-15 12:00:00',
    '2024-12-22 16:45:00',
    '2025-01-15 12:00:00'
),
-- Performance for Jennifer Lee's Q2 quota - Future quarter
(
    (SELECT id FROM sales_quotas WHERE employee_id = (SELECT id FROM users WHERE username = 'sp_downtown1') AND period = 'QUARTERLY' AND target_year = 2025 AND target_quarter = 2),
    0, -- No cars sold yet (future quarter)
    0.00, -- No profit yet
    0.00, -- No revenue yet
    0.00, -- 0% achievement
    0.00, -- 0% achievement
    0.00, -- 0% achievement
    0.00, -- Overall 0%
    'NOT_STARTED',
    '2025-01-15 12:00:00',
    '2024-12-25 11:20:00',
    '2025-01-15 12:00:00'
);

-- Add some indexes for better performance
CREATE INDEX IF NOT EXISTS idx_quota_performance_status ON quota_performance(achievement_status);
CREATE INDEX IF NOT EXISTS idx_quota_performance_achievement ON quota_performance(overall_achievement_percentage DESC);

-- Add comments for testing data
COMMENT ON TABLE sales_quotas IS 'Sales quotas with Euro currency for Croatian market';
COMMENT ON TABLE quota_performance IS 'Performance tracking against quotas with achievement status';