<?php
// ============================================================
// Сигнальный сервер для прямой передачи файлов между браузерами.
//
// Через него проходит ТОЛЬКО служебная информация — несколько килобайт,
// нужных браузерам, чтобы найти друг друга. Сам файл идёт напрямую и на
// сервере не оседает даже временно.
//
// Нагрузка минимальная по трём причинам:
//   - хранение в обычных файлах, без базы данных;
//   - комната живёт 10 минут и стирается;
//   - опрос с паузой на стороне сервера (long polling): вместо сотни
//     запросов в минуту браузер держит одно соединение и ждёт ответа.
//     Ограничено 20 секундами, чтобы не упираться в лимиты хостинга.
//
// Синтаксис намеренно старый (define вместо const, isset вместо ??):
// на PHP 5.x файл с новым синтаксисом не разбирается вовсе, и вместо
// понятной ошибки хостинг отдаёт пустую страницу с кодом 500.
// ============================================================

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Cache-Control: no-store');

define('TTL', 600);            // комната живёт 10 минут
define('WAIT_MAX', 20);        // сколько секунд держим соединение
define('MSG_MAX', 65536);      // предел на одно сообщение
define('ROOM_MAX', 262144);    // предел на комнату целиком

$dir = sys_get_temp_dir() . '/solvly_share';
if (!is_dir($dir)) @mkdir($dir, 0700, true);
if (!is_dir($dir) || !is_writable($dir)) {
    fail(500, 'На сервере нет доступа к временной папке. Передача файлов недоступна.');
}

$action = isset($_GET['a']) ? $_GET['a'] : '';
$room   = isset($_GET['room']) ? preg_replace('/[^0-9a-zA-Z]/', '', $_GET['room']) : '';
$role   = isset($_GET['role']) && $_GET['role'] === 'b' ? 'b' : 'a';

cleanup($dir);

if ($action === 'create') {
    // Код из шести цифр: короткий, чтобы продиктовать по телефону.
    // Проверяем занятость, чтобы два человека не попали в одну комнату.
    for ($i = 0; $i < 12; $i++) {
        $code = str_pad((string) mt_rand(0, 999999), 6, '0', STR_PAD_LEFT);
        $path = roomPath($dir, $code);
        if (!file_exists($path)) {
            @file_put_contents($path, json_encode(array('a' => array(), 'b' => array(), 't' => time())), LOCK_EX);
            echo json_encode(array('room' => $code, 'ttl' => TTL));
            exit;
        }
    }
    fail(503, 'Не удалось создать комнату — попробуйте ещё раз.');
}

if ($room === '' || strlen($room) !== 6) {
    fail(400, 'Неверный код комнаты');
}
$path = roomPath($dir, $room);

if ($action === 'join') {
    if (!file_exists($path)) {
        fail(404, 'Комната не найдена. Код неверный или устарел — попросите отправителя создать новый.');
    }
    echo json_encode(array('ok' => true));
    exit;
}

if ($action === 'send') {
    if (!file_exists($path)) fail(404, 'Комната закрыта');
    $body = file_get_contents('php://input');
    if (strlen($body) > MSG_MAX) fail(413, 'Сообщение слишком большое');

    $data = readRoom($path);
    // отправитель пишет в свою очередь, получатель читает из чужой
    $box = ($role === 'a') ? 'a' : 'b';
    $data[$box][] = $body;
    $data['t'] = time();

    if (strlen(json_encode($data)) > ROOM_MAX) {
        fail(413, 'Слишком много служебных данных — обновите страницу и начните заново.');
    }
    writeRoom($path, $data);
    echo json_encode(array('ok' => true));
    exit;
}

if ($action === 'poll') {
    // Ждём появления сообщений, но не дольше WAIT_MAX: держать соединение
    // бесконечно нельзя — хостинг оборвёт его сам, да и процессы кончатся.
    $box = ($role === 'a') ? 'b' : 'a';   // читаем очередь собеседника
    $deadline = time() + WAIT_MAX;

    while (true) {
        if (!file_exists($path)) {
            echo json_encode(array('gone' => true));
            exit;
        }
        $data = readRoom($path);
        if (!empty($data[$box])) {
            $msgs = $data[$box];
            $data[$box] = array();
            $data['t'] = time();
            writeRoom($path, $data);
            echo json_encode(array('msgs' => $msgs));
            exit;
        }
        if (time() >= $deadline) {
            echo json_encode(array('msgs' => array()));   // пусто — браузер спросит снова
            exit;
        }
        usleep(400000);   // 0.4 с: компромисс между откликом и нагрузкой
    }
}

if ($action === 'close') {
    @unlink($path);
    echo json_encode(array('ok' => true));
    exit;
}

fail(400, 'Неизвестное действие');


// ============================================================
function roomPath($dir, $code) {
    return $dir . '/r_' . $code . '.json';
}

function readRoom($path) {
    $raw = @file_get_contents($path);
    $data = $raw ? json_decode($raw, true) : null;
    if (!is_array($data)) $data = array('a' => array(), 'b' => array(), 't' => time());
    if (!isset($data['a']) || !is_array($data['a'])) $data['a'] = array();
    if (!isset($data['b']) || !is_array($data['b'])) $data['b'] = array();
    return $data;
}

function writeRoom($path, $data) {
    @file_put_contents($path, json_encode($data), LOCK_EX);
}

// Чистим просроченные комнаты, но не на каждом запросе: иначе при активной
// передаче сервер только и делал бы, что перебирал папку.
function cleanup($dir) {
    if (mt_rand(1, 20) !== 1) return;
    $files = @scandir($dir);
    if (!$files) return;
    $now = time();
    foreach ($files as $f) {
        if (strpos($f, 'r_') !== 0) continue;
        $p = $dir . '/' . $f;
        $m = @filemtime($p);
        if ($m && $now - $m > TTL) @unlink($p);
    }
}

function fail($code, $msg) {
    http_response_code($code);
    echo json_encode(array('error' => $msg), JSON_UNESCAPED_UNICODE);
    exit;
}
