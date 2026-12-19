"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { DataProvider, useData } from "@/lib/data/DataProvider";
import { getSession } from "@/lib/demoAuth";
import styles from "./AppShell.module.css";

function ShellContent({ username, children }) {
  const { ready } = useData();
  if (!ready) return <div className={styles.loading} aria-busy="true" aria-label="Loading workspace" />;
  return (
    <div className={styles.shell}>
      <Sidebar username={username} />
      <main className={styles.main}>{children}</main>
    </div>
  );
}

export default function AppShell({ children }) {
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

  if (!session) return null;

  return (
    <DataProvider>
      <ShellContent username={session.username}>{children}</ShellContent>
    </DataProvider>
  );
}
