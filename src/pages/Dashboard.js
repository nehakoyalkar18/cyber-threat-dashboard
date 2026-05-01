// src/pages/Dashboard.js
import React, { useEffect, useState } from "react";
import axios from "axios";
import { Bar, Pie, Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
} from "chart.js";
import SettingsModal from "../components/SettingsModal"; // adjust path if needed

ChartJS.register(
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
);

export default function Dashboard() {
  const [threats, setThreats] = useState([]);
  const [filter, setFilter] = useState("All");
  const [hoveredCard, setHoveredCard] = useState(null);
  const [darkMode, setDarkMode] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  // Settings / Quick actions state
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [appSettings, setAppSettings] = useState({
    autoRefresh: true,
    refreshInterval: 60,
    exportFormat: "csv",
    notifyEmail: "",
    webhookUrl: "",
    retentionDays: 30,
    apiKey: null,
  });

  useEffect(() => {
    fetchThreats();
    // optional auto refresh
    let id;
    if (appSettings.autoRefresh) {
      id = setInterval(fetchThreats, appSettings.refreshInterval * 1000);
    }
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appSettings.autoRefresh, appSettings.refreshInterval]);

  const fetchThreats = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/threats");
      setThreats(res.data || []);
      setLastUpdated(new Date().toISOString());
    } catch (err) {
      console.error("Failed to fetch threats:", err);
      setLastUpdated(new Date().toISOString());
    }
  };

  const totalThreats = threats.length;
  const highCount = threats.filter(
    (t) => t.severity === "High" || t.severity === "Critical"
  ).length;
  const countryCount = new Set(threats.map((t) => t.country)).size;

  // Attack type counts for bar chart
  const attackCounts = {};
  threats.forEach((t) => {
    attackCounts[t.type] = (attackCounts[t.type] || 0) + 1;
  });

  // Severity distribution
  const severityCounts = threats.reduce(
    (acc, t) => {
      const s = t.severity || "Unknown";
      acc[s] = (acc[s] || 0) + 1;
      return acc;
    },
    { Critical: 0, High: 0, Medium: 0, Low: 0, Unknown: 0 }
  );

  // Trend (threats per day)
  const trendMap = {};
  threats.forEach((t) => {
    const date = t.timestamp ? new Date(t.timestamp).toISOString().slice(0, 10) : "unknown";
    trendMap[date] = (trendMap[date] || 0) + 1;
  });
  const trendLabels = Object.keys(trendMap).sort();
  const trendValues = trendLabels.map((d) => trendMap[d]);

  const barData = {
    labels: Object.keys(attackCounts),
    datasets: [
      {
        label: "Attacks",
        data: Object.values(attackCounts),
        backgroundColor: Object.keys(attackCounts).map((_, i) =>
          ["#ef4444", "#f59e0b", "#3b82f6", "#10b981", "#7c3aed"][i % 5]
        ),
        borderRadius: 8,
        barThickness: 36,
      },
    ],
  };

  const pieData = {
    labels: ["Critical", "High", "Medium", "Low", "Unknown"],
    datasets: [
      {
        data: [
          severityCounts.Critical || 0,
          severityCounts.High || 0,
          severityCounts.Medium || 0,
          severityCounts.Low || 0,
          severityCounts.Unknown || 0,
        ],
        backgroundColor: ["#7c3aed", "#ef4444", "#f59e0b", "#10b981", "#6b7280"],
        hoverOffset: 8,
      },
    ],
  };

  const lineData = {
    labels: trendLabels.length ? trendLabels : ["No data"],
    datasets: [
      {
        label: "Threats over time",
        data: trendValues.length ? trendValues : [0],
        borderColor: "#3b82f6",
        backgroundColor: "rgba(59,130,246,0.12)",
        tension: 0.3,
        pointRadius: 3,
        fill: true,
      },
    ],
  };

  const commonChartOptions = {
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: { mode: "index", intersect: false },
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: darkMode ? "#e6eef8" : "#0f172a" } },
      y: { beginAtZero: true, grid: { display: false }, ticks: { color: darkMode ? "#e6eef8" : "#0f172a" } },
    },
  };

  const filteredThreats = threats
  .filter(t => t.type && t.country && t.severity) 
  .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))// 🚀 removes empty rows
  .filter(t => filter === "All" || t.severity === filter);

  const handleDelete = async (id) => {
  if (!window.confirm("Delete this threat?")) return;

  try {
    await axios.delete(`http://localhost:5000/api/threats/${id}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("authToken")}`
      }
    });

    // remove from UI instantly
    setThreats(prev => prev.filter(t => (t._id || t.id) !== id));
  } catch (err) {
    console.error(err);
    alert("Delete failed");
  }
};

  /* ---------- Quick action helpers ---------- */

  function downloadFile(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  async function exportCSV() {
    try {
      const res = await axios.get("http://localhost:5000/api/threats");
      const data = res.data || [];

      if (appSettings.exportFormat === "json") {
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
        downloadFile(blob, `threats_${Date.now()}.json`);
        return;
      }

      if (!data.length) {
        alert("No data to export");
        return;
      }

      const keys = Object.keys(data[0]);
      const csv = [
        keys.join(","),
        ...data.map((row) =>
          keys
            .map((k) => {
              const val = row[k] === null || row[k] === undefined ? "" : String(row[k]).replace(/"/g, '""');
              return `"${val}"`;
            })
            .join(",")
        ),
      ].join("\n");

      const blob = new Blob([csv], { type: "text/csv" });
      downloadFile(blob, `threats_${Date.now()}.csv`);
    } catch (err) {
      console.error(err);
      alert("Export failed");
    }
  }

  function viewReports() {
    window.location.href = "/reports";
  }

  async function downloadLatestReport() {
    try {
      const res = await axios.get("http://localhost:5000/api/reports/latest", { responseType: "blob" });
      const disposition = res.headers["content-disposition"] || "";
      const filenameMatch = disposition.match(/filename="?(.+)"?/);
      const filename = (filenameMatch && filenameMatch[1]) || `report_${Date.now()}.pdf`;
      downloadFile(res.data, filename);
    } catch (err) {
      console.error(err);
      alert("Failed to download report");
    }
  }

  async function regenerateApiKey() {
    try {
      const res = await axios.post("http://localhost:5000/api/settings/regenerate-key");
      const newKey = res.data?.apiKey || `key_${Math.random().toString(36).slice(2, 12)}`;
      setAppSettings((s) => ({ ...s, apiKey: newKey }));
      alert("API key regenerated");
    } catch (err) {
      console.error(err);
      alert("Failed to regenerate API key");
    }
  }

  return (
    <div style={{ minHeight: "100vh", background: darkMode ? "#0b1220" : "#f3f4f6", color: darkMode ? "#e6eef8" : "#0f172a", padding: "24px" }}>
      {/* Header */}
      <header style={headerStyle(darkMode)}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={logoStyle}>🛡️</div>
          <div>
            <h1 style={{ margin: 0, fontSize: 20 }}>Threat Analytics</h1>
            <div style={{ fontSize: 12, opacity: 0.8 }}>{lastUpdated ? `Last updated: ${new Date(lastUpdated).toLocaleString()}` : "No data yet"}</div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button onClick={ fetchThreats} style={iconBtnStyle(darkMode)}>🔄 Refresh</button>
          <button onClick={() => setDarkMode((s) => !s)} style={iconBtnStyle(darkMode)}>
            {darkMode ? "🌙 Dark" : "☀️ Light"}
          </button>
        </div>
      </header>

      {/* Main layout */}
      <main style={{ maxWidth: 1200, margin: "24px auto", display: "grid", gridTemplateColumns: "1fr 420px", gap: 24 }}>
        {/* Left column */}
        <section>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
            <StatCard
              title="Total Threats"
              value={totalThreats}
              accent="#3b82f6"
              hovered={hoveredCard === "total"}
              onEnter={() => setHoveredCard("total")}
              onLeave={() => setHoveredCard(null)}
              darkMode={darkMode}
            />
            <StatCard
              title="High Risk"
              value={highCount}
              accent="#ef4444"
              hovered={hoveredCard === "high"}
              onEnter={() => setHoveredCard("high")}
              onLeave={() => setHoveredCard(null)}
              darkMode={darkMode}
            />
            <StatCard
              title="Countries"
              value={countryCount}
              accent="#10b981"
              hovered={hoveredCard === "countries"}
              onEnter={() => setHoveredCard("countries")}
              onLeave={() => setHoveredCard(null)}
              darkMode={darkMode}
            />
          </div>

          {highCount > 0 && (
            <div style={{ marginTop: 18, padding: "12px 16px", borderRadius: 10, background: "linear-gradient(90deg,#ffedd5,#fecaca)", color: "#7c2d2d", fontWeight: 600 }}>
              ⚠️ {highCount} high/critical threats detected — review immediately
            </div>
          )}

          <div style={{ marginTop: 22, padding: 18, borderRadius: 12, background: darkMode ? "#071025" : "white", boxShadow: "0 6px 20px rgba(2,6,23,0.08)" }}>
            <h3 style={{ marginTop: 0 }}>📊 Attack Types</h3>
            <div style={{ height: 260 }}>
              <Bar data={barData} options={commonChartOptions} />
            </div>
          </div>

          <div style={{ marginTop: 22, padding: 18, borderRadius: 12, background: darkMode ? "#071025" : "white", boxShadow: "0 6px 20px rgba(2,6,23,0.08)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ margin: 0 }}>🔍 Threats</h3>
              <div style={{ fontSize: 13, opacity: 0.8 }}>{filteredThreats.length} shown</div>
            </div>

            <div style={{ marginTop: 12 }}>
              {["All", "Critical", "High", "Medium", "Low"].map((level) => (
                <button
                  key={level}
                  onClick={() => setFilter(level)}
                  style={filterBtn(filter === level, darkMode)}
                >
                  {level}
                </button>
              ))}
            </div>

            <div style={{ marginTop: 14, overflowX: "auto" }}>
              <table style={tableStyle}>
                <thead style={tableHead(darkMode)}>
                  <tr>
                    <th style={thStyle}>ID</th>
                    <th style={thStyle}>Type</th>
                    <th style={thStyle}>Country</th>
                    <th style={thStyle}>Severity</th>
                    <th style={thStyle}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredThreats.map((t, i) => (
                    <tr key={t._id || i} style={i % 2 === 0 ? tableRowEven(darkMode) : tableRowOdd(darkMode)}>
  <td style={tdStyle}>{t._id}</td>
  <td style={tdStyle}>{t.type}</td>
  <td style={tdStyle}>{t.country || "—"}</td>
  <td style={tdStyle}>
    <span style={badgeStyle(t.severity, darkMode)}>
      {severityIcon(t.severity)} {t.severity}
    </span>
  </td>
  <td style={tdStyle}>
    {t.timestamp ? new Date(t.timestamp).toLocaleString() : "—"}
  </td>
  <td style={tdStyle}>
    <button
      onClick={() => handleDelete(t._id)}
      style={{
        background: "#ef4444",
        color: "white",
        border: "none",
        padding: "6px 10px",
        borderRadius: 6,
        cursor: "pointer"
      }}
    >
      Delete
    </button>
  </td>
</tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Right column */}
        <aside>
          <div style={{ padding: 18, borderRadius: 12, background: darkMode ? "#071025" : "white", boxShadow: "0 6px 20px rgba(2,6,23,0.08)" }}>
            <h3 style={{ marginTop: 0 }}>Severity Distribution</h3>
            <div style={{ height: 220 }}>
              <Pie data={pieData} options={{ plugins: { legend: { position: "bottom", labels: { color: darkMode ? "#e6eef8" : "#0f172a" } } } }} />
            </div>
            <div style={{ marginTop: 12, display: "flex", gap: 8, flexWrap: "wrap" }}>
              {["Critical", "High", "Medium", "Low"].map((s) => (
                <div key={s} style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 13 }}>
                  <span style={{ width: 10, height: 10, borderRadius: 3, background: severityColor(s) }} />
                  <strong style={{ minWidth: 70 }}>{s}</strong>
                  <span style={{ opacity: 0.8 }}>{severityCounts[s] || 0}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ marginTop: 18, padding: 18, borderRadius: 12, background: darkMode ? "#071025" : "white", boxShadow: "0 6px 20px rgba(2,6,23,0.08)" }}>
            <h3 style={{ marginTop: 0 }}>Trend</h3>
            <div style={{ height: 180 }}>
              <Line data={lineData} options={commonChartOptions} />
            </div>
          </div>

          <div style={{ marginTop: 18, padding: 14, borderRadius: 12, background: darkMode ? "#071025" : "white", boxShadow: "0 6px 20px rgba(2,6,23,0.08)" }}>
            <h4 style={{ margin: "0 0 8px 0" }}>Quick Actions</h4>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <button style={actionBtn(darkMode)} onClick={exportCSV}>⬇️ Export CSV/JSON</button>
              <button style={actionBtn(darkMode)} onClick={viewReports}>📄 View Reports</button>
              <button style={actionBtn(darkMode)} onClick={downloadLatestReport}>📥 Download Latest Report</button>
              <button style={actionBtn(darkMode)} onClick={() => setSettingsOpen(true)}>⚙️ Settings</button>
              <button style={actionBtn(darkMode)} onClick={regenerateApiKey}>🔑 Regenerate API Key</button>
            </div>
          </div>
        </aside>
      </main>

      {/* Settings modal */}
      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={appSettings}
        onSave={(newSettings) => {
          setAppSettings(newSettings);
          axios.post("http://localhost:5000/api/settings", newSettings).catch(console.error);
        }}
      />
    </div>
  );
}

/* ---------- Small helper components & styles ---------- */

function StatCard({ title, value, accent, hovered, onEnter, onLeave, darkMode }) {
  return (
    <div
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      style={{
        background: darkMode ? "linear-gradient(135deg,#071025,#071a2b)" : "linear-gradient(135deg,#ffffff,#f8fafc)",
        padding: 18,
        borderRadius: 12,
        boxShadow: hovered ? "0 12px 30px rgba(2,6,23,0.18)" : "0 6px 18px rgba(2,6,23,0.08)",
        transform: hovered ? "translateY(-6px) scale(1.02)" : "translateY(0)",
        transition: "all 220ms ease",
        borderLeft: `4px solid ${accent}`,
        textAlign: "center",
      }}
    >
      <div style={{ fontSize: 13, opacity: 0.85 }}>{title}</div>
      <div style={{ fontSize: 22, fontWeight: 700, marginTop: 8 }}>{value}</div>
    </div>
  );
}

function severityIcon(sev) {
  if (!sev) return "•";
  if (sev === "Critical") return "💥";
  if (sev === "High") return "🔥";
  if (sev === "Medium") return "⚠️";
  if (sev === "Low") return "ℹ️";
  return "•";
}

function severityColor(s) {
  if (s === "Critical") return "#7c3aed";
  if (s === "High") return "#ef4444";
  if (s === "Medium") return "#f59e0b";
  if (s === "Low") return "#10b981";
  return "#6b7280";
}

/* ---------- Styles ---------- */

const headerStyle = (dark) => ({
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  maxWidth: 1200,
  margin: "0 auto",
  padding: "12px 0",
  color: dark ? "#e6eef8" : "#0f172a",
});

const logoStyle = {
  width: 44,
  height: 44,
  borderRadius: 10,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  background: "linear-gradient(135deg,#0ea5a4,#3b82f6)",
  color: "white",
  fontSize: 20,
};

const iconBtnStyle = (dark) => ({
  background: dark ? "#0f172a" : "#eef2ff",
  color: dark ? "#e6eef8" : "#0f172a",
  border: "none",
  padding: "8px 12px",
  borderRadius: 8,
  cursor: "pointer",
  boxShadow: "0 4px 12px rgba(2,6,23,0.06)",
});

const filterBtn = (active, dark) => ({
  marginRight: 10,
  padding: "8px 12px",
  borderRadius: 8,
  border: "none",
  background: active ? (dark ? "#0ea5a4" : "#0f172a") : (dark ? "#0b1220" : "#e5e7eb"),
  color: active ? "white" : dark ? "#e6eef8" : "#0f172a",
  cursor: "pointer",
  transition: "all 180ms ease",
});

const tableStyle = {
  width: "100%",
  borderCollapse: "collapse",
  marginTop: 12,
};

const tableHead = (dark) => ({
  background: dark ? "#071a2b" : "#0f172a",
  color: "white",
  position: "sticky",
  top: 0,
  zIndex: 2,
});

const thStyle = {
  padding: "12px 10px",
  textAlign: "left",
  fontSize: 13,
};

const tdStyle = {
  padding: "12px 10px",
  fontSize: 14,
};

const tableRowEven = (dark) => ({
  background: dark ? "#071025" : "#ffffff",
});

const tableRowOdd = (dark) => ({
  background: dark ? "#061423" : "#fbfbfd",
});

const badgeStyle = (severity, dark) => ({
  background:
    severity === "Critical"
      ? "#7c3aed"
      : severity === "High"
      ? "#ef4444"
      : severity === "Medium"
      ? "#f59e0b"
      : severity === "Low"
      ? "#10b981"
      : "#6b7280",
  color: "white",
  padding: "6px 10px",
  borderRadius: 999,
  fontSize: 13,
  display: "inline-flex",
  alignItems: "center",
  gap: 8,
});

const actionBtn = (dark) => ({
  padding: "10px 12px",
  borderRadius: 8,
  border: "none",
  background: dark ? "#0ea5a4" : "#eef2ff",
  color: dark ? "#042027" : "#0f172a",
  cursor: "pointer",
  textAlign: "left",
});
