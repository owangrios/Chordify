<?php
// Test file to check if PHP can write to logs directory

// Create logs directory if it doesn't exist
if (!file_exists('logs')) {
    mkdir('logs', 0777, true);
}

// Try to write to a log file
$logFile = 'logs/test_log.txt';
$message = 'Test log entry: ' . date('Y-m-d H:i:s') . "\n";

$result = file_put_contents($logFile, $message, FILE_APPEND);

if ($result === false) {
    echo "Failed to write to log file: $logFile\n";
    echo "Error: " . error_get_last()['message'] . "\n";
} else {
    echo "Successfully wrote $result bytes to log file: $logFile\n";
}

// Check if the file exists and is readable
if (file_exists($logFile)) {
    echo "Log file exists and is readable.\n";
    echo "Contents:\n";
    echo file_get_contents($logFile);
} else {
    echo "Log file does not exist or is not readable.\n";
}
?>