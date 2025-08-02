# CraftConnect

## Overview

CraftConnect is a web-based marketplace designed to empower rural artisans by providing a simple, mobile-friendly platform to connect with a global audience of buyers. The project aims to address challenges like digital literacy and access to markets, promoting economic growth and sustainable livelihoods (aligned with SDG 8).

## Core Features

- **Dual User Roles**: Separate registration, login, and dashboard experiences for Artisans and Buyers.
- **Product Management (Artisan)**: Artisans can create, view, update, and delete their product listings through an intuitive modal interface.
- **Product Browsing (Buyer)**: Buyers can browse all products in a responsive grid, filter by name or description, view detailed product information, and send inquiries directly to artisans.
- **Admin Panel**: A secure dashboard for administrators to manage all users (both buyers and artisans), with full CRUD (Create, Read, Update, Delete) capabilities.
- **Session Persistence**: Users remain logged in even after refreshing the page.

## Technology Stack

- **Frontend**: HTML5, CSS3, vanilla JavaScript (ES6+)
- **Backend**: PHP
- **Database**: MySQL / MariaDB
- **Environment**: XAMPP (Apache, MySQL, PHP)

## Local Setup Instructions

1.  **Install XAMPP**: Download and install the [XAMPP](https://www.apachefriends.org/index.html) stack, which includes Apache and MySQL.
2.  **Place Project Files**: Move the entire `craftconnect` project folder into the `htdocs` directory inside your XAMPP installation folder (e.g., `c:\xampp\htdocs\`).
3.  **Start Services**: Open the XAMPP Control Panel and start the **Apache** and **MySQL** modules.
4.  **Create the Database**:
    - Open your web browser and navigate to `http://localhost/phpmyadmin/`.
    - Click on the **Databases** tab.
    - In the "Create database" field, enter `craftconnect` and click **Create**.
5.  **Set up Database Tables**:
    - Navigate to `http://localhost/craftconnect/setup_database.php` in your browser. This will automatically create all the necessary tables.
6.  **Seed the Database (Optional)**:
    - To populate the platform with sample data for testing, navigate to `http://localhost/craftconnect/run_seed.php`.
7.  **Launch the Application**:
    - Navigate to `http://localhost/craftconnect/craftconnect.html` to start using the application.
