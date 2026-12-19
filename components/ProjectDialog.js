"use client";

import { useEffect, useState } from "react";
import Dialog from "@/components/Dialog";

const MAX_PROJECT_NAME = 60;

export default function ProjectDialog({ open, initialName = "", title, submitLabel, onSubmit, onClose }) {
  const [name, setName] = useState(initialName);

  useEffect(() => {
    if (open) setName(initialName);
  }, [open, initialName]);

  const trimmed = name.trim();

  function handleSubmit(e) {
    e.preventDefault();
    if (!trimmed) return;
    onSubmit(trimmed);
    onClose();
  }

  return (
    <Dialog open={open} title={title} onClose={onClose}>
      <form onSubmit={handleSubmit} className="stack">
        <label className="field">
          <span className="field-label">Project name</span>
          <input
            className="input"
            value={name}
            maxLength={MAX_PROJECT_NAME}
            onChange={(e) => setName(e.target.value)}
            placeholder="For example, Course notes"
            autoFocus
          />
        </label>
        <div className="row-end">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={!trimmed}>
            {submitLabel}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
