const http = require('http');
const nodemailer = require('nodemailer');

const PORT = Number(process.env.PORT || 3000);
const RELAY_SECRET = process.env.RELAY_SECRET || 'local-dev-relay-secret';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.hostinger.com',
  port: Number(process.env.SMTP_PORT || 465),
  secure: true,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const server = http.createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true }));
    return;
  }

  if (req.method !== 'POST' || req.url !== '/send') {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not found' }));
    return;
  }

  const secret = req.headers['x-relay-secret'];
  if (RELAY_SECRET && secret !== RELAY_SECRET) {
    res.writeHead(401, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Unauthorized' }));
    return;
  }

  let body = '';
  req.on('data', (chunk) => {
    body += chunk;
  });

  req.on('end', async () => {
    try {
      const { from, to, subject, html } = JSON.parse(body || '{}');
      if (!to || !subject || !html) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Missing to, subject, or html' }));
        return;
      }

      await transporter.sendMail({
        from: from || `Wishy Greetings <${process.env.SMTP_USER}>`,
        to,
        subject,
        html,
      });

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ sent: true }));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: err.message || 'SMTP send failed' }));
    }
  });
});

server.listen(PORT, () => {
  console.log(`Hostinger SMTP relay listening on port ${PORT}`);
});
