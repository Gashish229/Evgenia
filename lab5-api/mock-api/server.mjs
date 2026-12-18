import http from 'node:http';

const PORT = Number(process.env.PORT) || 3001;

let sessions = [
  {
    id: 'sleep-101',
    date: '2026-10-10',
    bedTime: '23:10',
    wakeTime: '07:10',
    durationHours: 8.0,
    quality: 5,
    note: 'Отлично выспалась перед лекцией.',
  },
  {
    id: 'sleep-102',
    date: '2026-10-11',
    bedTime: '00:20',
    wakeTime: '07:05',
    durationHours: 6.8,
    quality: 3,
    note: 'Немного недоспала, поздно выключила ноутбук.',
  },
  {
    id: 'sleep-103',
    date: '2026-10-12',
    bedTime: '23:30',
    wakeTime: '07:30',
    durationHours: 8.0,
    quality: 4,
    note: 'Спокойный глубокий сон.',
  },
  {
    id: 'sleep-104',
    date: '2026-10-13',
    bedTime: '23:00',
    wakeTime: '07:30',
    durationHours: 8.5,
    quality: 5,
    note: 'Прогулка вечером помогла быстро уснуть.',
  },
];

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-Client-App',
  });
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    sendJson(res, 204, {});
    return;
  }

  const url = new URL(req.url, `http://localhost:${PORT}`);
  const delayMs = Number(url.searchParams.get('delay') ?? 350);

  if (delayMs > 0) {
    await new Promise((r) => setTimeout(r, Math.min(delayMs, 2000)));
  }

  if (url.searchParams.get('fail') === 'true') {
    sendJson(res, 500, {
      message: 'Сервер трекера сна временно недоступен (демонстрация ошибки).',
    });
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/sleep') {
    if (url.searchParams.get('empty') === 'true') {
      sendJson(res, 200, []);
      return;
    }
    sendJson(res, 200, sessions);
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/sleep') {
    try {
      const body = await readBody(req);
      const created = {
        id: `sleep-${Date.now()}`,
        date: body.date,
        bedTime: body.bedTime,
        wakeTime: body.wakeTime,
        durationHours: Number(body.durationHours),
        quality: Number(body.quality),
        note: String(body.note ?? ''),
      };
      sessions = [created, ...sessions];
      sendJson(res, 201, created);
    } catch {
      sendJson(res, 400, { message: 'Некорректный JSON в теле запроса.' });
    }
    return;
  }

  if (req.method === 'DELETE' && url.pathname.startsWith('/api/sleep/')) {
    const id = url.pathname.replace('/api/sleep/', '');
    const exists = sessions.some((s) => s.id === id);
    if (!exists) {
      sendJson(res, 404, { message: 'Запись не найдена.' });
      return;
    }
    sessions = sessions.filter((s) => s.id !== id);
    sendJson(res, 200, { deletedId: id });
    return;
  }

  sendJson(res, 404, { message: 'Маршрут не найден.' });
});

server.listen(PORT, () => {
  console.log(`[Sleep Mock API] запущен на http://localhost:${PORT}/api/sleep`);
});
