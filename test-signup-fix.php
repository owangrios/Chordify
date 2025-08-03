<?php
// Test script to diagnose signup issues
require_once 'config/database.php';

echo "<h1>Signup System Test</h1>";

// Test database connection
echo "<h2>1. Database Connection Test</h2>";
try {
    $conn = connectDB();
    echo "✅ Database connection successful<br>";
    
    // Test if login table exists
    $result = $conn->query("SHOW TABLES LIKE 'login'");
    if ($result->num_rows > 0) {
        echo "✅ Login table exists<br>";
        
        // Show table structure
        $structure = $conn->query("DESCRIBE login");
        echo "<h3>Login Table Structure:</h3>";
        echo "<table border='1'>";
        echo "<tr><th>Field</th><th>Type</th><th>Null</th><th>Key</th><th>Default</th></tr>";
        while ($row = $structure->fetch_assoc()) {
            echo "<tr>";
            echo "<td>" . $row['Field'] . "</td>";
            echo "<td>" . $row['Type'] . "</td>";
            echo "<td>" . $row['Null'] . "</td>";
            echo "<td>" . $row['Key'] . "</td>";
            echo "<td>" . $row['Default'] . "</td>";
            echo "</tr>";
        }
        echo "</table>";
        
        // Count existing users
        $count = $conn->query("SELECT COUNT(*) as total FROM login");
        $userCount = $count->fetch_assoc()['total'];
        echo "<br>✅ Total users in database: " . $userCount . "<br>";
        
    } else {
        echo "❌ Login table does not exist<br>";
    }
    
    closeDB($conn);
    
} catch (Exception $e) {
    echo "❌ Database connection failed: " . $e->getMessage() . "<br>";
}

// Test signup API
echo "<h2>2. Signup API Test</h2>";
$testData = [
    'name' => 'Test User',
    'username' => 'testuser' . time(),
    'password' => 'testpass123'
];

$jsonData = json_encode($testData);

$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, 'http://localhost/chordify%20%28last%29/api/auth/signup.php');
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, $jsonData);
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    'Content-Type: application/json',
    'Content-Length: ' . strlen($jsonData)
]);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

echo "HTTP Status Code: " . $httpCode . "<br>";
echo "Response: " . $response . "<br>";

if ($httpCode === 200) {
    $result = json_decode($response, true);
    if ($result && isset($result['success'])) {
        if ($result['success']) {
            echo "✅ Signup API test successful<br>";
        } else {
            echo "❌ Signup API test failed: " . $result['message'] . "<br>";
        }
    } else {
        echo "❌ Invalid JSON response<br>";
    }
} else {
    echo "❌ HTTP error: " . $httpCode . "<br>";
}

// Test form submission
echo "<h2>3. Form Submission Test</h2>";
echo "<form id='testForm' method='POST' action='api/auth/signup.php'>";
echo "<input type='hidden' name='name' value='Form Test User'>";
echo "<input type='hidden' name='username' value='formtest" . time() . "'>";
echo "<input type='hidden' name='password' value='formpass123'>";
echo "<button type='submit'>Test Form Submission</button>";
echo "</form>";

// Show current PHP configuration
echo "<h2>4. PHP Configuration</h2>";
echo "PHP Version: " . phpversion() . "<br>";
echo "POST max size: " . ini_get('post_max_size') . "<br>";
echo "Upload max size: " . ini_get('upload_max_filesize') . "<br>";
echo "Memory limit: " . ini_get('memory_limit') . "<br>";

// Show error log if available
echo "<h2>5. Error Log Check</h2>";
$errorLog = ini_get('error_log');
if ($errorLog && file_exists($errorLog)) {
    echo "Error log file: " . $errorLog . "<br>";
    $recentErrors = shell_exec("tail -10 " . escapeshellarg($errorLog));
    echo "<pre>" . htmlspecialchars($recentErrors) . "</pre>";
} else {
    echo "No error log found or not accessible<br>";
}

echo "<h2>6. Quick Fixes</h2>";
echo "<p>If signup is still failing, try these steps:</p>";
echo "<ol>";
echo "<li>Check that the database 'login' exists and has the correct table structure</li>";
echo "<li>Verify that the web server can write to the database</li>";
echo "<li>Check that all required PHP extensions are enabled (mysqli, json)</li>";
echo "<li>Ensure the API endpoint is accessible via HTTP</li>";
echo "</ol>";

echo "<p><a href='signup.html'>Go to Signup Page</a></p>";
echo "<p><a href='test-system.html'>Go to System Test</a></p>";
?> 