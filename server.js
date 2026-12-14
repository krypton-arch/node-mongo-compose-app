const express = require('express');
const path = require('path');
const { MongoClient, ObjectId } = require('mongodb');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const PORT = process.env.PORT || 3005;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/devops_q3';
const DB_NAME = process.env.MONGO_DB || 'devops_q3';

let db = null;
let mongoConnected = false;

async function connectMongo() {
  try {
    const client = new MongoClient(MONGO_URI, { serverSelectionTimeoutMS: 3000 });
    await client.connect();
    db = client.db(DB_NAME);
    mongoConnected = true;
    const count = await db.collection('notes').countDocuments();
    if (count === 0) {
      await db.collection('notes').insertMany([
        { title: 'Git & GitHub PR Workflow Configured', createdAt: new Date() },
        { title: 'Docker Compose Network & Persistent Volume Active', createdAt: new Date() },
      ]);
    }
    console.log('Connected to MongoDB:', MONGO_URI);
  } catch (err) {
    mongoConnected = false;
    console.error('MongoDB connection failed:', err.message);
  }
}

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'node-mongo-compose-app',
    mongoConnected,
    version: '1.2.0',
  });
});

app.get('/api/info', (req, res) => {
  res.json({
    app: 'node-mongo-compose-app',
    version: '1.2.0',
    feature: 'PR Workflow + GitHub Actions CI',
    mongoConnected,
  });
});

app.get('/api/notes', async (req, res) => {
  if (!db) return res.status(503).json({ error: 'MongoDB not connected' });
  const notes = await db.collection('notes').find().sort({ createdAt: -1 }).toArray();
  res.json({ mongoConnected, notes });
});

app.post('/api/notes', async (req, res) => {
  if (!db) return res.status(503).json({ error: 'MongoDB not connected' });
  const title = (req.body && req.body.title || '').trim();
  if (!title) return res.status(400).json({ error: 'title is required' });
  const doc = { title, createdAt: new Date() };
  const result = await db.collection('notes').insertOne(doc);
  res.status(201).json({ ...doc, _id: result.insertedId });
});

app.delete('/api/notes/:id', async (req, res) => {
  if (!db) return res.status(503).json({ error: 'MongoDB not connected' });
  await db.collection('notes').deleteOne({ _id: new ObjectId(req.params.id) });
  res.json({ deleted: true });
});

if (require.main === module) {
  connectMongo().then(() => {
    app.listen(PORT, () => console.log(`Node + Mongo app listening on port ${PORT}`));
  });
}

module.exports = { app };
