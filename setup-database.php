<?php
// Database setup script

// Database configuration
define('DB_HOST', '127.0.0.1');
define('DB_USER', 'root');
define('DB_PASS', '');

// Connect to MySQL without selecting a database
$conn = new mysqli(DB_HOST, DB_USER, DB_PASS);

// Check connection
if ($conn->connect_error) {
    die("<p style='color: red;'>Connection failed: " . $conn->connect_error . "</p>");
}

echo "<h1>Chordify Database Setup</h1>";
echo "<p style='color: green;'>✅ Connected to MySQL server</p>";

// Read and execute the SQL script
$sqlFile = 'scripts/create-login-database.sql';

if (file_exists($sqlFile)) {
    $sql = file_get_contents($sqlFile);
    
    // Split SQL commands by semicolon
    $commands = explode(';', $sql);
    
    // Execute each command
    foreach ($commands as $command) {
        $command = trim($command);
        if (!empty($command)) {
            if ($conn->query($command) === TRUE) {
                if (strpos($command, 'CREATE DATABASE') !== false) {
                    echo "<p style='color: green;'>✅ Database created successfully</p>";
                } else if (strpos($command, 'CREATE TABLE') !== false) {
                    echo "<p style='color: green;'>✅ Table created successfully</p>";
                } else if (strpos($command, 'INSERT') !== false) {
                    echo "<p style='color: green;'>✅ Default admin user created</p>";
                }
            } else {
                echo "<p style='color: orange;'>⚠️ Command execution warning: " . $conn->error . "</p>";
                echo "<pre>" . htmlspecialchars($command) . "</pre>";
            }
        }
    }
    
    echo "<div style='background: #d4edda; padding: 15px; border-radius: 5px; margin: 20px 0;'>";
    echo "<h3 style='color: #155724; margin-top: 0;'>✅ Database Setup Complete!</h3>";
    echo "<p style='color: #155724; margin-bottom: 0;'>The login database and table have been created successfully.</p>";
    echo "</div>";
    
    // Show table structure
    $conn->select_db('login');
    $result = $conn->query("DESCRIBE login");
    
    if ($result) {
        echo "<h3>Login Table Structure:</h3>";
        echo "<table border='1' style='border-collapse: collapse; margin: 10px 0;'>";
        echo "<tr style='background: #f0f0f0;'><th style='padding: 8px;'>Field</th><th style='padding: 8px;'>Type</th><th style='padding: 8px;'>Null</th><th style='padding: 8px;'>Key</th><th style='padding: 8px;'>Default</th></tr>";
        
        while ($row = $result->fetch_assoc()) {
            echo "<tr>";
            echo "<td style='padding: 8px;'>" . htmlspecialchars($row['Field']) . "</td>";
            echo "<td style='padding: 8px;'>" . htmlspecialchars($row['Type']) . "</td>";
            echo "<td style='padding: 8px;'>" . htmlspecialchars($row['Null']) . "</td>";
            echo "<td style='padding: 8px;'>" . htmlspecialchars($row['Key']) . "</td>";
            echo "<td style='padding: 8px;'>" . htmlspecialchars($row['Default']) . "</td>";
            echo "</tr>";
        }
        echo "</table>";
    }
    
} else {
    echo "<p style='color: red;'>❌ SQL file not found: $sqlFile</p>";
}

// Close connection
$conn->close();

echo "<div style='margin-top: 20px;'>";
echo "<a href='test-connection.php' style='background: #007bff; color: white; padding: 10px 15px; text-decoration: none; border-radius: 5px; margin-right: 10px;'>Test Database Connection</a>";
echo "<a href='signup.html' style='background: #28a745; color: white; padding: 10px 15px; text-decoration: none; border-radius: 5px; margin-right: 10px;'>Go to Signup Page</a>";
echo "<a href='login.html' style='background: #6c757d; color: white; padding: 10px 15px; text-decoration: none; border-radius: 5px;'>Go to Login Page</a>";
echo "</div>";
?>

<style>
    body {
        font-family: Arial, sans-serif;
        max-width: 800px;
        margin: 0 auto;
        padding: 20px;
    }
    h1, h3 {
        color: #333;
    }
    pre {
        background: #f8f9fa;
        padding: 10px;
        border-radius: 5px;
        overflow: auto;
    }
</style>