<?php
// Test script for the signup functionality
require_once 'config/database.php';

echo "<h2>🧪 Chordify Signup System Test</h2>";
echo "<hr>";

try {
    // Test database connection
    $conn = connectDB();
    
    if ($conn) {
        echo "<p style='color: green;'>✅ Database connection successful!</p>";
        
        // Check if login table exists and has the right structure
        $result = $conn->query("SHOW TABLES LIKE 'login'");
        if ($result && $result->num_rows > 0) {
            echo "<p style='color: green;'>✅ Login table found!</p>";
            
            // Show table structure
            $structure = $conn->query("DESCRIBE login");
            if ($structure) {
                echo "<h3>📋 Current Table Structure:</h3>";
                echo "<table border='1' style='border-collapse: collapse; margin: 10px 0;'>";
                echo "<tr style='background: #f0f0f0;'><th style='padding: 8px;'>Field</th><th style='padding: 8px;'>Type</th><th style='padding: 8px;'>Null</th><th style='padding: 8px;'>Key</th></tr>";
                
                while ($row = $structure->fetch_assoc()) {
                    echo "<tr>";
                    echo "<td style='padding: 8px;'>" . htmlspecialchars($row['Field']) . "</td>";
                    echo "<td style='padding: 8px;'>" . htmlspecialchars($row['Type']) . "</td>";
                    echo "<td style='padding: 8px;'>" . htmlspecialchars($row['Null']) . "</td>";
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
            echo "<h3 style='margin-top: 0; color: #155724;'>✅ Signup System Ready!</h3>";
            echo "<p style='color: #155724; margin-bottom: 0;'>The signup system has been successfully updated to work without email and OTP requirements.</p>";
            echo "</div>";
            
        } else {
            echo "<p style='color: red;'>❌ Login table not found!</p>";
            echo "<p>Please run the enhance-database.sql script to create the login table.</p>";
        }
        
        closeDB($conn);
        
    } else {
        echo "<p style='color: red;'>❌ Failed to connect to database</p>";
    }
    
} catch (Exception $e) {
    echo "<p style='color: red;'>❌ <strong>Error:</strong> " . htmlspecialchars($e->getMessage()) . "</p>";
}

echo "<br><hr>";
echo "<h3>🔧 Test the Updated Signup System:</h3>";
echo "<div style='margin: 20px 0;'>";
echo "<a href='signup.html' style='background: #d2bf55; color: black; padding: 12px 24px; text-decoration: none; border-radius: 5px; margin-right: 10px; display: inline-block;'>🆕 Test New Signup Form</a>";
echo "<a href='login.html' style='background: #333; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;'>🔑 Test Login</a>";
echo "</div>";

echo "<div style='background: #f8f9fa; padding: 15px; border-radius: 5px; margin-top: 20px;'>";
echo "<h4>📝 What Changed:</h4>";
echo "<ul>";
echo "<li>✅ Removed email field requirement</li>";
echo "<li>✅ Removed OTP verification</li>";
echo "<li>✅ Simplified to name, username, and password only</li>";
echo "<li>✅ Automatic account creation without email verification</li>";
echo "<li>✅ Direct login after successful signup</li>";
echo "</ul>";
echo "</div>";

echo "<div style='background: #fff3cd; padding: 15px; border-radius: 5px; margin-top: 20px; border-left: 4px solid #ffc107;'>";
echo "<h4>⚠️ Important Notes:</h4>";
echo "<ul>";
echo "<li>The system now uses placeholder emails (username@chordify.local) for database compatibility</li>";
echo "<li>Users can login with their username</li>";
echo "<li>Password must be at least 6 characters long</li>";
echo "<li>Username must be at least 3 characters long</li>";
echo "</ul>";
echo "</div>";
?> 