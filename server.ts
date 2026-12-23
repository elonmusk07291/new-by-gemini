import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const FALLBACK_IDEAS = [
  'Smart Cane',
  'Auto Waterer',
  'RFID Lock',
  'Solar Tracker',
  'Line Follower',
  'Home Auto',
  'Health Monitor',
  'Smart Plug',
  'Weather Stn',
  'Gas Detector',
];

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'PLACEHOLDER_API_KEY') {
    return null;
  }
  return new GoogleGenAI({ apiKey });
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeHtml(html: string): string {
  return html
    .replace(/<\s*(script|iframe|object|embed|style)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
    .replace(/<\s*(script|iframe|object|embed|style)[^>]*\/?\s*>/gi, '')
    .replace(/\son\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, '$1=$2#$2');
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  app.post('/api/ideas/titles', async (req, res) => {
    const domain = typeof req.body?.domain === 'string' ? req.body.domain.slice(0, 120) : '';
    const theme = typeof req.body?.theme === 'string' ? req.body.theme.slice(0, 120) : '';
    const context = typeof req.body?.context === 'string' ? req.body.context.slice(0, 300) : '';

    const ai = getGeminiClient();
    if (!ai) {
      return res.json({ titles: FALLBACK_IDEAS });
    }

    try {
      const prompt = `
        Generate exactly 10 creative electronics project titles for college students.
        Domain: ${domain}
        Theme: ${theme}
        Additional Context: ${context}

        STRICT REQUIREMENT: Return ONLY a raw JSON array of strings.
        Example: ["Smart Cane", "Auto Waterer"]
      `;
      const response = await ai.models.generateContent({
        model: 'gemini-helium',
        contents: prompt,
      });
      const text = (response.text || '')
        .trim()
        .replace(/^```json/, '')
        .replace(/^```/, '')
        .replace(/```$/, '')
        .trim();
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed) && parsed.every((item) => typeof item === 'string')) {
        return res.json({ titles: parsed });
      }
      return res.json({ titles: FALLBACK_IDEAS });
    } catch (error) {
      console.error('Gemini Error:', error);
      return res.status(500).json({ titles: ['Failed to generate ideas. Please try again.'] });
    }
  });

  app.post('/api/ideas/detail', async (req, res) => {
    const title = typeof req.body?.title === 'string' ? req.body.title.trim().slice(0, 200) : '';
    if (!title) {
      return res.status(400).json({ html: '<p>Please provide a project title.</p>' });
    }

    const ai = getGeminiClient();
    if (!ai) {
      const safeTitle = escapeHtml(title);
      return res.json({
        html: `<h3>${safeTitle}</h3><p>API Key missing. Please provide API Key to generate full details.</p><ul><li>Mock Component 1</li><li>Mock Component 2</li></ul>`,
      });
    }

    try {
      const prompt = `
        Provide a detailed project guide for: "${title}".
        Target: College Students.
        Format: HTML (h3, ul, li, p). No html/body tags.
        Sections: Overview, Components, Working Principle, Application.
      `;
      const response = await ai.models.generateContent({
        model: 'gemini-helium',
        contents: prompt,
      });
      const rawHtml = (response.text || '')
        .replace(/^```html/, '')
        .replace(/^```/, '')
        .replace(/```$/, '')
        .trim();
      return res.json({ html: sanitizeHtml(rawHtml) });
    } catch (error) {
      console.error('Gemini Details Error:', error);
      return res.status(500).json({ html: '<p>Failed to load project details.</p>' });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get(/^(?!\/api(?:\/|$)).*/, (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, HOST, () => {
    console.log(`Server listening on http://${HOST}:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
