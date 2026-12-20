"use client";

import { forwardRef, useState } from "react";
import { UploadIcon } from "@/components/Icons";
import { MAX_FILE_BYTES } from "@/lib/data/constants";
import { ACCEPT_ATTRIBUTE, TYPES_LABEL, splitFiles } from "@/lib/acceptedFiles";
import { formatBytes } from "@/lib/format";
import styles from "./Dropzone.module.css";

// The ref points at the hidden file input so a page header button can open it.
const Dropzone = forwardRef(function Dropzone({ onFiles }, inputRef) {
  const [dragging, setDragging] = useState(false);
  const [rejected, setRejected] = useState([]);

  function handleFiles(fileList) {
    const result = splitFiles(Array.from(fileList));
    setRejected(result.rejected);
    if (result.accepted.length > 0) onFiles(result.accepted);
  }

  return (
    <div>
      <label
        className={styles.zone}
        data-dragging={dragging || undefined}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ACCEPT_ATTRIBUTE}
          className={styles.input}
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = "";
          }}
        />
        <span className={styles.icon}>
          <UploadIcon />
        </span>
        <span className={styles.title}>Click to upload or drag and drop</span>
        <span className={styles.hint}>
          {TYPES_LABEL} up to {formatBytes(MAX_FILE_BYTES)} each
        </span>
      </label>
      {rejected.length > 0 && (
        <ul className={styles.rejected} role="alert">
          {rejected.map((reason) => (
            <li key={reason}>{reason}</li>
          ))}
        </ul>
      )}
    </div>
  );
});

export default Dropzone;
