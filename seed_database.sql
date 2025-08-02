-- CraftConnect Database Seed Data
-- This file populates the database with sample data for testing and demonstration

USE craftconnect;

-- Clear existing data (except categories which are already seeded)
DELETE FROM inquiries;
DELETE FROM products;
DELETE FROM users WHERE email != 'admin@craftconnect.com';

-- Reset auto-increment counters
ALTER TABLE users AUTO_INCREMENT = 2;
ALTER TABLE products AUTO_INCREMENT = 1;
ALTER TABLE inquiries AUTO_INCREMENT = 1;

-- Insert sample artisan users
INSERT INTO users (name, email, password, role, phone, location, bio, is_active, registration_date) VALUES
('Maria Santos', 'maria.santos@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'artisan', '+254-712-345-678', 'Kikuyu, Kenya', 'Traditional pottery artist with 15 years of experience creating beautiful ceramic pieces using local clay and traditional techniques.', TRUE, '2024-01-15 10:30:00'),
('John Mwangi', 'john.mwangi@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'artisan', '+254-723-456-789', 'Machakos, Kenya', 'Master wood carver specializing in traditional African sculptures and functional wooden items. Family tradition passed down for generations.', TRUE, '2024-01-20 14:15:00'),
('Grace Wanjiku', 'grace.wanjiku@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'artisan', '+254-734-567-890', 'Nyeri, Kenya', 'Textile artist creating beautiful traditional fabrics and clothing using local materials and ancestral weaving techniques.', TRUE, '2024-02-01 09:45:00'),
('Peter Kimani', 'peter.kimani@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'artisan', '+254-745-678-901', 'Nakuru, Kenya', 'Skilled metalworker creating traditional jewelry and decorative items using copper, brass, and silver. Modern techniques with traditional designs.', TRUE, '2024-02-10 16:20:00'),
('Sarah Achieng', 'sarah.achieng@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'artisan', '+254-756-789-012', 'Kisumu, Kenya', 'Basket weaver and fiber artist creating functional and decorative items using local grasses and natural dyes.', TRUE, '2024-02-15 11:30:00'),
('David Mutua', 'david.mutua@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'artisan', '+254-767-890-123', 'Meru, Kenya', 'Leather craftsman creating bags, shoes, and accessories using traditional tanning methods and modern design sensibilities.', TRUE, '2024-02-20 13:45:00');

-- Insert sample buyer users
INSERT INTO users (name, email, password, role, phone, location, bio, is_active, registration_date) VALUES
('Emily Johnson', 'emily.johnson@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'buyer', '+1-555-123-4567', 'New York, USA', 'Art collector and interior designer passionate about authentic handmade crafts and supporting traditional artisans.', TRUE, '2024-03-01 08:15:00'),
('Michael Chen', 'michael.chen@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'buyer', '+44-20-7123-4567', 'London, UK', 'Cultural enthusiast and fair trade advocate looking for unique handcrafted items with authentic stories.', TRUE, '2024-03-05 12:30:00'),
('Lisa Rodriguez', 'lisa.rodriguez@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'buyer', '+34-91-123-4567', 'Madrid, Spain', 'Boutique owner specializing in ethically sourced, handmade products from around the world.', TRUE, '2024-03-10 15:45:00'),
('James Wilson', 'james.wilson@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'buyer', '+61-2-9123-4567', 'Sydney, Australia', 'Home decorator and craft enthusiast seeking unique pieces to add character to living spaces.', TRUE, '2024-03-15 10:20:00'),
('Anna Kowalski', 'anna.kowalski@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'buyer', '+49-30-123-4567', 'Berlin, Germany', 'Sustainable living advocate and supporter of traditional crafts and artisan communities.', TRUE, '2024-03-20 14:10:00');

-- Insert sample products
INSERT INTO products (artisan_id, category_id, name, description, price, stock_quantity, materials, dimensions, weight, is_available, created_date) VALUES
-- Maria Santos (Pottery & Ceramics)
(2, 1, 'Traditional Clay Water Pot', 'Handcrafted water storage pot made from local red clay using traditional techniques passed down through generations. Features natural cooling properties and beautiful earth-tone finish.', 45.00, 8, 'Local red clay, natural minerals', '30cm H x 25cm W', '2.5kg', TRUE, '2024-03-01 09:00:00'),
(2, 1, 'Decorative Ceramic Bowl Set', 'Set of three nesting bowls with traditional Kikuyu patterns. Perfect for serving or display. Each piece is unique with hand-painted designs.', 65.00, 5, 'Ceramic clay, natural pigments', '20cm, 15cm, 10cm diameter', '1.8kg', TRUE, '2024-03-05 11:30:00'),
(2, 1, 'Ceramic Coffee Mugs (Pair)', 'Beautiful pair of coffee mugs with traditional African motifs. Microwave and dishwasher safe. Perfect for daily use or special occasions.', 28.00, 12, 'Glazed ceramic, food-safe finish', '10cm H x 8cm W', '0.6kg', TRUE, '2024-03-10 14:15:00'),

-- John Mwangi (Wood Crafts)
(3, 3, 'Hand-carved Elephant Sculpture', 'Magnificent elephant sculpture carved from sustainable hardwood. Represents strength and wisdom in African culture. Perfect centerpiece for any room.', 120.00, 3, 'Mahogany wood, natural oil finish', '25cm H x 30cm L x 15cm W', '1.2kg', TRUE, '2024-03-02 10:45:00'),
(3, 3, 'Traditional Wooden Serving Tray', 'Large serving tray with intricate carved borders. Ideal for entertaining or as decorative wall art. Made from locally sourced wood.', 55.00, 6, 'Olive wood, beeswax finish', '40cm L x 30cm W x 3cm H', '0.8kg', TRUE, '2024-03-07 13:20:00'),
(3, 3, 'Wooden Salad Bowl Set', 'Beautiful salad bowl with matching serving utensils. Food-safe finish makes it perfect for daily use. Smooth finish and elegant design.', 42.00, 8, 'Acacia wood, food-safe oil', '25cm diameter x 8cm H', '0.7kg', TRUE, '2024-03-12 16:00:00'),

-- Grace Wanjiku (Textiles & Fabrics)
(4, 2, 'Traditional Kikoy Beach Wrap', 'Authentic Kikoy fabric perfect for beach, home, or fashion. Hand-woven with traditional patterns in vibrant colors. Versatile and lightweight.', 35.00, 15, '100% cotton, natural dyes', '180cm L x 110cm W', '0.4kg', TRUE, '2024-03-03 08:30:00'),
(4, 2, 'Handwoven Table Runner', 'Elegant table runner featuring traditional geometric patterns. Perfect for dining room or special occasions. Machine washable.', 48.00, 10, 'Cotton and linen blend', '150cm L x 35cm W', '0.3kg', TRUE, '2024-03-08 12:45:00'),
(4, 2, 'African Print Cushion Covers (Set of 4)', 'Vibrant cushion covers with authentic African prints. Zipper closure for easy washing. Transform any living space with these colorful accents.', 52.00, 7, 'Cotton fabric, hidden zippers', '45cm x 45cm each', '0.8kg', TRUE, '2024-03-13 15:30:00'),

-- Peter Kimani (Jewelry & Accessories)
(5, 4, 'Traditional Brass Bracelet', 'Handcrafted brass bracelet with traditional Kenyan patterns. Adjustable size and comfortable to wear. Perfect for both casual and formal occasions.', 25.00, 20, 'Brass, traditional engravings', '6cm diameter (adjustable)', '0.1kg', TRUE, '2024-03-04 11:15:00'),
(5, 4, 'Silver-plated Earring Set', 'Elegant earring set inspired by traditional African jewelry. Lightweight and comfortable for all-day wear. Comes with gift box.', 38.00, 15, 'Silver-plated metal, secure backs', '3cm length', '0.05kg', TRUE, '2024-03-09 14:00:00'),
(5, 4, 'Copper Wire Necklace', 'Unique necklace made from twisted copper wire with traditional beadwork. Statement piece that celebrates African craftsmanship.', 45.00, 8, 'Copper wire, glass beads', '50cm length (adjustable)', '0.2kg', TRUE, '2024-03-14 10:30:00'),

-- Sarah Achieng (Basketry & Weaving)
(6, 5, 'Traditional Storage Basket', 'Large storage basket perfect for organizing home items. Made from locally sourced grasses with natural dyes. Durable and beautiful.', 32.00, 12, 'Sisal grass, natural dyes', '30cm H x 35cm diameter', '0.6kg', TRUE, '2024-03-05 09:45:00'),
(6, 5, 'Decorative Wall Basket Set', 'Set of three decorative baskets perfect for wall display. Each features unique patterns and colors. Easy to hang and maintain.', 58.00, 6, 'Sweetgrass, natural pigments', '25cm, 20cm, 15cm diameter', '0.9kg', TRUE, '2024-03-10 13:15:00'),
(6, 5, 'Market Shopping Basket', 'Sturdy shopping basket with comfortable handles. Perfect for farmers markets or grocery shopping. Eco-friendly alternative to plastic bags.', 28.00, 18, 'Woven palm leaves, leather handles', '25cm H x 30cm W x 20cm D', '0.4kg', TRUE, '2024-03-15 16:45:00'),

-- David Mutua (Leather Goods)
(7, 7, 'Handcrafted Leather Messenger Bag', 'Professional messenger bag made from high-quality leather. Perfect for work or travel. Features multiple compartments and adjustable strap.', 85.00, 4, 'Full-grain leather, brass fittings', '35cm L x 28cm H x 10cm W', '1.1kg', TRUE, '2024-03-06 12:00:00'),
(7, 7, 'Traditional Leather Sandals', 'Comfortable sandals made using traditional techniques. Durable sole and adjustable straps. Perfect for casual wear in any climate.', 42.00, 10, 'Leather, rubber sole', 'Sizes 38-44 available', '0.5kg', TRUE, '2024-03-11 15:20:00'),
(7, 7, 'Leather Wallet with Traditional Design', 'Compact wallet featuring traditional carved patterns. Multiple card slots and bill compartment. Perfect gift for anyone who appreciates craftsmanship.', 35.00, 16, 'Genuine leather, cotton lining', '11cm L x 8cm W x 2cm H', '0.1kg', TRUE, '2024-03-16 11:40:00');

-- Insert sample inquiries
INSERT INTO inquiries (product_id, buyer_id, artisan_id, subject, message, status, created_date) VALUES
(1, 8, 2, 'Question about water pot capacity', 'Hi Maria, I love your traditional clay water pot! Could you tell me how much water it holds? I am looking for something for my kitchen. Thank you!', 'pending', '2024-03-18 10:30:00'),
(4, 9, 3, 'Shipping to London', 'Hello John, I am interested in purchasing the elephant sculpture. Do you ship to London, UK? What would be the shipping cost and time? Best regards, Michael', 'responded', '2024-03-17 14:15:00'),
(7, 10, 4, 'Custom color request', 'Dear Grace, I run a boutique in Madrid and I am interested in your Kikoy wraps. Do you offer custom colors? I would like to order 10 pieces. Thank you!', 'pending', '2024-03-19 09:45:00'),
(10, 11, 5, 'Bulk order inquiry', 'Hi Peter, I am interested in ordering 50 brass bracelets for my store in Sydney. Can you provide a bulk discount? What would be the total cost including shipping?', 'responded', '2024-03-16 16:20:00'),
(13, 12, 6, 'Gift wrapping service', 'Hello Sarah, I would like to purchase the decorative wall basket set as a gift. Do you offer gift wrapping services? The recipient lives in Berlin. Thanks!', 'pending', '2024-03-20 11:10:00'),
(16, 8, 7, 'Leather quality question', 'Hi David, I am considering your messenger bag for daily use. Can you tell me more about the leather quality and durability? Will it age well? Thank you!', 'pending', '2024-03-19 13:30:00'),
(2, 9, 2, 'Bowl set availability', 'Hello Maria, I love the ceramic bowl set! When will you have more in stock? I would like to order 2 sets for my restaurant. Best regards, Michael', 'responded', '2024-03-18 15:45:00'),
(5, 10, 3, 'Custom engraving', 'Dear John, can you add custom engraving to the wooden serving tray? I would like to have our family name engraved. What would be the additional cost?', 'pending', '2024-03-20 08:20:00');

-- Update some inquiries with responses
UPDATE inquiries SET 
    response = 'Thank you for your interest! Yes, I do ship to London. The shipping cost would be £15 and delivery takes 7-10 business days. The sculpture is carefully packaged to ensure safe arrival. Please let me know if you would like to proceed with the order.',
    status = 'responded',
    responded_date = '2024-03-17 18:30:00'
WHERE inquiry_id = 2;

UPDATE inquiries SET 
    response = 'Hello! Thank you for your bulk order inquiry. For 50 bracelets, I can offer a 15% discount, bringing the total to $1,062.50. Shipping to Sydney would be an additional $45. The order would take 2-3 weeks to complete. Please confirm if you would like to proceed.',
    status = 'responded',
    responded_date = '2024-03-17 09:15:00'
WHERE inquiry_id = 4;

UPDATE inquiries SET 
    response = 'Hi Michael! Thank you for your interest in my ceramic bowls. I will have new stock ready by next week. For 2 sets for your restaurant, I can offer a 10% discount. The total would be $117 for both sets. Please let me know if this works for you.',
    status = 'responded',
    responded_date = '2024-03-18 20:10:00'
WHERE inquiry_id = 7;

-- Insert admin log entries
INSERT INTO admin_logs (admin_id, action, target_type, target_id, details, created_date) VALUES
(1, 'Database Seeded', 'user', NULL, 'Initial database seeding completed with sample artisans, buyers, products, and inquiries', NOW()),
(1, 'User Verification', 'user', 2, 'Verified artisan Maria Santos profile and products', '2024-03-01 16:00:00'),
(1, 'User Verification', 'user', 3, 'Verified artisan John Mwangi profile and products', '2024-03-02 16:30:00'),
(1, 'Product Review', 'product', 1, 'Approved traditional clay water pot listing', '2024-03-01 17:15:00'),
(1, 'Product Review', 'product', 4, 'Approved hand-carved elephant sculpture listing', '2024-03-02 18:00:00');

-- Update user last_login times to make data more realistic
UPDATE users SET last_login = '2024-03-20 14:30:00' WHERE user_id = 2;
UPDATE users SET last_login = '2024-03-20 11:45:00' WHERE user_id = 3;
UPDATE users SET last_login = '2024-03-19 16:20:00' WHERE user_id = 4;
UPDATE users SET last_login = '2024-03-20 09:15:00' WHERE user_id = 5;
UPDATE users SET last_login = '2024-03-19 13:40:00' WHERE user_id = 6;
UPDATE users SET last_login = '2024-03-20 10:30:00' WHERE user_id = 7;
UPDATE users SET last_login = '2024-03-20 15:10:00' WHERE user_id = 8;
UPDATE users SET last_login = '2024-03-19 12:25:00' WHERE user_id = 9;
UPDATE users SET last_login = '2024-03-20 08:50:00' WHERE user_id = 10;
UPDATE users SET last_login = '2024-03-19 17:35:00' WHERE user_id = 11;
UPDATE users SET last_login = '2024-03-20 13:20:00' WHERE user_id = 12;

-- Display summary
SELECT 'Database seeding completed successfully!' as Status;
SELECT COUNT(*) as 'Total Users' FROM users;
SELECT COUNT(*) as 'Total Artisans' FROM users WHERE role = 'artisan';
SELECT COUNT(*) as 'Total Buyers' FROM users WHERE role = 'buyer';
SELECT COUNT(*) as 'Total Products' FROM products;
SELECT COUNT(*) as 'Total Inquiries' FROM inquiries;
SELECT COUNT(*) as 'Total Categories' FROM categories;
