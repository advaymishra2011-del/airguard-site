# AirGuard website (Vercel + Supabase)

Files
- index.html        the website (cover, live readings, AQI history chart, thresholds)
- api/ingest.js     receives readings from the ESP32 (needs DEVICE_KEY)
- api/latest.js     newest reading for the website
- api/history.js    15-minute averages for the chart
- supabase.sql      creates the database table (run once)

Environment variables to set in Vercel (Settings -> Environment Variables)
- SUPABASE_URL           e.g. https://abcdxyz.supabase.co
- SUPABASE_SERVICE_KEY   the SECRET / service_role key from Supabase (never put it in the firmware or index.html)
- DEVICE_KEY             a long random password you invent; the same text goes in the firmware as CLOUD_KEY
