/**
 * ==========================================================================
 * AURA WEATHER SYSTEM - BACKEND PROXY SERVER (EXPRESS)
 * ==========================================================================
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
const https = require('https');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 8080;

// Enable CORS and parsing middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static assets with explicit UTF-8 encoding headers to resolve browser-level character glitches
app.use(express.static(path.join(__dirname, 'public'), {
  setHeaders: (res, filePath) => {
    const ext = path.extname(filePath);
    if (ext === '.html') {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
    } else if (ext === '.js') {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
    } else if (ext === '.css') {
      res.setHeader('Content-Type', 'text/css; charset=utf-8');
    }
  }
}));

// --- Server-Side In-Memory Cache Store ---
const cache = {
  weather: new Map(), // key -> { timestamp, data }
  geocode: new Map()  // key -> { timestamp, data }
};

const CACHE_TTL_MS = 10 * 60 * 1000; // 10 Minutes Cache Lifetime

// Helper function to prune expired cache records to prevent memory growth
function pruneCache() {
  const now = Date.now();
  for (const [key, value] of cache.weather.entries()) {
    if (now - value.timestamp > CACHE_TTL_MS) cache.weather.delete(key);
  }
  for (const [key, value] of cache.geocode.entries()) {
    if (now - value.timestamp > CACHE_TTL_MS) cache.geocode.delete(key);
  }
}
setInterval(pruneCache, 5 * 60 * 1000); // Prune every 5 minutes

// --- HTTP Request Helper ---
async function httpsGet(url) {
  const response = await fetch(url, {
    headers: {
      'User-Agent': 'AuraKineticWeather/1.0 (https://github.com/hp/aura)'
    }
  });
  if (!response.ok) {
    throw new Error(`HTTP status error: ${response.status}`);
  }
  return await response.json();
}


// ==========================================================================
// API Proxy Endpoints with Server Caching
// ==========================================================================

// 1. Weather Proxy Endpoint (Always fetches 100% live real-time forecast data)
app.get('/api/weather', async (req, res) => {
  try {
    const { lat, lon, unit } = req.query;
    if (!lat || !lon) {
      return res.status(400).json({ error: 'Latitude and Longitude parameters are required.' });
    }

    // Build Open-Meteo URL
    const tempUnitParam = unit === 'F' ? '&temperature_unit=fahrenheit' : '';
    const openMeteoUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,wind_direction_10m,uv_index,visibility,surface_pressure&hourly=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max&timezone=auto${tempUnitParam}`;

    console.log(`[Proxy Live Fetch] Requesting fresh Weather for lat: ${lat}, lon: ${lon}`);
    const weatherData = await httpsGet(openMeteoUrl);

    res.setHeader('X-Cache', 'BYPASS');
    res.json(weatherData);

  } catch (error) {
    console.error('[Weather Proxy Error]:', error.message);
    res.status(500).json({ error: 'Failed to retrieve weather data from downstream provider.' });
  }
});

// 2. Geocoding Autocomplete Proxy Endpoint
app.get('/api/geocode', async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) {
      return res.status(400).json({ error: 'Search query parameter (q) is required.' });
    }

    const normalizedQuery = q.trim().toLowerCase();
    const cachedRecord = cache.geocode.get(normalizedQuery);
    const now = Date.now();

    if (cachedRecord && (now - cachedRecord.timestamp < CACHE_TTL_MS)) {
      res.setHeader('X-Cache', 'HIT');
      return res.json(cachedRecord.data);
    }

    // Query Open-Meteo Geocoding
    const geocodingUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(normalizedQuery)}&count=5&language=en&format=json`;

    console.log(`[Proxy Fetch] Querying Geocoding for "${normalizedQuery}"`);
    const geocodeResults = await httpsGet(geocodingUrl);

    // Save to Cache
    cache.geocode.set(normalizedQuery, {
      timestamp: now,
      data: geocodeResults
    });

    res.setHeader('X-Cache', 'MISS');
    res.json(geocodeResults);

  } catch (error) {
    console.error('[Geocoding Proxy Error]:', error.message);
    res.status(500).json({ error: 'Failed to retrieve geocoding records from downstream provider.' });
  }
});

// 3. Reverse Geocoding Proxy Endpoint
app.get('/api/reverse', async (req, res) => {
  try {
    const { lat, lon } = req.query;
    if (!lat || !lon) {
      return res.status(400).json({ error: 'Latitude and Longitude parameters are required.' });
    }

    const cacheKey = `rev_${lat}_${lon}`;
    const cachedRecord = cache.geocode.get(cacheKey);
    const now = Date.now();

    if (cachedRecord && (now - cachedRecord.timestamp < CACHE_TTL_MS)) {
      res.setHeader('X-Cache', 'HIT');
      return res.json(cachedRecord.data);
    }

    // Query OpenStreetMap Nominatim reverse geocoding API
    const reverseUrl = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&accept-language=en`;

    console.log(`[Proxy Fetch] Reverse Geocoding coordinates: ${lat}, ${lon}`);
    const reverseResults = await httpsGet(reverseUrl);

    // Save to Cache
    cache.geocode.set(cacheKey, {
      timestamp: now,
      data: reverseResults
    });

    res.setHeader('X-Cache', 'MISS');
    res.json(reverseResults);

  } catch (error) {
    console.error('[Reverse Geocoding Proxy Error]:', error.message);
    res.json({ address: {} });
  }
});

// 4. Air Quality Proxy Endpoint (Always fetches 100% live real-time air quality metrics)
app.get('/api/airquality', async (req, res) => {
  try {
    const { lat, lon } = req.query;
    if (!lat || !lon) {
      return res.status(400).json({ error: 'Latitude and Longitude parameters are required.' });
    }

    // Query Open-Meteo Air Quality API
    const aqiUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=pm2_5,pm10,ozone,nitrogen_dioxide,sulphur_dioxide,us_aqi`;

    console.log(`[Proxy Live Fetch] Probing Air Quality for lat: ${lat}, lon: ${lon}`);
    const aqiData = await httpsGet(aqiUrl);

    res.setHeader('X-Cache', 'BYPASS');
    res.json(aqiData);

  } catch (error) {
    console.error('[Air Quality Proxy Error]:', error.message);
    res.status(500).json({ error: 'Failed to retrieve air quality stats from downstream provider.' });
  }
});

// Serve static HTML fallback for any other requests
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start listening
app.listen(PORT, () => {
  console.log(`==========================================================================`);
  console.log(` AURA WEATHER ENGINE RUNNING LOCALLY`);
  console.log(` Access Dashboard: http://localhost:${PORT}`);
  console.log(`==========================================================================`);
});
