-- Campus Kart MySQL Database Schema
-- Engine: InnoDB | Charset: utf8mb4

CREATE DATABASE IF NOT EXISTS campus_kart
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE campus_kart;

-- 1. Users
CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(191) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  college VARCHAR(191) NOT NULL DEFAULT 'Atharva University, Mumbai',
  degree VARCHAR(120) NOT NULL,
  academic_year VARCHAR(80) NOT NULL,
  role ENUM('student', 'admin') NOT NULL DEFAULT 'student',
  student_verified BOOLEAN NOT NULL DEFAULT FALSE,
  verification_status ENUM('not-submitted', 'pending', 'approved', 'rejected') NOT NULL DEFAULT 'not-submitted',
  saved_addresses JSON NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_role (role),
  INDEX idx_users_verification (verification_status)
) ENGINE=InnoDB;

-- 2. Categories
CREATE TABLE IF NOT EXISTS categories (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(80) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  short_description TEXT NOT NULL,
  bg_color VARCHAR(20) NOT NULL DEFAULT '#F5EFE6',
  icon_name VARCHAR(60) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 3. Products
CREATE TABLE IF NOT EXISTS products (
  id VARCHAR(120) PRIMARY KEY,
  seller_id BIGINT UNSIGNED NOT NULL,
  category_slug VARCHAR(80) NOT NULL,
  name VARCHAR(191) NOT NULL,
  brand VARCHAR(120) NOT NULL DEFAULT 'Generic',
  price DECIMAL(10, 2) NOT NULL CHECK (price >= 0),
  original_price DECIMAL(10, 2) NULL CHECK (original_price IS NULL OR original_price >= 0),
  product_condition ENUM('Like New', 'Good', 'Fair', 'Refurbished') NOT NULL DEFAULT 'Good',
  stock INT UNSIGNED NOT NULL DEFAULT 1,
  rating DECIMAL(3, 2) NOT NULL DEFAULT 4.80,
  images JSON NOT NULL,
  description TEXT NOT NULL,
  usage_duration VARCHAR(120) NULL,
  defects TEXT NOT NULL,
  functional_status VARCHAR(255) NOT NULL DEFAULT 'Tested by seller prior to listing.',
  accessories_included VARCHAR(255) NOT NULL DEFAULT 'Item as pictured.',
  warranty_info VARCHAR(255) NULL,
  refurbishment_details TEXT NULL,
  specifications JSON NOT NULL,
  campus_location VARCHAR(191) NOT NULL,
  pickup_options JSON NOT NULL,
  tags JSON NOT NULL,
  recommended_degrees JSON NULL,
  availability ENUM('Available', 'Reserved', 'Sold', 'Out of Stock') NOT NULL DEFAULT 'Available',
  section_tag ENUM('trending', 'recently-listed', 'featured') NOT NULL DEFAULT 'recently-listed',
  sales_count INT UNSIGNED NOT NULL DEFAULT 0,
  cart_add_count INT UNSIGNED NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_products_seller FOREIGN KEY (seller_id) REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_products_category FOREIGN KEY (category_slug) REFERENCES categories(slug) ON DELETE RESTRICT ON UPDATE CASCADE,
  INDEX idx_products_category (category_slug),
  INDEX idx_products_seller (seller_id),
  INDEX idx_products_availability (availability),
  INDEX idx_products_created_at (created_at),
  INDEX idx_products_price (price)
) ENGINE=InnoDB;

-- 4. Cart
CREATE TABLE IF NOT EXISTS carts (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL UNIQUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_carts_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- 5. Cart Items
CREATE TABLE IF NOT EXISTS cart_items (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  cart_id BIGINT UNSIGNED NOT NULL,
  product_id VARCHAR(120) NOT NULL,
  quantity INT UNSIGNED NOT NULL DEFAULT 1 CHECK (quantity >= 1),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_cart_items_cart FOREIGN KEY (cart_id) REFERENCES carts(id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_cart_items_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE ON UPDATE CASCADE,
  UNIQUE KEY uq_cart_product (cart_id, product_id),
  INDEX idx_cart_items_product (product_id)
) ENGINE=InnoDB;

-- 6. Orders
CREATE TABLE IF NOT EXISTS orders (
  id VARCHAR(40) PRIMARY KEY,
  buyer_id BIGINT UNSIGNED NOT NULL,
  subtotal DECIMAL(10, 2) NOT NULL CHECK (subtotal >= 0),
  delivery_charge DECIMAL(10, 2) NOT NULL DEFAULT 0.00 CHECK (delivery_charge >= 0),
  total DECIMAL(10, 2) NOT NULL CHECK (total >= 0),
  delivery_method ENUM('campus-pickup', 'hostel-delivery') NOT NULL DEFAULT 'campus-pickup',
  pickup_spot VARCHAR(191) NULL,
  shipping_address JSON NULL,
  payment_method ENUM('upi-demo', 'card-demo', 'cash-on-pickup') NOT NULL DEFAULT 'upi-demo',
  status ENUM('Order Placed', 'Confirmed', 'Ready for Pickup / Shipped', 'Delivered') NOT NULL DEFAULT 'Order Placed',
  payment_note VARCHAR(255) NOT NULL DEFAULT 'Campus Kart order recorded.',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_orders_buyer FOREIGN KEY (buyer_id) REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE,
  INDEX idx_orders_buyer (buyer_id),
  INDEX idx_orders_status (status),
  INDEX idx_orders_created_at (created_at)
) ENGINE=InnoDB;

-- 7. Order Items
CREATE TABLE IF NOT EXISTS order_items (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id VARCHAR(40) NOT NULL,
  product_id VARCHAR(120) NOT NULL,
  seller_id BIGINT UNSIGNED NOT NULL,
  product_name VARCHAR(191) NOT NULL,
  unit_price DECIMAL(10, 2) NOT NULL CHECK (unit_price >= 0),
  quantity INT UNSIGNED NOT NULL CHECK (quantity >= 1),
  image_url TEXT NOT NULL,
  product_condition ENUM('Like New', 'Good', 'Fair', 'Refurbished') NOT NULL,
  seller_location VARCHAR(191) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_order_items_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_order_items_seller FOREIGN KEY (seller_id) REFERENCES users(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  INDEX idx_order_items_order (order_id),
  INDEX idx_order_items_seller (seller_id),
  INDEX idx_order_items_product (product_id)
) ENGINE=InnoDB;

-- 8. Wishlist
CREATE TABLE IF NOT EXISTS wishlist (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  product_id VARCHAR(120) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_wishlist_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_wishlist_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE ON UPDATE CASCADE,
  UNIQUE KEY uq_wishlist_user_product (user_id, product_id),
  INDEX idx_wishlist_user (user_id)
) ENGINE=InnoDB;

-- 9. Conversations
CREATE TABLE IF NOT EXISTS conversations (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  product_id VARCHAR(120) NOT NULL,
  buyer_id BIGINT UNSIGNED NOT NULL,
  seller_id BIGINT UNSIGNED NOT NULL,
  is_blocked BOOLEAN NOT NULL DEFAULT FALSE,
  is_reported BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_conversations_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_conversations_buyer FOREIGN KEY (buyer_id) REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_conversations_seller FOREIGN KEY (seller_id) REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE,
  UNIQUE KEY uq_conversation_product_buyer (product_id, buyer_id),
  INDEX idx_conversations_buyer (buyer_id),
  INDEX idx_conversations_seller (seller_id)
) ENGINE=InnoDB;

-- 10. Messages
CREATE TABLE IF NOT EXISTS messages (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  conversation_id BIGINT UNSIGNED NOT NULL,
  sender_id BIGINT UNSIGNED NOT NULL,
  body TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_messages_conversation FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_messages_sender FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE,
  INDEX idx_messages_conversation_created (conversation_id, created_at)
) ENGINE=InnoDB;

-- 11. Student Verification Requests
CREATE TABLE IF NOT EXISTS verification_requests (
  id VARCHAR(60) PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  college VARCHAR(191) NOT NULL,
  degree VARCHAR(120) NOT NULL,
  academic_year VARCHAR(80) NOT NULL,
  document_name VARCHAR(255) NOT NULL,
  document_path VARCHAR(255) NULL,
  status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  admin_note VARCHAR(255) NULL,
  submitted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  reviewed_at TIMESTAMP NULL,
  CONSTRAINT fk_verifications_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE,
  INDEX idx_verifications_user (user_id),
  INDEX idx_verifications_status (status)
) ENGINE=InnoDB;

-- Seed default categories matching frontend categories.ts
INSERT IGNORE INTO categories (slug, name, short_description, bg_color, icon_name) VALUES
  ('cameras', 'Cameras', '35mm film cameras, instant shooters, lenses & camera straps from campus photo clubs.', '#F5EFE6', 'Camera'),
  ('electronics-tech', 'Electronics & Tech', 'Mechanical keyboards, chargers, adapters, earbuds & study-ready tech accessories.', '#F2EBE0', 'Laptop'),
  ('vinyl-audio', 'Vinyl & Audio', 'Portable turntables, studio headphones, speakers & acoustic gear for dorm listening.', '#EFE7DC', 'Disc3'),
  ('notebooks-books', 'Notebooks & Books', 'Engineering & management textbooks, dot-grid journals, reference guides & stationery.', '#F5EFE6', 'BookOpen'),
  ('dorm-finds', 'Dorm Finds', 'Warm brass desk lamps, pour-over kettles, organizers & cozy hostel room upgrades.', '#F2EBE0', 'Lamp'),
  ('totes-bags', 'Totes & Bags', 'Heavyweight canvas study totes, padded laptop daypacks & messenger bags.', '#EFE7DC', 'ShoppingBag'),
  ('watches-accessories', 'Watches & Accessories', 'Analog & digital watches, jewellery (rings, necklaces, bracelets), sunglasses & everyday carry.', '#F5EFE6', 'Watch'),
  ('college-essentials', 'College Essentials', 'Footwear (shoes, sneakers, sandals), scientific calculators, study timers & daily semester must-haves.', '#F2EBE0', 'Calculator'),
  ('sports-fitness', 'Sports & Fitness', 'Badminton rackets, footballs, table tennis sets, cricket bats, yoga mats & dorm fitness gear.', '#EFE7DC', 'Dumbbell');
