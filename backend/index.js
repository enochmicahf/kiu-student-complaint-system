const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { db, initDb } = require('./db');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const SECRET_KEY = process.env.JWT_SECRET;
if (!SECRET_KEY) {
  console.error("JWT_SECRET is not set in environment variables.");
  process.exit(1);
}

app.use(cors());
app.use(express.json());

// Auth Middleware
const authenticate = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err) return res.status(403).json({ error: 'Forbidden' });
    req.user = user;
    next();
  });
};

// --- Auth Routes ---
app.post('/api/auth/register', async (req, res) => {
  const { username, email, password } = req.body;
  try {
    const password_hash = await bcrypt.hash(password, 10);
    // Role is defaulted to 'student' for safety. Admin roles should be assigned manually in DB.
    const [id] = await db('users').insert({ username, email, password_hash, role: 'student' });
    res.json({ id, username, email, role: 'student' });
  } catch (error) {
    res.status(400).json({ error: 'Username or email already exists' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await db('users').where({ email }).first();
  if (user && await bcrypt.compare(password, user.password_hash)) {
    const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, SECRET_KEY);
    res.json({ token, user: { id: user.id, username: user.username, role: user.role } });
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

// --- Categories ---
app.get('/api/categories', async (req, res) => {
  const categories = await db('categories').select('*');
  res.json(categories);
});

// --- Complaints ---
app.post('/api/complaints', authenticate, async (req, res) => {
  if (req.user.role !== 'student') return res.status(403).json({ error: 'Only students can submit complaints' });
  const { category_id, title, description, supporting_file_url } = req.body;
  const [id] = await db('complaints').insert({
    student_id: req.user.id,
    category_id,
    title,
    description,
    supporting_file_url
  });
  res.json({ id, title, status: 'pending' });
});

app.get('/api/complaints', authenticate, async (req, res) => {
  let query = db('complaints')
    .join('categories', 'complaints.category_id', 'categories.id')
    .join('users', 'complaints.student_id', 'users.id')
    .select('complaints.*', 'categories.name as category_name', 'users.username as student_name');

  if (req.user.role === 'student') {
    query = query.where('student_id', req.user.id);
  }
  const complaints = await query.orderBy('created_at', 'desc');
  res.json(complaints);
});

app.get('/api/complaints/:id', authenticate, async (req, res) => {
  const complaint = await db('complaints')
    .join('categories', 'complaints.category_id', 'categories.id')
    .join('users', 'complaints.student_id', 'users.id')
    .select('complaints.*', 'categories.name as category_name', 'users.username as student_name')
    .where('complaints.id', req.params.id)
    .first();

  if (!complaint) return res.status(404).json({ error: 'Not found' });
  if (req.user.role === 'student' && complaint.student_id !== req.user.id) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  const feedback = await db('feedback').where('complaint_id', req.params.id).first();
  res.json({ ...complaint, feedback });
});

app.patch('/api/complaints/:id/status', authenticate, async (req, res) => {
  if (req.user.role === 'student') return res.status(403).json({ error: 'Unauthorized' });
  const { status } = req.body;
  await db('complaints').where({ id: req.params.id }).update({ status, updated_at: db.fn.now() });

  const complaint = await db('complaints').where({ id: req.params.id }).first();
  await db('notifications').insert({
    user_id: complaint.student_id,
    message: `Your complaint "${complaint.title}" is now ${status}.`
  });

  res.json({ success: true });
});

// --- Feedback ---
app.post('/api/complaints/:id/feedback', authenticate, async (req, res) => {
  if (req.user.role !== 'student') return res.status(403).json({ error: 'Unauthorized' });
  const { rating, comments } = req.body;

  if (!rating || rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Invalid rating. Must be between 1 and 5.' });
  }

  const complaint = await db('complaints').where({ id: req.params.id, student_id: req.user.id }).first();
  if (!complaint) return res.status(404).json({ error: 'Complaint not found' });

  await db('feedback').insert({ complaint_id: req.params.id, rating, comments });
  res.json({ success: true });
});

// --- Notifications ---
app.get('/api/notifications', authenticate, async (req, res) => {
  const notifications = await db('notifications').where({ user_id: req.user.id }).orderBy('created_at', 'desc');
  res.json(notifications);
});

// --- Reports ---
app.get('/api/reports/summary', authenticate, async (req, res) => {
  if (req.user.role !== 'admin' && req.user.role !== 'staff') return res.status(403).json({ error: 'Unauthorized' });

  const total = await db('complaints').count('id as count').first();
  const byStatus = await db('complaints').select('status').count('id as count').groupBy('status');
  const byCategory = await db('complaints')
    .join('categories', 'complaints.category_id', 'categories.id')
    .select('categories.name')
    .count('complaints.id as count')
    .groupBy('categories.name');

  const resolved = await db('complaints')
    .where('status', 'resolved')
    .orWhere('status', 'closed')
    .select('created_at', 'updated_at');

  let avgResponseTime = 0;
  if (resolved.length > 0) {
    const totalTime = resolved.reduce((acc, curr) => {
      const created = new Date(curr.created_at);
      const updated = new Date(curr.updated_at);
      return acc + (updated - created);
    }, 0);
    avgResponseTime = (totalTime / resolved.length / (1000 * 60 * 60)).toFixed(2); // In hours
  }

  res.json({ total: total.count, byStatus, byCategory, avgResponseTime });
});

initDb().then(() => {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});
