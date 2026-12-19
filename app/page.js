"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { checkLogin, getSession, startSession } from "@/lib/demoAuth";
import { ArrowIcon, AtIcon, EyeIcon, EyeOffIcon, LockIcon } from "@/components/Icons";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

function Field({ id, label, icon: Icon, children }) {
  return (
    <label className="field" htmlFor={id}>
      <span className="field-label">{label}</span>
      <span className="field-box">
        <Icon className="field-icon" />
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
    if (getSession()) router.replace("/home/");
  }, [router]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!checkLogin({ username, password })) {
      setError("Wrong username or password.");
      return;
    }
    setError("");
    startSession(username);
    router.push("/home/");
  }

  return (
    <main className="login-shell">
      <div className="window">
        {/* Left column: app icon */}
        <section className="panel-brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="app-icon" src={`${basePath}/askit-icon.png`} alt="askit" />
        </section>

        {/* Right column: sign in */}
        <section className="panel-form">
          <form className="form" onSubmit={handleSubmit} noValidate>
            <div className="form-head">
              <h2>Sign in</h2>
            </div>

            <Field id="username" label="Username" icon={AtIcon}>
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
            </Field>

            <Field id="password" label="Password" icon={LockIcon}>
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
                className="eye"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOffIcon /> : <EyeIcon />}
              </button>
            </Field>

            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}

            <button type="submit" className="submit">
              Sign in <ArrowIcon />
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
