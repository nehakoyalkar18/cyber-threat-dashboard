import React, { useState, useRef } from "react";
import API from "../api/api";
import { Navigate } from "react-router-dom";

/**
 * Enhanced Upload component
 * - File upload (supports .pcap, .log, .csv, .json, .txt)
 * - Drag & drop + click to select
 * - Client-side validation and friendly error messages
 * - Upload progress indicator and disabled submit while uploading
 * - Clear success / error states and form reset
 * - Accessible controls and simple inline styles (replace with CSS/Tailwind as needed)
 *
 * Expected backend: POST /api/threats accepts multipart/form-data with fields:
 *  - file (optional) - uploaded file
 *  - type (string)
 *  - country (string)
 *  - severity (string)
 *
 * If your backend expects JSON instead, switch to axios.post(url, form) without FormData.
 */

const ACCEPTED_TYPES = [
  "text/plain",
  "application/json",
  "text/csv",
  // pcap may not have a standard mime; allow by extension check too
];

function humanFileSize(bytes) {
  if (!bytes) return "0 B";
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${["B", "KB", "MB", "GB"][i]}`;
}

export default function Upload({ user }) {
  const [form, setForm] = useState({
    type: "",
    country: "",
    severity: "Low",
  });

  const [file, setFile] = useState(null);
  const [fileError, setFileError] = useState("");
  const [status, setStatus] = useState({ loading: false, success: "", error: "" });
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef(null);

  const allowedExtensions = ["pcap", "log", "csv", "json", "txt"];

  const validateFile = (f) => {
    if (!f) return true;
    const ext = f.name.split(".").pop().toLowerCase();
    if (allowedExtensions.includes(ext)) return true;
    if (ACCEPTED_TYPES.includes(f.type)) return true;
    return false;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((s) => ({ ...s, [name]: value }));
  };

  const handleFileSelect = (f) => {
    setFileError("");
    if (!f) {
      setFile(null);
      return;
    }
    if (!validateFile(f)) {
      setFile(null);
      setFileError("Unsupported file type. Allowed: .pcap, .log, .csv, .json, .txt");
      return;
    }
    // optional size limit (e.g., 20MB)
    const maxBytes = 20 * 1024 * 1024;
    if (f.size > maxBytes) {
      setFile(null);
      setFileError("File too large. Max allowed size is 20 MB.");
      return;
    }
    setFile(f);
  };

  const handleFileInput = (e) => {
    handleFileSelect(e.target.files[0]);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const dropped = e.dataTransfer.files && e.dataTransfer.files[0];
    handleFileSelect(dropped);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const resetForm = () => {
    setForm({ type: "", country: "", severity: "Low" });
    setFile(null);
    setProgress(0);
    setStatus({ loading: false, success: "", error: "" });
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async () => {
    setStatus({ loading: false, success: "", error: "" });
    setProgress(0);

    // Basic validation
    if (!form.type.trim()) {
      setStatus((s) => ({ ...s, error: "Please enter threat type." }));
      return;
    }
    if (!form.country.trim()) {
      setStatus((s) => ({ ...s, error: "Please enter country." }));
      return;
    }

    try {
      setStatus({ loading: true, success: "", error: "" });

      // Use FormData to send file + fields
      const payload = new FormData();
      payload.append("type", form.type.trim());
      payload.append("country", form.country.trim());
      payload.append("severity", form.severity);
      if (file) payload.append("file", file);

      const res = await API.post("/api/threats", payload, {
  headers: {
    "Content-Type": "multipart/form-data",
  },
  onUploadProgress: (progressEvent) => {
    if (progressEvent.total) {
      const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
      setProgress(percent);
    }
  },
  timeout: 60000,
});
      setStatus({ loading: false, success: "Threat added successfully.", error: "" });
      setProgress(100);
      // Optionally clear form after success
      setTimeout(() => resetForm(), 1200);
    } catch (err) {
      console.error(err);
      const message =
        err?.response?.data?.message ||
        err?.message ||
        "Upload failed. Please try again.";
      setStatus({ loading: false, success: "", error: message });
      setProgress(0);
    }
  };

  if (!user) {
    return (
      <div style={styles.container}>
        <h3 style={styles.title}>Please login to upload threats</h3>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>Upload Threat Data</h2>

      <div
        style={styles.dropZone}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        role="button"
        tabIndex={0}
        onClick={() => fileInputRef.current && fileInputRef.current.click()}
        onKeyDown={(e) => e.key === "Enter" && fileInputRef.current && fileInputRef.current.click()}
        aria-label="File upload drop zone"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pcap,.log,.csv,.json,.txt,text/*,application/json"
          style={{ display: "none" }}
          onChange={handleFileInput}
        />
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 28 }}>📁</div>
          <div style={{ fontWeight: 600, marginTop: 8 }}>
            {file ? file.name : "Drag & drop a file here or click to select"}
          </div>
          {file && <div style={{ fontSize: 12, color: "#6b7280" }}>{humanFileSize(file.size)}</div>}
          <div style={{ marginTop: 8, fontSize: 12, color: "#6b7280" }}>
            Supported: .pcap, .log, .csv, .json, .txt — max 20 MB
          </div>
        </div>
      </div>

      {fileError && <div style={styles.error}>{fileError}</div>}

      <div style={{ marginTop: 16 }}>
        <label style={styles.label}>Threat Type</label>
        <input
          name="type"
          placeholder="e.g., Malware, Phishing, SQL Injection"
          value={form.type}
          onChange={handleChange}
          style={styles.input}
        />
      </div>

      <div style={{ marginTop: 12 }}>
        <label style={styles.label}>Country</label>
        <input
          name="country"
          placeholder="Country (e.g., India)"
          value={form.country}
          onChange={handleChange}
          style={styles.input}
        />
      </div>

      <div style={{ marginTop: 12 }}>
        <label style={styles.label}>Severity</label>
        <select name="severity" value={form.severity} onChange={handleChange} style={styles.select}>
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
          <option>Critical</option>
        </select>
      </div>

      <div style={{ marginTop: 18, display: "flex", gap: 12, alignItems: "center" }}>
        <button
          onClick={handleSubmit}
          disabled={status.loading}
          style={{ ...styles.button, opacity: status.loading ? 0.7 : 1 }}
        >
          {status.loading ? `Uploading ${progress}%` : "Add Threat"}
        </button>

        <button
          onClick={resetForm}
          disabled={status.loading}
          style={styles.ghostBtn}
        >
          Reset
        </button>

        <div style={{ marginLeft: "auto", fontSize: 13, color: "#6b7280" }}>
          {status.success && <span style={{ color: "#059669" }}>{status.success}</span>}
          {status.error && <span style={{ color: "#dc2626" }}>{status.error}</span>}
        </div>
      </div>

      {status.loading && (
        <div style={styles.progressWrap}>
          <div style={{ ...styles.progressBar, width: `${progress}%` }} />
        </div>
      )}
    </div>
  );
}

/* ---------- Inline styles (replace with CSS or Tailwind in production) ---------- */

const styles = {
  container: {
    maxWidth: 720,
    margin: "20px auto",
    padding: 20,
    background: "white",
    borderRadius: 12,
    boxShadow: "0 6px 18px rgba(2,6,23,0.06)",
    fontFamily: "Inter, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial",
  },
  title: {
    margin: 0,
    marginBottom: 12,
    color: "#0f172a",
  },
  dropZone: {
    border: "2px dashed #e6edf3",
    padding: 18,
    borderRadius: 10,
    cursor: "pointer",
    transition: "all 160ms ease",
    background: "#fbfdff",
    textAlign: "center",
  },
  label: {
    display: "block",
    fontSize: 13,
    color: "#374151",
    marginBottom: 6,
  },
  input: {
    width: "100%",
    padding: "10px 12px",
    borderRadius: 8,
    border: "1px solid #e6edf3",
    outline: "none",
    fontSize: 14,
  },
  select: {
    width: 200,
    padding: "10px 12px",
    borderRadius: 8,
    border: "1px solid #e6edf3",
    fontSize: 14,
  },
  button: {
    background: "#0f172a",
    color: "white",
    border: "none",
    padding: "10px 14px",
    borderRadius: 8,
    cursor: "pointer",
    fontWeight: 600,
  },
  ghostBtn: {
    background: "#f3f4f6",
    color: "#0f172a",
    border: "none",
    padding: "10px 14px",
    borderRadius: 8,
    cursor: "pointer",
  },
  error: {
    marginTop: 8,
    color: "#dc2626",
    fontSize: 13,
  },
  progressWrap: {
    marginTop: 12,
    height: 8,
    background: "#eef2f7",
    borderRadius: 999,
    overflow: "hidden",
  },
  progressBar: {
    height: "100%",
    background: "linear-gradient(90deg,#3b82f6,#06b6d4)",
    transition: "width 200ms linear",
  },
};
