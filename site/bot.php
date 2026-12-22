<?php
// ============================================================
// Solvly Telegram Bot
// ============================================================

// Секреты (BOT_TOKEN, ADMIN_ID, CHANNEL) лежат ВНЕ public_html:
// ~/private-data/config.php — не попадают в веб, git и бэкапы сайта.
$__cfg = '/home/byconsta/private-data/config.php';
if (!is_file($__cfg)) { http_response_code(500); exit; }
require_once $__cfg;
if (!defined('BOT_TOKEN') || !defined('ADMIN_ID') || !defined('CHANNEL')) { http_response_code(500); exit; }

$input = file_get_contents('php://input');
$update = json_decode($input, true);

if (!$update) exit;

$message  = isset($update['message']) ? $update['message'] : null;
$callback = isset($update['callback_query']) ? $update['callback_query'] : null;

if ($message)  handleMessage($message);
if ($callback) handleCallback($callback);

// ============================================================
// Обработка сообщений
// ============================================================
function handleMessage($msg) {
    $chatId   = $msg['chat']['id'];
    $text     = isset($msg['text']) ? $msg['text'] : '';
    $from     = $msg['from'];
    $name     = trim((isset($from['first_name']) ? $from['first_name'] : '') . ' ' . (isset($from['last_name']) ? $from['last_name'] : ''));
    $username = isset($from['username']) ? $from['username'] : '';

    if ($text === '/start') {
        sendMessage($chatId,
            "👋 Привет, " . $name . "!\n\n" .
            "Это бот сервиса Solvly.xyz — бесплатные онлайн-инструменты.\n\n" .
            "Что я умею:\n" .
            "📢 /subscribe — подписаться на новости\n" .
            "✉️ /feedback — написать нам\n" .
            "🔧 /tools — все инструменты\n" .
            "❓ /help — помощь"
        );
        return;
    }

    if ($text === '/help') {
        sendMessage($chatId,
            "Команды бота:\n\n" .
            "/subscribe — подписаться на новости\n" .
            "/unsubscribe — отписаться\n" .
            "/feedback — сообщить о проблеме\n" .
            "/tools — перейти на сайт\n\n" .
            "Или просто напишите сообщение — оно придёт нашей команде."
        );
        return;
    }

    if ($text === '/tools') {
        sendMessage($chatId, "Все инструменты на сайте:\nhttps://solvly.xyz");
        return;
    }

    if ($text === '/subscribe') {
        saveSubscriber($chatId, $from);
        sendMessage($chatId, "✅ Вы подписались на новости Solvly!\nБудем сообщать о новых инструментах.");
        notifyAdmin("Новый подписчик: " . $name . ($username ? " (@" . $username . ")" : "") . "\nID: " . $chatId);
        return;
    }

    if ($text === '/unsubscribe') {
        removeSubscriber($chatId);
        sendMessage($chatId, "❌ Вы отписались от новостей Solvly.");
        return;
    }

    if ($text === '/feedback') {
        sendMessage($chatId, "✉️ Напишите ваше сообщение — следующим сообщением.");
        saveState($chatId, 'waiting_feedback');
        return;
    }

    if ($text === '/whoami') {
        sendMessage($chatId, "Ваш chat_id: " . $chatId);
        return;
    }

    // Админские команды
    if ((string)$chatId === (string)ADMIN_ID) {

        if (strpos($text, '/broadcast ') === 0) {
            $broadcastText = substr($text, 11);
            broadcastToSubscribers($broadcastText);
            sendMessage($chatId, "✅ Рассылка отправлена.");
            return;
        }

        if (strpos($text, '/news ') === 0) {
            $newsText = substr($text, 6);
            $res = postToChannel($newsText);
            broadcastToSubscribers("📢 Новое на Solvly:\n\n" . $newsText . "\n\nhttps://solvly.xyz");
            $ok = (isset($res['ok']) && $res['ok']) ? '✅ Опубликовано в канале' : '❌ Ошибка канала: ' . json_encode($res);
            sendMessage($chatId, $ok . "\nПодписчики уведомлены.");
            return;
        }

        if ($text === '/subscribers') {
            $subs = getSubscribers();
            sendMessage($chatId, "Подписчиков: " . count($subs));
            return;
        }

    } else {
        if (strpos($text, '/news') === 0 || strpos($text, '/broadcast') === 0) {
            sendMessage($chatId, "Нет доступа.\nВаш ID: " . $chatId . "\nАдмин ID: " . ADMIN_ID);
            return;
        }
    }

    // Ожидание фидбека
    $state = getState($chatId);
    if ($state === 'waiting_feedback') {
        clearState($chatId);
        notifyAdmin("Сообщение от " . $name . ($username ? " (@" . $username . ")" : "") . " [" . $chatId . "]:\n\n" . $text);
        sendMessage($chatId, "✅ Спасибо! Ваше сообщение получено.");
        return;
    }

    // Любое другое сообщение
    notifyAdmin("Сообщение от " . $name . ($username ? " (@" . $username . ")" : "") . " [" . $chatId . "]:\n\n" . $text);
    sendMessage($chatId, "Ваше сообщение получено! Используйте /feedback для обратной связи.");
}

