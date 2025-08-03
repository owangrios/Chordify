<?php
require_once 'config/database.php';

echo "<h2>🔌 Chordify Database Connection Test</h2>";
echo "<hr>";

try {
    // Test the connection directly
    $conn = connectDB();
    
    if ($conn) {
        echo "<p style='color: green; font-size: 18px;'>✅ <strong>Database connection successful!</strong></p>";
        echo "<p>📊 Connected to database: <strong>" . DB_NAME . "</strong></p>";
        
        // Check if login table exists
        $result = $conn->query("SHOW TABLES LIKE 'login'");
        if ($result && $result->num_rows > 0) {
            echo "<p style='color: green;'>✅ Login table found!</p>";
            
            // Show table structure
            $structure = $conn->query("DESCRIBE login");
            if ($structure) {
                echo "<h3>📋 Table Structure:</h3>";
                echo "<table border='1' style='border-collapse: collapse; margin: 10px 0;'>";
                echo "<tr style='background: #f0f0f0;'><th style='padding: 8px;'>Field</th><th style='padding: 8px;'>Type</th><th style='padding: 8px;'>Key</th></tr>";
                
                while ($row = $structure->fetch_assoc()) {
                    echo "<tr>";
                    echo "<td style='padding: 8px;'>" . htmlspecialchars($row['Field']) . "</td>";
                    echo "<td style='padding: 8px;'>" . htmlspecialchars($row['Type']) . "</td>";
                    echo "<td style='padding: 8px;'>" . htmlspecialchars($row['Key']) . "</td>";
                    echo "</tr>";
                }
                echo "</table>";
            }
            
            // Count existing users
            $userResult = $conn->query("SELECT COUNT(*) as count FROM login");
            if ($userResult) {
                $userCount = $userResult->fetch_assoc();
                echo "<p>👥 Current users in database: <strong>" . $userCount['count'] . "</strong></p>";
            }
            
            echo "<br><div style='background: #d4edda; padding: 15px; border-radius: 5px; border-left: 4px solid #28a745;'>";
            echo "<h3 style='margin-top: 0; color: #155724;'>🚀 All Systems Ready!</h3>";
            echo "<p style='color: #155724; margin-bottom: 0;'>Your Chordify website is now connected to the database and ready to use!</p>";
            echo "</div>";
            
        } else {
            echo "<p style='color: red;'>❌ Login table not found!</p>";
            echo "<p>Please make sure your database has a 'login' table.</p>";
        }
        
        closeDB($conn);
        
    } else {
        echo "<p style='color: red;'>❌ Failed to connect to database</p>";
    }
    
} catch (Exception $e) {
    echo "<p style='color: red;'>❌ <strong>Connection Error:</strong> " . htmlspecialchars($e->getMessage()) . "</p>";
    echo "<p>Please check your database configuration in config/database.php</p>";
}

echo "<br><hr>";
echo "<h3>🔧 Next Steps:</h3>";
echo "<div style='margin: 20px 0;'>";
echo "<a href='signup.html' style='background: #d2bf55; color: black; padding: 12px 24px; text-decoration: none; border-radius: 5px; margin-right: 10px; display: inline-block;'>🆕 Test Signup Form</a>";
echo "<a href='login.html' style='background: #333; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;'>🔑 Test Login Form</a>";
echo "</div>";

echo "<div style='background: #f8f9fa; padding: 15px; border-radius: 5px; margin-top: 20px;'>";
echo "<h4>📝 Database Configuration:</h4>";
echo "<ul>";
echo "<li><strong>Host:</strong> " . DB_HOST . "</li>";
echo "<li><strong>Database:</strong> " . DB_NAME . "</li>";
echo "<li><strong>User:</strong> " . DB_USER . "</li>";
echo "</ul>";
echo "</div>";
?>
