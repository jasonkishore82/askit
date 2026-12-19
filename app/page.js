"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { checkLogin, getSession, startSession } from "@/lib/demoAuth";
import { ArrowIcon, AtIcon, EyeIcon, EyeOffIcon, LockIcon } from "@/components/Icons";
import styles from "./page.module.css";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
const WORKSPACE_PATH = "/workspace/";

function InputField({ id, label, icon: Icon, children }) {
  return (
    <label className="field" htmlFor={id}>
      <span className="field-label">{label}</span>
      <span className={styles.inputBox}>
        <Icon className={styles.inputIcon} />
        {children}
      </span>
    </label>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (getSession()) router.replace(WORKSPACE_PATH);
  }, [router]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!checkLogin({ username, password })) {
      setError("Wrong username or password.");
      return;
    }
    setError("");
    startSession(username);
    router.push(WORKSPACE_PATH);
  }

  return (
    <main className={styles.shell}>
      <div className={styles.window}>
        <section className={styles.brandPanel}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={styles.appIcon} src={`${basePath}/askit-icon.png`} alt="askit" />
        </section>

        <section className={styles.formPanel}>
          <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <h1>Sign in</h1>

            <InputField id="username" label="Username" icon={AtIcon}>
              <input
                id="username"
                type="text"
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                placeholder="Your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </InputField>

            <InputField id="password" label="Password" icon={LockIcon}>
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className={`icon-button ${styles.reveal}`}
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOffIcon /> : <EyeIcon />}
              </button>
            </InputField>

            {error && (
              <p className={styles.error} role="alert">
                {error}
              </p>
            )}

            <button type="submit" className={`btn btn-primary ${styles.submit}`}>
              Sign in <ArrowIcon />
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
