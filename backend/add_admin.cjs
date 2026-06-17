const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, 'server.cjs');
let content = fs.readFileSync(file, 'utf8');

const adminCode = `
// ==========================================
// ✅ ADMIN PANEL ENDPOINTS
// ==========================================
const adminMiddleware = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user || !user.isAdmin) {
      return res.status(403).json({ error: "Access denied. Admins only." });
    }
    next();
  } catch (err) {
    res.status(500).json({ error: "Server error checking admin status" });
  }
};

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

// For materials management, we'll store basic links/docs in a Material model or just a basic placeholder for now
const materialSchema = new mongoose.Schema({
  courseSlug: String,
  title: String,
  url: String,
  type: { type: String, enum: ['pdf', 'doc', 'image', 'link', 'other'], default: 'link' },
  createdAt: { type: Date, default: Date.now }
});
const Material = mongoose.model('Material', materialSchema);

app.get('/api/admin/materials', authMiddleware, async (req, res) => {
  // Can be viewed by normal users or just admin depending on requirements.
  // For now, let's let anyone view materials for their course, but only admins can upload.
  const courseSlug = req.query.course;
  try {
    const query = courseSlug ? { courseSlug } : {};
    const materials = await Material.find(query).sort({ createdAt: -1 });
    res.json(materials);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch materials" });
  }
});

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

app.delete('/api/admin/materials/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    await Material.findByIdAndDelete(req.params.id);
    res.json({ message: "Material deleted" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete material" });
  }
});

// ======================
// ✅ SERVER START
// ======================`;

content = content.replace('// ======================\n// ✅ SERVER START\n// ======================', adminCode);

fs.writeFileSync(file, content, 'utf8');
console.log('Admin routes added successfully.');
