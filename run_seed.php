<?php
// Database Seed Runner for CraftConnect
error_reporting(E_ALL);
ini_set('display_errors', 1);

echo "<h2>CraftConnect Database Seed Runner</h2>";

try {
    // Connect to MySQL and select database
    $conn = new mysqli("localhost", "root", "", "craftconnect");
    
    if ($conn->connect_error) {
        throw new Exception("Connection failed: " . $conn->connect_error);
    }
    
    echo "<p>✅ Connected to CraftConnect database successfully</p>";
    
    // Check if database exists and has tables
    $result = $conn->query("SHOW TABLES");
    $tables = [];
    while ($row = $result->fetch_array()) {
        $tables[] = $row[0];
    }
    
    if (count($tables) < 4) {
        echo "<p style='color: orange;'>⚠️ Warning: Database seems incomplete. Please run setup_database.php first.</p>";
        echo "<p><a href='setup_database.php' style='background: #a68a64; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;'>Setup Database First</a></p>";
        exit;
    }
    
    echo "<p>✅ Database structure verified</p>";
    
    // Read and execute the seed SQL file
    $sql_file = file_get_contents(__DIR__ . '/seed_database.sql');
    
    if ($sql_file === false) {
        throw new Exception("Could not read seed_database.sql file");
    }
    
    echo "<p>✅ Seed file loaded successfully</p>";
    
    // Split SQL commands and execute each
    $sql_commands = explode(';', $sql_file);
    $executed_commands = 0;
    $success_count = 0;
    
    foreach ($sql_commands as $command) {
        $command = trim($command);
        if (!empty($command) && !preg_match('/^--/', $command)) {
            $executed_commands++;
            if ($conn->query($command) === TRUE) {
                $success_count++;
                
                // Show progress for important operations
                if (strpos($command, 'INSERT INTO users') !== false) {
                    echo "<p>✅ Added sample users</p>";
                } elseif (strpos($command, 'INSERT INTO products') !== false) {
                    echo "<p>✅ Added sample products</p>";
                } elseif (strpos($command, 'INSERT INTO inquiries') !== false) {
                    echo "<p>✅ Added sample inquiries</p>";
                } elseif (strpos($command, 'UPDATE inquiries') !== false) {
                    echo "<p>✅ Updated inquiry responses</p>";
                }
            } else {
                // Only show errors for important operations
                if (strpos($command, 'INSERT') !== false || strpos($command, 'UPDATE') !== false) {
                    echo "<p style='color: orange;'>⚠️ Warning: " . substr($command, 0, 50) . "... - " . $conn->error . "</p>";
                }
            }
        }
    }
    
    echo "<h3>🎉 Database seeding completed!</h3>";
    echo "<p><strong>Commands executed:</strong> $executed_commands</p>";
    echo "<p><strong>Successful operations:</strong> $success_count</p>";
    
    // Display summary statistics
    echo "<h3>📊 Database Summary:</h3>";
    
    $stats = [
        'Total Users' => $conn->query("SELECT COUNT(*) as count FROM users")->fetch_assoc()['count'],
        'Artisans' => $conn->query("SELECT COUNT(*) as count FROM users WHERE role = 'artisan'")->fetch_assoc()['count'],
        'Buyers' => $conn->query("SELECT COUNT(*) as count FROM users WHERE role = 'buyer'")->fetch_assoc()['count'],
        'Products' => $conn->query("SELECT COUNT(*) as count FROM products")->fetch_assoc()['count'],
        'Categories' => $conn->query("SELECT COUNT(*) as count FROM categories")->fetch_assoc()['count'],
        'Inquiries' => $conn->query("SELECT COUNT(*) as count FROM inquiries")->fetch_assoc()['count']
    ];
    
    foreach ($stats as $label => $count) {
        echo "<p><strong>$label:</strong> $count</p>";
    }
    
    echo "<h3>🧪 Test Accounts:</h3>";
    echo "<div style='background: #f9f9f9; padding: 15px; border-radius: 5px; margin: 10px 0;'>";
    echo "<h4>Sample Artisan Accounts:</h4>";
    echo "<p><strong>Maria Santos (Pottery):</strong> maria.santos@email.com / password</p>";
    echo "<p><strong>John Mwangi (Wood Crafts):</strong> john.mwangi@email.com / password</p>";
    echo "<p><strong>Grace Wanjiku (Textiles):</strong> grace.wanjiku@email.com / password</p>";
    echo "<h4>Sample Buyer Accounts:</h4>";
    echo "<p><strong>Emily Johnson:</strong> emily.johnson@email.com / password</p>";
    echo "<p><strong>Michael Chen:</strong> michael.chen@email.com / password</p>";
    echo "<h4>Admin Account:</h4>";
    echo "<p><strong>Admin:</strong> admin@craftconnect.com / password</p>";
    echo "</div>";
    
    echo "<h3>🚀 Ready to Test!</h3>";
    echo "<p><a href='craftconnect.html' style='background: #a68a64; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; font-size: 18px;'>Launch CraftConnect Platform</a></p>";
    echo "<p><a href='test_server.php' style='background: #8b6f47; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; margin-left: 10px;'>Test Server Status</a></p>";
    
} catch (Exception $e) {
    echo "<p style='color: red;'>❌ Error: " . $e->getMessage() . "</p>";
    echo "<p>Please ensure XAMPP is running and the database is properly set up.</p>";
} finally {
    if (isset($conn)) {
        $conn->close();
    }
}
?>

<style>
body {
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    max-width: 900px;
    margin: 50px auto;
    padding: 20px;
    background-color: #f5f0e1;
    color: #4a3c31;
    line-height: 1.6;
}

h2, h3 {
    color: #4a3c31;
    border-bottom: 2px solid #a68a64;
    padding-bottom: 10px;
}

h4 {
    color: #4a3c31;
    margin-top: 15px;
    margin-bottom: 5px;
}

p {
    margin: 8px 0;
    padding: 8px 12px;
    background: white;
    border-radius: 5px;
    border-left: 4px solid #a68a64;
}

.summary-box {
    background: #fff;
    border: 1px solid #ddd;
    border-radius: 8px;
    padding: 15px;
    margin: 15px 0;
}

a {
    display: inline-block;
    margin: 5px;
}
</style>
