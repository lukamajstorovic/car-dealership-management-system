-- Insert sample cars for each Croatian dealership
-- 2 cars per dealership: one AVAILABLE and one SOLD

-- AutoCroatia Zagreb (ID from dealerships table)
INSERT INTO cars (brand, model, year, price, cost_price, mileage, color, date_acquired, dealership_id, status)
SELECT brand, model, year, price, cost_price, mileage, color, date_acquired,
       (SELECT id FROM dealerships WHERE name = 'AutoCroatia Zagreb'), status
FROM (VALUES
    ('BMW', 'X3', 2022, 55000.00, 48000.00, 15000, 'Crna', DATE('2024-01-15'), 'AVAILABLE'),
    ('Audi', 'A4', 2021, 42000.00, 38000.00, 28000, 'Bijela', DATE('2024-02-10'), 'SOLD')
) AS new_cars(brand, model, year, price, cost_price, mileage, color, date_acquired, status);

-- Adria Motors Split
INSERT INTO cars (brand, model, year, price, cost_price, mileage, color, date_acquired, dealership_id, status)
SELECT brand, model, year, price, cost_price, mileage, color, date_acquired,
       (SELECT id FROM dealerships WHERE name = 'Adria Motors Split'), status
FROM (VALUES
    ('Mercedes-Benz', 'C-Class', 2023, 58000.00, 52000.00, 8000, 'Srebrna', DATE('2024-01-20'), 'AVAILABLE'),
    ('Volkswagen', 'Golf', 2020, 25000.00, 22000.00, 35000, 'Plava', DATE('2024-03-05'), 'SOLD')
) AS new_cars(brand, model, year, price, cost_price, mileage, color, date_acquired, status);

-- Premium Auto Rijeka
INSERT INTO cars (brand, model, year, price, cost_price, mileage, color, date_acquired, dealership_id, status)
SELECT brand, model, year, price, cost_price, mileage, color, date_acquired,
       (SELECT id FROM dealerships WHERE name = 'Premium Auto Rijeka'), status
FROM (VALUES
    ('Tesla', 'Model 3', 2023, 48000.00, 43000.00, 5000, 'Bijela', DATE('2024-02-15'), 'AVAILABLE'),
    ('BMW', '3 Series', 2019, 35000.00, 32000.00, 42000, 'Crvena', DATE('2024-01-30'), 'SOLD')
) AS new_cars(brand, model, year, price, cost_price, mileage, color, date_acquired, status);

-- Slavonia Cars Osijek
INSERT INTO cars (brand, model, year, price, cost_price, mileage, color, date_acquired, dealership_id, status)
SELECT brand, model, year, price, cost_price, mileage, color, date_acquired,
       (SELECT id FROM dealerships WHERE name = 'Slavonia Cars Osijek'), status
FROM (VALUES
    ('Skoda', 'Octavia', 2022, 28000.00, 25000.00, 12000, 'Siva', DATE('2024-03-01'), 'AVAILABLE'),
    ('Ford', 'Focus', 2021, 22000.00, 19000.00, 24000, 'Zelena', DATE('2024-02-20'), 'SOLD')
) AS new_cars(brand, model, year, price, cost_price, mileage, color, date_acquired, status);