"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setError(data.error);
    router.replace(data.user.role === "manager" ? "/manager" : "/employee");
    router.refresh();
  }

  return (
    <main className="login-wrap">
      <div className="panel login">
        <h1>Crystal Check-ins</h1>
        <div className="muted">Monthly performance reviews</div>

        <form onSubmit={submit}>
          <div>
            <label htmlFor="u">Username</label>
            <input id="u" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" autoFocus />
          </div>
          <div>
            <label htmlFor="p">Password</label>
            <input id="p" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
          </div>
          {error && <div className="error">{error}</div>}
          <button className="primary" disabled={busy || !username || !password}>
            {busy ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <div className="hint">
          Demo accounts, password <code>crystal123</code>
          <br />
          Manager: <code>anita</code>
          <br />
          Employees: <code>rahul</code>, <code>priya</code>, <code>arjun</code> and 17 more
        </div>
      </div>
    </main>
  );
}
