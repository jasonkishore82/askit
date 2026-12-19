"use client";

import { useEffect, useState } from "react";
import ConfirmDialog from "@/components/ConfirmDialog";
import PageHeader from "@/components/PageHeader";
import { useData } from "@/lib/data/DataProvider";
import styles from "./page.module.css";

const RETRIEVAL_LIMITS = {
  chunkSize: { min: 200, max: 4000, step: 50 },
  chunkOverlap: { min: 0, max: 1000, step: 10 },
  topK: { min: 1, max: 20, step: 1 },
};

function validate(form) {
  const errors = {};
  for (const [key, { min, max }] of Object.entries(RETRIEVAL_LIMITS)) {
    const value = Number(form[key]);
    if (!Number.isInteger(value) || value < min || value > max) {
      errors[key] = `Enter a whole number from ${min} to ${max}.`;
    }
  }
  if (!errors.chunkOverlap && !errors.chunkSize && Number(form.chunkOverlap) >= Number(form.chunkSize)) {
    errors.chunkOverlap = "Overlap has to be smaller than the chunk size.";
  }
  return errors;
}

function Section({ title, description, children }) {
  return (
    <section className={styles.section}>
      <div className={styles.sectionIntro}>
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      <div className={styles.sectionBody}>{children}</div>
    </section>
  );
}

function NumberField({ id, label, hint, value, error, onChange }) {
  const { min, max, step } = RETRIEVAL_LIMITS[id];
  return (
    <label className="field" htmlFor={id}>
      <span className="field-label">{label}</span>
      <input
        id={id}
        type="number"
        className="input"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-invalid={error ? "true" : undefined}
        onChange={(e) => onChange(e.target.value)}
      />
      <span className={error ? styles.error : "field-hint"}>{error ?? hint}</span>
    </label>
  );
}

export default function SettingsPage() {
  const { state, updateSettings, resetLocalData } = useData();
  const [form, setForm] = useState(state.settings);
  const [saved, setSaved] = useState(false);
  const [confirmingReset, setConfirmingReset] = useState(false);

  useEffect(() => {
    setForm(state.settings);
  }, [state.settings]);

  const errors = validate(form);
  const hasErrors = Object.keys(errors).length > 0;
  const changed = JSON.stringify(form) !== JSON.stringify(state.settings);

  function setField(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
    setSaved(false);
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (hasErrors) return;
    updateSettings({
      chatModel: form.chatModel.trim(),
      embeddingModel: form.embeddingModel.trim(),
      chunkSize: Number(form.chunkSize),
      chunkOverlap: Number(form.chunkOverlap),
      topK: Number(form.topK),
    });
    setSaved(true);
  }

  return (
    <div className={styles.page}>
      <PageHeader title="Settings" />

      <form onSubmit={handleSubmit} className={styles.form}>
        <Section
          title="Models"
          description="OpenRouter model IDs. They're used once the backend is connected."
        >
          <label className="field" htmlFor="chatModel">
            <span className="field-label">Chat model</span>
            <input
              id="chatModel"
              className="input"
              placeholder="provider/model-name"
              spellCheck={false}
              value={form.chatModel}
              onChange={(e) => setField("chatModel", e.target.value)}
            />
          </label>
          <label className="field" htmlFor="embeddingModel">
            <span className="field-label">Embedding model</span>
            <input
              id="embeddingModel"
              className="input"
              placeholder="provider/model-name"
              spellCheck={false}
              value={form.embeddingModel}
              onChange={(e) => setField("embeddingModel", e.target.value)}
            />
          </label>
        </Section>

        <Section title="Retrieval" description="How documents are split and how much context each answer gets.">
          <div className={styles.grid}>
            <NumberField
              id="chunkSize"
              label="Chunk size"
              hint="Characters per chunk."
              value={form.chunkSize}
              error={errors.chunkSize}
              onChange={(value) => setField("chunkSize", value)}
            />
            <NumberField
              id="chunkOverlap"
              label="Chunk overlap"
              hint="Characters shared between neighbouring chunks."
              value={form.chunkOverlap}
              error={errors.chunkOverlap}
              onChange={(value) => setField("chunkOverlap", value)}
            />
            <NumberField
              id="topK"
              label="Chunks per answer"
              hint="How many chunks are sent with each question."
              value={form.topK}
              error={errors.topK}
              onChange={(value) => setField("topK", value)}
            />
          </div>
        </Section>

        <div className={styles.actions}>
          {saved && !changed && (
            <p className={styles.saved} role="status">
              Settings saved
            </p>
          )}
          <button type="submit" className="btn btn-primary" disabled={!changed || hasErrors}>
            Save changes
          </button>
        </div>
      </form>

      <Section
        title="Data on this device"
        description="Until the backend is connected, everything is stored in this browser."
      >
        <dl className={styles.stats}>
          <div>
            <dt>Projects</dt>
            <dd>{state.projects.length}</dd>
          </div>
          <div>
            <dt>Documents</dt>
            <dd>{state.documents.length}</dd>
          </div>
          <div>
            <dt>Chats</dt>
            <dd>{state.conversations.length}</dd>
          </div>
        </dl>
        <div>
          <button type="button" className="btn btn-danger" onClick={() => setConfirmingReset(true)}>
            Delete all local data
          </button>
        </div>
      </Section>

      <ConfirmDialog
        open={confirmingReset}
        title="Delete all local data?"
        message="All projects, documents and chats stored in this browser will be deleted, and settings go back to their defaults. It can't be undone."
        confirmLabel="Delete everything"
        onConfirm={resetLocalData}
        onClose={() => setConfirmingReset(false)}
      />
    </div>
  );
}
