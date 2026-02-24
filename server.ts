import express from "express";
import { createServer } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("campus_events.db");
const JWT_SECRET = process.env.JWT_SECRET || "super-secret-key";

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT CHECK(role IN ('admin', 'organizer', 'student', 'volunteer')) DEFAULT 'student',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    venue TEXT NOT NULL,
    date DATETIME NOT NULL,
    max_seats INTEGER NOT NULL,
    available_seats INTEGER NOT NULL,
    organizer_id INTEGER,
    category TEXT,
    image_url TEXT,
    FOREIGN KEY (organizer_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS registrations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    event_id INTEGER NOT NULL,
    qr_token TEXT UNIQUE NOT NULL,
    attended BOOLEAN DEFAULT 0,
    registered_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (event_id) REFERENCES events(id),
    UNIQUE(user_id, event_id)
  );
`);

// Seed Data
const eventCount = db.prepare("SELECT COUNT(*) as count FROM events").get() as any;
if (eventCount.count === 0) {
    const seedEvents = [
      {
        title: "Global Hackathon 2026",
        description: "Join 500+ developers for a 48-hour coding marathon. Build innovative solutions using AI and Web3 technologies. Prizes worth $10,000 up for grabs!",
        venue: "Main Auditorium, Block A",
        date: "2026-03-15T09:00:00",
        max_seats: 200,
        category: "Hackathon",
        image_url: "https://picsum.photos/seed/hack/1200/800"
      },
      {
        title: "UX Design Workshop",
        description: "Learn the fundamentals of user-centered design from industry experts. Hands-on session covering wireframing, prototyping, and user testing.",
        venue: "Design Lab, Room 302",
        date: "2026-03-20T14:00:00",
        max_seats: 50,
        category: "Workshop",
        image_url: "https://picsum.photos/seed/design/1200/800"
      },
      {
        title: "Future of AI Tech Talk",
        description: "A deep dive into the latest advancements in Large Language Models and their impact on software engineering. Guest speaker from Google DeepMind.",
        venue: "Conference Hall B",
        date: "2026-03-25T11:00:00",
        max_seats: 150,
        category: "Tech Talk",
        image_url: "https://picsum.photos/seed/ai/1200/800"
      }
    ];

    const insertEvent = db.prepare(`
      INSERT INTO events (title, description, venue, date, max_seats, available_seats, category, image_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    seedEvents.forEach(e => {
      insertEvent.run(e.title, e.description, e.venue, e.date, e.max_seats, e.max_seats, e.category, e.image_url);
    });
  }

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const wss = new WebSocketServer({ server: httpServer });

  app.use(express.json());

  // WebSocket handling
  const clients = new Set<WebSocket>();
  wss.on("connection", (ws) => {
    clients.add(ws);
    ws.on("close", () => clients.delete(ws));
  });

  const broadcast = (data: any) => {
    const message = JSON.stringify(data);
    clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
  };

  // Auth Middleware
  const authenticate = (req: any, res: any, next: any) => {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ error: "Unauthorized" });
    try {
      req.user = jwt.verify(token, JWT_SECRET);
      next();
    } catch (e) {
      res.status(401).json({ error: "Invalid token" });
    }
  };

  // Auth Routes
  app.post("/api/auth/register", async (req, res) => {
    const { name, email, password, role } = req.body;
    try {
      const hashedPassword = await bcrypt.hash(password, 10);
      const info = db.prepare("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)").run(name, email, hashedPassword, role || 'student');
      const user = { id: info.lastInsertRowid, name, email, role: role || 'student' };
      const token = jwt.sign(user, JWT_SECRET);
      res.json({ token, user });
    } catch (e) {
      res.status(400).json({ error: "Email already exists" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    const { email, password } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email) as any;
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    const { password: _, ...userWithoutPassword } = user;
    const token = jwt.sign(userWithoutPassword, JWT_SECRET);
    res.json({ token, user: userWithoutPassword });
  });

  // Event Routes
  app.get("/api/events", (req, res) => {
    const events = db.prepare("SELECT * FROM events ORDER BY date ASC").all();
    res.json(events);
  });

  app.get("/api/events/:id", (req, res) => {
    const event = db.prepare("SELECT * FROM events WHERE id = ?").get(req.params.id);
    if (!event) return res.status(404).json({ error: "Event not found" });
    res.json(event);
  });

  app.post("/api/events", authenticate, (req: any, res) => {
    if (req.user.role !== 'admin' && req.user.role !== 'organizer') {
      return res.status(403).json({ error: "Forbidden" });
    }
    const { title, description, venue, date, max_seats, category, image_url } = req.body;
    const info = db.prepare(`
      INSERT INTO events (title, description, venue, date, max_seats, available_seats, organizer_id, category, image_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(title, description, venue, date, max_seats, max_seats, req.user.id, category, image_url);
    
    const newEvent = db.prepare("SELECT * FROM events WHERE id = ?").get(info.lastInsertRowid);
    broadcast({ type: "EVENT_CREATED", event: newEvent });
    res.json(newEvent);
  });

  // Registration Routes
  app.post("/api/events/:id/register", authenticate, (req: any, res) => {
    const eventId = req.params.id;
    const userId = req.user.id;

    const event = db.prepare("SELECT * FROM events WHERE id = ?").get(eventId) as any;
    if (!event) return res.status(404).json({ error: "Event not found" });
    if (event.available_seats <= 0) return res.status(400).json({ error: "Event full" });

    try {
      const qrToken = jwt.sign({ userId, eventId, timestamp: Date.now() }, JWT_SECRET);
      
      const transaction = db.transaction(() => {
        db.prepare("INSERT INTO registrations (user_id, event_id, qr_token) VALUES (?, ?, ?)").run(userId, eventId, qrToken);
        db.prepare("UPDATE events SET available_seats = available_seats - 1 WHERE id = ?").run(eventId);
      });
      transaction();

      broadcast({ type: "SEAT_UPDATE", eventId, available_seats: event.available_seats - 1 });
      res.json({ qrToken });
    } catch (e) {
      res.status(400).json({ error: "Already registered" });
    }
  });

  app.get("/api/my-registrations", authenticate, (req: any, res) => {
    const registrations = db.prepare(`
      SELECT r.*, e.title, e.date, e.venue 
      FROM registrations r 
      JOIN events e ON r.event_id = e.id 
      WHERE r.user_id = ?
    `).all(req.user.id);
    res.json(registrations);
  });

  // Volunteer/Verification Routes
  app.post("/api/verify-qr", authenticate, (req: any, res) => {
    if (req.user.role !== 'volunteer' && req.user.role !== 'admin') {
      return res.status(403).json({ error: "Forbidden" });
    }
    const { qrToken } = req.body;
    try {
      const decoded = jwt.verify(qrToken, JWT_SECRET) as any;
      const registration = db.prepare("SELECT * FROM registrations WHERE qr_token = ?").get(qrToken) as any;
      
      if (!registration) return res.status(404).json({ error: "Invalid ticket" });
      if (registration.attended) return res.status(400).json({ error: "Already attended" });

      db.prepare("UPDATE registrations SET attended = 1 WHERE id = ?").run(registration.id);
      
      const user = db.prepare("SELECT name, email FROM users WHERE id = ?").get(registration.user_id) as any;
      const event = db.prepare("SELECT title FROM events WHERE id = ?").get(registration.event_id) as any;

      res.json({ success: true, user, event });
    } catch (e) {
      res.status(400).json({ error: "Invalid or expired QR code" });
    }
  });

  // Analytics
  app.get("/api/analytics", authenticate, (req: any, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: "Forbidden" });
    
    const stats = {
      total_registrations: db.prepare("SELECT COUNT(*) as count FROM registrations").get() as any,
      attendance_rate: db.prepare("SELECT (CAST(SUM(attended) AS FLOAT) / COUNT(*)) * 100 as rate FROM registrations").get() as any,
      popular_events: db.prepare(`
        SELECT e.title, COUNT(r.id) as reg_count 
        FROM events e 
        LEFT JOIN registrations r ON e.id = r.event_id 
        GROUP BY e.id 
        ORDER BY reg_count DESC 
        LIMIT 5
      `).all(),
    };
    res.json(stats);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  const PORT = 3000;
  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
