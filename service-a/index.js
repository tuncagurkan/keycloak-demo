const express = require('express');
const { checkJwt } = require('./auth');

const app = express();
const port = 8001;

app.get('/public', (req, res) => {
  res.json({ service: 'A', message: 'Public endpoint' });
});

app.get('/secure', checkJwt, (req, res) => {
  res.json({
    service: 'A',
    message: 'Secure endpoint',
    user: req.user.preferred_username,
  });
});

app.listen(port, () => console.log(`Service A running on ${port}`));
