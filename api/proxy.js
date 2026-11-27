import https from 'node:https';
import crypto from 'node:crypto';

export default function handler(req, res) {
  const { path, ...rest } = req.query;

  if (!path) {
    return res.status(400).json({ error: 'path parameter required' });
  }

  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(rest)) {
    if (Array.isArray(value)) {
      value.forEach(v => params.append(key, v));
    } else if (value !== undefined) {
      params.append(key, String(value));
    }
  }

  const targetUrl = `https://hrd.work24.go.kr${path}?${params.toString()}`;

  const agent = new https.Agent({
    rejectUnauthorized: false,
    secureOptions: crypto.constants.SSL_OP_LEGACY_SERVER_CONNECT,
    ciphers: 'DEFAULT@SECLEVEL=1'
  });

  https
    .get(
      targetUrl,
      {
        agent,
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
          Accept: 'application/json, text/plain, */*',
          'Accept-Language': 'ko-KR,ko;q=0.9'
        },
        timeout: 15000
      },
      (apiRes) => {
        let data = '';
        apiRes.on('data', (chunk) => {
          data += chunk;
        });
        apiRes.on('end', () => {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          return res.status(apiRes.statusCode || 200).send(data);
        });
      }
    )
    .on('error', (err) => {
      return res.status(500).json({
        error: err.message,
        code: err.code || null
      });
    });
}