function handleCallback($cb) {
    answerCallback($cb['id']);
}

// ============================================================
// Telegram API
// ============================================================
function apiRequest($method, $params) {
    $url = 'https://api.telegram.org/bot' . BOT_TOKEN . '/' . $method;
    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($params));
    curl_setopt($ch, CURLOPT_HTTPHEADER, array('Content-Type: application/json'));
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_TIMEOUT, 10);
    $result = curl_exec($ch);
    curl_close($ch);
    return json_decode($result, true);
}

function sendMessage($chatId, $text, $parseMode = null, $replyMarkup = null) {
    $params = array('chat_id' => $chatId, 'text' => $text);
    if ($parseMode)   $params['parse_mode']   = $parseMode;
    if ($replyMarkup) $params['reply_markup']  = $replyMarkup;
    return apiRequest('sendMessage', $params);
}

function notifyAdmin($text) {
    if (!ADMIN_ID) return;
    sendMessage(ADMIN_ID, $text);
}

function postToChannel($text) {
    if (!CHANNEL) return array('ok' => false, 'error' => 'no channel');
    return sendMessage(CHANNEL, $text);
}

function answerCallback($callbackId) {
    apiRequest('answerCallbackQuery', array('callback_query_id' => $callbackId));
}

// ============================================================
// Рассылка
// ============================================================
function broadcastToSubscribers($text) {
    $subs = getSubscribers();
    foreach ($subs as $chatId => $info) {
        sendMessage($chatId, $text);
        usleep(50000);
    }
}

// ============================================================
// Хранение данных
// ============================================================
function getDataDir() {
    $dir = '/home/byconsta/private-data';
    if (!is_dir($dir)) mkdir($dir, 0755, true);
    return $dir;
}

function getSubscribers() {
    $file = getDataDir() . '/subscribers.json';
    if (!file_exists($file)) return array();
    $data = json_decode(file_get_contents($file), true);
    return $data ? $data : array();
}

function saveSubscriber($chatId, $from) {
    $subs = getSubscribers();
    $subs[(string)$chatId] = array(
        'id'       => $chatId,
        'name'     => trim((isset($from['first_name']) ? $from['first_name'] : '') . ' ' . (isset($from['last_name']) ? $from['last_name'] : '')),
        'username' => isset($from['username']) ? $from['username'] : '',
        'date'     => date('Y-m-d H:i:s'),
    );
    file_put_contents(getDataDir() . '/subscribers.json', json_encode($subs, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
}

function removeSubscriber($chatId) {
    $subs = getSubscribers();
    unset($subs[(string)$chatId]);
    file_put_contents(getDataDir() . '/subscribers.json', json_encode($subs, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
}

function getState($chatId) {
    $file = getDataDir() . '/states.json';
    if (!file_exists($file)) return null;
    $states = json_decode(file_get_contents($file), true);
    return isset($states[(string)$chatId]) ? $states[(string)$chatId] : null;
}

function saveState($chatId, $state) {
    $file = getDataDir() . '/states.json';
    $states = file_exists($file) ? json_decode(file_get_contents($file), true) : array();
    if (!$states) $states = array();
    $states[(string)$chatId] = $state;
    file_put_contents($file, json_encode($states));
}

function clearState($chatId) {
    saveState($chatId, null);
}
