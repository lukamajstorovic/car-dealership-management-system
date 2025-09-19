-- Extend cars table with sales-related fields
ALTER TABLE cars 
ADD COLUMN status VARCHAR(20) DEFAULT 'AVAILABLE' NOT NULL,
ADD COLUMN cost_price DECIMAL(10,2),
ADD COLUMN date_acquired DATE,
ADD COLUMN mileage INTEGER,
ADD COLUMN color VARCHAR(50),
ADD COLUMN dealership_id BIGINT NOT NULL DEFAULT 55;

-- Add foreign key constraint to dealerships table
ALTER TABLE cars 
ADD CONSTRAINT fk_car_dealership 
FOREIGN KEY (dealership_id) REFERENCES dealerships(id);

-- Add check constraint for status enum
ALTER TABLE cars 
ADD CONSTRAINT check_car_status 
CHECK (status IN ('AVAILABLE', 'SOLD', 'RESERVED'));

-- Add index for better query performance
CREATE INDEX idx_cars_status ON cars(status);
CREATE INDEX idx_cars_dealership_id ON cars(dealership_id);
CREATE INDEX idx_cars_status_dealership ON cars(status, dealership_id);