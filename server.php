<?php
session_start();
error_reporting(E_ALL);
ini_set('display_errors', 1);
header('Content-Type: application/json');

// Debug log function
function debug_log($message) {
    $log_file = __DIR__ . '/debug.log';
    $timestamp = date('Y-m-d H:i:s');
    file_put_contents($log_file, $timestamp . ' - ' . $message . PHP_EOL, FILE_APPEND);
}

try {
    // Check PHP version
    debug_log("PHP Version: " . phpversion());
    debug_log("Request URI: " . $_SERVER['REQUEST_URI']);
    debug_log("Request Method: " . $_SERVER['REQUEST_METHOD']);
    debug_log("Content-Type: " . $_SERVER['CONTENT_TYPE']);
    debug_log("Content-Length: " . $_SERVER['CONTENT_LENGTH']);
    debug_log("Raw POST Data: " . file_get_contents('php://input'));

    // Ensure we're getting POST data
    if (!isset($_POST) || !is_array($_POST)) {
        throw new Exception('POST data not properly received');
    }

    debug_log("POST Data: " . print_r($_POST, true));

    // Check if MySQLi extension is loaded
    if (!extension_loaded('mysqli')) {
        throw new Exception('MySQLi extension is not loaded');
    }

    // Check if session extension is loaded
    if (!extension_loaded('session')) {
        throw new Exception('Session extension is not loaded');
    }

    // Check if password_hash is available
    if (!function_exists('password_hash')) {
        throw new Exception('password_hash function is not available');
    }

    // Try to connect to database
    $conn = new mysqli("localhost", "root", "", "craftconnect");
    if ($conn->connect_error) {
        throw new Exception("Connection failed: " . $conn->connect_error);
    }

    debug_log("Database connection successful");

    // Process request
    $data = [];
    if ($_SERVER["REQUEST_METHOD"] == "POST") {
        // Handle JSON payload from makeRequest
        if (strpos($_SERVER['CONTENT_TYPE'], 'application/json') !== false) {
            $json_str = file_get_contents('php://input');
            $data = json_decode($json_str, true);
            if (json_last_error() !== JSON_ERROR_NONE) {
                throw new Exception('Invalid JSON received: ' . json_last_error_msg());
            }
        } else {
            // Fallback for traditional form posts if needed
            $data = $_POST;
        }
    }

    if (isset($data["action"])) {
        debug_log("Processing action: " . $data["action"]);
        
        $response = ["success" => false, "message" => "Unknown error"];
        
        // Security check for admin actions
        $admin_actions = ['admin_get_stats', 'admin_get_users', 'admin_get_user_registrations', 'admin_get_products_by_category', 'admin_update_user', 'admin_delete_user'];
        if (in_array($data["action"], $admin_actions)) {
            if (!isset($_SESSION['user']) || $_SESSION['user']['role'] !== 'admin') {
                $response = ['success' => false, 'message' => 'Unauthorized'];
                echo json_encode($response);
                exit;
            }
        }

        switch ($data["action"]) {
            case "register":
                debug_log("Processing registration");
                
                if (!isset($data["name"]) || !isset($data["email"]) || !isset($data["password"]) || !isset($data["role"])) {
                    $response["message"] = "Missing required fields";
                    break;
                }
                
                $name = $conn->real_escape_string($data["name"]);
                $email = $conn->real_escape_string($data["email"]);
                $password = password_hash($data["password"], PASSWORD_DEFAULT);
                $role = $conn->real_escape_string($data["role"]);

                debug_log("Attempting to insert user: " . $name . " (" . $email . ")");

                $stmt = $conn->prepare("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)");
                if ($stmt === false) {
                    throw new Exception("Prepare failed: " . $conn->error);
                }
                $stmt->bind_param("ssss", $name, $email, $password, $role);
                
                if ($stmt->execute()) {
                    debug_log("Registration successful");
                    $response = ["success" => true, "message" => "Registration successful"];
                } else {
                    throw new Exception("Execution failed: " . $stmt->error);
                }
                $stmt->close();
                break;

            case "login":
                debug_log("Processing login");
                
                if (!isset($data["email"]) || !isset($data["password"])) {
                    $response["message"] = "Missing required fields";
                    break;
                }
                
                $email = $conn->real_escape_string($data["email"]);
                $password = $data["password"];

                $stmt = $conn->prepare("SELECT * FROM users WHERE email = ? AND is_active = 1");
                if ($stmt === false) {
                    throw new Exception("Prepare failed: " . $conn->error);
                }
                $stmt->bind_param("s", $email);
                $stmt->execute();
                $result = $stmt->get_result();
                
                if ($result === false) {
                    throw new Exception("Query failed: " . $stmt->error);
                }
                
                $user = $result->fetch_assoc();
                
                if ($user && password_verify($password, $user["password"])) {
                    debug_log("Login successful");
                    
                    // Update last login
                    $update_stmt = $conn->prepare("UPDATE users SET last_login = NOW() WHERE user_id = ?");
                    $update_stmt->bind_param("i", $user["user_id"]);
                    $update_stmt->execute();
                    $update_stmt->close();
                    
                    $_SESSION["user"] = $user;
                    $response = ["success" => true, "user" => $user];
                } else {
                    debug_log("Login failed");
                    $response["message"] = "Invalid credentials";
                }
                $stmt->close();
                break;

            case "admin_get_stats":
                $stats = [];
                $result = $conn->query("SELECT COUNT(*) as count FROM users");
                $stats['totalUsers'] = $result->fetch_assoc()['count'];
                $result = $conn->query("SELECT COUNT(*) as count FROM products");
                $stats['totalProducts'] = $result->fetch_assoc()['count'];
                $result = $conn->query("SELECT COUNT(*) as count FROM inquiries");
                $stats['totalInquiries'] = $result->fetch_assoc()['count'];
                $response = ['success' => true, 'stats' => $stats];
                break;

            case "admin_get_users":
                $result = $conn->query("SELECT user_id, name, email, role, is_active FROM users ORDER BY user_id DESC");
                $users = [];
                while ($row = $result->fetch_assoc()) {
                    $users[] = $row;
                }
                $response = ['success' => true, 'users' => $users];
                break;

            case "admin_get_user_registrations":
                $days = isset($data['days']) ? (int)$data['days'] : 7;
                $stmt = $conn->prepare("SELECT DATE(registration_date) as registration_date, COUNT(*) as count FROM users WHERE registration_date >= CURDATE() - INTERVAL ? DAY GROUP BY DATE(registration_date) ORDER BY registration_date");
                $stmt->bind_param("i", $days);
                $stmt->execute();
                $result = $stmt->get_result();
                $data = [];
                while ($row = $result->fetch_assoc()) {
                    $data[] = $row;
                }
                $response = ['success' => true, 'data' => $data];
                break;

            case "admin_get_products_by_category":
                $result = $conn->query("SELECT c.name as category_name, COUNT(p.product_id) as product_count FROM categories c LEFT JOIN products p ON c.category_id = p.category_id GROUP BY c.category_id ORDER BY c.name");
                $data = [];
                while ($row = $result->fetch_assoc()) {
                    $data[] = $row;
                }
                $response = ['success' => true, 'data' => $data];
                break;

            case "admin_update_user":
                if (!isset($data['user_id'], $data['name'], $data['email'], $data['role'], $data['is_active'])) {
                    $response["message"] = "Missing required fields for update";
                    break;
                }
                $user_id = (int)$data['user_id'];
                $name = $conn->real_escape_string($data['name']);
                $email = $conn->real_escape_string($data['email']);
                $role = $conn->real_escape_string($data['role']);
                $is_active = (int)$data['is_active'];

                $stmt = $conn->prepare("UPDATE users SET name = ?, email = ?, role = ?, is_active = ? WHERE user_id = ?");
                $stmt->bind_param("sssii", $name, $email, $role, $is_active, $user_id);
                if ($stmt->execute()) {
                    $response = ['success' => true, 'message' => 'User updated successfully'];
                } else {
                    $response['message'] = 'Failed to update user: ' . $stmt->error;
                }
                $stmt->close();
                break;

            case "admin_delete_user":
                if (!isset($data['user_id'])) {
                    $response = ['success' => false, 'message' => 'Missing user ID'];
                    break;
                }
                $user_id = (int)$data['user_id'];

                // Safety check: don't let an admin delete themselves
                if (isset($_SESSION['user']) && $user_id === $_SESSION['user']['user_id']) {
                    $response = ['success' => false, 'message' => 'You cannot deactivate your own account.'];
                    break;
                }

                // Perform a soft delete by setting is_active to 0
                $stmt = $conn->prepare("UPDATE users SET is_active = 0 WHERE user_id = ?");
                if ($stmt) {
                    $stmt->bind_param("i", $user_id);
                    if ($stmt->execute()) {
                        if ($stmt->affected_rows > 0) {
                            $response = ['success' => true, 'message' => 'User deactivated successfully'];
                        } else {
                            $response = ['success' => false, 'message' => 'User not found or no changes made.'];
                        }
                    } else {
                        $response = ['success' => false, 'message' => 'Failed to deactivate user: ' . $stmt->error];
                    }
                    $stmt->close();
                } else {
                    $response = ['success' => false, 'message' => 'Database prepare error: ' . $conn->error];
                }
                break;

            case "logout":
                // Unset all of the session variables
                $_SESSION = array();

                // Destroy the session.
                session_destroy();

                $response = ['success' => true, 'message' => 'Logged out successfully'];
                break;

            case "check_session":
                if (isset($_SESSION['user'])) {
                    $response = ['success' => true, 'user' => $_SESSION['user']];
                } else {
                    $response = ['success' => false];
                }
                break;

            case "get_categories":
                debug_log("Fetching categories");
                
                $stmt = $conn->prepare("SELECT * FROM categories ORDER BY name");
                if ($stmt === false) {
                    throw new Exception("Prepare failed: " . $conn->error);
                }
                $stmt->execute();
                $result = $stmt->get_result();
                
                $categories = [];
                while ($row = $result->fetch_assoc()) {
                    $categories[] = $row;
                }
                
                $response = ["success" => true, "categories" => $categories];
                $stmt->close();
                break;

            case "add_product":
                debug_log("Adding product");
                
                if (!isset($data["artisan_id"]) || !isset($data["name"]) || !isset($data["price"]) || !isset($data["category_id"])) {
                    $response["message"] = "Missing required fields";
                    break;
                }
                
                $artisan_id = intval($data["artisan_id"]);
                $category_id = intval($data["category_id"]);
                $name = $conn->real_escape_string($data["name"]);
                $description = isset($data["description"]) ? $conn->real_escape_string($data["description"]) : "";
                $price = floatval($data["price"]);
                $stock_quantity = isset($data["stock_quantity"]) ? intval($data["stock_quantity"]) : 1;
                $materials = isset($data["materials"]) ? $conn->real_escape_string($data["materials"]) : "";
                $dimensions = isset($data["dimensions"]) ? $conn->real_escape_string($data["dimensions"]) : "";
                $weight = isset($data["weight"]) ? $conn->real_escape_string($data["weight"]) : "";
                
                $stmt = $conn->prepare("INSERT INTO products (artisan_id, category_id, name, description, price, stock_quantity, materials, dimensions, weight) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
                if ($stmt === false) {
                    throw new Exception("Prepare failed: " . $conn->error);
                }
                $stmt->bind_param("iissdisss", $artisan_id, $category_id, $name, $description, $price, $stock_quantity, $materials, $dimensions, $weight);
                
                if ($stmt->execute()) {
                    debug_log("Product added successfully");
                    $product_id = $conn->insert_id;
                    $response = ["success" => true, "message" => "Product added successfully", "product_id" => $product_id];
                } else {
                    throw new Exception("Execution failed: " . $stmt->error);
                }
                $stmt->close();
                break;

            case "get_products":
                debug_log("Fetching products");
                
                $where_clause = "WHERE p.is_available = 1";
                $params = [];
                $types = "";
                
                if (isset($data["artisan_id"])) {
                    $where_clause .= " AND p.artisan_id = ?";
                    $params[] = intval($data["artisan_id"]);
                    $types .= "i";
                }
                
                if (isset($data["category_id"])) {
                    $where_clause .= " AND p.category_id = ?";
                    $params[] = intval($data["category_id"]);
                    $types .= "i";
                }
                
                if (isset($data["search"])) {
                    $where_clause .= " AND (p.name LIKE ? OR p.description LIKE ?)";
                    $search_term = "%" . $data["search"] . "%";
                    $params[] = $search_term;
                    $params[] = $search_term;
                    $types .= "ss";
                }
                
                $sql = "SELECT p.*, u.name as artisan_name, c.name as category_name 
                        FROM products p 
                        JOIN users u ON p.artisan_id = u.user_id 
                        JOIN categories c ON p.category_id = c.category_id 
                        $where_clause 
                        ORDER BY p.created_date DESC";
                
                $stmt = $conn->prepare($sql);
                if ($stmt === false) {
                    throw new Exception("Prepare failed: " . $conn->error);
                }
                
                if (!empty($params)) {
                    $stmt->bind_param($types, ...$params);
                }
                
                $stmt->execute();
                $result = $stmt->get_result();
                
                $products = [];
                while ($row = $result->fetch_assoc()) {
                    $products[] = $row;
                }
                
                $response = ["success" => true, "products" => $products];
                $stmt->close();
                break;

            case "get_artisan_products":
                if (!isset($_SESSION['user']) || $_SESSION['user']['role'] !== 'artisan') {
                    $response = ['success' => false, 'message' => 'Unauthorized'];
                    break;
                }
                $artisan_id = $_SESSION['user']['user_id'];
                $stmt = $conn->prepare("SELECT p.*, c.name as category_name FROM products p JOIN categories c ON p.category_id = c.category_id WHERE p.artisan_id = ? ORDER BY p.created_date DESC");
                $stmt->bind_param("i", $artisan_id);
                $stmt->execute();
                $result = $stmt->get_result();
                $products = [];
                while ($row = $result->fetch_assoc()) {
                    $products[] = $row;
                }
                $response = ['success' => true, 'products' => $products];
                $stmt->close();
                break;

            case "update_product":
                if (!isset($_SESSION['user']) || $_SESSION['user']['role'] !== 'artisan' || !isset($data['product_id'])) {
                    $response = ['success' => false, 'message' => 'Unauthorized or missing product ID.'];
                    break;
                }
                $product_id = intval($data['product_id']);
                $artisan_id = $_SESSION['user']['user_id'];

                // Verify ownership
                $verify_stmt = $conn->prepare("SELECT artisan_id FROM products WHERE product_id = ?");
                $verify_stmt->bind_param("i", $product_id);
                $verify_stmt->execute();
                $product_owner = $verify_stmt->get_result()->fetch_assoc();
                $verify_stmt->close();

                if (!$product_owner || $product_owner['artisan_id'] != $artisan_id) {
                    $response = ['success' => false, 'message' => 'Permission denied.'];
                    break;
                }

                // Proceed with update
                $name = $conn->real_escape_string($data["name"]);
                $description = $conn->real_escape_string($data["description"]);
                $price = floatval($data["price"]);
                $category_id = intval($data["category_id"]);
                $stock_quantity = intval($data["stock_quantity"]);
                $is_available = intval($data["is_available"]);

                $stmt = $conn->prepare("UPDATE products SET name = ?, description = ?, price = ?, category_id = ?, stock_quantity = ?, is_available = ? WHERE product_id = ?");
                $stmt->bind_param("ssdiisi", $name, $description, $price, $category_id, $stock_quantity, $is_available, $product_id);
                
                if ($stmt->execute()) {
                    $response = ["success" => true, "message" => "Product updated successfully"];
                } else {
                    $response = ["success" => false, "message" => "Failed to update product: " . $stmt->error];
                }
                $stmt->close();
                break;

            case "delete_product":
                if (!isset($_SESSION['user']) || $_SESSION['user']['role'] !== 'artisan' || !isset($data['product_id'])) {
                    $response = ['success' => false, 'message' => 'Unauthorized or missing product ID.'];
                    break;
                }
                $product_id = intval($data['product_id']);
                $artisan_id = $_SESSION['user']['user_id'];

                // Verify ownership and perform soft delete
                $stmt = $conn->prepare("UPDATE products SET is_available = 0 WHERE product_id = ? AND artisan_id = ?");
                $stmt->bind_param("ii", $product_id, $artisan_id);
                if ($stmt->execute()) {
                    if ($stmt->affected_rows > 0) {
                        $response = ['success' => true, 'message' => 'Product deactivated successfully.'];
                    } else {
                        $response = ['success' => false, 'message' => 'Product not found or you do not have permission.'];
                    }
                } else {
                    $response = ['success' => false, 'message' => 'Failed to deactivate product: ' . $stmt->error];
                }
                $stmt->close();
                break;

            case "send_inquiry":
                debug_log("Sending inquiry");
                
                if (!isset($data["product_id"]) || !isset($data["buyer_id"]) || !isset($data["message"])) {
                    $response["message"] = "Missing required fields";
                    break;
                }
                
                $product_id = intval($data["product_id"]);
                $buyer_id = intval($data["buyer_id"]);
                $message = $conn->real_escape_string($data["message"]);
                $subject = isset($data["subject"]) ? $conn->real_escape_string($data["subject"]) : "Product Inquiry";
                
                // Get artisan_id from product
                $product_stmt = $conn->prepare("SELECT artisan_id FROM products WHERE product_id = ?");
                $product_stmt->bind_param("i", $product_id);
                $product_stmt->execute();
                $product_result = $product_stmt->get_result();
                $product = $product_result->fetch_assoc();
                $product_stmt->close();
                
                if (!$product) {
                    $response["message"] = "Product not found";
                    break;
                }
                $artisan_id = $product['artisan_id'];

                $stmt = $conn->prepare("INSERT INTO inquiries (product_id, buyer_id, artisan_id, subject, message) VALUES (?, ?, ?, ?, ?)");
                if ($stmt === false) {
                    throw new Exception("Prepare failed: " . $conn->error);
                }
                $stmt->bind_param("iiiss", $product_id, $buyer_id, $artisan_id, $subject, $message);
                
                if ($stmt->execute()) {
                    debug_log("Inquiry sent successfully");
                    $response = ["success" => true, "message" => "Inquiry sent successfully"];
                } else {
                    throw new Exception("Execution failed: " . $stmt->error);
                }
                $stmt->close();
                break;

            case "get_all_products":
                debug_log("Fetching all products for buyer view");
                
                $sql = "SELECT p.*, c.name as category_name, u.name as artisan_name 
                        FROM products p 
                        JOIN categories c ON p.category_id = c.category_id 
                        JOIN users u ON p.artisan_id = u.user_id 
                        WHERE p.is_available = 1 
                        ORDER BY p.created_date DESC";
                
                $result = $conn->query($sql);
                if ($result === false) {
                    throw new Exception("Query failed: " . $conn->error);
                }
                
                $products = [];
                while ($row = $result->fetch_assoc()) {
                    $products[] = $row;
                }
                
                $response = ["success" => true, "products" => $products];
                break;

            case "get_inquiries":
                debug_log("Fetching inquiries");
                
                if (!isset($data["user_id"]) || !isset($data["user_role"])) {
                    $response["message"] = "Missing required fields";
                    break;
                }
                
                $user_id = intval($data["user_id"]);
                $user_role = $data["user_role"];
                
                if ($user_role === "artisan") {
                    $sql = "SELECT i.*, p.name as product_name, u.name as buyer_name 
                            FROM inquiries i 
                            JOIN products p ON i.product_id = p.product_id 
                            JOIN users u ON i.buyer_id = u.user_id 
                            WHERE i.artisan_id = ? 
                            ORDER BY i.created_date DESC";
                } else {
                    $sql = "SELECT i.*, p.name as product_name, u.name as artisan_name 
                            FROM inquiries i 
                            JOIN products p ON i.product_id = p.product_id 
                            JOIN users u ON i.artisan_id = u.user_id 
                            WHERE i.buyer_id = ? 
                            ORDER BY i.created_date DESC";
                }
                
                $stmt = $conn->prepare($sql);
                if ($stmt === false) {
                    throw new Exception("Prepare failed: " . $conn->error);
                }
                $stmt->bind_param("i", $user_id);
                $stmt->execute();
                $result = $stmt->get_result();
                
                $inquiries = [];
                while ($row = $result->fetch_assoc()) {
                    $inquiries[] = $row;
                }
                
                $response = ["success" => true, "inquiries" => $inquiries];
                $stmt->close();
                break;
        }
        
        // Add debug info to response
        $response['debug'] = [
            'php_version' => phpversion(),
            'mysqli_version' => mysqli_get_client_version(),
            'post_data' => $data,
            'request_method' => $_SERVER['REQUEST_METHOD']
        ];
        
        echo json_encode($response);
    } else {
        throw new Exception("Invalid request method or missing action parameter");
    }
} catch (Exception $e) {
    http_response_code(500);
    debug_log("Error: " . $e->getMessage());
    debug_log("Error Type: " . get_class($e));
    debug_log("Error File: " . $e->getFile());
    debug_log("Error Line: " . $e->getLine());
    
    echo json_encode([
        "success" => false, 
        "message" => $e->getMessage(),
        "error_type" => get_class($e),
        "file" => $e->getFile(),
        "line" => $e->getLine(),
        "debug" => [
            'php_version' => phpversion(),
            'mysqli_version' => mysqli_get_client_version(),
            'request_uri' => $_SERVER['REQUEST_URI'],
            'request_method' => $_SERVER['REQUEST_METHOD'],
            'content_type' => $_SERVER['CONTENT_TYPE'],
            'content_length' => $_SERVER['CONTENT_LENGTH'],
            'raw_post_data' => file_get_contents('php://input')
        ]
    ]);
} finally {
    if (isset($conn) && $conn instanceof mysqli) {
        $conn->close();
    }
}
?>