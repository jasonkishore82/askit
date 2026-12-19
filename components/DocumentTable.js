"use client";

import { useState } from "react";
import ConfirmDialog from "@/components/ConfirmDialog";
import StatusBadge from "@/components/StatusBadge";
import { FileIcon, TrashIcon } from "@/components/Icons";
import { fileExtension, formatBytes, formatDate } from "@/lib/format";
import styles from "./DocumentTable.module.css";

export default function DocumentTable({ documents, onRemove }) {
  const [removing, setRemoving] = useState(null);

  return (
    <>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">Name</th>
            <th scope="col">Status</th>
            <th scope="col">Added</th>
            <th scope="col" className={styles.numeric}>
              Size
            </th>
            <th scope="col">
              <span className={styles.srOnly}>Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {documents.map((doc) => (
            <tr key={doc.id}>
              <td>
                <span className={styles.name}>
                  <span className={styles.fileIcon} data-type={fileExtension(doc.name)}>
                    <FileIcon width={16} height={16} />
                  </span>
                  <span className={styles.fileName} title={doc.name}>
                    {doc.name}
                  </span>
                </span>
              </td>
              <td>
                <StatusBadge status={doc.status} />
              </td>
              <td className={styles.muted}>{formatDate(doc.addedAt)}</td>
              <td className={`${styles.muted} ${styles.numeric}`}>{formatBytes(doc.size)}</td>
              <td className={styles.actions}>
                <button
                  type="button"
                  className="icon-button"
                  onClick={() => setRemoving(doc)}
                  aria-label={`Remove ${doc.name}`}
                >
                  <TrashIcon width={16} height={16} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <ConfirmDialog
        open={removing !== null}
        title="Remove document?"
        message={`${removing?.name ?? "This document"} will be removed from this project.`}
        confirmLabel="Remove"
        onConfirm={() => onRemove(removing.id)}
        onClose={() => setRemoving(null)}
      />
    </>
  );
}
