CREATE DATABASE craftconnect;
USE craftconnect;

-- Users table (enhanced)
CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('artisan', 'buyer', 'admin') NOT NULL,
    phone VARCHAR(20),
    location VARCHAR(100),
    bio TEXT,
    profile_image VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    registration_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP NULL
);

-- Categories table
CREATE TABLE categories (
    category_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    description TEXT,
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Products table
CREATE TABLE products (
    product_id INT AUTO_INCREMENT PRIMARY KEY,
    artisan_id INT NOT NULL,
    category_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    stock_quantity INT DEFAULT 0,
    main_image VARCHAR(255),
    additional_images JSON,
    materials VARCHAR(200),
    dimensions VARCHAR(100),
    weight VARCHAR(50),
    is_available BOOLEAN DEFAULT TRUE,
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (artisan_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories(category_id)
);

-- Inquiries/Messages table
CREATE TABLE inquiries (
    inquiry_id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    buyer_id INT NOT NULL,
    artisan_id INT NOT NULL,
    subject VARCHAR(100),
    message TEXT NOT NULL,
    response TEXT,
    status ENUM('pending', 'responded', 'closed') DEFAULT 'pending',
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    responded_date TIMESTAMP NULL,
    FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE,
    FOREIGN KEY (buyer_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (artisan_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- Admin logs table
CREATE TABLE admin_logs (
    log_id INT AUTO_INCREMENT PRIMARY KEY,
    admin_id INT NOT NULL,
    action VARCHAR(100) NOT NULL,
    target_type ENUM('user', 'product', 'inquiry', 'category') NOT NULL,
    target_id INT,
    details TEXT,
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (admin_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- Insert default categories

-- === Schema Optimizations 2025-07-31 ===
-- Ensure unique user emails and timestamps
ALTER TABLE users 
    ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    ADD UNIQUE KEY uq_users_email (email);

-- Category name should be unique
ALTER TABLE categories 
    ADD UNIQUE KEY uq_categories_name (name);

-- Product optimizations
ALTER TABLE products 
    MODIFY main_image VARCHAR(255) NULL,
    ADD INDEX idx_products_category (category_id);

-- Inquiries optimizations: make artisan_id nullable and auto-fill via trigger
ALTER TABLE inquiries 
    MODIFY artisan_id INT NULL;

-- Trigger to auto-fill artisan_id based on selected product
DROP TRIGGER IF EXISTS trg_set_artisan;
DELIMITER $$
CREATE TRIGGER trg_set_artisan
BEFORE INSERT ON inquiries
FOR EACH ROW
BEGIN
  IF NEW.artisan_id IS NULL THEN
    SET NEW.artisan_id = (SELECT artisan_id FROM products WHERE product_id = NEW.product_id);
  END IF;
END$$
DELIMITER ;

-- Indexes for analytics
ALTER TABLE users ADD INDEX idx_users_created_month (YEAR(created_at), MONTH(created_at));

INSERT INTO categories (name, description) VALUES
('Pottery & Ceramics', 'Handmade pottery, ceramics, and clay crafts'),
('Textiles & Fabrics', 'Woven fabrics, traditional clothing, and textile arts'),
('Wood Crafts', 'Carved wooden items, furniture, and decorative pieces'),
('Jewelry & Accessories', 'Handmade jewelry, beads, and fashion accessories'),
('Basketry & Weaving', 'Traditional baskets, mats, and woven items'),
('Metalwork', 'Handcrafted metal items, tools, and decorative pieces'),
('Leather Goods', 'Leather bags, shoes, and accessories'),
('Art & Paintings', 'Traditional paintings, drawings, and artistic works');

-- Create default admin user
INSERT INTO users (name, email, password, role) VALUES
('Admin', 'admin@craftconnect.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin');

-- Create indexes for better performance
CREATE INDEX idx_products_artisan ON products(artisan_id);
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_available ON products(is_available);
CREATE INDEX idx_inquiries_buyer ON inquiries(buyer_id);
CREATE INDEX idx_inquiries_artisan ON inquiries(artisan_id);
CREATE INDEX idx_inquiries_status ON inquiries(status);