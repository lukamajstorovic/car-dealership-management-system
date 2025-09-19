ALTER TABLE users 
ADD COLUMN dealership_id BIGINT,
ADD COLUMN manager_id BIGINT,
ADD COLUMN hire_date TIMESTAMP,
ADD COLUMN salary DECIMAL(10,2),
ADD COLUMN employee_id VARCHAR(20);

ALTER TABLE users 
ADD CONSTRAINT fk_user_dealership 
FOREIGN KEY (dealership_id) REFERENCES dealerships(id) ON DELETE SET NULL;

ALTER TABLE users 
ADD CONSTRAINT fk_user_manager 
FOREIGN KEY (manager_id) REFERENCES users(id) ON DELETE SET NULL;

CREATE INDEX idx_user_dealership ON users(dealership_id);
CREATE INDEX idx_user_manager ON users(manager_id);
CREATE INDEX idx_user_employee_id ON users(employee_id);