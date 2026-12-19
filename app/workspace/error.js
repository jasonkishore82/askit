"use client";

import styles from "../status.module.css";

export default function WorkspaceError({ reset }) {
  return (
    <main className={styles.page}>
      <h1>This page couldn&apos;t load</h1>
      <p>Try again. If it keeps happening, deleting local data in Settings resets the app.</p>
      <button type="button" className="btn btn-primary" onClick={reset}>
        Try again
      </button>
    </main>
  );
}
