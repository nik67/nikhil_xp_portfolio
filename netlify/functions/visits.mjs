import { getStore } from '@netlify/blobs';

const STORE_NAME = 'portfolio-analytics';
const STATS_KEY = 'visitor-stats';

const DEFAULT_STATS = {
  totalVisits: 0,
  uniqueVisitors: 0,
  xpLaunches: 0,
  desktopVisits: 0,
  resumeViews: 0,
  resumeDownloads: 0,
  countries: {},
  lastVisit: null
};

const JSON_HEADERS = {
  'Content-Type': 'application/json',
  'Cache-Control': 'no-store'
};

export default async (req, context) => {
  const store = getStore(STORE_NAME);

  try {
    const existing = await store.get(STATS_KEY, { type: 'json' });
    const stats = {
      ...DEFAULT_STATS,
      ...(existing || {}),
      countries: { ...(existing?.countries || {}) }
    };

    if (req.method === 'GET') {
      return new Response(JSON.stringify(stats, null, 2), {
        status: 200,
        headers: JSON_HEADERS
      });
    }

    if (req.method === 'POST') {
      let payload = {};
      try {
        payload = await req.json();
      } catch (_) {
        payload = {};
      }

      const event = typeof payload.event === 'string' ? payload.event : 'visit';
      const isUnique = Boolean(payload.unique);

      if (event === 'visit') {
        stats.totalVisits += 1;
        if (isUnique) {
          stats.uniqueVisitors += 1;
        }
        const country = context?.geo?.country?.name;
        if (country) {
          stats.countries[country] = (stats.countries[country] || 0) + 1;
        }
        stats.lastVisit = new Date().toISOString();
      } else if (event === 'xp_boot') {
        stats.xpLaunches += 1;
      } else if (event === 'desktop') {
        stats.desktopVisits += 1;
      } else if (event === 'resume_view') {
        stats.resumeViews += 1;
      } else if (event === 'resume_download') {
        stats.resumeDownloads += 1;
      }

      await store.setJSON(STATS_KEY, stats);

      return new Response(JSON.stringify(stats), {
        status: 200,
        headers: JSON_HEADERS
      });
    }

    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: JSON_HEADERS
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: JSON_HEADERS
    });
  }
};

export const config = {
  path: '/api/visits'
};
