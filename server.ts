import express from 'express';
import { createServer as createViteServer } from 'vite';
import Database from 'better-sqlite3';
import { GoogleGenAI } from '@google/genai';

const db = new Database('linkbloom.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    gemini_key TEXT,
    openai_key TEXT,
    claude_key TEXT,
    linkedin_client_id TEXT,
    linkedin_client_secret TEXT,
    linkedin_access_token TEXT
  );

  INSERT OR IGNORE INTO settings (id) VALUES (1);

  CREATE TABLE IF NOT EXISTS articles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    topic TEXT,
    content TEXT,
    status TEXT,
    scheduled_for TEXT,
    keywords TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    published_at DATETIME
  );
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get('/api/settings', (req, res) => {
    const stmt = db.prepare('SELECT * FROM settings WHERE id = 1');
    const settings = stmt.get();
    res.json(settings);
  });

  app.post('/api/settings', (req, res) => {
    const { gemini_key, openai_key, claude_key, linkedin_client_id, linkedin_client_secret, linkedin_access_token } = req.body;
    const stmt = db.prepare(`
      UPDATE settings 
      SET gemini_key = ?, openai_key = ?, claude_key = ?, linkedin_client_id = ?, linkedin_client_secret = ?, linkedin_access_token = ?
      WHERE id = 1
    `);
    stmt.run(gemini_key, openai_key, claude_key, linkedin_client_id, linkedin_client_secret, linkedin_access_token);
    res.json({ success: true });
  });

  app.get('/api/articles', (req, res) => {
    const stmt = db.prepare('SELECT * FROM articles ORDER BY created_at DESC');
    const articles = stmt.all();
    res.json(articles);
  });

  app.post('/api/articles', (req, res) => {
    const { topic, content, status, scheduled_for, keywords } = req.body;
    const stmt = db.prepare(`
      INSERT INTO articles (topic, content, status, scheduled_for, keywords, published_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const published_at = status === 'published' ? new Date().toISOString() : null;
    const info = stmt.run(topic, content, status, scheduled_for, keywords, published_at);
    res.json({ id: info.lastInsertRowid });
  });

  app.put('/api/articles/:id', (req, res) => {
    const { status, scheduled_for } = req.body;
    const id = req.params.id;
    const published_at = status === 'published' ? new Date().toISOString() : null;
    const stmt = db.prepare(`
      UPDATE articles 
      SET status = ?, scheduled_for = ?, published_at = COALESCE(published_at, ?)
      WHERE id = ?
    `);
    stmt.run(status, scheduled_for, published_at, id);
    res.json({ success: true });
  });

  app.delete('/api/articles/:id', (req, res) => {
    const id = req.params.id;
    const stmt = db.prepare('DELETE FROM articles WHERE id = ?');
    stmt.run(id);
    res.json({ success: true });
  });

  app.post('/api/generate', async (req, res) => {
    const { topic, length, type, llm, model, tone, style, keywords } = req.body;
    
    // Get keys from settings
    const stmt = db.prepare('SELECT gemini_key, openai_key, claude_key FROM settings WHERE id = 1');
    const settings = stmt.get() as any;
    
    const prompt = `Write a LinkedIn post about "${topic}".
      Length: Approximately ${length} words.
      Type of post: ${type}.
      Tone: ${tone}.
      Style: ${style}.
      Keywords to include: ${keywords}.
      
      Make it engaging and suitable for a professional LinkedIn audience. Do not include any introductory or concluding conversational text, just the post content.`;

    try {
      if (llm === 'gemini') {
        let apiKey = settings.gemini_key || process.env.GEMINI_API_KEY;
        if (!apiKey) {
          return res.status(400).json({ error: 'Gemini API Key not configured.' });
        }
        const ai = new GoogleGenAI({ apiKey });
        const response = await ai.models.generateContent({
          model: model || 'gemini-3-flash-preview',
          contents: prompt,
        });
        res.json({ content: response.text });
      } else if (llm === 'openai') {
        if (!settings.openai_key) {
          return res.status(400).json({ error: 'OpenAI API Key not configured.' });
        }
        const { OpenAI } = await import('openai');
        const openai = new OpenAI({ apiKey: settings.openai_key });
        const response = await openai.chat.completions.create({
          model: model || 'gpt-4o-mini',
          messages: [{ role: 'user', content: prompt }],
        });
        res.json({ content: response.choices[0].message.content });
      } else if (llm === 'claude') {
        if (!settings.claude_key) {
          return res.status(400).json({ error: 'Claude API Key not configured.' });
        }
        const { Anthropic } = await import('@anthropic-ai/sdk');
        const anthropic = new Anthropic({ apiKey: settings.claude_key });
        const response = await anthropic.messages.create({
          model: model || 'claude-3-5-sonnet-20241022',
          max_tokens: 1024,
          messages: [{ role: 'user', content: prompt }],
        });
        // @ts-ignore
        res.json({ content: response.content[0].text });
      } else {
        res.status(400).json({ error: 'Invalid LLM provider selected.' });
      }
    } catch (error: any) {
      console.error(error);
      res.status(500).json({ error: error.message || 'Failed to generate content' });
    }
  });

  app.post('/api/publish', async (req, res) => {
    const { articleId } = req.body;
    
    const stmt = db.prepare('SELECT * FROM settings WHERE id = 1');
    const settings = stmt.get() as any;
    
    if (!settings.linkedin_access_token) {
      return res.status(400).json({ error: 'LinkedIn Access Token not configured.' });
    }

    // In a real application, we would call the LinkedIn API here.
    // For this preview, we will simulate a successful publish.
    
    const updateStmt = db.prepare(`
      UPDATE articles 
      SET status = 'published', published_at = ?
      WHERE id = ?
    `);
    updateStmt.run(new Date().toISOString(), articleId);
    
    res.json({ success: true, message: 'Successfully published to LinkedIn!' });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
