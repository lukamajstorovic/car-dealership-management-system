-- Update the role check constraint to include all role types from the Role enum
ALTER TABLE users DROP CONSTRAINT users_role_check;

ALTER TABLE users 
ADD CONSTRAINT users_role_check 
CHECK (role IN ('ADMIN', 'REGIONAL_MANAGER', 'DEALERSHIP_MANAGER', 'SALESPERSON', 'CUSTOMER'));