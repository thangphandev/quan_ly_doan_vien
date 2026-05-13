-- Seed basic roles for authorization
INSERT INTO roles (name, description)
SELECT 'user', 'Regular user role'
WHERE NOT EXISTS (
  SELECT 1 FROM roles WHERE LOWER(name) = 'user'
);

INSERT INTO roles (name, description)
SELECT 'admin', 'Administrator role'
WHERE NOT EXISTS (
  SELECT 1 FROM roles WHERE LOWER(name) = 'admin'
);
