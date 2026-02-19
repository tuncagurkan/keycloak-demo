const express = require('express');
const { checkJwt } = require('./auth');

const app = express();
const port = 8002;

app.get('/public', (req, res) => {
  res.json({ service: 'B', message: 'Public endpoint' });
});

app.get('/secure', checkJwt, (req, res) => {
  res.json({
    service: 'B',
    message: 'Secure endpoint',
    user: req.user.preferred_username,
  });
});

app.listen(port, () => console.log(`Service B running on ${port}`));
