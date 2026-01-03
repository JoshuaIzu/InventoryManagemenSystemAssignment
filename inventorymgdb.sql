CREATE DATABASE inventoryssystem;

--select the database
USE inventoryssystem;

-- create table users
CREATE TABLE Users (
	id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'user') NOT NULL DEFAULT 'user',
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    phone_number VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- create table admin
CREATE TABLE Admin (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    role ENUM('super_admin', 'manager', 'editor') DEFAULT 'manager',
    FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
);

-- create table categories
CREATE TABLE Categories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT
);

-- create table items
CREATE TABLE Items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    size ENUM('small', 'medium', 'large') NOT NULL,
    category_id BIGINT,
    FOREIGN KEY (category_id) REFERENCES Categories(id) ON DELETE SET NULL,
    PRIMARY KEY (id)
);

-- create table orders
CREATE TABLE Orders (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT,
    order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled', 'on_hold', 'returned') DEFAULT 'pending',
    FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
);

-- create table ordered_items
CREATE TABLE Ordered_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT,
    item_id BIGINT,
    quantity INT NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    subtotal DECIMAL(10, 2),
    FOREIGN KEY (order_id) REFERENCES Orders(id) ON DELETE CASCADE,
    FOREIGN KEY (item_id) REFERENCES Items(id) ON DELETE SET NULL
);


SHOW TABLES;

-- Insert Categories;
INSERT INTO Categories 
(name, description)
VALUES 
('Electronics', 'Gadgets, Monitor, Laptops, and accessories'), 
('Furniture', 'Office and home furniture');

-- Insert items
INSERT into items
(name, price, size, category_id)
VALUES
('HP Monitor 24in', 85000.00, 'medium', 1),
('Ergonomic Chair', 45000.00, 'large', 2),
('Wireless Mouse', 5000.00, 'small', 1);

-- Insert Users
INSERT INTO Users 
(username, email, password, role, first_name, last_name, phone_number) 
VALUES 
('joshua_admin', 'joshua@company.com', 'hashed_pass_123', 'admin', 'Joshua', 'Uzuegbu', '08099998888');
User 2
INSERT INTO Users 
(username, email, password, role, first_name, last_name, phone_number) 
VALUES 
('nelly_cust', 'nelly@gmail.com', 'hashed_pass_456', 'user', 'Nelly', 'Okeke', '08011112222');
4. Create Admin Profile (Linking user Joshua)

--Insert Admin
INSERT INTO Admin 
(user_id, name, role) 
VALUES 
(1, 'Joshua Uzuegbu', 'super_admin');

-- Create an Order (Nelly buys items)
INSERT INTO Orders 
(user_id, status) 
VALUES 
(2, 'pending');

-- Add Items to the order
INSERT INTO Ordered_items 
(order_id, item_id, quantity, unit_price, subtotal) 
VALUES 
(1, 1, 1, 85000.00, 85000.00),
(1, 3, 2, 5000.00, 10000.00);

-- query records to join categories and items
SELECT 
    Items.name AS ItemName, 
    Items.price, 
    Categories.name AS Category
FROM Items
JOIN Categories ON Items.category_id = Categories.id;
Updating Orders for status for all eletronic to on_hold

UPDATE Orders
JOIN Ordered_items ON Orders.id = Ordered_items.order_id
JOIN items ON Ordered_items.item_id = items.id
JOIN Categories ON Items.category_id = Categories.id
SET Orders.status = "on_hold"
WHERE Categories.name = "Electronics";


-- deleting records from two or more entities
--  we are deleting a user, who also an admin by email
DELETE FROM Users 
WHERE email = 'joshua@company.com';

-- query records from multiple entities using joins
SELECT
	Orders.id AS OrderID,
    CONCAT(Users.first_name, '', Users.last_name) AS Customername,
    Orders.status AS OrderStatus,
    Items.name AS ItemName,
    Ordered_items.quantity,
    Ordered_items.unit_price,
    Ordered_items.subtotal
FROM Orders
JOIN Users ON Orders.user_id = Users.id
JOIN Ordered_items ON Orders.id = Ordered_items.order_id
JOIN Items ON Ordered_items.item_id = Items.id;