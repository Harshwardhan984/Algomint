const express = require('express');
const fs = require('fs');
const cors = require('cors');
const path = require('path');
const mongoose = require('mongoose');

const app = express();
app.use(cors());
app.use(express.json());

const FILE = path.join(__dirname, 'enrollments.csv');


// ✅ MongoDB Connection (FIXED)
mongoose.connect('mongodb://127.0.0.1:27017/enrollmentsDB')
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.error(err));


// ✅ Schema (with proper timestamp)
const enrollmentSchema = new mongoose.Schema({
  name: String,
  email: String,
  phone: String,
  course: String,
  message: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Enrollment = mongoose.model('Enrollment', enrollmentSchema);


// ✅ Create CSV with correct headers
if (!fs.existsSync(FILE)) {
  fs.writeFileSync(
    FILE,
    'Date,Time,Name,Email,Phone,Course,Message\n',
    'utf8'
  );
}


// ✅ Helper to escape CSV
const safe = (str) => `"${String(str || '').replace(/"/g, '""')}"`;


// ✅ POST: Save data (MongoDB + CSV latest first)
app.post('/enroll', async (req, res) => {
  const { name, email, phone, course, message } = req.body;

  if (!name || !email || !phone || !course) {
    return res.status(400).json({ error: 'Please provide all required fields' });
  }

  try {
    const now = new Date();

    const date = now.toLocaleDateString();
    const time = now.toLocaleTimeString();

    // ✅ Save to MongoDB
    const newEnrollment = new Enrollment({
      name,
      email,
      phone,
      course,
      message
    });

    await newEnrollment.save();

    // ✅ Prepare CSV row
    const newRow = `${safe(date)},${safe(time)},${safe(name)},${safe(email)},${safe(phone)},${safe(course)},${safe(message)}\n`;

    // ✅ Read existing CSV → prepend new row
    fs.readFile(FILE, 'utf8', (err, data) => {
      if (err) return res.status(500).send('Error reading CSV');

      const lines = data.split('\n');
      const header = lines.shift();

      const updatedData =
        [header, newRow.trim(), ...lines.filter(Boolean)].join('\n') + '\n';

      fs.writeFile(FILE, updatedData, (err) => {
        if (err) return res.status(500).send('Error writing CSV');

        res.json({ message: 'Saved successfully (MongoDB + CSV latest first)' });
      });
    });

  } catch (err) {
    console.error(err);
    res.status(500).send('Error saving data');
  }
});


// ✅ GET: Fetch enrollments (latest first)
app.get('/enrollments', async (req, res) => {
  try {
    const data = await Enrollment.find().sort({ createdAt: -1 });
    res.json(data);
  } catch (err) {
    res.status(500).send('Error fetching data');
  }
});


// ✅ Download CSV
app.get('/enrollments.csv', (req, res) => {
  res.sendFile(FILE);
});


// ✅ Simple Admin UI
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Enrollment Admin</title>
      <style>
        body {
          font-family: Arial;
          background: #1a1a1a;
          color: white;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 100vh;
        }
        a {
          padding: 10px 20px;
          margin: 10px;
          background: #007bff;
          color: white;
          text-decoration: none;
          border-radius: 5px;
        }
      </style>
    </head>
    <body>
      <h1>Enrollment Admin Panel</h1>
      <a href="/enrollments.csv" download>Download CSV</a>
      <a href="/enrollments.csv" target="_blank">Open CSV</a>
      <a href="/enrollments" target="_blank">View JSON (Latest First)</a>
    </body>
    </html>
  `);
});


app.listen(5000, () => {
  console.log('🚀 Server running on http://localhost:5000');
});