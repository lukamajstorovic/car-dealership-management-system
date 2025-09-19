-- Create sales table
CREATE TABLE sales (
    id BIGSERIAL PRIMARY KEY,
    car_id BIGINT NOT NULL,
    customer_id BIGINT NOT NULL,
    employee_id BIGINT NOT NULL,
    dealership_id BIGINT NOT NULL,
    sale_price DECIMAL(10,2) NOT NULL CHECK (sale_price >= 0),
    profit DECIMAL(10,2),
    sale_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Add foreign key constraints
ALTER TABLE sales 
ADD CONSTRAINT fk_sale_car 
FOREIGN KEY (car_id) REFERENCES cars(id) ON DELETE RESTRICT;

ALTER TABLE sales 
ADD CONSTRAINT fk_sale_customer 
FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE RESTRICT;

ALTER TABLE sales 
ADD CONSTRAINT fk_sale_employee 
FOREIGN KEY (employee_id) REFERENCES users(id) ON DELETE RESTRICT;

ALTER TABLE sales 
ADD CONSTRAINT fk_sale_dealership 
FOREIGN KEY (dealership_id) REFERENCES dealerships(id) ON DELETE RESTRICT;

-- Add indexes for better query performance
CREATE INDEX idx_sales_car_id ON sales(car_id);
CREATE INDEX idx_sales_customer_id ON sales(customer_id);
CREATE INDEX idx_sales_employee_id ON sales(employee_id);
CREATE INDEX idx_sales_dealership_id ON sales(dealership_id);
CREATE INDEX idx_sales_date ON sales(sale_date);
CREATE INDEX idx_sales_dealership_date ON sales(dealership_id, sale_date);

-- Add unique constraint to prevent selling the same car multiple times
ALTER TABLE sales 
ADD CONSTRAINT uk_sale_car UNIQUE (car_id);