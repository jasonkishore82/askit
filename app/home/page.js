"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { endSession, getSession } from "@/lib/demoAuth";

export default function HomePage() {
  const router = useRouter();
  const [session, setSession] = useState(null);

  useEffect(() => {
    const s = getSession();
    if (!s) {
      router.replace("/");
      return;
    }
    setSession(s);
  }, [router]);

  if (!session) return null;

  return (
    <main className="login-shell">
      <div className="window home-window">
        <div className="window-dots">
          <span className="dot green" />
          <span className="dot amber" />
          <span className="dot red" />
        </div>
        <div className="home-body">
          <div className="brand">
            <span className="brand-mark">a</span>askit
          </div>
          <h1>Hi {session.name}, you&apos;re signed in.</h1>
          <p>The knowledge base and chat will live here.</p>
          <button
            type="button"
            className="submit secondary"
            onClick={() => {
              endSession();
              router.replace("/");
            }}
          >
            Log out
          </button>
        </div>
      </div>
    </main>
  );
}
