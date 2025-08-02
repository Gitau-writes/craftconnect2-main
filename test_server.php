<?php
// Simple server test script
error_reporting(E_ALL);
ini_set('display_errors', 1);

echo "<h2>CraftConnect Server Test</h2>";

try {
    // Test database connection
    $conn = new mysqli("localhost", "root", "", "craftconnect");
    
    if ($conn->connect_error) {
        throw new Exception("Database connection failed: " . $conn->connect_error);
    }
    
    echo "<p>✅ Database connection successful</p>";
    
    // Test categories table
    $result = $conn->query("SELECT COUNT(*) as count FROM categories");
    if ($result) {
        $row = $result->fetch_assoc();
        echo "<p>✅ Categories table exists with " . $row['count'] . " records</p>";
    }
    
    // Test users table
    $result = $conn->query("SELECT COUNT(*) as count FROM users");
    if ($result) {
        $row = $result->fetch_assoc();
        echo "<p>✅ Users table exists with " . $row['count'] . " records</p>";
    }
    
    // Test products table
    $result = $conn->query("SELECT COUNT(*) as count FROM products");
    if ($result) {
        $row = $result->fetch_assoc();
        echo "<p>✅ Products table exists with " . $row['count'] . " records</p>";
    }
    
    echo "<h3>✅ Server is working correctly!</h3>";
    echo "<p><a href='craftconnect.html'>Go to CraftConnect Platform</a></p>";
    
} catch (Exception $e) {
    echo "<p style='color: red;'>❌ Error: " . $e->getMessage() . "</p>";
    echo "<p>Please run setup_database.php first to initialize the database.</p>";
}
?>

<style>
body {
    font-family: Arial, sans-serif;
    max-width: 600px;
    margin: 50px auto;
    padding: 20px;
    background-color: #f5f0e1;
}
h2 { color: #4a3c31; }
p { padding: 10px; background: white; border-radius: 5px; margin: 10px 0; }
</style>
