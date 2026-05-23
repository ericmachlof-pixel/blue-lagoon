const express = require('express');
const path    = require('path');

const app  = express();
const PORT = process.env.PORT || 3001;

// Static assets
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Home
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

// Contact API — logs to console, extend with DB/email later
app.post('/api/contact', (req, res) => {
  const { name, email, phone, message } = req.body;

  if (!name || !email || !message) {
    return res.status(422).json({ success: false, error: 'Name, email, and message are required.' });
  }

  console.log('\n📬  New Contact Submission');
  console.log('  Name   :', name);
  console.log('  Email  :', email);
  console.log('  Phone  :', phone || 'N/A');
  console.log('  Message:', message);
  console.log('');

  res.json({ success: true, message: "Thanks! We'll be in touch within 24 hours." });
});

app.listen(PORT, () => {
  console.log(`\n🏊  Blue Lagoon Pools → http://localhost:${PORT}\n`);
});
