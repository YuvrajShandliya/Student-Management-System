import { useState, useEffect, useCallback } from "react";
import { Plus, X, Pencil, Trash2, Archive, RefreshCw, Search, ChevronRight, AlertCircle, BookOpen } from "lucide-react";

const FONT_IMPORT =
  "@import url('https://fonts.googleapis.com/css2?family=Zilla+Slab:wght@400;600;700&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap');";

const INK = "#1D2B3A";
const PARCHMENT = "#F6EFDD";
const PARCHMENT_LINE = "#DED0AE";
const BRASS = "#A9803F";
const BRASS_DARK = "#7A5B2A";
const SAGE = "#5C7A55";
const SAGE_DARK = "#3E5638";
const BRICK = "#9B3B34";
const BRICK_DARK = "#6E2620";
const CHARCOAL = "#2E2B24";
const MUTED = "#7A7261";

const emptyForm = { name: "", rollno: "", age: "", email: "", subject: "" };

export default function StudentRegister() {
  const [baseUrl, setBaseUrl] = useState("http://localhost:8080/api/students");
  const [urlDraft, setUrlDraft] = useState(baseUrl);
  const [students, setStudents] = useState([]);
  const [status, setStatus] = useState("idle"); // idle | loading | error | ready
  const [errorMsg, setErrorMsg] = useState("");
  const [query, setQuery] = useState("");
  const [panelOpen, setPanelOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const fetchAll = useCallback(async (url) => {
    setStatus("loading");
    setErrorMsg("");
    try {
      const res = await fetch(`${url}/getAll`);
      if (res.status === 404) {
        setStudents([]);
        setStatus("ready");
        return;
      }
      if (!res.ok) throw new Error(`Register responded with ${res.status}`);
      const data = await res.json();
      setStudents(Array.isArray(data) ? data : []);
      setStatus("ready");
    } catch (e) {
      setStatus("error");
      setErrorMsg(
        e.message === "Failed to fetch"
          ? "Couldn't reach the register. Check the backend is running and CORS is enabled for this origin."
          : e.message
      );
    }
  }, []);

  useEffect(() => {
    fetchAll(baseUrl);
  }, [baseUrl, fetchAll]);

  const openNewAdmission = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFormError("");
    setPanelOpen(true);
  };

  const openEdit = (student) => {
    setEditingId(student.id);
    setForm({
      name: student.name || "",
      rollno: student.rollno ?? "",
      age: student.age ?? "",
      email: student.email || "",
      subject: student.subject || "",
    });
    setFormError("");
    setPanelOpen(true);
  };

  const closePanel = () => {
    setPanelOpen(false);
    setFormError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      setFormError("Name and email are required to file this record.");
      return;
    }
    setSaving(true);
    setFormError("");
    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      subject: form.subject.trim(),
      age: Number(form.age) || 0,
      rollno: Number(form.rollno) || 0,
    };
    try {
      const isEdit = editingId !== null;
      const res = await fetch(
        isEdit ? `${baseUrl}/update/${editingId}` : `${baseUrl}/create`,
        {
          method: isEdit ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      if (!res.ok) throw new Error(`Couldn't save this record (status ${res.status}).`);
      await fetchAll(baseUrl);
      setPanelOpen(false);
    } catch (e) {
      setFormError(e.message === "Failed to fetch" ? "Couldn't reach the register to save this." : e.message);
    } finally {
      setSaving(false);
    }
  };

  const withdraw = async (id) => {
    setBusyId(id);
    try {
      const res = await fetch(`${baseUrl}/delete-softly/${id}`, { method: "PATCH" });
      if (!res.ok) throw new Error("Couldn't withdraw this student.");
      await fetchAll(baseUrl);
    } catch (e) {
      setErrorMsg(e.message);
    } finally {
      setBusyId(null);
    }
  };

  const removeForever = async (id) => {
    if (!window.confirm("Erase this record permanently? This cannot be undone.")) return;
    setBusyId(id);
    try {
      const res = await fetch(`${baseUrl}/delete/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Couldn't erase this record.");
      await fetchAll(baseUrl);
    } catch (e) {
      setErrorMsg(e.message);
    } finally {
      setBusyId(null);
    }
  };

  const connect = (e) => {
    e.preventDefault();
    setBaseUrl(urlDraft.replace(/\/+$/, ""));
  };

  const filtered = students.filter((s) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      (s.name || "").toLowerCase().includes(q) ||
      (s.subject || "").toLowerCase().includes(q) ||
      String(s.rollno || "").includes(q) ||
      (s.email || "").toLowerCase().includes(q)
    );
  });

  return (
    <div
      style={{
        fontFamily: "'Inter', 'Segoe UI', sans-serif",
        background: PARCHMENT,
        color: CHARCOAL,
        minHeight: "100%",
        padding: "0",
        position: "relative",
      }}
    >
      <style>{`
        ${FONT_IMPORT}
        .reg-input, .reg-select {
          width: 100%;
          font-family: 'Inter', sans-serif;
          font-size: 14px;
          padding: 9px 11px;
          border: 1px solid ${PARCHMENT_LINE};
          background: #FFFDF7;
          color: ${CHARCOAL};
          border-radius: 3px;
          outline: none;
          box-sizing: border-box;
        }
        .reg-input:focus, .reg-select:focus {
          border-color: ${BRASS};
          box-shadow: 0 0 0 3px rgba(169,128,63,0.15);
        }
        .reg-label {
          font-size: 11px;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: ${MUTED};
          font-weight: 600;
          display: block;
          margin-bottom: 5px;
        }
        .stamp {
          display: inline-block;
          font-family: 'IBM Plex Mono', monospace;
          font-size: 10.5px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          padding: 3px 9px;
          border: 1.5px dashed;
          border-radius: 3px;
          transform: rotate(-2deg);
          font-weight: 500;
        }
        .row-btn {
          background: transparent;
          border: 1px solid ${PARCHMENT_LINE};
          border-radius: 3px;
          cursor: pointer;
          padding: 6px 7px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: ${MUTED};
          transition: all 0.12s ease;
        }
        .row-btn:hover { border-color: ${BRASS}; color: ${BRASS_DARK}; background: #FFFDF7; }
        .row-btn.danger:hover { border-color: ${BRICK}; color: ${BRICK_DARK}; }
        .row-btn:disabled { opacity: 0.4; cursor: default; }
        .ledger-row:hover { background: rgba(169,128,63,0.06); }
        @media (max-width: 720px) {
          .ledger-head { display: none; }
          .ledger-row { display: block !important; padding: 14px 16px !important; }
          .ledger-cell { display: block !important; padding: 2px 0 !important; text-align: left !important; }
        }
      `}</style>

      {/* Header */}
      <div
        style={{
          background: INK,
          color: "#EFE7D2",
          padding: "22px 28px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 14,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: "50%",
              border: `2px solid ${BRASS}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <BookOpen size={19} color={BRASS} strokeWidth={1.6} />
          </div>
          <div>
            <div
              style={{
                fontFamily: "'Zilla Slab', Georgia, serif",
                fontWeight: 700,
                fontSize: 21,
                letterSpacing: "0.01em",
              }}
            >
              Student Register
            </div>
            <div style={{ fontSize: 12, color: "#B9AE94", letterSpacing: "0.03em" }}>
              Roll call — {students.length} {students.length === 1 ? "record" : "records"} on file
            </div>
          </div>
        </div>
        <button
          onClick={openNewAdmission}
          style={{
            background: BRASS,
            color: "#241C0E",
            border: "none",
            borderRadius: 3,
            padding: "10px 16px",
            fontSize: 13,
            fontWeight: 600,
            display: "flex",
            alignItems: "center",
            gap: 7,
            cursor: "pointer",
            letterSpacing: "0.02em",
          }}
        >
          <Plus size={16} strokeWidth={2.2} /> New admission
        </button>
      </div>

      {/* Connection bar */}
      <form
        onSubmit={connect}
        style={{
          display: "flex",
          gap: 8,
          alignItems: "center",
          padding: "12px 28px",
          borderBottom: `1px solid ${PARCHMENT_LINE}`,
          flexWrap: "wrap",
          background: "#FBF6E9",
        }}
      >
        <span style={{ fontSize: 12, color: MUTED, fontWeight: 600, letterSpacing: "0.03em" }}>
          API
        </span>
        <input
          className="reg-input"
          style={{ maxWidth: 340, fontFamily: "'IBM Plex Mono', monospace", fontSize: 12.5 }}
          value={urlDraft}
          onChange={(e) => setUrlDraft(e.target.value)}
          placeholder="http://localhost:8080/api/students"
        />
        <button
          type="submit"
          className="row-btn"
          style={{ padding: "8px 12px", fontSize: 12.5, fontWeight: 600, color: CHARCOAL }}
        >
          Connect
        </button>
        <button
          type="button"
          onClick={() => fetchAll(baseUrl)}
          className="row-btn"
          title="Refresh"
        >
          <RefreshCw size={14} className={status === "loading" ? "spin" : ""} />
        </button>
        <div style={{ position: "relative", marginLeft: "auto", minWidth: 200, flex: "1 1 200px" }}>
          <Search size={14} color={MUTED} style={{ position: "absolute", left: 10, top: 10 }} />
          <input
            className="reg-input"
            style={{ paddingLeft: 30 }}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, roll no, subject..."
          />
        </div>
      </form>

      {/* Body */}
      <div style={{ padding: "20px 28px 60px" }}>
        {status === "error" && (
          <div
            style={{
              display: "flex",
              gap: 10,
              alignItems: "flex-start",
              background: "#FBEAE8",
              border: `1px solid ${BRICK}`,
              borderRadius: 4,
              padding: "12px 14px",
              marginBottom: 18,
              color: BRICK_DARK,
              fontSize: 13.5,
            }}
          >
            <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>{errorMsg}</span>
          </div>
        )}

        {status === "loading" && students.length === 0 && (
          <div style={{ textAlign: "center", padding: "60px 0", color: MUTED, fontSize: 13.5 }}>
            Opening the ledger…
          </div>
        )}

        {status === "ready" && filtered.length === 0 && (
          <div
            style={{
              textAlign: "center",
              padding: "70px 20px",
              border: `1px dashed ${PARCHMENT_LINE}`,
              borderRadius: 6,
              background: "#FFFDF7",
            }}
          >
            <div style={{ fontFamily: "'Zilla Slab', serif", fontSize: 18, marginBottom: 6, color: INK }}>
              {students.length === 0 ? "The register is empty" : "No matches"}
            </div>
            <div style={{ fontSize: 13.5, color: MUTED, marginBottom: 18 }}>
              {students.length === 0
                ? "Enroll your first student to begin the roll call."
                : "Try a different name, roll number, or subject."}
            </div>
            {students.length === 0 && (
              <button
                onClick={openNewAdmission}
                style={{
                  background: "transparent",
                  border: `1.5px solid ${BRASS}`,
                  color: BRASS_DARK,
                  padding: "9px 16px",
                  borderRadius: 3,
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Enroll a student
              </button>
            )}
          </div>
        )}

        {filtered.length > 0 && (
          <div
            style={{
              border: `1px solid ${PARCHMENT_LINE}`,
              borderRadius: 5,
              overflow: "hidden",
              background: "#FFFDF7",
            }}
          >
            <div
              className="ledger-head"
              style={{
                display: "grid",
                gridTemplateColumns: "70px 1.4fr 1fr 1.5fr 60px 90px 118px",
                gap: 8,
                padding: "10px 16px",
                background: PARCHMENT,
                borderBottom: `1px solid ${PARCHMENT_LINE}`,
                fontSize: 10.5,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                color: MUTED,
                fontWeight: 600,
              }}
            >
              <div>Roll no.</div>
              <div>Name</div>
              <div>Subject</div>
              <div>Email</div>
              <div>Age</div>
              <div>Status</div>
              <div style={{ textAlign: "right" }}>Actions</div>
            </div>
            {filtered.map((s, i) => (
              <div
                key={s.id}
                className="ledger-row"
                style={{
                  display: "grid",
                  gridTemplateColumns: "70px 1.4fr 1fr 1.5fr 60px 90px 118px",
                  gap: 8,
                  padding: "12px 16px",
                  borderBottom:
                    i === filtered.length - 1 ? "none" : `1px solid ${PARCHMENT_LINE}`,
                  fontSize: 13.5,
                  alignItems: "center",
                }}
              >
                <div className="ledger-cell" style={{ fontFamily: "'IBM Plex Mono', monospace", color: BRASS_DARK }}>
                  {String(s.rollno).padStart(3, "0")}
                </div>
                <div className="ledger-cell" style={{ fontWeight: 600, color: INK }}>{s.name}</div>
                <div className="ledger-cell" style={{ color: MUTED }}>{s.subject || "—"}</div>
                <div className="ledger-cell" style={{ color: MUTED, fontSize: 12.5, wordBreak: "break-word" }}>
                  {s.email}
                </div>
                <div className="ledger-cell">{s.age}</div>
                <div className="ledger-cell">
                  <span className="stamp" style={{ color: SAGE_DARK, borderColor: SAGE }}>
                    Enrolled
                  </span>
                </div>
                <div
                  className="ledger-cell"
                  style={{ display: "flex", justifyContent: "flex-end", gap: 5 }}
                >
                  <button className="row-btn" title="Edit" onClick={() => openEdit(s)}>
                    <Pencil size={14} />
                  </button>
                  <button
                    className="row-btn"
                    title="Withdraw (soft delete)"
                    disabled={busyId === s.id}
                    onClick={() => withdraw(s.id)}
                  >
                    <Archive size={14} />
                  </button>
                  <button
                    className="row-btn danger"
                    title="Erase permanently"
                    disabled={busyId === s.id}
                    onClick={() => removeForever(s.id)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Slide-over admission panel */}
      {panelOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(29,43,58,0.35)",
            display: "flex",
            justifyContent: "flex-end",
            zIndex: 50,
          }}
          onClick={closePanel}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "min(420px, 100%)",
              background: "#FFFDF7",
              height: "100%",
              boxShadow: "-6px 0 24px rgba(0,0,0,0.18)",
              display: "flex",
              flexDirection: "column",
              borderLeft: `3px solid ${BRASS}`,
            }}
          >
            <div
              style={{
                padding: "20px 24px",
                borderBottom: `1px solid ${PARCHMENT_LINE}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div>
                <div style={{ fontSize: 10.5, letterSpacing: "0.08em", color: MUTED, textTransform: "uppercase", fontWeight: 600 }}>
                  {editingId !== null ? "Amend record" : "New admission slip"}
                </div>
                <div style={{ fontFamily: "'Zilla Slab', serif", fontSize: 20, color: INK, marginTop: 2 }}>
                  {editingId !== null ? "Edit student" : "Enroll a student"}
                </div>
              </div>
              <button
                onClick={closePanel}
                style={{ background: "none", border: "none", cursor: "pointer", color: MUTED, padding: 4 }}
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ padding: 24, overflowY: "auto", flex: 1 }}>
              {formError && (
                <div
                  style={{
                    background: "#FBEAE8",
                    border: `1px solid ${BRICK}`,
                    color: BRICK_DARK,
                    fontSize: 13,
                    padding: "9px 12px",
                    borderRadius: 4,
                    marginBottom: 16,
                  }}
                >
                  {formError}
                </div>
              )}
              <div style={{ marginBottom: 16 }}>
                <label className="reg-label">Full name</label>
                <input
                  className="reg-input"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Asha Verma"
                />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
                <div>
                  <label className="reg-label">Roll no.</label>
                  <input
                    className="reg-input"
                    type="number"
                    value={form.rollno}
                    onChange={(e) => setForm({ ...form, rollno: e.target.value })}
                    placeholder="101"
                  />
                </div>
                <div>
                  <label className="reg-label">Age</label>
                  <input
                    className="reg-input"
                    type="number"
                    value={form.age}
                    onChange={(e) => setForm({ ...form, age: e.target.value })}
                    placeholder="16"
                  />
                </div>
              </div>
              <div style={{ marginBottom: 16 }}>
                <label className="reg-label">Email</label>
                <input
                  className="reg-input"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="name@school.edu"
                />
              </div>
              <div style={{ marginBottom: 24 }}>
                <label className="reg-label">Subject</label>
                <input
                  className="reg-input"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="Physics"
                />
              </div>

              <div style={{ display: "flex", gap: 10 }}>
                <button
                  type="submit"
                  disabled={saving}
                  style={{
                    flex: 1,
                    background: BRASS,
                    color: "#241C0E",
                    border: "none",
                    borderRadius: 3,
                    padding: "11px 14px",
                    fontSize: 13.5,
                    fontWeight: 600,
                    cursor: saving ? "default" : "pointer",
                    opacity: saving ? 0.7 : 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                  }}
                >
                  {saving ? "Filing…" : editingId !== null ? "Save changes" : "Enroll student"}
                  {!saving && <ChevronRight size={15} />}
                </button>
                <button
                  type="button"
                  onClick={closePanel}
                  style={{
                    background: "transparent",
                    border: `1px solid ${PARCHMENT_LINE}`,
                    color: MUTED,
                    borderRadius: 3,
                    padding: "11px 16px",
                    fontSize: 13.5,
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
