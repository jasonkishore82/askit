"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { checkLogin, getSession, startSession } from "@/lib/demoAuth";
import {
  ArrowIcon,
  AtIcon,
  EyeIcon,
  EyeOffIcon,
  FileIcon,
  LockIcon,
  MicIcon,
  UserIcon,
} from "@/components/Icons";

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
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (getSession()) router.replace("/home/");
  }, [router]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!checkLogin({ name, username, password })) {
      setError("Those details don't match. Check your name, username and password.");
      return;
    }
    setError("");
    startSession(name);
    router.push("/home/");
  }

  return (
    <main className="login-shell">
      <div className="window">
        {/* Left column: brand and preview */}
        <section className="panel-brand">
          <div className="window-dots">
            <span className="dot green" />
            <span className="dot amber" />
            <span className="dot red" />
          </div>

          <div className="brand">
            <span className="brand-mark">a</span>askit
          </div>

          <div className="brand-copy">
            <h1>Ask your documents anything.</h1>
            <p>Upload your files and get answers grounded in what they actually say.</p>
          </div>

          <div className="preview" aria-hidden="true">
            <div className="preview-head">
              <span className="preview-avatar">
                <MicIcon width={16} height={16} />
              </span>
              <div>
                <div className="preview-title">AI Assistant</div>
                <div className="preview-status">
                  <span className="status-dot" /> RAG Active
                </div>
              </div>
            </div>
            <div className="bubble bubble-ai">
              Hi! I&apos;ve indexed <span className="link">Product_Specs.pdf</span>. Ask me anything about it.
            </div>
            <div className="bubble bubble-user">What are the key specs?</div>
            <div className="file-row">
              <span className="file-icon">
                <FileIcon width={16} height={16} />
              </span>
              <span className="file-name">Product_Specs.pdf</span>
              <span className="badge badge-green">Indexed</span>
            </div>
          </div>
        </section>

        {/* Right column: form */}
        <section className="panel-form">
          <form className="form" onSubmit={handleSubmit} noValidate>
            <div className="form-head">
              <h2>Welcome back</h2>
              <p>Sign in to continue to askit.</p>
            </div>

            <Field id="name" label="Name" icon={UserIcon}>
              <input
                id="name"
                type="text"
                autoComplete="name"
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </Field>

            <Field id="username" label="Username" icon={AtIcon}>
              <input
                id="username"
                type="text"
                autoComplete="username"
                autoCapitalize="none"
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

            <p className="demo-note">Demo login for local testing only.</p>
          </form>
        </section>
      </div>
    </main>
  );
}
