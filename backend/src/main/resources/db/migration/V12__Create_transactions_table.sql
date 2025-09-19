-- Create transactions table
CREATE TABLE transactions (
    id BIGSERIAL PRIMARY KEY,
    car_id BIGINT NOT NULL,
    customer_id BIGINT NOT NULL,
    salesperson_id BIGINT NOT NULL,
    dealership_id BIGINT NOT NULL,
    sale_price DECIMAL(10,2) NOT NULL,
    commission_rate DECIMAL(5,4),
    commission_amount DECIMAL(10,2),
    transaction_type VARCHAR(20) NOT NULL CHECK (transaction_type IN ('SALE', 'PURCHASE', 'TRADE_IN', 'LEASE')),
    status VARCHAR(20) NOT NULL CHECK (status IN ('PENDING', 'COMPLETED', 'CANCELLED', 'REFUNDED')),
    notes VARCHAR(1000),
    transaction_date TIMESTAMP NOT NULL,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL,
    FOREIGN KEY (car_id) REFERENCES cars(id) ON DELETE RESTRICT,
    FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE RESTRICT,
    FOREIGN KEY (salesperson_id) REFERENCES users(id) ON DELETE RESTRICT,
    FOREIGN KEY (dealership_id) REFERENCES dealerships(id) ON DELETE RESTRICT
);

-- Create indexes for better performance
CREATE INDEX idx_transactions_status ON transactions(status);
CREATE INDEX idx_transactions_date ON transactions(transaction_date);
CREATE INDEX idx_transactions_car_id ON transactions(car_id);
CREATE INDEX idx_transactions_customer_id ON transactions(customer_id);
CREATE INDEX idx_transactions_salesperson_id ON transactions(salesperson_id);
CREATE INDEX idx_transactions_dealership_id ON transactions(dealership_id);
CREATE INDEX idx_transactions_status_date ON transactions(status, transaction_date);

-- Insert some sample transaction data
INSERT INTO transactions (car_id, customer_id, salesperson_id, dealership_id, sale_price, commission_rate, commission_amount, transaction_type, status, transaction_date, created_at, updated_at) 
SELECT car_id, customer_id, salesperson_id, dealership_id, sale_price, commission_rate, commission_amount, transaction_type, status, transaction_date, created_at, updated_at
FROM (VALUES
-- Get proper IDs from existing data
(1, (SELECT id FROM users WHERE username = 'customer1'), (SELECT id FROM users WHERE username = 'sp_downtown1'), (SELECT id FROM dealerships WHERE name = 'Downtown Auto Center'), 25000.00, 0.05, 1250.00, 'SALE', 'COMPLETED', CURRENT_TIMESTAMP - INTERVAL '10 days', CURRENT_TIMESTAMP - INTERVAL '10 days', CURRENT_TIMESTAMP - INTERVAL '10 days'),
(2, (SELECT id FROM users WHERE username = 'customer2'), (SELECT id FROM users WHERE username = 'sp_downtown1'), (SELECT id FROM dealerships WHERE name = 'Downtown Auto Center'), 45000.00, 0.05, 2250.00, 'SALE', 'COMPLETED', CURRENT_TIMESTAMP - INTERVAL '8 days', CURRENT_TIMESTAMP - INTERVAL '8 days', CURRENT_TIMESTAMP - INTERVAL '8 days'),
(3, (SELECT id FROM users WHERE username = 'customer1'), (SELECT id FROM users WHERE username = 'sp_westside1'), (SELECT id FROM dealerships WHERE name = 'Westside Motors'), 35000.00, 0.05, 1750.00, 'SALE', 'COMPLETED', CURRENT_TIMESTAMP - INTERVAL '5 days', CURRENT_TIMESTAMP - INTERVAL '5 days', CURRENT_TIMESTAMP - INTERVAL '5 days'),
(4, (SELECT id FROM users WHERE username = 'customer2'), (SELECT id FROM users WHERE username = 'sp_metro1'), (SELECT id FROM dealerships WHERE name = 'Metro Car Sales'), 28000.00, 0.05, 1400.00, 'SALE', 'COMPLETED', CURRENT_TIMESTAMP - INTERVAL '3 days', CURRENT_TIMESTAMP - INTERVAL '3 days', CURRENT_TIMESTAMP - INTERVAL '3 days'),
(5, (SELECT id FROM users WHERE username = 'customer1'), (SELECT id FROM users WHERE username = 'sp_westside2'), (SELECT id FROM dealerships WHERE name = 'Westside Motors'), 55000.00, 0.05, 2750.00, 'SALE', 'PENDING', CURRENT_TIMESTAMP - INTERVAL '1 day', CURRENT_TIMESTAMP - INTERVAL '1 day', CURRENT_TIMESTAMP - INTERVAL '1 day')
) AS new_transactions(car_id, customer_id, salesperson_id, dealership_id, sale_price, commission_rate, commission_amount, transaction_type, status, transaction_date, created_at, updated_at);