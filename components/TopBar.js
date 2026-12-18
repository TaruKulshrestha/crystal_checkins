"use client";

import { useRouter } from "next/navigation";

export default function TopBar({ user }) {
  const router = useRouter();

  async function logout() {
    await fetch("/api/logout", { method: "POST" });
    router.replace("/");
    router.refresh();
  }

  return (
    <header className="topbar">
      <div className="brand">
        Crystal <span>Check-ins</span>
      </div>
      <div className="who">
        <span>
          {user.name} <span className="muted">· {user.role === "manager" ? "Manager" : user.title}</span>
        </span>
        <button className="ghost" onClick={logout}>
          Sign out
        </button>
      </div>
    </header>
  );
}
