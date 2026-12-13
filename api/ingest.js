// POST /api/ingest  <- called by the ESP32 every ~30 s
// Needs header  x-device-key: <DEVICE_KEY>  (set in Vercel -> Settings -> Environment Variables)
const authHeaders = (k) => (k && k.startsWith('sb_')) ? { apikey: k } : { apikey: k, Authorization: 'Bearer ' + k };
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });

  const secret = process.env.DEVICE_KEY;
  if (!secret || req.headers['x-device-key'] !== secret) {
    return res.status(401).json({ error: 'unauthorized' });
  }

  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  b = b || {};

  // Accept only sane numbers; anything else becomes NULL.
  const num = (v, lo, hi) => (typeof v === 'number' && isFinite(v) && v >= lo && v <= hi) ? v : null;
  const int = (v, lo, hi) => { const n = num(v, lo, hi); return n === null ? null : Math.round(n); };
  const str = (v, n) => (typeof v === 'string' ? v.slice(0, n) : null);

  const row = {
    device: 'airguard-1',
    have_data: b.haveData === true,
    status: str(b.status, 20),
    aqi: int(b.aqi, 0, 500),
    aqi_cat: str(b.aqiCategory, 20),
    aqi_pm25: int(b.aqiPM25, 0, 500),
    aqi_pm10: int(b.aqiPM10, 0, 500),
    aqi24: int(b.aqi24, 0, 500),
    aqi24_valid: b.aqi24Valid === true,
    hours: int(b.hours, 0, 24),
    pm1: num(b.pm1_0, 0, 2000),
    pm25: num(b.pm2_5, 0, 2000),
    pm10: num(b.pm10, 0, 2000),
    temp: num(b.temp, -40, 85),
    hum: num(b.hum, 0, 100),
    pres: num(b.pres, 300, 1100),
    gas: num(b.gas, 0, 10000000)
  };

  const base = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
  const key = process.env.SUPABASE_SERVICE_KEY;
  try {
    const r = await fetch(base + '/rest/v1/readings', {
      method: 'POST',
      headers: Object.assign({ 'Content-Type': 'application/json', Prefer: 'return=minimal' }, authHeaders(key)),
      body: JSON.stringify(row)
    });
    if (!r.ok) return res.status(502).json({ error: 'database', detail: (await r.text()).slice(0, 200) });
    return res.status(200).json({ ok: true });
  } catch (e) {
    return res.status(502).json({ error: 'database unreachable' });
  }
};
