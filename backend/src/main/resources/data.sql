INSERT INTO users (username, password, role) VALUES
('admin', '$2a$10$pnMX8RuIqFRUm9fbkRknGu7wrg5Of8N7j1cOceVi9AyeoMX9hF0Uq', 'ADMIN'),
('operator', '$2a$10$pnMX8RuIqFRUm9fbkRknGu7wrg5Of8N7j1cOceVi9AyeoMX9hF0Uq', 'OPERATOR');

INSERT INTO scale_models (code, name) VALUES
('XK3190-A9',  '耀华 XK3190-A9'),
('TOLEDO',     '托利多');

INSERT INTO packaging_orders (product_name, target_weight, actual_weight, status, operator_id, created_at) VALUES
('ProductA', 10.0, 0.0, 'PENDING', 'operator', CURRENT_TIMESTAMP),
('ProductB', 20.0, 0.0, 'PENDING', 'operator', CURRENT_TIMESTAMP),
('ProductC', 15.0, 15.0, 'COMPLETED', 'operator', CURRENT_TIMESTAMP);
