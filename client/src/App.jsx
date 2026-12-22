import { useEffect, useState } from "react";

const api = async (path, options = {}) => {
  const response = await fetch(path, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) }
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Permintaan gagal.");
  return data;
};

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [health, setHealth] = useState("Memeriksa...");
  const [stats, setStats] = useState({ ideas: 0, scripts: 0, drafts: 0 });
  const [ideas, setIdeas] = useState([]);
  const [scripts, setScripts] = useState([]);
  const [ideaTitle, setIdeaTitle] = useState("");
  const [ideaNiche, setIdeaNiche] = useState("");
  const [ideaNotes, setIdeaNotes] = useState("");
  const [scriptTitle, setScriptTitle] = useState("");
  const [scriptContent, setScriptContent] = useState("");
  const [message, setMessage] = useState("");

  async function refresh() {
    try {
      const [h, s, i, sc] = await Promise.all([
        api("/api/health"), api("/api/stats"), api("/api/ideas"), api("/api/scripts")
      ]);
      setHealth(h.database === "connected" ? "Database aktif" : "Periksa database");
      setStats(s); setIdeas(i); setScripts(sc);
    } catch (error) {
      setHealth("Backend belum aktif");
      setMessage(error.message);
    }
  }

  useEffect(() => { refresh(); }, []);

  async function addIdea(event) {
    event.preventDefault();
    try {
      await api("/api/ideas", { method: "POST", body: JSON.stringify({
        title: ideaTitle, niche: ideaNiche, notes: ideaNotes
      }) });
      setIdeaTitle(""); setIdeaNiche(""); setIdeaNotes("");
      setMessage("Ide berhasil disimpan."); await refresh();
    } catch (error) { setMessage(error.message); }
  }

  async function addScript(event) {
    event.preventDefault();
    try {
      await api("/api/scripts", { method: "POST", body: JSON.stringify({
        title: scriptTitle, content: scriptContent
      }) });
      setScriptTitle(""); setScriptContent("");
      setMessage("Naskah berhasil disimpan."); await refresh();
    } catch (error) { setMessage(error.message); }
  }

  async function changeStatus(id, status) {
    try {
      await api(`/api/ideas/${id}`, { method: "PATCH", body: JSON.stringify({ status }) });
      await refresh();
    } catch (error) { setMessage(error.message); }
  }

  async function deleteIdea(id) {
    if (!confirm("Hapus ide ini?")) return;
    try { await api(`/api/ideas/${id}`, { method: "DELETE" }); await refresh(); }
    catch (error) { setMessage(error.message); }
  }

  function exportScript(script) {
    const blob = new Blob([`# ${script.title}\n\n${script.content}`], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `${script.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "naskah"}.md`;
    a.click(); URL.revokeObjectURL(url);
  }

  return <div className="shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark">NT</div><div><b>NEO TERRA</b><small>YOUTUBE STUDIO</small></div></div>
      <div className="nav-label">WORKSPACE</div>
      {[
        ["dashboard", "▦", "Dashboard"],
        ["ideas", "✧", "Riset Ide"],
        ["scripts", "▤", "Studio Naskah"]
      ].map(([key, icon, label]) =>
        <button key={key} className={`nav-item ${page === key ? "active" : ""}`} onClick={() => { setPage(key); setMessage(""); }}>
          <span>{icon}</span>{label}
        </button>
      )}
      <div className="sidebar-bottom"><span className="status-dot"></span>{health}<small>Versi MVP 0.1.0</small></div>
    </aside>

    <main className="main">
      <header className="topbar"><div><span className="eyebrow">NEO TERRA DIGITAL MEDIA</span><h1>{page === "dashboard" ? "Dashboard" : page === "ideas" ? "Riset Ide Konten" : "Studio Naskah"}</h1></div><div className="local-tag">● LOCAL WORKSPACE</div></header>
      {message && <div className="notice" role="status">{message}<button onClick={() => setMessage("")}>×</button></div>}

      {page === "dashboard" && <section>
        <div className="welcome"><div><span className="eyebrow">CONTENT OPERATIONS</span><h2>Bangun konten. Kelola proses. Tumbuhkan channel.</h2><p>Workspace produksi YouTube lokal milik Neo Terra. Semua ide dan naskah tersimpan di database PC ini.</p></div><div className="welcome-icon">▶</div></div>
        <div className="stats">
          <Stat label="TOTAL IDE" value={stats.ideas} hint="Tersimpan di database" />
          <Stat label="TOTAL NASKAH" value={stats.scripts} hint="Semua naskah" />
          <Stat label="DRAFT" value={stats.drafts} hint="Menunggu pengembangan" />
        </div>
        <div className="panel"><div className="panel-head"><div><span className="eyebrow">QUICK ACCESS</span><h3>Mulai produksi konten</h3></div></div><div className="quick-grid">
          <button className="quick-card" onClick={() => setPage("ideas")}><span>✧</span><b>Tambah ide video</b><small>Catat topik dan peluang konten baru</small></button>
          <button className="quick-card" onClick={() => setPage("scripts")}><span>▤</span><b>Tulis naskah</b><small>Simpan draft dan ekspor ke Markdown</small></button>
        </div></div>
        <div className="panel"><div className="panel-head"><div><span className="eyebrow">RECENT IDEAS</span><h3>Ide terbaru</h3></div><button className="text-button" onClick={() => setPage("ideas")}>Lihat semua →</button></div>
          {ideas.length ? <IdeaTable ideas={ideas.slice(0,5)} onStatus={changeStatus} onDelete={deleteIdea}/> : <Empty text="Belum ada ide. Tambahkan ide video pertama."/>}
        </div>
      </section>}

      {page === "ideas" && <section className="content-grid">
        <div className="panel form-panel"><span className="eyebrow">IDEA RESEARCH</span><h3>Catat ide video</h3><form onSubmit={addIdea}>
          <label>Judul / topik video<input value={ideaTitle} onChange={e => setIdeaTitle(e.target.value)} placeholder="Contoh: 5 kesalahan pemula saat..." required /></label>
          <label>Niche / kategori<input value={ideaNiche} onChange={e => setIdeaNiche(e.target.value)} placeholder="Contoh: Edukasi, otomotif, horor" /></label>
          <label>Catatan riset<textarea value={ideaNotes} onChange={e => setIdeaNotes(e.target.value)} placeholder="Sudut pandang, target penonton, referensi..." rows="5"/></label>
          <button className="primary" type="submit">Simpan ide</button>
        </form></div>
        <div className="panel"><div className="panel-head"><div><span className="eyebrow">IDE BACKLOG</span><h3>Daftar ide ({ideas.length})</h3></div></div>
          {ideas.length ? <IdeaTable ideas={ideas} onStatus={changeStatus} onDelete={deleteIdea}/> : <Empty text="Daftar masih kosong. Ide yang disimpan akan muncul di sini."/>}
        </div>
      </section>}

      {page === "scripts" && <section className="content-grid script-grid">
        <div className="panel form-panel"><span className="eyebrow">SCRIPT WRITER</span><h3>Buat naskah baru</h3><form onSubmit={addScript}>
          <label>Judul naskah<input value={scriptTitle} onChange={e => setScriptTitle(e.target.value)} placeholder="Judul video..." required /></label>
          <label>Isi naskah<textarea className="script-editor" value={scriptContent} onChange={e => setScriptContent(e.target.value)} placeholder={"HOOK\nTuliskan pembuka yang menarik...\n\nISI\nKembangkan poin utama...\n\nCTA\nAjak penonton berinteraksi..."} rows="14"/></label>
          <button className="primary" type="submit">Simpan naskah</button>
        </form></div>
        <div className="panel"><div className="panel-head"><div><span className="eyebrow">SCRIPT LIBRARY</span><h3>Naskah tersimpan ({scripts.length})</h3></div></div>
          {scripts.length ? <div className="script-list">{scripts.map(s => <article className="script-item" key={s.id}><div><b>{s.title}</b><small>{new Date(s.updated_at.replace(" ", "T") + "Z").toLocaleString("id-ID")}</small><p>{s.content.slice(0,150) || "Belum ada isi naskah."}</p></div><button className="secondary" onClick={() => exportScript(s)}>Ekspor .md</button></article>)}</div> : <Empty text="Belum ada naskah yang disimpan."/>}
        </div>
      </section>}
      <footer>NEO TERRA YOUTUBE STUDIO <span>Local-first · Open-source · MIT</span></footer>
    </main>
  </div>;
}

function Stat({ label, value, hint }) {
  return <div className="stat-card"><span>{label}</span><strong>{value}</strong><small>{hint}</small></div>;
}
function Empty({ text }) { return <div className="empty">{text}</div>; }
function IdeaTable({ ideas, onStatus, onDelete }) {
  return <div className="idea-list">{ideas.map(idea => <article className="idea-row" key={idea.id}>
    <div className="idea-info"><b>{idea.title}</b><small>{idea.niche || "Tanpa kategori"} · {new Date(idea.created_at.replace(" ", "T") + "Z").toLocaleDateString("id-ID")}</small>{idea.notes && <p>{idea.notes}</p>}</div>
    <select aria-label={`Status ${idea.title}`} value={idea.status} onChange={e => onStatus(idea.id, e.target.value)}>
      <option value="IDEA">IDEA</option><option value="RESEARCH">RESEARCH</option><option value="READY">READY</option><option value="USED">USED</option>
    </select>
    <button className="delete-button" title="Hapus ide" onClick={() => onDelete(idea.id)}>×</button>
  </article>)}</div>;
}
