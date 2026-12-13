// GET /api/latest  -> newest reading (or null)
const authHeaders = (k) => (k && k.startsWith('sb_')) ? { apikey: k } : { apikey: k, Authorization: 'Bearer ' + k };
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const base = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
  const key = process.env.SUPABASE_SERVICE_KEY;
  try {
    const r = await fetch(base + '/rest/v1/readings?select=*&order=created_at.desc&limit=1',
      { headers: authHeaders(key) });
    if (!r.ok) return res.status(502).json({ error: 'database' });
    const rows = await r.json();
    return res.status(200).json(rows[0] || null);
  } catch (e) {
    return res.status(502).json({ error: 'database unreachable' });
  }
};
