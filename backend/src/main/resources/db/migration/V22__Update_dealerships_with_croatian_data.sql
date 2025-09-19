-- Clear existing data in the correct order to avoid foreign key violations
-- First delete all dependent data that references other tables

-- Delete all sales-related data first (these may reference transactions, customers, users)
DELETE FROM sales;

-- Delete all transaction data (these reference users via salesperson_id)
DELETE FROM transactions;

-- Delete leave requests (these reference users)
DELETE FROM leave_requests;

-- Delete quota-related data
DELETE FROM quota_performance;
DELETE FROM sales_quotas;

-- Delete session data (these reference users)
DELETE FROM login_history;
DELETE FROM user_sessions;

-- Delete customers (might be referenced by sales)
DELETE FROM customers;

-- Delete cars (these reference dealerships)
DELETE FROM cars;

-- Now delete all users (both dealership and non-dealership)
DELETE FROM users;

-- Finally delete dealerships and regions
DELETE FROM dealerships;
DELETE FROM regions;

-- Insert Croatian regions
INSERT INTO regions (name, description, created_at, updated_at) VALUES
('Hrvatska', 'Glavni region za sve hrvatske poslovnice', NOW(), NOW());

-- Get the region ID for Croatia
-- Insert Croatian dealerships
INSERT INTO dealerships (name, address, phone_number, manager_email, region_id, created_at, updated_at)
SELECT name, address, phone_number, manager_email,
       (SELECT id FROM regions WHERE name = 'Hrvatska'), created_at, updated_at
FROM (VALUES
('AutoCroatia Zagreb', 'Ilica 142, Zagreb, 10000', '+385-1-2345-678', 'ana.petrovic@autocroatia.hr', NOW(), NOW()),
('Adria Motors Split', 'Poljička cesta 35, Split, 21000', '+385-21-2345-678', 'mario.blazevic@adriamotors.hr', NOW(), NOW()),
('Premium Auto Rijeka', 'Krešimirova 52a, Rijeka, 51000', '+385-51-2345-678', 'petra.kovac@premiumauto.hr', NOW(), NOW()),
('Slavonia Cars Osijek', 'Europska avenija 24, Osijek, 31000', '+385-31-2345-678', 'josip.novak@slavoniacars.hr', NOW(), NOW())
) AS new_dealerships(name, address, phone_number, manager_email, created_at, updated_at);

-- First create admin user
INSERT INTO users (username, email, password, first_name, last_name, role, dealership_id, manager_id, hire_date, salary, employee_id, is_enabled, is_account_non_expired, is_account_non_locked, is_credentials_non_expired, created_at, updated_at)
VALUES
('admin', 'admin@cardealership.hr', '$2a$12$LQv3c1yqBw2fnfn1wnchI.9H/.Xu9JfG7dYhE8dL0EOl6b8dUPw6.', 'Admin', 'User', 'ADMIN', NULL, NULL, '2023-01-01', 100000.00, 'ADM001', true, true, true, true, NOW(), NOW());

-- Insert Croatian users (managers and employees)
INSERT INTO users (username, email, password, first_name, last_name, role, dealership_id, manager_id, hire_date, salary, employee_id, is_enabled, is_account_non_expired, is_account_non_locked, is_credentials_non_expired, created_at, updated_at)
VALUES
-- Managers
('ana.petrovic', 'ana.petrovic@autocroatia.hr', '$2a$12$LQv3c1yqBw2fnfn1wnchI.9H/.Xu9JfG7dYhE8dL0EOl6b8dUPw6.', 'Ana', 'Petrović', 'DEALERSHIP_MANAGER', (SELECT id FROM dealerships WHERE name = 'AutoCroatia Zagreb'), (SELECT id FROM users WHERE username = 'admin'), '2023-01-15', 85000.00, 'MGR001', true, true, true, true, NOW(), NOW()),
('mario.blazevic', 'mario.blazevic@adriamotors.hr', '$2a$12$LQv3c1yqBw2fnfn1wnchI.9H/.Xu9JfG7dYhE8dL0EOl6b8dUPw6.', 'Mario', 'Blažević', 'DEALERSHIP_MANAGER', (SELECT id FROM dealerships WHERE name = 'Adria Motors Split'), (SELECT id FROM users WHERE username = 'admin'), '2023-01-20', 82000.00, 'MGR002', true, true, true, true, NOW(), NOW()),
('petra.kovac', 'petra.kovac@premiumauto.hr', '$2a$12$LQv3c1yqBw2fnfn1wnchI.9H/.Xu9JfG7dYhE8dL0EOl6b8dUPw6.', 'Petra', 'Kovač', 'DEALERSHIP_MANAGER', (SELECT id FROM dealerships WHERE name = 'Premium Auto Rijeka'), (SELECT id FROM users WHERE username = 'admin'), '2023-01-25', 80000.00, 'MGR003', true, true, true, true, NOW(), NOW()),
('josip.novak', 'josip.novak@slavoniacars.hr', '$2a$12$LQv3c1yqBw2fnfn1wnchI.9H/.Xu9JfG7dYhE8dL0EOl6b8dL0EOl6b8dUPw6.', 'Josip', 'Novak', 'DEALERSHIP_MANAGER', (SELECT id FROM dealerships WHERE name = 'Slavonia Cars Osijek'), (SELECT id FROM users WHERE username = 'admin'), '2023-02-01', 78000.00, 'MGR004', true, true, true, true, NOW(), NOW()),

