export default async function handler(req, res) {
  const { path, ...rest } = req.query;

  if (!path) {
    return res.status(400).json({ error: 'path parameter required' });
  }

  // path를 제외한 나머지 쿼리 파라미터 조립
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(rest)) {
    if (Array.isArray(value)) {
      value.forEach(v => params.append(key, v));
    } else if (value !== undefined) {
      params.append(key, String(value));
    }
  }

  const targetUrl = `https://hrd.work24.go.kr${path}?${params.toString()}`;

  try {
    const response = await fetch(targetUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });

    const text = await response.text();
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Access-Control-Allow-Origin', '*');
    return res.status(response.status).send(text);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}