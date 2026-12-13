// GET /api/history?hours=24  -> 15-minute averages for the chart (hours: 1..168)
const authHeaders = (k) => (k && k.startsWith('sb_')) ? { apikey: k } : { apikey: k, Authorization: 'Bearer ' + k };
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  let hours = parseInt((req.query && req.query.hours) || '24', 10);
  if (!isFinite(hours)) hours = 24;
  hours = Math.max(1, Math.min(168, hours));
  const base = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
  const key = process.env.SUPABASE_SERVICE_KEY;
  try {
    const r = await fetch(base + '/rest/v1/rpc/history_buckets', {
      method: 'POST',
      headers: Object.assign({ 'Content-Type': 'application/json' }, authHeaders(key)),
      body: JSON.stringify({ hours })
    });
    if (!r.ok) return res.status(502).json({ error: 'database' });
    return res.status(200).json(await r.json());
  } catch (e) {
    return res.status(502).json({ error: 'database unreachable' });
  }
};
