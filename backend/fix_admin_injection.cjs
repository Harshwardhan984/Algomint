const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, 'server.cjs');
let content = fs.readFileSync(file, 'utf8');

const adminCode = `
// ==========================================
// ✅ ADMIN PANEL ENDPOINTS
// ==========================================

app.get('/api/admin/enrollments', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const enrollments = await Enrollment.find().sort({ createdAt: -1 });
    res.json(enrollments);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch enrollments" });
  }
});

app.put('/api/admin/enrollments/:id/verify', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const enrollment = await Enrollment.findByIdAndUpdate(
      id,
      { paymentStatus: 'verified' },
      { new: true }
    );
    if (!enrollment) {
      return res.status(404).json({ error: "Enrollment not found" });
    }
    res.json({ message: "Enrollment verified", enrollment });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to verify enrollment" });
  }
});

const materialSchema = new mongoose.Schema({
  courseSlug: String,
  title: String,
  url: String,
  type: { type: String, enum: ['pdf', 'doc', 'image', 'link', 'other'], default: 'link' },
  createdAt: { type: Date, default: Date.now }
});
const Material = mongoose.model('Material', materialSchema);

// Public route for students to fetch materials
app.get('/api/admin/materials', authMiddleware, async (req, res) => {
  const courseSlug = req.query.course;
  try {
    const query = courseSlug ? { courseSlug } : {};
    const materials = await Material.find(query).sort({ createdAt: -1 });
    res.json(materials);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch materials" });
  }
});

// Admin only route for posting materials
app.post('/api/admin/materials', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { courseSlug, title, url, type } = req.body;
    const material = await new Material({ courseSlug, title, url, type }).save();
    res.json({ message: "Material added", material });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to add material" });
  }
});

// Admin only route for deleting materials
app.delete('/api/admin/materials/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    await Material.findByIdAndDelete(req.params.id);
    res.json({ message: "Material deleted" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete material" });
  }
});

`;

// Inject right before app.listen(5000,
const listenIndex = content.indexOf('app.listen(5000,');
if (listenIndex !== -1 && !content.includes('/api/admin/enrollments')) {
  content = content.slice(0, listenIndex) + adminCode + content.slice(listenIndex);
  fs.writeFileSync(file, content, 'utf8');
  console.log('Successfully injected admin routes into server.cjs');
} else if (content.includes('/api/admin/enrollments')) {
  console.log('Admin routes already exist.');
} else {
  console.log('Could not find app.listen(5000,');
}
