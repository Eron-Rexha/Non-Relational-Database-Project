const express = require('express');
const path = require('path');
require('dotenv').config();

const { getDb } = require('./db');
const analytics = require('./analytics');

const app = express();
const port = Number(process.env.PORT || 3000);
const cache = new Map();
const cacheTtlMs = 5 * 60 * 1000;

app.use(express.static(path.join(__dirname, '..', 'public')));

function getCached(key) {
  const cached = cache.get(key);
  if (!cached || cached.expiresAt < Date.now()) {
    cache.delete(key);
    return null;
  }
  return cached.value;
}

function setCached(key, value) {
  cache.set(key, { value, expiresAt: Date.now() + cacheTtlMs });
}

app.get('/api/health', async (req, res, next) => {
  try {
    const db = await getDb();
    const [flights, airports] = await Promise.all([
      db.collection('flights').countDocuments(),
      db.collection('airports').countDocuments()
    ]);
    res.json({ ok: true, database: db.databaseName, flights, airports });
  } catch (error) { next(error); }
});

app.get('/api/analytics/:type', async (req, res, next) => {
  try {
    const db = await getDb();
    const parsedLimit = Number(req.query.limit || 8);
    const limit = Number.isFinite(parsedLimit) ? Math.max(1, Math.min(parsedLimit, 25)) : 8;
    const type = req.params.type;
    const handlers = {
      carriers: () => analytics.flightsByCarrier(db, limit),
      airports: () => analytics.busiestAirports(db, limit),
      routes: () => analytics.commonRoutes(db, limit),
      weekdays: () => analytics.delaysByDayOfWeek(db),
      carrierDelays: () => analytics.delayRankingByCarrier(db, limit),
      routeDelays: () => analytics.delayedRoutes(db, limit),
      states: () => analytics.delaysByOriginState(db, limit)
    };
    if (!handlers[type]) return res.status(404).json({ error: 'Unknown analytics type' });
    const cacheKey = `${type}:${limit}`;
    const cached = getCached(cacheKey);
    if (cached) return res.json({ type, cached: true, results: cached });
    const results = await handlers[type]();
    setCached(cacheKey, results);
    res.json({ type, cached: false, results });
  } catch (error) { next(error); }
});

app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ error: error.message });
});

app.listen(port, () => {
  console.log(`Aviation analytics app running on http://localhost:${port}`);
});
