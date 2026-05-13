const express = require('express');
const cors = require('cors');
const axios = require('axios');
const cheerio = require('cheerio');
const https = require('https');
const http = require('http');
const url = require('url');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

// Trust proxy headers
app.set('trust proxy', true);

const allowedOrigins = process.env.FRONTEND_URL
  ? [process.env.FRONTEND_URL, 'http://localhost:3000']
  : true; // allow all in dev

app.use(cors({
  origin: allowedOrigins,
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Axios instance with aggressive timeouts and SSL bypass (for proxy use)
const proxyAxios = axios.create({
  timeout: 30000,
  maxRedirects: 10,
  httpsAgent: new https.Agent({ rejectUnauthorized: false }),
  httpAgent: new http.Agent(),
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.9',
    'Accept-Encoding': 'gzip, deflate, br',
    'Cache-Control': 'no-cache',
    'Pragma': 'no-cache',
  },
  decompress: true,
  validateStatus: () => true,
});

// Normalize URL
function normalizeUrl(inputUrl) {
  if (!inputUrl) return null;
  let u = inputUrl.trim();
  if (!u.match(/^https?:\/\//i)) {
    // Try to detect if it's a search query
    if (!u.includes('.') || u.includes(' ')) {
      return null; // treat as search query
    }
    u = 'https://' + u;
  }
  try {
    new URL(u);
    return u;
  } catch {
    return null;
  }
}

// Rewrite URLs in HTML so links go through our proxy
function rewriteHtml(html, baseUrl, proxyBase) {
  const $ = cheerio.load(html, { decodeEntities: false });
  const parsedBase = new URL(baseUrl);

  function rewriteAttr(el, attr) {
    const val = $(el).attr(attr);
    if (!val || val.startsWith('javascript:') || val.startsWith('data:') || val.startsWith('#') || val.startsWith('mailto:') || val.startsWith('tel:')) return;
    try {
      const absolute = new URL(val, baseUrl).href;
      $(el).attr(attr, `${proxyBase}/proxy?url=${encodeURIComponent(absolute)}`);
    } catch {}
  }

  // Rewrite links
  $('a[href]').each((_, el) => rewriteAttr(el, 'href'));
  $('form[action]').each((_, el) => {
    const action = $(el).attr('action');
    if (action) {
      try {
        const absolute = new URL(action, baseUrl).href;
        $(el).attr('action', `${proxyBase}/proxy?url=${encodeURIComponent(absolute)}`);
      } catch {}
    }
  });

  // Rewrite resource links
  $('link[href]').each((_, el) => rewriteAttr(el, 'href'));
  $('script[src]').each((_, el) => rewriteAttr(el, 'src'));
  $('img[src]').each((_, el) => rewriteAttr(el, 'src'));
  $('img[srcset]').each((_, el) => {
    const srcset = $(el).attr('srcset');
    if (srcset) {
      const rewritten = srcset.split(',').map(part => {
        const [u, size] = part.trim().split(/\s+/);
        try {
          const abs = new URL(u, baseUrl).href;
          return `${proxyBase}/proxy?url=${encodeURIComponent(abs)}${size ? ' ' + size : ''}`;
        } catch { return part; }
      }).join(', ');
      $(el).attr('srcset', rewritten);
    }
  });
  $('source[src]').each((_, el) => rewriteAttr(el, 'src'));
  $('iframe[src]').each((_, el) => rewriteAttr(el, 'src'));

  // Inject Kermy toolbar at the top
  const toolbar = `
<div id="kermy-toolbar" style="position:fixed;top:0;left:0;right:0;z-index:2147483647;background:linear-gradient(135deg,#1a6b1a,#2d9e2d);color:white;padding:8px 16px;display:flex;align-items:center;gap:12px;font-family:system-ui,sans-serif;font-size:13px;box-shadow:0 2px 8px rgba(0,0,0,0.3);">
  <span style="font-size:18px;">🐸</span>
  <strong style="color:#90ee90;">KermyProxy</strong>
  <span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#ccc;font-size:11px;">${baseUrl}</span>
  <a href="${proxyBase}" style="color:#90ee90;text-decoration:none;font-size:11px;white-space:nowrap;border:1px solid #90ee90;padding:2px 8px;border-radius:3px;">← Back to Kermy</a>
</div>
<div style="height:40px;"></div>
`;
  $('body').prepend(toolbar);

  return $.html();
}

// DuckDuckGo search endpoint
app.get('/api/search', async (req, res) => {
  const { q, type = 'web' } = req.query;
  if (!q) return res.status(400).json({ error: 'Query required' });

  try {
    const ddgUrl = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(q)}`;
    const response = await proxyAxios.get(ddgUrl);
    const $ = cheerio.load(response.data);

    const results = [];

    $('.result__body').each((_, el) => {
      const title = $(el).find('.result__title').text().trim();
      const snippet = $(el).find('.result__snippet').text().trim();
      const linkEl = $(el).find('.result__url');
      let link = linkEl.text().trim();
      if (link && !link.startsWith('http')) link = 'https://' + link;

      if (title && link) {
        results.push({ title, snippet, url: link });
      }
    });

    // Fallback if cheerio parse fails
    if (results.length === 0) {
      return res.json({
        query: q,
        results: [],
        message: 'No results found or DuckDuckGo blocked the request. Try a direct URL instead!'
      });
    }

    res.json({ query: q, results: results.slice(0, 20) });
  } catch (err) {
    res.status(500).json({ error: 'Search failed: ' + err.message });
  }
});

// Main proxy endpoint
app.get('/proxy', async (req, res) => {
  const { url: targetUrl } = req.query;
  if (!targetUrl) return res.status(400).send('URL required');

  const normalized = decodeURIComponent(targetUrl);
  const proxyBase = `${req.protocol}://${req.get('host')}`;

  try {
    const response = await proxyAxios.get(normalized, {
      responseType: 'arraybuffer',
      headers: {
        'Referer': new URL(normalized).origin,
      }
    });

    const contentType = response.headers['content-type'] || '';

    // Forward status code
    res.status(response.status);

    // Remove headers that would cause issues
    const skipHeaders = ['content-security-policy', 'x-frame-options', 'content-encoding', 'transfer-encoding', 'connection', 'keep-alive'];
    Object.entries(response.headers).forEach(([key, val]) => {
      if (!skipHeaders.includes(key.toLowerCase())) {
        try { res.setHeader(key, val); } catch {}
      }
    });

    if (contentType.includes('text/html')) {
      const html = Buffer.from(response.data).toString('utf-8');
      const rewritten = rewriteHtml(html, normalized, proxyBase);
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      return res.send(rewritten);
    }

    // Pass through binary content (CSS, JS, images, etc.)
    res.send(Buffer.from(response.data));
  } catch (err) {
    res.status(500).send(`
      <html><body style="font-family:system-ui;text-align:center;padding:50px;background:#0a1a0a;color:#90ee90;">
        <h1>🐸 Kermy hit a snag!</h1>
        <p style="color:#ccc;">${err.message}</p>
        <a href="${proxyBase}" style="color:#90ee90;">← Back to KermyProxy</a>
      </body></html>
    `);
  }
});

// POST proxy (form submissions)
app.post('/proxy', async (req, res) => {
  const { url: targetUrl } = req.query;
  if (!targetUrl) return res.status(400).send('URL required');

  const normalized = decodeURIComponent(targetUrl);
  const proxyBase = `${req.protocol}://${req.get('host')}`;

  try {
    const response = await proxyAxios.post(normalized, req.body, {
      responseType: 'arraybuffer',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });

    const contentType = response.headers['content-type'] || '';
    res.status(response.status);

    if (contentType.includes('text/html')) {
      const html = Buffer.from(response.data).toString('utf-8');
      const rewritten = rewriteHtml(html, normalized, proxyBase);
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      return res.send(rewritten);
    }
    res.send(Buffer.from(response.data));
  } catch (err) {
    res.status(500).send(`<p>Proxy error: ${err.message}</p>`);
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ribbit', version: '1.0.0', mascot: '🐸' });
});

app.listen(PORT, () => {
  console.log(`🐸 KermyProxy backend hopping on port ${PORT}`);
});
