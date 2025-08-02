<?php
// Database Setup Script for CraftConnect
error_reporting(E_ALL);
ini_set('display_errors', 1);

echo "<h2>CraftConnect Database Setup</h2>";

try {
    // Connect to MySQL (without selecting database first)
    $conn = new mysqli("localhost", "root", "");
    
    if ($conn->connect_error) {
        throw new Exception("Connection failed: " . $conn->connect_error);
    }
    
    echo "<p>✅ Connected to MySQL successfully</p>";
    
    // Read and execute the SQL file
    $sql_file = file_get_contents(__DIR__ . '/db.sql');
    
    if ($sql_file === false) {
        throw new Exception("Could not read db.sql file");
    }
    
    // Split SQL commands by semicolon and execute each
    $sql_commands = explode(';', $sql_file);
    
    foreach ($sql_commands as $command) {
        $command = trim($command);
        if (!empty($command)) {
            if ($conn->query($command) === TRUE) {
                echo "<p>✅ Executed: " . substr($command, 0, 50) . "...</p>";
            } else {
                // Don't fail on "database exists" errors
                if (strpos($conn->error, 'database exists') === false && 
                    strpos($conn->error, 'table exists') === false) {
                    echo "<p>⚠️ Warning: " . $conn->error . "</p>";
                }
            }
        }
    }
    
    echo "<h3>🎉 Database setup completed successfully!</h3>";
    echo "<p><a href='craftconnect.html' style='background: #a68a64; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;'>Launch CraftConnect Platform</a></p>";
    
} catch (Exception $e) {
    echo "<p style='color: red;'>❌ Error: " . $e->getMessage() . "</p>";
} finally {
    if (isset($conn)) {
        $conn->close();
    }
}
?>

<style>
body {
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    max-width: 800px;
    margin: 50px auto;
    padding: 20px;
    background-color: #f5f0e1;
    color: #4a3c31;
}
h2 {
    color: #4a3c31;
    border-bottom: 2px solid #a68a64;
    padding-bottom: 10px;
}
p {
    margin: 10px 0;
    padding: 8px;
    background: white;
    border-radius: 5px;
    border-left: 4px solid #a68a64;
}
</style>
