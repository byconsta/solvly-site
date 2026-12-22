<?php
// ============================================================
// Solvly — счётчик кликов по инструментам (для блока «Популярное»).
// GET  track.php            → отдаёт топ инструментов (JSON)
// POST track.php?tool=slug  → +1 клик инструменту slug
// Хранилище — простой JSON-файл, атомарная запись под блокировкой.
// ============================================================

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Cache-Control: no-store');

define('STORE', '/home/byconsta/private-data/clicks.json');
define('TOP_LIMIT', 12);

// убедимся, что папка есть
$dir = dirname(STORE);
if (!is_dir($dir)) @mkdir($dir, 0755, true);

// ---------- чтение счётчиков ----------
function read_clicks() {
    if (!file_exists(STORE)) return [];
    $raw = @file_get_contents(STORE);
    if ($raw === false || $raw === '') return [];
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}

// ---------- валидация имени инструмента ----------
function valid_tool($t) {
    // только латиница, цифры, дефис; длина до 60; без .php/путей
    return is_string($t) && preg_match('/^[a-z0-9\-]{1,60}$/', $t);
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

// ============ POST — инкремент ============
if ($method === 'POST') {
    $tool = $_GET['tool'] ?? ($_POST['tool'] ?? '');
    if (!valid_tool($tool)) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'error' => 'bad tool']);
        exit;
    }

    // атомарно: блокировка файла, чтение, +1, запись
    $fp = fopen(STORE, 'c+');
    if (!$fp) { http_response_code(500); echo json_encode(['ok' => false]); exit; }
    flock($fp, LOCK_EX);
    $raw = stream_get_contents($fp);
    $data = json_decode($raw, true);
    if (!is_array($data)) $data = [];
    $data[$tool] = (isset($data[$tool]) ? (int)$data[$tool] : 0) + 1;
    ftruncate($fp, 0);
    rewind($fp);
    fwrite($fp, json_encode($data));
    fflush($fp);
    flock($fp, LOCK_UN);
    fclose($fp);

    echo json_encode(['ok' => true]);
    exit;
}

// ============ GET — топ ============
$data = read_clicks();
arsort($data); // по убыванию кликов
$top = [];
$i = 0;
foreach ($data as $tool => $count) {
    if ($i++ >= TOP_LIMIT) break;
    $top[] = ['tool' => $tool, 'clicks' => (int)$count];
}

echo json_encode(['ok' => true, 'top' => $top]);