-- AutoCroatia Zagreb employees
('marko.maric', 'marko.maric@autocroatia.hr', '$2a$12$LQv3c1yqBw2fnfn1wnchI.9H/.Xu9JfG7dYhE8dL0EOl6b8dUPw6.', 'Marko', 'Marić', 'SALESPERSON', (SELECT id FROM dealerships WHERE name = 'AutoCroatia Zagreb'), (SELECT id FROM users WHERE username = 'ana.petrovic'), '2023-03-01', 45000.00, 'SP001', true, true, true, true, NOW(), NOW()),
('petra.kovac.sp', 'petra.kovac.sp@autocroatia.hr', '$2a$12$LQv3c1yqBw2fnfn1wnchI.9H/.Xu9JfG7dYhE8dL0EOl6b8dUPw6.', 'Petra', 'Kovač', 'SALESPERSON', (SELECT id FROM dealerships WHERE name = 'AutoCroatia Zagreb'), (SELECT id FROM users WHERE username = 'ana.petrovic'), '2023-03-05', 43000.00, 'SP002', true, true, true, true, NOW(), NOW()),
('lucija.horvat', 'lucija.horvat@autocroatia.hr', '$2a$12$LQv3c1yqBw2fnfn1wnchI.9H/.Xu9JfG7dYhE8dL0EOl6b8dUPw6.', 'Lucija', 'Horvat', 'SALESPERSON', (SELECT id FROM dealerships WHERE name = 'AutoCroatia Zagreb'), (SELECT id FROM users WHERE username = 'ana.petrovic'), '2023-03-10', 42000.00, 'SP003', true, true, true, true, NOW(), NOW()),

-- Adria Motors Split employees
('ivan.petrovic', 'ivan.petrovic@adriamotors.hr', '$2a$12$LQv3c1yqBw2fnfn1wnchI.9H/.Xu9JfG7dYhE8dL0EOl6b8dUPw6.', 'Ivan', 'Petrović', 'SALESPERSON', (SELECT id FROM dealerships WHERE name = 'Adria Motors Split'), (SELECT id FROM users WHERE username = 'mario.blazevic'), '2023-03-15', 44000.00, 'SP004', true, true, true, true, NOW(), NOW()),
('marija.nikolic', 'marija.nikolic@adriamotors.hr', '$2a$12$LQv3c1yqBw2fnfn1wnchI.9H/.Xu9JfG7dYhE8dL0EOl6b8dUPw6.', 'Marija', 'Nikolić', 'SALESPERSON', (SELECT id FROM dealerships WHERE name = 'Adria Motors Split'), (SELECT id FROM users WHERE username = 'mario.blazevic'), '2023-03-20', 43000.00, 'SP005', true, true, true, true, NOW(), NOW()),
('stjepan.juric', 'stjepan.juric@adriamotors.hr', '$2a$12$LQv3c1yqBw2fnfn1wnchI.9H/.Xu9JfG7dYhE8dL0EOl6b8dUPw6.', 'Stjepan', 'Jurić', 'SALESPERSON', (SELECT id FROM dealerships WHERE name = 'Adria Motors Split'), (SELECT id FROM users WHERE username = 'mario.blazevic'), '2023-03-25', 42000.00, 'SP006', true, true, true, true, NOW(), NOW()),

-- Premium Auto Rijeka employees
('ana.matic', 'ana.matic@premiumauto.hr', '$2a$12$LQv3c1yqBw2fnfn1wnchI.9H/.Xu9JfG7dYhE8dL0EOl6b8dUPw6.', 'Ana', 'Matić', 'SALESPERSON', (SELECT id FROM dealerships WHERE name = 'Premium Auto Rijeka'), (SELECT id FROM users WHERE username = 'petra.kovac'), '2023-04-01', 45000.00, 'SP007', true, true, true, true, NOW(), NOW()),
('tomislav.babic', 'tomislav.babic@premiumauto.hr', '$2a$12$LQv3c1yqBw2fnfn1wnchI.9H/.Xu9JfG7dYhE8dL0EOl6b8dUPw6.', 'Tomislav', 'Babić', 'SALESPERSON', (SELECT id FROM dealerships WHERE name = 'Premium Auto Rijeka'), (SELECT id FROM users WHERE username = 'petra.kovac'), '2023-04-05', 44000.00, 'SP008', true, true, true, true, NOW(), NOW()),

-- Slavonia Cars Osijek employees
('josip.novak.sp', 'josip.novak.sp@slavoniacars.hr', '$2a$12$LQv3c1yqBw2fnfn1wnchI.9H/.Xu9JfG7dYhE8dL0EOl6b8dUPw6.', 'Josip', 'Novak', 'SALESPERSON', (SELECT id FROM dealerships WHERE name = 'Slavonia Cars Osijek'), (SELECT id FROM users WHERE username = 'josip.novak'), '2023-04-10', 43000.00, 'SP009', true, true, true, true, NOW(), NOW()),
('ivana.simic', 'ivana.simic@slavoniacars.hr', '$2a$12$LQv3c1yqBw2fnfn1wnchI.9H/.Xu9JfG7dYhE8dL0EOl6b8dUPw6.', 'Ivana', 'Šimić', 'SALESPERSON', (SELECT id FROM dealerships WHERE name = 'Slavonia Cars Osijek'), (SELECT id FROM users WHERE username = 'josip.novak'), '2023-04-15', 42000.00, 'SP010', true, true, true, true, NOW(), NOW());