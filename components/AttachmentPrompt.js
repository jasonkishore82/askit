"use client";

import { useState } from "react";
import { FileIcon } from "@/components/Icons";
import { formatBytes } from "@/lib/format";
import styles from "./AttachmentPrompt.module.css";

export const ATTACHMENT_STATUS = { PENDING: "pending", ADDED: "added", SKIPPED: "skipped" };

// Asks whether files attached in chat go into a project's knowledge base. Nothing is
// added until the person picks a project and confirms.
export default function AttachmentPrompt({ message, projects, filesAvailable, onAdd, onSkip }) {
  const [projectId, setProjectId] = useState(
    projects.some((p) => p.id === message.suggestedProjectId) ? message.suggestedProjectId : projects[0]?.id
  );
  const { files, status } = message;
  const subject = files.length === 1 ? files[0].name : `these ${files.length} files`;
  const addedTo = projects.find((p) => p.id === message.addedToProjectId);

  return (
    <div className={styles.card}>
      <ul className={styles.files}>
        {files.map((file, index) => (
          <li key={`${index}-${file.name}`} className={styles.file}>
            <FileIcon width={16} height={16} />
            <span className={styles.name}>{file.name}</span>
            <span className={styles.size}>{formatBytes(file.size)}</span>
          </li>
        ))}
      </ul>

      {status === ATTACHMENT_STATUS.ADDED && (
        <p className={styles.result}>Added to {addedTo?.name ?? "a project that was deleted"}.</p>
      )}
      {status === ATTACHMENT_STATUS.SKIPPED && <p className={styles.result}>Not added to the knowledge base.</p>}
      {status === ATTACHMENT_STATUS.PENDING && !filesAvailable && (
        <p className={styles.result}>The page was reloaded, so the file is gone. Attach it again to add it.</p>
      )}
      {status === ATTACHMENT_STATUS.PENDING && filesAvailable && (
        <form
          className={styles.ask}
          onSubmit={(e) => {
            e.preventDefault();
            onAdd(projectId);
          }}
        >
          <label className={styles.question} htmlFor={`attach-${message.id}`}>
            Add {subject} to the knowledge base of
          </label>
          <div className={styles.controls}>
            <select
              id={`attach-${message.id}`}
              className={`input ${styles.select}`}
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
            >
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
            <button type="submit" className="btn btn-primary">
              Add
            </button>
            <button type="button" className="btn btn-secondary" onClick={onSkip}>
              Not now
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
