-- Create sales_quotas table for tracking employee targets
CREATE TABLE sales_quotas (
    id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    employee_id BIGINT NOT NULL,
    dealership_id BIGINT NOT NULL,
    created_by_id BIGINT NOT NULL,
    period VARCHAR(20) NOT NULL CHECK (period IN ('MONTHLY', 'QUARTERLY')),
    target_year INTEGER NOT NULL,
    target_month INTEGER CHECK (target_month BETWEEN 1 AND 12),
    target_quarter INTEGER CHECK (target_quarter BETWEEN 1 AND 4),
    cars_target INTEGER CHECK (cars_target >= 0),
    profit_target DECIMAL(12,2) CHECK (profit_target >= 0),
    revenue_target DECIMAL(12,2) CHECK (revenue_target >= 0),
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT true,
    description TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_sales_quotas_employee 
        FOREIGN KEY (employee_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_sales_quotas_dealership 
        FOREIGN KEY (dealership_id) REFERENCES dealerships(id) ON DELETE CASCADE,
    CONSTRAINT fk_sales_quotas_created_by 
        FOREIGN KEY (created_by_id) REFERENCES users(id) ON DELETE CASCADE,
    
    -- Ensure period dates are logical
    CONSTRAINT chk_period_dates CHECK (period_start <= period_end),
    
    -- Ensure target month is set for monthly periods
    CONSTRAINT chk_monthly_target CHECK (
        (period = 'MONTHLY' AND target_month IS NOT NULL) OR 
        (period = 'QUARTERLY' AND target_month IS NULL)
    ),
    
    -- Ensure target quarter is set for quarterly periods
    CONSTRAINT chk_quarterly_target CHECK (
        (period = 'QUARTERLY' AND target_quarter IS NOT NULL) OR 
        (period = 'MONTHLY' AND target_quarter IS NULL)
    ),
    
    -- Ensure at least one target is set
    CONSTRAINT chk_has_targets CHECK (
        cars_target IS NOT NULL OR 
        profit_target IS NOT NULL OR 
        revenue_target IS NOT NULL
    )
);

-- Create quota_performance table for tracking actual achievements
CREATE TABLE quota_performance (
    id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    quota_id BIGINT NOT NULL UNIQUE,
    cars_sold INTEGER NOT NULL DEFAULT 0,
    total_profit DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    total_revenue DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    cars_achievement_percentage DECIMAL(5,2),
    profit_achievement_percentage DECIMAL(5,2),
    revenue_achievement_percentage DECIMAL(5,2),
    overall_achievement_percentage DECIMAL(5,2),
    achievement_status VARCHAR(30) CHECK (achievement_status IN (
        'NOT_STARTED', 'SIGNIFICANTLY_BEHIND', 'BEHIND', 'ON_TRACK', 'EXCEEDED'
    )),
    last_calculated TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_quota_performance_quota 
        FOREIGN KEY (quota_id) REFERENCES sales_quotas(id) ON DELETE CASCADE
);

-- Create indexes for performance
CREATE INDEX idx_sales_quotas_employee_id ON sales_quotas(employee_id);
CREATE INDEX idx_sales_quotas_dealership_id ON sales_quotas(dealership_id);
CREATE INDEX idx_sales_quotas_created_by_id ON sales_quotas(created_by_id);
CREATE INDEX idx_sales_quotas_period_dates ON sales_quotas(period_start, period_end);
CREATE INDEX idx_sales_quotas_active ON sales_quotas(is_active);
CREATE INDEX idx_sales_quotas_period_year ON sales_quotas(period, target_year);

CREATE INDEX idx_quota_performance_quota_id ON quota_performance(quota_id);
CREATE INDEX idx_quota_performance_achievement_status ON quota_performance(achievement_status);
CREATE INDEX idx_quota_performance_overall_achievement ON quota_performance(overall_achievement_percentage);

-- Create a unique constraint to prevent duplicate quotas for the same employee/period
CREATE UNIQUE INDEX idx_unique_monthly_quota ON sales_quotas(employee_id, period, target_year, target_month) 
WHERE period = 'MONTHLY' AND is_active = true;

CREATE UNIQUE INDEX idx_unique_quarterly_quota ON sales_quotas(employee_id, period, target_year, target_quarter) 
WHERE period = 'QUARTERLY' AND is_active = true;

-- Add comments for documentation
COMMENT ON TABLE sales_quotas IS 'Sales quotas set by managers for employees';
COMMENT ON TABLE quota_performance IS 'Actual performance tracking against quotas';

COMMENT ON COLUMN sales_quotas.period IS 'MONTHLY or QUARTERLY quota period';
COMMENT ON COLUMN sales_quotas.cars_target IS 'Number of cars to sell in the period';
COMMENT ON COLUMN sales_quotas.profit_target IS 'Profit target in Euros for the period';
COMMENT ON COLUMN sales_quotas.revenue_target IS 'Revenue target in Euros for the period';

COMMENT ON COLUMN quota_performance.cars_achievement_percentage IS 'Percentage of cars target achieved';
COMMENT ON COLUMN quota_performance.profit_achievement_percentage IS 'Percentage of profit target achieved';
COMMENT ON COLUMN quota_performance.revenue_achievement_percentage IS 'Percentage of revenue target achieved';
COMMENT ON COLUMN quota_performance.overall_achievement_percentage IS 'Overall achievement percentage (average of all targets)';
COMMENT ON COLUMN quota_performance.achievement_status IS 'Current status: NOT_STARTED, SIGNIFICANTLY_BEHIND, BEHIND, ON_TRACK, EXCEEDED';