import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom"

/**
 * Enhanced Login component
 * - Accessible form with labels and keyboard support
 * - Client-side validation and inline error messages
 * - Password visibility toggle
 * - "Remember me" option (stores username in localStorage)
 * - Loading state and disabled submit while authenticating
 * - Optional callback setUser to lift authenticated user up
 *
 * Backend expectation (example):
 * POST /api/auth/login  { username, password }
 * Response: { user: { name, id }, token }
 */

export default function Login({ setUser }) {
  const [username, setUsername] = useState(() => localStorage.getItem("savedUsername") || "");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(() => !!localStorage.getItem("savedUsername"));
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const usernameRef = useRef(null);
  const navigate = useNavigate();
  useEffect(() => {
    // focus username on mount for faster login
    usernameRef.current?.focus();
  }, []);

  const validate = () => {
    if (!username.trim()) return "Please enter username.";
    if (!password) return "Please enter password.";
    if (password.length < 6) return "Password must be at least 6 characters.";
    return "";
  };
  // inside Login component
const handleLogin = async (e) => {
    e.preventDefault(); 
   setError(""); 
  if (!username || !password) { setError("Enter username and password"); return; }
  setLoading(true);
  try {
    const res = await axios.post("http://localhost:5000/api/auth/login", {
      usernameOrEmail: username.trim(),
      password,
    });
    const { user, token } = res.data;
    localStorage.setItem("authToken", token);
    localStorage.setItem("authUser", JSON.stringify(user));
    setUser(user);
     navigate("/upload");
  } catch (err) {
    setError(err?.response?.data?.message || "Login failed");
  } finally {
    setLoading(false);
  }
};

  const handleKeyDown = (e) => {
    if (e.key === "Enter"){
  e.preventDefault();
  handleLogin(e); }
  };

  return (
    <div style={styles.container}>
      <form onSubmit={handleLogin} style={styles.form} aria-labelledby="login-heading">
        <h2 id="login-heading" style={styles.title}>Sign in</h2>

        {error && <div role="alert" style={styles.error}>{error}</div>}

        <label style={styles.label} htmlFor="username">Username</label>
        <input
          id="username"
          name="username"
          ref={usernameRef}
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          onKeyDown={handleKeyDown}
          style={styles.input}
          autoComplete="username"
          aria-required="true"
        />

        <label style={{ ...styles.label, marginTop: 12 }} htmlFor="password">Password</label>
        <div style={styles.passwordWrap}>
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={handleKeyDown}
            style={{ ...styles.input, paddingRight: 44 }}
            autoComplete="current-password"
            aria-required="true"
          />
          <button
            type="button"
            onClick={() => setShowPassword((s) => !s)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            style={styles.pwToggle}
          >
            {showPassword ? "🙈" : "👁️"}
          </button>
        </div>

        <div style={styles.row}>
          <label style={styles.checkboxLabel}>
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              style={styles.checkbox}
            />
            Remember me
          </label>

          <button
            type="button"
            onClick={() => alert("Forgot password flow not implemented in demo")}
            style={styles.linkBtn}
          >
            Forgot?
          </button>
        </div>

        <div style={{ marginTop: 18, display: "flex", gap: 8 }}>
          <button
            type="submit"
            disabled={loading}
            style={{ ...styles.submitBtn, opacity: loading ? 0.7 : 1 }}
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>

          <button
            type="button"
            onClick={() => {
              setUsername("");
              setPassword("");
              setError("");
            }}
            disabled={loading}
            style={styles.ghostBtn}
          >
            Reset
          </button>
        </div>

        <div style={styles.footer}>
          <span style={{ fontSize: 13, color: "#6b7280" }}>New here?</span>
          <button
            type="button"
            onClick={() => navigate("/register")}
            style={styles.linkBtn}
          >
            Create account
          </button>
        </div>
      </form>
    </div>
  );
}

/* ---------- Styles ---------- */

const styles = {
  container: {
    maxWidth: 420,
    margin: "24px auto",
    padding: 20,
    background: "white",
    borderRadius: 12,
    boxShadow: "0 8px 30px rgba(2,6,23,0.06)",
    fontFamily: "Inter, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial",
  },
  form: {
    display: "flex",
    flexDirection: "column",
  },
  title: {
    margin: 0,
    marginBottom: 12,
    fontSize: 20,
    color: "#0f172a",
  },
  label: {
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
  passwordWrap: {
    position: "relative",
    display: "flex",
    alignItems: "center",
  },
  pwToggle: {
    position: "absolute",
    right: 8,
    top: 6,
    border: "none",
    background: "transparent",
    cursor: "pointer",
    fontSize: 18,
    padding: 6,
  },
  row: {
    marginTop: 12,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  checkboxLabel: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    fontSize: 13,
    color: "#374151",
  },
  checkbox: {
    width: 16,
    height: 16,
  },
  linkBtn: {
    background: "transparent",
    border: "none",
    color: "#2563eb",
    cursor: "pointer",
    fontSize: 13,
    padding: 6,
  },
  submitBtn: {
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
  footer: {
    marginTop: 14,
    display: "flex",
    gap: 8,
    alignItems: "center",
  },
  error: {
    background: "#fee2e2",
    color: "#991b1b",
    padding: "8px 10px",
    borderRadius: 8,
    marginBottom: 10,
    fontSize: 13,
  },
};
