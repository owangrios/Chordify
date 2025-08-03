<?php
// Admin setup script

// Database configuration
require_once '../config/database.php';

// Connect to database
$conn = connectDB();

// Check connection
if ($conn->connect_error) {
    die("<p style='color: red;'>Connection failed: " . $conn->connect_error . "</p>");
}

echo "<h1>Chordify Admin Setup</h1>";
echo "<p style='color: green;'>✅ Connected to database</p>";

// Process form submission
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Get form data
    $username = isset($_POST['username']) ? trim($_POST['username']) : '';
    $action = isset($_POST['action']) ? $_POST['action'] : '';
    
    if (!empty($username)) {
        // Check if user exists
        $stmt = $conn->prepare("SELECT id, username, role FROM login WHERE username = ?");
        $stmt->bind_param("s", $username);
        $stmt->execute();
        $result = $stmt->get_result();
        
        if ($result->num_rows > 0) {
            $user = $result->fetch_assoc();
            
            // Update user role
            if ($action === 'grant') {
                $updateStmt = $conn->prepare("UPDATE login SET role = 'admin' WHERE id = ?");
                $updateStmt->bind_param("i", $user['id']);
                
                if ($updateStmt->execute()) {
                    echo "<div style='background: #d4edda; padding: 15px; border-radius: 5px; margin: 20px 0;'>";
                    echo "<h3 style='color: #155724; margin-top: 0;'>✅ Admin Access Granted!</h3>";
                    echo "<p style='color: #155724; margin-bottom: 0;'>User <strong>" . htmlspecialchars($username) . "</strong> now has admin privileges.</p>";
                    echo "</div>";
                } else {
                    echo "<div style='background: #f8d7da; padding: 15px; border-radius: 5px; margin: 20px 0;'>";
                    echo "<h3 style='color: #721c24; margin-top: 0;'>❌ Error</h3>";
                    echo "<p style='color: #721c24; margin-bottom: 0;'>Failed to update user role: " . $conn->error . "</p>";
                    echo "</div>";
                }
                
                $updateStmt->close();
            } elseif ($action === 'revoke') {
                $updateStmt = $conn->prepare("UPDATE login SET role = 'user' WHERE id = ?");
                $updateStmt->bind_param("i", $user['id']);
                
                if ($updateStmt->execute()) {
                    echo "<div style='background: #d4edda; padding: 15px; border-radius: 5px; margin: 20px 0;'>";
                    echo "<h3 style='color: #155724; margin-top: 0;'>✅ Admin Access Revoked!</h3>";
                    echo "<p style='color: #155724; margin-bottom: 0;'>User <strong>" . htmlspecialchars($username) . "</strong> no longer has admin privileges.</p>";
                    echo "</div>";
                } else {
                    echo "<div style='background: #f8d7da; padding: 15px; border-radius: 5px; margin: 20px 0;'>";
                    echo "<h3 style='color: #721c24; margin-top: 0;'>❌ Error</h3>";
                    echo "<p style='color: #721c24; margin-bottom: 0;'>Failed to update user role: " . $conn->error . "</p>";
                    echo "</div>";
                }
                
                $updateStmt->close();
            }
        } else {
            echo "<div style='background: #f8d7da; padding: 15px; border-radius: 5px; margin: 20px 0;'>";
            echo "<h3 style='color: #721c24; margin-top: 0;'>❌ User Not Found</h3>";
            echo "<p style='color: #721c24; margin-bottom: 0;'>No user found with username: <strong>" . htmlspecialchars($username) . "</strong></p>";
            echo "</div>";
        }
        
        $stmt->close();
    } else {
        echo "<div style='background: #fff3cd; padding: 15px; border-radius: 5px; margin: 20px 0;'>";
        echo "<h3 style='color: #856404; margin-top: 0;'>⚠️ Missing Information</h3>";
        echo "<p style='color: #856404; margin-bottom: 0;'>Please enter a username.</p>";
        echo "</div>";
    }
}

// Show current admin users
$adminQuery = "SELECT id, username, name, email FROM login WHERE role = 'admin'";
$adminResult = $conn->query($adminQuery);

echo "<h2>Current Admin Users</h2>";

if ($adminResult && $adminResult->num_rows > 0) {
    echo "<table border='1' style='border-collapse: collapse; margin: 10px 0;'>";
    echo "<tr style='background: #f0f0f0;'><th style='padding: 8px;'>ID</th><th style='padding: 8px;'>Username</th><th style='padding: 8px;'>Name</th><th style='padding: 8px;'>Email</th></tr>";
    
    while ($row = $adminResult->fetch_assoc()) {
        echo "<tr>";
        echo "<td style='padding: 8px;'>" . htmlspecialchars($row['id']) . "</td>";
        echo "<td style='padding: 8px;'>" . htmlspecialchars($row['username']) . "</td>";
        echo "<td style='padding: 8px;'>" . htmlspecialchars($row['name']) . "</td>";
        echo "<td style='padding: 8px;'>" . htmlspecialchars($row['email']) . "</td>";
        echo "</tr>";
    }
    
    echo "</table>";
} else {
    echo "<p>No admin users found.</p>";
}

// Close connection
closeDB($conn);
?>

<div style="margin-top: 30px;">
    <h2>Grant or Revoke Admin Access</h2>
    <form method="post" action="">
        <div style="margin-bottom: 15px;">
            <label for="username" style="display: block; margin-bottom: 5px;">Username:</label>
            <input type="text" id="username" name="username" required style="padding: 8px; width: 300px;">
        </div>
        
        <div style="margin-bottom: 15px;">
            <label style="display: block; margin-bottom: 5px;">Action:</label>
            <label style="margin-right: 15px;">
                <input type="radio" name="action" value="grant" checked> Grant Admin Access
            </label>
            <label>
                <input type="radio" name="action" value="revoke"> Revoke Admin Access
            </label>
        </div>
        
        <button type="submit" style="background: #007bff; color: white; border: none; padding: 10px 15px; cursor: pointer; border-radius: 5px;">Update User</button>
    </form>
</div>

<div style="margin-top: 30px;">
    <a href="../login.html" style="background: #6c757d; color: white; padding: 10px 15px; text-decoration: none; border-radius: 5px;">Back to Login</a>
    <a href="admin-users.html" style="background: #28a745; color: white; padding: 10px 15px; text-decoration: none; border-radius: 5px; margin-left: 10px;">Go to Admin Area</a>
</div>

<style>
    body {
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
        max-width: 800px;
        margin: 0 auto;
        padding: 20px;
        line-height: 1.6;
    }
    h1, h2, h3 {
        color: #333;
    }
    table {
        width: 100%;
    }
    pre {
        background: #f8f9fa;
        padding: 10px;
        border-radius: 5px;
        overflow: auto;
    }
</style>