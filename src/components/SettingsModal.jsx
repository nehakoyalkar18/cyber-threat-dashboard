import React, { useState, useEffect } from "react";

/**
 * Props
 * - open: boolean
 * - onClose: () => void
 * - settings: object
 * - onSave: (newSettings) => void
 */
export default function SettingsModal({ open, onClose, settings = {}, onSave }) {
  const [local, setLocal] = useState({
    autoRefresh: true,
    refreshInterval: 60,
    exportFormat: "csv",
    notifyEmail: "",
    webhookUrl: "",
    retentionDays: 30,
    showAdvanced: false,
    ...settings,
  });

  useEffect(() => setLocal((s) => ({ ...s, ...settings })), [settings]);

  if (!open) return null;

  const handleChange = (key, value) => setLocal((s) => ({ ...s, [key]: value }));

  const handleSave = () => {
    onSave(local);
    onClose();
  };

  return (
    <div style={backdrop}>
      <div style={modal}>
        <header style={modalHeader}>
          <h3 style={{ margin: 0 }}>Settings</h3>
          <button onClick={onClose} style={closeBtn}>✕</button>
        </header>

        <div style={modalBody}>
          <label style={label}>Auto refresh</label>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <input
              type="checkbox"
              checked={local.autoRefresh}
              onChange={(e) => handleChange("autoRefresh", e.target.checked)}
            />
            <small style={{ color: "#6b7280" }}>Poll server every interval</small>
          </div>

          <label style={label}>Refresh interval (seconds)</label>
          <input
            type="number"
            min={5}
            value={local.refreshInterval}
            onChange={(e) => handleChange("refreshInterval", Number(e.target.value))}
            style={input}
          />

          <label style={label}>Export format</label>
          <select value={local.exportFormat} onChange={(e) => handleChange("exportFormat", e.target.value)} style={input}>
            <option value="csv">CSV</option>
            <option value="json">JSON</option>
          </select>

          <label style={label}>Notification email</label>
          <input value={local.notifyEmail} onChange={(e) => handleChange("notifyEmail", e.target.value)} placeholder="security@company.com" style={input} />

          <label style={label}>Webhook URL</label>
          <input value={local.webhookUrl} onChange={(e) => handleChange("webhookUrl", e.target.value)} placeholder="https://hooks.example.com/..." style={input} />

          <label style={label}>Data retention (days)</label>
          <input type="number" min={1} value={local.retentionDays} onChange={(e) => handleChange("retentionDays", Number(e.target.value))} style={input} />

          <div style={{ marginTop: 12 }}>
            <button onClick={() => handleChange("showAdvanced", !local.showAdvanced)} style={secondaryBtn}>
              {local.showAdvanced ? "Hide advanced" : "Show advanced"}
            </button>
          </div>

          {local.showAdvanced && (
            <div style={{ marginTop: 12 }}>
              <label style={label}>API Key</label>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <input value={local.apiKey || "••••••••••"} readOnly style={{ ...input, flex: 1 }} />
                <button onClick={() => {
                  // mock regenerate locally; replace with API call
                  const newKey = `key_${Math.random().toString(36).slice(2, 12)}`;
                  handleChange("apiKey", newKey);
                }} style={actionBtn}>Regenerate</button>
              </div>

              <div style={{ marginTop: 8, fontSize: 13, color: "#6b7280" }}>
                Regenerating the API key will invalidate the previous key.
              </div>
            </div>
          )}
        </div>

        <footer style={modalFooter}>
          <button onClick={onClose} style={ghostBtn}>Cancel</button>
          <button onClick={handleSave} style={saveBtn}>Save settings</button>
        </footer>
      </div>
    </div>
  );
}

/* Styles */
const backdrop = {
  position: "fixed",
  inset: 0,
  background: "rgba(2,6,23,0.45)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 999,
};

const modal = {
  width: 720,
  maxWidth: "95%",
  background: "white",
  borderRadius: 12,
  boxShadow: "0 12px 40px rgba(2,6,23,0.3)",
  overflow: "hidden",
};

const modalHeader = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  padding: "16px 20px",
  borderBottom: "1px solid #eef2f7",
};

const closeBtn = {
  border: "none",
  background: "transparent",
  fontSize: 18,
  cursor: "pointer",
};

const modalBody = {
  padding: 20,
  display: "grid",
  gap: 10,
};

const modalFooter = {
  display: "flex",
  justifyContent: "flex-end",
  gap: 10,
  padding: 14,
  borderTop: "1px solid #eef2f7",
};

const label = { fontSize: 13, color: "#374151", marginTop: 8 };
const input = { padding: "8px 10px", borderRadius: 8, border: "1px solid #e6edf3", width: "100%" };
const saveBtn = { background: "#0f172a", color: "white", border: "none", padding: "10px 14px", borderRadius: 8, cursor: "pointer" };
const ghostBtn = { background: "#f3f4f6", color: "#0f172a", border: "none", padding: "10px 14px", borderRadius: 8, cursor: "pointer" };
const secondaryBtn = { background: "#eef2ff", border: "none", padding: "8px 10px", borderRadius: 8, cursor: "pointer" };
const actionBtn = { background: "#fef3c7", border: "none", padding: "8px 10px", borderRadius: 8, cursor: "pointer" };
