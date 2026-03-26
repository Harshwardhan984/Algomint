const express = require('express');
const fs = require('fs');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

const FILE = path.join(__dirname, 'enrollments.csv');

// Create CSV file with headers if it doesn't exist
if (!fs.existsSync(FILE)) {
  fs.writeFileSync(FILE, 'Name,Email,Phone,Course,Message\n', 'utf8');
}

// POST endpoint to save enrollment data
app.post('/enroll', (req, res) => {
  const { name, email, phone, course, message } = req.body;

  if (!name || !email || !phone || !course) {
    return res.status(400).json({ error: 'Please provide all required fields' });
  }

  // Escape commas and quotes in user input
  const safe = (str) => `"${String(str).replace(/"/g, '""')}"`;

  const newRow = `${safe(name)},${safe(email)},${safe(phone)},${safe(course)},${safe(message || '')}\n`;

  fs.appendFile(FILE, newRow, (err) => {
    if (err) {
      console.error(err);
      return res.status(500).send('Error saving data');
    }
    res.json({ message: 'Saved successfully' });
  });
});

// Serve the CSV file
app.get('/enrollments.csv', (req, res) => {
  res.sendFile(FILE);
});

// Serve a simple UI on the root
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>Enrollment Admin</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          background: #1a1a1a;
          color: #fff;
        }
        h1 { margin-bottom: 2rem; }
        a, button {
          padding: 0.75rem 1.5rem;
          margin: 0.5rem;
          border: none;
          border-radius: 6px;
          background: #007bff;
          color: white;
          text-decoration: none;
          cursor: pointer;
          font-size: 1rem;
        }
        a:hover, button:hover { background: #0056b3; }
      </style>
    </head>
    <body>
      <h1>Enrollment Admin Panel</h1>
      <a href="/enrollments.csv" download>Download CSV</a>
      <a href="/enrollments.csv" target="_blank">Open CSV in Browser</a>
    </body>
    </html>
  `);
});

app.listen(5000, () => {
  console.log('Server running on http://localhost:5000');
});