<?php

use Illuminate\Foundation\Application;
use Illuminate\Http\Request;

define('LARAVEL_START', microtime(true));

// Ensure Symfony Request treats '/' as the base path rather than '/api'
// when Vercel routes all requests to '/api/index.php'.
$_SERVER['SCRIPT_NAME'] = '/index.php';
$_SERVER['PHP_SELF'] = '/index.php';

// Ensure writable serverless /tmp storage directories exist on Vercel.
$tmpStorage = '/tmp/storage';
foreach ([
    $tmpStorage.'/framework/views',
    $tmpStorage.'/framework/cache/data',
    $tmpStorage.'/framework/sessions',
    $tmpStorage.'/logs',
] as $dir) {
    if (! is_dir($dir)) {
        @mkdir($dir, 0777, true);
    }
}

// Bootstrap writable SQLite database from pre-seeded snapshot on cold start.
$dbConnection = getenv('DB_CONNECTION') ?: ($_ENV['DB_CONNECTION'] ?? 'sqlite');
$dbDatabase = getenv('DB_DATABASE') ?: ($_ENV['DB_DATABASE'] ?? '/tmp/database.sqlite');
if ($dbConnection === 'sqlite' && str_starts_with($dbDatabase, '/tmp/')) {
    if (! file_exists($dbDatabase)) {
        $seedPath = __DIR__.'/../database/seed.sqlite';
        if (file_exists($seedPath)) {
            $tmpCopy = $dbDatabase.'.'.getmypid().'.tmp';
            if (@copy($seedPath, $tmpCopy)) {
                @rename($tmpCopy, $dbDatabase);
            }
        } else {
            @touch($dbDatabase);
        }
    }
}

// Register the Composer autoloader...
require __DIR__.'/../vendor/autoload.php';

// Bootstrap Laravel and handle the request...
/** @var Application $app */
$app = require_once __DIR__.'/../bootstrap/app.php';
$app->useStoragePath($tmpStorage);

$app->handleRequest(Request::capture());
