<?php
// ============================================================
// Solvly — приёмник отчётов CSP.
// Браузер шлёт сюда нарушения политики (report-uri).
// Логи пишутся ВНЕ public_html: ~/private-data/csp-reports.log
//
// Смотреть: tail -f ~/private-data/csp-reports.log | jq .
// Ротация: файл обрезается сам, если вырос больше 2 МБ.
// ============================================================

header('Content-Type: application/json; charset=utf-8');

$method = isset($_SERVER['REQUEST_METHOD']) ? $_SERVER['REQUEST_METHOD'] : 'GET';

// GET — просто проверка, что эндпоинт жив
if ($method !== 'POST') {
    http_response_code(200);
    echo json_encode(['ok' => true, 'usage' => 'POST CSP reports here']);
    exit;
}

// Ограничение размера: отчёт не может быть больше 64 КБ
if ((int) (isset($_SERVER['CONTENT_LENGTH']) ? $_SERVER['CONTENT_LENGTH'] : 0) > 65536) {
    http_response_code(413);
    exit;
}

$raw = file_get_contents('php://input', false, null, 0, 65536);
if ($raw === false || $raw === '') {
    http_response_code(204);
    exit;
}

$dir = '/home/byconsta/private-data';
$log = $dir . '/csp-reports.log';

// Ротация: не даём файлу расти бесконечно
if (is_file($log) && filesize($log) > 2 * 1024 * 1024) {
    @rename($log, $dir . '/csp-reports.log.1');
}

$entry = [
    'ts'     => date('c'),
    'ip'     => isset($_SERVER['REMOTE_ADDR']) ? $_SERVER['REMOTE_ADDR'] : '',
    'ua'     => isset($_SERVER['HTTP_USER_AGENT']) ? substr($_SERVER['HTTP_USER_AGENT'], 0, 200) : '',
    'report' => json_decode($raw, true),   // если не JSON — попадёт null и сырой текст ниже
];
if ($entry['report'] === null) {
    $entry['raw'] = substr($raw, 0, 4000);
}

@file_put_contents($log, json_encode($entry, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) . "\n", FILE_APPEND | LOCK_EX);

http_response_code(204);
