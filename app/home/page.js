"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Brand from "@/components/Brand";
import { endSession, getSession } from "@/lib/demoAuth";

export default function HomePage() {
  const router = useRouter();
  const [session, setSession] = useState(null);

  useEffect(() => {
    const current = getSession();
    if (!current) {
      router.replace("/");
      return;
    }
    setSession(current);
  }, [router]);

  function logOut() {
    endSession();
    router.replace("/");
  }

  if (!session) return null;

  return (
    <main className="login-shell">
      <div className="window home-window">
        <Brand height={40} />
        <h1>Signed in as {session.username}</h1>
        <button type="button" className="button-secondary" onClick={logOut}>
          Log out
        </button>
      </div>
    </main>
  );
}
