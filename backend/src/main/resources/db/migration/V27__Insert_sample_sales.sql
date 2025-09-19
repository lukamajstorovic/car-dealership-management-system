-- Insert sample sales (not too many as requested)
-- 1-2 sales per dealership with Croatian data

-- First, insert some Croatian customers
INSERT INTO customers (name, phone_number, email, address, created_at, updated_at) VALUES
('Marko Petrović', '+385-1-123-4567', 'marko.petrovic@gmail.com', 'Ilica 123, Zagreb', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('Ana Kovačić', '+385-21-234-5678', 'ana.kovacic@gmail.com', 'Riva 45, Split', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('Petra Novak', '+385-51-345-6789', 'petra.novak@gmail.com', 'Korzo 78, Rijeka', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('Ivo Jurić', '+385-31-456-7890', 'ivo.juric@gmail.com', 'Europska 12, Osijek', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- Now insert sales - ensure cars exist and get their IDs
-- Sale 1: BMW X3 from AutoCroatia Zagreb
INSERT INTO sales (car_id, customer_id, employee_id, dealership_id, sale_price, profit, sale_date, created_at, updated_at)
SELECT
    c.id,
    (SELECT id FROM customers WHERE name = 'Marko Petrović' LIMIT 1),
    (SELECT id FROM users WHERE username = 'marko.maric' LIMIT 1),
    (SELECT id FROM dealerships WHERE name = 'AutoCroatia Zagreb'),
    52000.00,
    4000.00,
    DATE('2024-09-01'),
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
FROM cars c
WHERE c.brand = 'BMW' AND c.model = 'X3'
    AND c.dealership_id = (SELECT id FROM dealerships WHERE name = 'AutoCroatia Zagreb')
LIMIT 1;

-- Sale 2: Mercedes-Benz C-Class from Adria Motors Split
INSERT INTO sales (car_id, customer_id, employee_id, dealership_id, sale_price, profit, sale_date, created_at, updated_at)
SELECT
    c.id,
    (SELECT id FROM customers WHERE name = 'Ana Kovačić' LIMIT 1),
    (SELECT id FROM users WHERE username = 'ivan.petrovic' LIMIT 1),
    (SELECT id FROM dealerships WHERE name = 'Adria Motors Split'),
    56000.00,
    4000.00,
    DATE('2024-09-05'),
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
FROM cars c
WHERE c.brand = 'Mercedes-Benz' AND c.model = 'C-Class'
    AND c.dealership_id = (SELECT id FROM dealerships WHERE name = 'Adria Motors Split')
LIMIT 1;

-- Sale 3: Tesla Model 3 from Premium Auto Rijeka
INSERT INTO sales (car_id, customer_id, employee_id, dealership_id, sale_price, profit, sale_date, created_at, updated_at)
SELECT
    c.id,
    (SELECT id FROM customers WHERE name = 'Petra Novak' LIMIT 1),
    (SELECT id FROM users WHERE username = 'ana.matic' LIMIT 1),
    (SELECT id FROM dealerships WHERE name = 'Premium Auto Rijeka'),
    46000.00,
    3000.00,
    DATE('2024-09-10'),
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
FROM cars c
WHERE c.brand = 'Tesla' AND c.model = 'Model 3'
    AND c.dealership_id = (SELECT id FROM dealerships WHERE name = 'Premium Auto Rijeka')
LIMIT 1;

-- Sale 4: Skoda Octavia from Slavonia Cars Osijek
INSERT INTO sales (car_id, customer_id, employee_id, dealership_id, sale_price, profit, sale_date, created_at, updated_at)
SELECT
    c.id,
    (SELECT id FROM customers WHERE name = 'Ivo Jurić' LIMIT 1),
    (SELECT id FROM users WHERE username = 'josip.novak.sp' LIMIT 1),
    (SELECT id FROM dealerships WHERE name = 'Slavonia Cars Osijek'),
    27000.00,
    2000.00,
    DATE('2024-09-12'),
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
FROM cars c
WHERE c.brand = 'Skoda' AND c.model = 'Octavia'
    AND c.dealership_id = (SELECT id FROM dealerships WHERE name = 'Slavonia Cars Osijek')
LIMIT 1;

-- Update sold cars status to SOLD
UPDATE cars SET status = 'SOLD'
WHERE id IN (
    SELECT car_id FROM sales
);