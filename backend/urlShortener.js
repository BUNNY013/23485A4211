const express = require('express');
const Log = require('./loggingMiddleware.js');
const app = express();
app.use(express.json());

const shortUrls = new Map();
const shortCodeMap = new Map();
const clicks = new Map();

const generateShortCode = () => {
  let code;
  do {
    code = Math.random().toString(36).substr(2, 5);
  } while (shortUrls.has(code));
  return code;
};

app.post('/shorturls', async (req, res) => {
  const { url, validity = 30, shortcode } = req.body;

  if (!url || !url.match(/^https?:\/\//)) {
    await Log('backend', 'error', 'controller', `Invalid URL format: ${url}`);
    return res.status(400).json({ message: 'Invalid URL format' });
  }

  if (validity && (isNaN(validity) || validity <= 0)) {
    await Log('backend', 'error', 'controller', `Invalid validity period: ${validity}`);
    return res.status(400).json({ message: 'Validity must be a positive number' });
  }

  let code = shortcode || generateShortCode();
  if (shortcode && shortUrls.has(shortcode)) {
    await Log('backend', 'warn', 'service', `Shortcode ${shortcode} already in use`);
    return res.status(409).json({ message: 'Shortcode already in use' });
  }

  const expiry = new Date(Date.now() + (validity * 60000)).toISOString();
  shortUrls.set(code, { url, expiry });
  shortCodeMap.set(url, code);
  clicks.set(code, []);

  await Log('backend', 'info', 'service', `Short URL created: ${url} -> ${code}`);
  res.status(201).json({
    shortLink: `http://localhost:3000/${code}`,
    expiry: expiry
  });
});

app.get('/shorturls/:shortcode', async (req, res) => {
  const { shortcode } = req.params;
  const data = shortUrls.get(shortcode);

  if (!data) {
    await Log('backend', 'error', 'controller', `Shortcode ${shortcode} not found`);
    return res.status(404).json({ message: 'Shortcode not found' });
  }

  if (new Date() > new Date(data.expiry)) {
    await Log('backend', 'warn', 'service', `Shortcode ${shortcode} expired`);
    return res.status(410).json({ message: 'Link has expired' });
  }

  const clickData = {
    timestamp: new Date().toISOString(),
    source: req.get('referer') || 'direct',
    location: 'unknown'
  };
  const clickHistory = clicks.get(shortcode) || [];
  clickHistory.push(clickData);
  clicks.set(shortcode, clickHistory);

  await Log('backend', 'info', 'handler', `Redirect for ${shortcode} to ${data.url}`);
  res.redirect(301, data.url);
});

app.get('/shorturls/:shortcode/stats', async (req, res) => {
  const { shortcode } = req.params;
  const data = shortUrls.get(shortcode);

  if (!data) {
    await Log('backend', 'error', 'controller', `Shortcode ${shortcode} not found for stats`);
    return res.status(404).json({ message: 'Shortcode not found' });
  }

  if (new Date() > new Date(data.expiry)) {
    await Log('backend', 'warn', 'service', `Stats request for expired shortcode ${shortcode}`);
    return res.status(410).json({ message: 'Link has expired' });
  }

  const clickHistory = clicks.get(shortcode) || [];
  const stats = {
    shortcode: shortcode,
    totalClicks: clickHistory.length,
    originalUrl: data.url,
    creationDate: new Date(Date.now() - (30 * 60000)).toISOString(),
    expiryDate: data.expiry,
    clickData: clickHistory
  };

  await Log('backend', 'info', 'service', `Stats retrieved for ${shortcode}`);
  res.status(200).json(stats);
});

app.listen(3000, () => {
  Log('backend', 'info', 'service', 'URL Shortener Microservice started on port 3000');
});