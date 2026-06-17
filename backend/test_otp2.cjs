fetch('http://localhost:5000/send-signup-otp', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Origin': 'http://localhost:5173'
  },
  body: JSON.stringify({ email: 'test5@example.com' })
})
.then(async res => {
  console.log('Status:', res.status);
  console.log('Body:', await res.text());
})
.catch(err => {
  console.error('Fetch error:', err.message);
});
