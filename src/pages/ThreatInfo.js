import React, { useState } from "react";

const threatsData = [
  {
    title: "🦠 Malware",
    color: "#ef4444",
    desc: "Malware is malicious software designed to damage systems.",
    tips: [
      "Use antivirus tools",
      "Keep systems updated",
      "Avoid untrusted downloads",
    ],
  },
  {
    title: "🎣 Phishing",
    color: "#3b82f6",
    desc: "Phishing tricks users into revealing sensitive data.",
    tips: [
      "Verify email senders",
      "Avoid suspicious links",
      "Enable MFA",
    ],
  },
  {
    title: "🌐 DDoS",
    color: "#f59e0b",
    desc: "DDoS floods systems making them unavailable.",
    tips: [
      "Use firewalls",
      "Apply traffic filtering",
      "Monitor traffic",
    ],
  },
  {
    title: "🔒 Ransomware",
    color: "#7c3aed",
    desc: "Encrypts data and demands payment.",
    tips: [
      "Keep backups",
      "Patch systems",
      "Avoid suspicious files",
    ],
  },
  {
    title: "🕵️ Insider Threats",
    color: "#10b981",
    desc: "Threats from internal users.",
    tips: [
      "Role-based access",
      "Monitor logs",
      "Train employees",
    ],
  },
  {
    title: "💻 SQL Injection",
    color: "#06b6d4",
    desc: "Injects malicious SQL queries.",
    tips: [
      "Use parameterized queries",
      "Validate inputs",
      "Restrict DB access",
    ],
  },
  {
    title: "🌐 XSS",
    color: "#f97316",
    desc: "Injects scripts into web pages.",
    tips: [
      "Sanitize inputs",
      "Use CSP",
      "Escape outputs",
    ],
  },
];

function ThreatInfo() {
  const [bgColor, setBgColor] = useState("#ffffff");
  const [activeIndex, setActiveIndex] = useState(null);

  return (
    <div
      style={{
        padding: "20px",
        minHeight: "100vh",
        background: bgColor,
        transition: "background 0.4s ease",
      }}
    >
      <h2 style={{ marginBottom: "20px" }}>Cyber Threat Information</h2>

      <div style={{ display: "grid", gap: "16px" }}>
        {threatsData.map((t, index) => {
          const isActive = activeIndex === index;

          return (
            <div
              key={index}
              onMouseEnter={() => {
                setBgColor(t.color + "20"); // light background
                setActiveIndex(index);
              }}
              onMouseLeave={() => {
                setBgColor("#ffffff");
                setActiveIndex(null);
              }}
              style={{
                ...cardStyle,
                borderLeft: `6px solid ${t.color}`,
                transform: isActive ? "scale(1.04)" : "scale(1)",
                boxShadow: isActive
                  ? "0 10px 25px rgba(0,0,0,0.2)"
                  : "0 4px 15px rgba(0,0,0,0.1)",
                background: isActive ? t.color : "#ffffff",
                color: isActive ? "#ffffff" : "#000000",
              }}
            >
              <h3 style={{ marginBottom: "8px" }}>{t.title}</h3>
              <p>{t.desc}</p>

              <ul>
                {t.tips.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const cardStyle = {
  padding: "16px",
  borderRadius: "12px",
  boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
  transition: "all 0.3s ease",
  cursor: "pointer",
};

export default ThreatInfo;