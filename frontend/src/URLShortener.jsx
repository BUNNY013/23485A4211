import React, { useState } from 'react';
  import {
    TextField,
    Button,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    Box,
    Typography,
  } from '@mui/material';

  const Log = async (stack, level, pkg, message) => {
    const url = 'http://20.244.56.144/evaluation-service/logs';
    const payload = { stack, level, pkg, message };
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer YOUR_ACTUAL_TOKEN', // Replace with your token
        },
        body: JSON.stringify(payload),
        timeout: 5000,
      });
      if (!response.ok) throw new Error('Logging failed');
    } catch (error) {
      console.error('Logging error:', error);
    }
  };

  const URLShortener = () => {
    const [urls, setUrls] = useState([{ url: '', validity: 30, shortcode: '' }]);
    const [results, setResults] = useState([]);
    const [stats, setStats] = useState(null);
    const [selectedShortcode, setSelectedShortcode] = useState('');

    const validateInput = (url, validity, shortcode) => {
      if (!url.match(/^https?:\/\//)) return 'Invalid URL format';
      if (validity && (isNaN(validity) || validity <= 0)) return 'Validity must be a positive number';
      if (shortcode && !/^[a-z0-9]{1,5}$/.test(shortcode)) return 'Shortcode must be 1-5 alphanumeric characters';
      return '';
    };

    const handleInputChange = (index, field, value) => {
      const newUrls = [...urls];
      newUrls[index][field] = value;
      setUrls(newUrls);
    };

    const shortenUrls = async () => {
      let hasError = false;
      urls.forEach(u => {
        const error = validateInput(u.url, u.validity, u.shortcode);
        if (error) {
          Log('frontend', 'error', 'api', error);
          alert(error);
          hasError = true;
        }
      });
      if (hasError || urls.length > 5) return;

      const promises = urls.map(async (u) => {
        const response = await fetch('http://localhost:3000/shorturls', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: u.url, validity: u.validity || 30, shortcode: u.shortcode })
        });
        if (!response.ok) throw new Error('Failed to shorten URL');
        return response.json();
      });

      try {
        const results = await Promise.all(promises);
        setResults(results);
        Log('frontend', 'info', 'api', 'URLs shortened successfully');
      } catch (error) {
        Log('frontend', 'error', 'api', `Shortening failed: ${error.message}`);
        alert('Failed to shorten URLs');
      }
    };

    const fetchStats = async () => {
      if (!selectedShortcode) {
        Log('frontend', 'warn', 'api', 'No shortcode selected for stats');
        return;
      }
      const response = await fetch(`http://localhost:3000/shorturls/${selectedShortcode}/stats`);
      if (response.ok) {
        const data = await response.json();
        setStats(data);
        Log('frontend', 'info', 'api', `Stats fetched for ${selectedShortcode}`);
      } else {
        Log('frontend', 'error', 'api', `Failed to fetch stats for ${selectedShortcode}`);
        setStats(null);
        alert('Failed to fetch stats');
      }
    };

    return (
      <Box sx={{ mt: 2 }}>
        {urls.map((u, index) => (
          <Box key={index} sx={{ mb: 2 }}>
            <TextField label="URL" value={u.url} onChange={(e) => handleInputChange(index, 'url', e.target.value)} fullWidth sx={{ mb: 1 }} />
            <TextField label="Validity (minutes)" type="number" value={u.validity} onChange={(e) => handleInputChange(index, 'validity', e.target.value)} fullWidth sx={{ mb: 1 }} />
            <TextField label="Shortcode" value={u.shortcode} onChange={(e) => handleInputChange(index, 'shortcode', e.target.value)} fullWidth />
          </Box>
        ))}
        {urls.length < 5 && <Button variant="contained" onClick={() => setUrls([...urls, { url: '', validity: 30, shortcode: '' }])} sx={{ mb: 2 }}>Add URL</Button>}
        <Button variant="contained" onClick={shortenUrls} sx={{ mb: 2 }}>Shorten URLs</Button>
        <Box sx={{ mb: 2 }}>
          {results.map((r, i) => (
            <Typography key={i}>Short Link: {r.shortLink}, Expires: {r.expiry}</Typography>
          ))}
        </Box>
        <FormControl fullWidth sx={{ mb: 2 }}>
          <InputLabel>Shortcode</InputLabel>
          <Select value={selectedShortcode} onChange={(e) => setSelectedShortcode(e.target.value)} label="Shortcode">
            <MenuItem value="">Select Shortcode</MenuItem>
            {results.map((r, i) => (
              <MenuItem key={i} value={r.shortLink.split('/').pop()}>{r.shortLink.split('/').pop()}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <Button variant="contained" onClick={fetchStats} sx={{ mb: 2 }}>Get Stats</Button>
        {stats && (
          <Box>
            <Typography variant="h6">Stats for {stats.shortcode}</Typography>
            <Typography>Total Clicks: {stats.totalClicks}</Typography>
            <Typography>Original URL: {stats.originalUrl}</Typography>
            <Typography>Creation Date: {stats.creationDate}</Typography>
            <Typography>Expiry Date: {stats.expiryDate}</Typography>
            <Typography>Click Data: {JSON.stringify(stats.clickData)}</Typography>
          </Box>
        )}
      </Box>
    );
  };

  export default URLShortener;