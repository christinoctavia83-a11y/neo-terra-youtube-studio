import "dotenv/config";
import express from "express";
import cors from "cors";
import db from "./db.js";

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", app: "Neo Terra YouTube Studio", database: "connected" });
});

app.get("/api/stats", (_req, res) => {
  const ideas = db.prepare("SELECT COUNT(*) AS count FROM ideas").get().count;
  const scripts = db.prepare("SELECT COUNT(*) AS count FROM scripts").get().count;
  const drafts = db.prepare("SELECT COUNT(*) AS count FROM scripts WHERE status = 'DRAFT'").get().count;
  res.json({ ideas, scripts, drafts });
});

app.get("/api/ideas", (_req, res) => {
  res.json(db.prepare("SELECT * FROM ideas ORDER BY id DESC").all());
});

app.post("/api/ideas", (req, res) => {
  const title = String(req.body.title || "").trim();
  if (!title) return res.status(400).json({ error: "Judul ide wajib diisi." });
  const niche = String(req.body.niche || "").trim();
  const notes = String(req.body.notes || "").trim();
  const result = db.prepare(
    "INSERT INTO ideas (title, niche, notes) VALUES (?, ?, ?)"
  ).run(title, niche, notes);
  res.status(201).json(db.prepare("SELECT * FROM ideas WHERE id = ?").get(Number(result.lastInsertRowid)));
});

app.patch("/api/ideas/:id", (req, res) => {
  const id = Number(req.params.id);
  const current = db.prepare("SELECT * FROM ideas WHERE id = ?").get(id);
  if (!current) return res.status(404).json({ error: "Ide tidak ditemukan." });
  const status = String(req.body.status || current.status);
  const allowed = ["IDEA", "RESEARCH", "READY", "USED"];
  if (!allowed.includes(status)) return res.status(400).json({ error: "Status tidak valid." });
  db.prepare("UPDATE ideas SET status = ? WHERE id = ?").run(status, id);
  res.json(db.prepare("SELECT * FROM ideas WHERE id = ?").get(id));
});

app.delete("/api/ideas/:id", (req, res) => {
  const result = db.prepare("DELETE FROM ideas WHERE id = ?").run(Number(req.params.id));
  if (!result.changes) return res.status(404).json({ error: "Ide tidak ditemukan." });
  res.json({ success: true });
});

app.get("/api/scripts", (_req, res) => {
  res.json(db.prepare("SELECT * FROM scripts ORDER BY updated_at DESC, id DESC").all());
});

app.post("/api/scripts", (req, res) => {
  const title = String(req.body.title || "").trim();
  if (!title) return res.status(400).json({ error: "Judul naskah wajib diisi." });
  const content = String(req.body.content || "");
  const result = db.prepare(
    "INSERT INTO scripts (title, content) VALUES (?, ?)"
  ).run(title, content);
  res.status(201).json(db.prepare("SELECT * FROM scripts WHERE id = ?").get(Number(result.lastInsertRowid)));
});

app.put("/api/scripts/:id", (req, res) => {
  const id = Number(req.params.id);
  const title = String(req.body.title || "").trim();
  if (!title) return res.status(400).json({ error: "Judul naskah wajib diisi." });
  const content = String(req.body.content || "");
  const result = db.prepare(
    "UPDATE scripts SET title = ?, content = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?"
  ).run(title, content, id);
  if (!result.changes) return res.status(404).json({ error: "Naskah tidak ditemukan." });
  res.json(db.prepare("SELECT * FROM scripts WHERE id = ?").get(id));
});

app.delete("/api/scripts/:id", (req, res) => {
  const result = db.prepare("DELETE FROM scripts WHERE id = ?").run(Number(req.params.id));
  if (!result.changes) return res.status(404).json({ error: "Naskah tidak ditemukan." });
  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`Neo Terra YouTube Studio API berjalan di http://localhost:${PORT}`);
});
