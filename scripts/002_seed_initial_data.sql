-- Insert default system admin (password: admin123)
INSERT INTO users (email, password_hash, full_name, role, is_active)
VALUES ('admin@storerating.com', '$2a$10$XJZ0qmqQW.N8ZnMkGg3P0uKxVLQZQYhZK4gY8F2VZfJ8x8F2VZfJ8', 'System Admin', 'system_admin', true)
ON CONFLICT (email) DO NOTHING;

-- Insert sample categories
INSERT INTO categories (name, description) VALUES
('Restaurant', 'Food and dining establishments'),
('Retail', 'Shopping and retail stores'),
('Service', 'Service-oriented businesses'),
('Entertainment', 'Entertainment venues and activities'),
('Health', 'Healthcare and wellness services')
ON CONFLICT DO NOTHING;

-- Insert sample store owner user (password: owner123)
INSERT INTO users (email, password_hash, full_name, role, phone, address, is_active)
VALUES ('owner@example.com', '$2a$10$YKA1rnrRX.O9AoNlHh4Q1vLyWMRARZiZL5hZ9G3W0gK9y9G3W0gK9', 'John Doe', 'store_owner', '+1234567890', '123 Business St', true)
ON CONFLICT (email) DO NOTHING;

-- Insert sample normal user (password: user123)
INSERT INTO users (email, password_hash, full_name, role, phone, address, is_active)
VALUES ('user@example.com', '$2a$10$ZLB2sosSY.P0BpOmIi5R2wMzXNSBSAjZM6iA0H4X1hL0z0H4X1hL0', 'Jane Smith', 'normal_user', '+0987654321', '456 User Ave', true)
ON CONFLICT (email) DO NOTHING;
