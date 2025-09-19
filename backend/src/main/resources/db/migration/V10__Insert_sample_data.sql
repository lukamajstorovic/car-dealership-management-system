-- Insert sample regions (only if they don't exist)
INSERT INTO regions (name, description, created_at, updated_at) 
SELECT name, description, created_at, updated_at FROM (VALUES
('North America', 'North American markets including US and Canada', NOW(), NOW()),
('Europe', 'European markets including Germany, France, and UK', NOW(), NOW()),
('Asia Pacific', 'Asian markets including Japan, China, and Australia', NOW(), NOW()),
('South America', 'South American markets including Brazil and Argentina', NOW(), NOW())
) AS new_regions(name, description, created_at, updated_at)
WHERE NOT EXISTS (SELECT 1 FROM regions WHERE regions.name = new_regions.name);

-- Insert sample dealerships (only if they don't exist)
INSERT INTO dealerships (name, address, phone_number, manager_email, region_id, created_at, updated_at) 
SELECT name, address, phone_number, manager_email, 
       (SELECT id FROM regions WHERE regions.name = region_name), created_at, updated_at 
FROM (VALUES
('Downtown Auto Center', '123 Main Street, New York, NY 10001', '+1-555-0101', 'manager.downtown@dealership.com', 'North America', NOW(), NOW()),
('Westside Motors', '456 Oak Avenue, Los Angeles, CA 90210', '+1-555-0102', 'manager.westside@dealership.com', 'North America', NOW(), NOW()),
('Metro Car Sales', '789 Pine Street, Chicago, IL 60601', '+1-555-0103', 'manager.metro@dealership.com', 'North America', NOW(), NOW()),
('Berlin Auto House', 'Unter den Linden 10, 10117 Berlin, Germany', '+49-30-12345678', 'manager.berlin@dealership.com', 'Europe', NOW(), NOW()),
('Paris Premium Motors', '25 Champs-Élysées, 75008 Paris, France', '+33-1-42345678', 'manager.paris@dealership.com', 'Europe', NOW(), NOW()),
('London Luxury Cars', '100 Oxford Street, London W1C 1DX, UK', '+44-20-12345678', 'manager.london@dealership.com', 'Europe', NOW(), NOW()),
('Tokyo Auto Gallery', '1-1 Shibuya, Shibuya City, Tokyo 150-0002, Japan', '+81-3-12345678', 'manager.tokyo@dealership.com', 'Asia Pacific', NOW(), NOW()),
('Sydney Motor Hub', '200 George Street, Sydney NSW 2000, Australia', '+61-2-12345678', 'manager.sydney@dealership.com', 'Asia Pacific', NOW(), NOW()),
('São Paulo Autos', 'Avenida Paulista 1000, São Paulo, Brazil', '+55-11-12345678', 'manager.saopaulo@dealership.com', 'South America', NOW(), NOW())
) AS new_dealerships(name, address, phone_number, manager_email, region_name, created_at, updated_at)
WHERE NOT EXISTS (SELECT 1 FROM dealerships WHERE dealerships.name = new_dealerships.name);

-- Insert sample users (including admin, managers, and employees) - only if they don't exist
-- Note: All passwords are hashed version of "password123"

-- Create admin user if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM users WHERE username = 'admin') THEN
        INSERT INTO users (username, email, password, first_name, last_name, role, dealership_id, manager_id, hire_date, salary, employee_id, is_enabled, is_account_non_expired, is_account_non_locked, is_credentials_non_expired, created_at, updated_at) 
        VALUES ('admin', 'admin@dealership.com', '$2a$12$LQv3c1yqBw2fnfn1wnchI.9H/.Xu9JfG7dYhE8dL0EOl6b8dUPw6.', 'System', 'Administrator', 'ADMIN', NULL, NULL, '2023-01-01 00:00:00', 120000.00, 'ADM001', true, true, true, true, NOW(), NOW());
    END IF;
END $$;

-- Insert other users if they don't exist
INSERT INTO users (username, email, password, first_name, last_name, role, dealership_id, manager_id, hire_date, salary, employee_id, is_enabled, is_account_non_expired, is_account_non_locked, is_credentials_non_expired, created_at, updated_at) 
SELECT username, email, password, first_name, last_name, role, 
       CASE WHEN dealership_name IS NOT NULL THEN (SELECT id FROM dealerships WHERE name = dealership_name) ELSE NULL END,
       CASE WHEN manager_username IS NOT NULL THEN (SELECT id FROM users WHERE username = manager_username) ELSE NULL END,
       hire_date::timestamp, salary, employee_id, is_enabled, is_account_non_expired, is_account_non_locked, is_credentials_non_expired, created_at, updated_at
FROM (VALUES
-- Regional Managers (reporting to admin user)
('rmgr_na', 'rmgr.northamerica@dealership.com', '$2a$12$LQv3c1yqBw2fnfn1wnchI.9H/.Xu9JfG7dYhE8dL0EOl6b8dUPw6.', 'John', 'Smith', 'REGIONAL_MANAGER', NULL, 'admin', '2023-01-15', 95000.00, 'RM001', true, true, true, true, NOW(), NOW()),
('rmgr_eu', 'rmgr.europe@dealership.com', '$2a$12$LQv3c1yqBw2fnfn1wnchI.9H/.Xu9JfG7dYhE8dL0EOl6b8dUPw6.', 'Emma', 'Johnson', 'REGIONAL_MANAGER', NULL, 'admin', '2023-01-20', 98000.00, 'RM002', true, true, true, true, NOW(), NOW()),
('rmgr_ap', 'rmgr.asiapacific@dealership.com', '$2a$12$LQv3c1yqBw2fnfn1wnchI.9H/.Xu9JfG7dYhE8dL0EOl6b8dUPw6.', 'Hiroshi', 'Tanaka', 'REGIONAL_MANAGER', NULL, 'admin', '2023-02-01', 92000.00, 'RM003', true, true, true, true, NOW(), NOW()),
('rmgr_sa', 'rmgr.southamerica@dealership.com', '$2a$12$LQv3c1yqBw2fnfn1wnchI.9H/.Xu9JfG7dYhE8dL0EOl6b8dUPw6.', 'Maria', 'Rodriguez', 'REGIONAL_MANAGER', NULL, 'admin', '2023-02-10', 90000.00, 'RM004', true, true, true, true, NOW(), NOW()),

-- Dealership Managers
('dmgr_downtown', 'manager.downtown@dealership.com', '$2a$12$LQv3c1yqBw2fnfn1wnchI.9H/.Xu9JfG7dYhE8dL0EOl6b8dUPw6.', 'Michael', 'Brown', 'DEALERSHIP_MANAGER', 'Downtown Auto Center', 'rmgr_na', '2023-03-01', 75000.00, 'DM001', true, true, true, true, NOW(), NOW()),
('dmgr_westside', 'manager.westside@dealership.com', '$2a$12$LQv3c1yqBw2fnfn1wnchI.9H/.Xu9JfG7dYhE8dL0EOl6b8dUPw6.', 'Sarah', 'Davis', 'DEALERSHIP_MANAGER', 'Westside Motors', 'rmgr_na', '2023-03-05', 73000.00, 'DM002', true, true, true, true, NOW(), NOW()),
('dmgr_metro', 'manager.metro@dealership.com', '$2a$12$LQv3c1yqBw2fnfn1wnchI.9H/.Xu9JfG7dYhE8dL0EOl6b8dUPw6.', 'Robert', 'Wilson', 'DEALERSHIP_MANAGER', 'Metro Car Sales', 'rmgr_na', '2023-03-10', 72000.00, 'DM003', true, true, true, true, NOW(), NOW()),
('dmgr_berlin', 'manager.berlin@dealership.com', '$2a$12$LQv3c1yqBw2fnfn1wnchI.9H/.Xu9JfG7dYhE8dL0EOl6b8dUPw6.', 'Klaus', 'Mueller', 'DEALERSHIP_MANAGER', 'Berlin Auto House', 'rmgr_eu', '2023-03-15', 78000.00, 'DM004', true, true, true, true, NOW(), NOW()),
('dmgr_paris', 'manager.paris@dealership.com', '$2a$12$LQv3c1yqBw2fnfn1wnchI.9H/.Xu9JfG7dYhE8dL0EOl6b8dUPw6.', 'Marie', 'Dubois', 'DEALERSHIP_MANAGER', 'Paris Premium Motors', 'rmgr_eu', '2023-03-20', 76000.00, 'DM005', true, true, true, true, NOW(), NOW()),
('dmgr_london', 'manager.london@dealership.com', '$2a$12$LQv3c1yqBw2fnfn1wnchI.9H/.Xu9JfG7dYhE8dL0EOl6b8dUPw6.', 'James', 'Thompson', 'DEALERSHIP_MANAGER', 'London Luxury Cars', 'rmgr_eu', '2023-03-25', 77000.00, 'DM006', true, true, true, true, NOW(), NOW()),
('dmgr_tokyo', 'manager.tokyo@dealership.com', '$2a$12$LQv3c1yqBw2fnfn1wnchI.9H/.Xu9JfG7dYhE8dL0EOl6b8dUPw6.', 'Yuki', 'Sato', 'DEALERSHIP_MANAGER', 'Tokyo Auto Gallery', 'rmgr_ap', '2023-04-01', 85000.00, 'DM007', true, true, true, true, NOW(), NOW()),
('dmgr_sydney', 'manager.sydney@dealership.com', '$2a$12$LQv3c1yqBw2fnfn1wnchI.9H/.Xu9JfG7dYhE8dL0EOl6b8dUPw6.', 'David', 'Anderson', 'DEALERSHIP_MANAGER', 'Sydney Motor Hub', 'rmgr_ap', '2023-04-05', 82000.00, 'DM008', true, true, true, true, NOW(), NOW()),
('dmgr_saopaulo', 'manager.saopaulo@dealership.com', '$2a$12$LQv3c1yqBw2fnfn1wnchI.9H/.Xu9JfG7dYhE8dL0EOl6b8dUPw6.', 'Carlos', 'Silva', 'DEALERSHIP_MANAGER', 'São Paulo Autos', 'rmgr_sa', '2023-04-10', 68000.00, 'DM009', true, true, true, true, NOW(), NOW()),

-- Salespersons
('sp_downtown1', 'sales1.downtown@dealership.com', '$2a$12$LQv3c1yqBw2fnfn1wnchI.9H/.Xu9JfG7dYhE8dL0EOl6b8dUPw6.', 'Jennifer', 'Lee', 'SALESPERSON', 'Downtown Auto Center', 'dmgr_downtown', '2023-05-01', 45000.00, 'SP001', true, true, true, true, NOW(), NOW()),
('sp_downtown2', 'sales2.downtown@dealership.com', '$2a$12$LQv3c1yqBw2fnfn1wnchI.9H/.Xu9JfG7dYhE8dL0EOl6b8dUPw6.', 'Mark', 'Taylor', 'SALESPERSON', 'Downtown Auto Center', 'dmgr_downtown', '2023-05-05', 47000.00, 'SP002', true, true, true, true, NOW(), NOW()),
('sp_westside1', 'sales1.westside@dealership.com', '$2a$12$LQv3c1yqBw2fnfn1wnchI.9H/.Xu9JfG7dYhE8dL0EOl6b8dUPw6.', 'Lisa', 'Garcia', 'SALESPERSON', 'Westside Motors', 'dmgr_westside', '2023-05-10', 46000.00, 'SP003', true, true, true, true, NOW(), NOW()),
('sp_westside2', 'sales2.westside@dealership.com', '$2a$12$LQv3c1yqBw2fnfn1wnchI.9H/.Xu9JfG7dYhE8dL0EOl6b8dUPw6.', 'Kevin', 'Martinez', 'SALESPERSON', 'Westside Motors', 'dmgr_westside', '2023-05-15', 44000.00, 'SP004', true, true, true, true, NOW(), NOW()),
('sp_metro1', 'sales1.metro@dealership.com', '$2a$12$LQv3c1yqBw2fnfn1wnchI.9H/.Xu9JfG7dYhE8dL0EOl6b8dUPw6.', 'Amanda', 'White', 'SALESPERSON', 'Metro Car Sales', 'dmgr_metro', '2023-05-20', 48000.00, 'SP005', true, true, true, true, NOW(), NOW()),
('sp_berlin1', 'sales1.berlin@dealership.com', '$2a$12$LQv3c1yqBw2fnfn1wnchI.9H/.Xu9JfG7dYhE8dL0EOl6b8dUPw6.', 'Hans', 'Schmidt', 'SALESPERSON', 'Berlin Auto House', 'dmgr_berlin', '2023-06-01', 52000.00, 'SP006', true, true, true, true, NOW(), NOW()),
('sp_paris1', 'sales1.paris@dealership.com', '$2a$12$LQv3c1yqBw2fnfn1wnchI.9H/.Xu9JfG7dYhE8dL0EOl6b8dUPw6.', 'Pierre', 'Martin', 'SALESPERSON', 'Paris Premium Motors', 'dmgr_paris', '2023-06-05', 51000.00, 'SP007', true, true, true, true, NOW(), NOW()),
('sp_london1', 'sales1.london@dealership.com', '$2a$12$LQv3c1yqBw2fnfn1wnchI.9H/.Xu9JfG7dYhE8dL0EOl6b8dUPw6.', 'Sophie', 'Williams', 'SALESPERSON', 'London Luxury Cars', 'dmgr_london', '2023-06-10', 49000.00, 'SP008', true, true, true, true, NOW(), NOW()),
('sp_tokyo1', 'sales1.tokyo@dealership.com', '$2a$12$LQv3c1yqBw2fnfn1wnchI.9H/.Xu9JfG7dYhE8dL0EOl6b8dUPw6.', 'Akira', 'Yamamoto', 'SALESPERSON', 'Tokyo Auto Gallery', 'dmgr_tokyo', '2023-06-15', 55000.00, 'SP009', true, true, true, true, NOW(), NOW()),
('sp_sydney1', 'sales1.sydney@dealership.com', '$2a$12$LQv3c1yqBw2fnfn1wnchI.9H/.Xu9JfG7dYhE8dL0EOl6b8dUPw6.', 'Emma', 'Clark', 'SALESPERSON', 'Sydney Motor Hub', 'dmgr_sydney', '2023-06-20', 53000.00, 'SP010', true, true, true, true, NOW(), NOW()),
('sp_saopaulo1', 'sales1.saopaulo@dealership.com', '$2a$12$LQv3c1yqBw2fnfn1wnchI.9H/.Xu9JfG7dYhE8dL0EOl6b8dUPw6.', 'Ana', 'Santos', 'SALESPERSON', 'São Paulo Autos', 'dmgr_saopaulo', '2023-06-25', 42000.00, 'SP011', true, true, true, true, NOW(), NOW()),

-- Some customers
('customer1', 'customer1@email.com', '$2a$12$LQv3c1yqBw2fnfn1wnchI.9H/.Xu9JfG7dYhE8dL0EOl6b8dUPw6.', 'John', 'Customer', 'CUSTOMER', NULL, NULL, NULL, NULL, NULL, true, true, true, true, NOW(), NOW()),
('customer2', 'customer2@email.com', '$2a$12$LQv3c1yqBw2fnfn1wnchI.9H/.Xu9JfG7dYhE8dL0EOl6b8dUPw6.', 'Jane', 'Buyer', 'CUSTOMER', NULL, NULL, NULL, NULL, NULL, true, true, true, true, NOW(), NOW())
) AS new_users(username, email, password, first_name, last_name, role, dealership_name, manager_username, hire_date, salary, employee_id, is_enabled, is_account_non_expired, is_account_non_locked, is_credentials_non_expired, created_at, updated_at)
WHERE NOT EXISTS (SELECT 1 FROM users WHERE users.username = new_users.username);

-- Insert sample cars
INSERT INTO cars (brand, model, year, price) 
SELECT brand, model, year, price
FROM (VALUES
('BMW', 'X7', 2024, 89900.00),
('Mercedes-Benz', 'S-Class', 2024, 115000.00),
('Audi', 'A8', 2023, 95000.00),
('Lexus', 'LS', 2024, 78000.00),
('Toyota', 'Camry', 2024, 28500.00),
('Honda', 'Accord', 2023, 26800.00),
('Nissan', 'Altima', 2024, 25200.00),
('Mazda', 'CX-5', 2023, 32400.00),
('Tesla', 'Model S', 2024, 94990.00),
('Tesla', 'Model 3', 2023, 47240.00),
('Toyota', 'Prius', 2024, 27450.00),
('Hyundai', 'Ioniq 5', 2023, 42500.00),
('Porsche', '911', 2024, 118000.00),
('Chevrolet', 'Corvette', 2023, 68900.00),
('Ford', 'Mustang', 2024, 38000.00),
('Ford', 'F-150', 2024, 45800.00),
('Jeep', 'Grand Cherokee', 2023, 38900.00),
('Range Rover', 'Evoque', 2024, 54200.00),
('Volvo', 'XC90', 2023, 57400.00),
('Hyundai', 'Elantra', 2024, 23200.00),
('Kia', 'Forte', 2023, 21800.00),
('Volkswagen', 'Jetta', 2024, 24200.00),
('BMW', '3 Series', 2021, 35900.00),
('Mercedes-Benz', 'C-Class', 2020, 32500.00),
('Audi', 'Q5', 2021, 41200.00),
('Lexus', 'RX', 2020, 38900.00),
('Toyota', 'RAV4', 2021, 29800.00)
) AS new_cars(brand, model, year, price)
WHERE NOT EXISTS (SELECT 1 FROM cars WHERE cars.brand = new_cars.brand AND cars.model = new_cars.model AND cars.year = new_cars.year);