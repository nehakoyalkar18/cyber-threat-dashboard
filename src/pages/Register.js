// src/pages/Register.js
import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function Register({ onRegistered }) {
  const [form, setForm] = useState({ username: "", email: "", password: "", confirm: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => setForm((s) => ({ ...s, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.username.trim() || !form.email.trim() || !form.password) {
      setError("Please fill all fields.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (form.password !== form.confirm) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      const res = await axios.post("http://localhost:5000/api/auth/register", {
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
      }, { timeout: 15000 });

      const { user, token } = res.data;
      // persist token and user
      localStorage.setItem("authToken", token);
      localStorage.setItem("authUser", JSON.stringify(user));
      setSuccess("Registration successful. Redirecting...");
      onRegistered && onRegistered(user);
      navigate("/upload"); 
    } catch (err) {
      console.error(err);
      setError(err?.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>Create account</h2>
      {error && <div style={styles.error}>{error}</div>}
      {success && <div style={styles.success}>{success}</div>}

      <form onSubmit={handleSubmit} style={styles.form}>
        <label style={styles.label}>Username</label>
        <input name="username" value={form.username} onChange={handleChange} style={styles.input} />

        <label style={styles.label}>Email</label>
        <input name="email" value={form.email} onChange={handleChange} style={styles.input} type="email" />

        <label style={styles.label}>Password</label>
        <input name="password" value={form.password} onChange={handleChange} style={styles.input} type="password" />

        <label style={styles.label}>Confirm password</label>
        <input name="confirm" value={form.confirm} onChange={handleChange} style={styles.input} type="password" />

        <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
          <button type="submit" disabled={loading} style={styles.submitBtn}>
            {loading ? "Creating..." : "Create account"}
          </button>
        </div>
      </form>
    </div>
  );
}

const styles = {
  container: { maxWidth: 480, margin: "24px auto", padding: 20, background: "white", borderRadius: 10, boxShadow: "0 8px 30px rgba(2,6,23,0.06)" },
  title: { margin: 0, marginBottom: 12 },
  form: { display: "flex", flexDirection: "column" },
  label: { fontSize: 13, marginTop: 10 },
  input: { padding: "10px 12px", borderRadius: 8, border: "1px solid #e6edf3", fontSize: 14 },
  submitBtn: { background: "#0f172a", color: "white", padding: "10px 14px", borderRadius: 8, border: "none", cursor: "pointer" },
  error: { background: "#fee2e2", color: "#991b1b", padding: 10, borderRadius: 8, marginBottom: 8 },
  success: { background: "#ecfdf5", color: "#065f46", padding: 10, borderRadius: 8, marginBottom: 8 },
};
