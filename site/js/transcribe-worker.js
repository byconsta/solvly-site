// ============================================================
// Воркер распознавания речи.
//
// Модель работает ЗДЕСЬ, а не в основном потоке. Иначе вкладка полностью
// замирает на всё время распознавания: интерфейс не отвечает, прогресс не
// рисуется, браузер предлагает «убить страницу». На часовой записи это
// несколько минут заморозки.
//
// Модель скачивается один раз и остаётся в кеше браузера.
// ============================================================

import { pipeline, env } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.5.0';

// Локальных моделей у нас нет — тянем только с хаба
env.allowLocalModels = false;

// Библиотека ждёт ПОЛНОЕ английское название языка, а не код по ISO.
// Неизвестное значение она молча игнорирует: модель начинает угадывать язык
// сама и на коротких фрагментах скачет между языками, выдавая бессмыслицу.
const LANGS = {
  ru: 'russian', en: 'english', uk: 'ukrainian', de: 'german', fr: 'french',
  es: 'spanish', it: 'italian', tr: 'turkish', zh: 'chinese', pl: 'polish',
  pt: 'portuguese', ar: 'arabic', ja: 'japanese', ko: 'korean', kk: 'kazakh'
};

// UI язык страницы (ru/en/es), приходит из основного потока в сообщении 'run'.
// У воркера нет доступа к DOM/location основной страницы, поэтому статусные
// сообщения переводятся здесь же, по присланному коду языка.
const UI_TEXT = {
  ru: {
    switchToCpu: 'Видеокарта не подошла — переключаемся на процессор, это дольше…',
    tryOtherMode: 'Пробуем другой режим вычислений…',
    transcribing: 'Распознаём речь…',
    loadingModel: 'Загружаем модель…',
    unknownError: 'неизвестная ошибка',
  },
  en: {
    switchToCpu: 'The GPU did not work out — switching to the CPU, this takes longer…',
    tryOtherMode: 'Trying another computation mode…',
    transcribing: 'Recognizing speech…',
    loadingModel: 'Loading the model…',
    unknownError: 'unknown error',
  },
  es: {
    switchToCpu: 'La GPU no funcionó — cambiando a la CPU, esto tarda más…',
    tryOtherMode: 'Probando otro modo de cálculo…',
    transcribing: 'Reconociendo el habla…',
    loadingModel: 'Cargando el modelo…',
    unknownError: 'error desconocido',
  },
};
let uiLang = 'ru';
function tw(key) {
  const dict = UI_TEXT[uiLang] || UI_TEXT.ru;
  return dict[key] !== undefined ? dict[key] : UI_TEXT.ru[key];
}

let transcriber = null;
let loadedKey = '';

self.onmessage = async (e) => {
  const msg = e.data;

  if (msg.type === 'run') {
    uiLang = msg.lang || 'ru';
    // Разные видеокарты и драйверы поддерживают разную точность вычислений,
    // и заранее угадать рабочую комбинацию нельзя. Поэтому пробуем варианты
    // по очереди: сначала быстрый на видеокарте, при отказе — надёжный на
    // процессоре. Лучше медленно, но с результатом, чем красивая ошибка.
    const plans = msg.device === 'webgpu'
      ? [
          { device: 'webgpu', dtype: { encoder_model: 'fp32', decoder_model_merged: 'q4' } },
          { device: 'webgpu', dtype: 'fp32' },
          { device: 'wasm',   dtype: { encoder_model: 'fp32', decoder_model_merged: 'q8' } }
        ]
      : [
          { device: 'wasm', dtype: { encoder_model: 'fp32', decoder_model_merged: 'q8' } },
          { device: 'wasm', dtype: 'q8' }
        ];

    let lastErr = null;

    for (let i = 0; i < plans.length; i++) {
      const plan = plans[i];
      try {
        if (i > 0) {
          self.postMessage({
            type: 'status',
            text: plan.device === 'wasm' ? tw('switchToCpu') : tw('tryOtherMode')
          });
        }
        const out = await runPlan(msg, plan);
        self.postMessage({ type: 'done', result: out, device: plan.device });
        return;
      } catch (err) {
        lastErr = err;
        transcriber = null;
        loadedKey = '';
      }
    }

    self.postMessage({ type: 'error', message: (lastErr && lastErr.message) || tw('unknownError') });
    return;
  }

};

async function runPlan(msg, plan) {
  await ensure(msg.model, plan.device, plan.dtype);
  self.postMessage({ type: 'status', text: tw('transcribing') });
  return transcriber(msg.audio, {
    chunk_length_s: 30,
    stride_length_s: 5,
    return_timestamps: true,
    language: msg.language === 'auto' ? undefined : (LANGS[msg.language] || msg.language),
    task: 'transcribe'
  });
}

async function ensure(model, device, dtype) {
  const key = model + '|' + device + '|' + JSON.stringify(dtype || '');
  if (transcriber && loadedKey === key) return;

  transcriber = null;
  self.postMessage({ type: 'status', text: tw('loadingModel') });

  transcriber = await pipeline('automatic-speech-recognition', model, {
    device: device,
    // Сжимать обе части модели до q8 нельзя: такая связка известна тем, что
    // выдаёт бессвязный текст. Кодировщик держим в высокой точности,
    // ужимаем только декодер. Конкретный набор приходит из перебора вариантов.
    dtype: dtype || { encoder_model: 'fp32', decoder_model_merged: 'q8' },
    progress_callback: (p) => {
      if (p && p.status === 'progress' && p.total) {
        self.postMessage({
          type: 'progress',
          file: p.file,
          loaded: p.loaded,
          total: p.total
        });
      }
    }
  });

  loadedKey = key;
}
