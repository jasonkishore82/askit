"use client";

import { useEffect, useRef } from "react";
import Folder from "@/components/Folder";
import { formatBytes } from "@/lib/format";
import styles from "./ProjectFolders.module.css";

// The Folder component draws on a canvas, so it needs real colours, not CSS variables.
// These match --accent and --border-strong in app/globals.css.
const ACTIVE_FOLDER_COLOR = "#2f6bff";
const FOLDER_COLOR = "#4a4a55";
const PAPER_COLOR = "#f2f2f3";
const FOLDER_SIZE = 0.72;
const EMPTY_FOLDER_PAGE = { title: "No files yet", description: "Upload files to add them here." };

function folderPages(projectDocuments) {
  if (projectDocuments.length === 0) return [EMPTY_FOLDER_PAGE];
  return projectDocuments.map((doc) => ({ title: doc.name, description: formatBytes(doc.size) }));
}

export default function ProjectFolders({ projects, documents, activeProjectId, introProjectId, onSelect }) {
  const introRef = useRef(null);

  // A new folder is added at the end of the grid; its entrance plays once it scrolls into view.
  useEffect(() => {
    introRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [introProjectId]);

  return (
    <ul className={styles.grid}>
      {projects.map((project) => {
        const projectDocuments = documents.filter((d) => d.projectId === project.id);
        const active = project.id === activeProjectId;
        return (
          <li key={project.id} ref={project.id === introProjectId ? introRef : undefined} className={styles.cell}>
            <Folder
              label={project.name}
              items={folderPages(projectDocuments)}
              color={active ? ACTIVE_FOLDER_COLOR : FOLDER_COLOR}
              paperColor={PAPER_COLOR}
              size={FOLDER_SIZE}
              intro={project.id === introProjectId}
              draggable={false}
              onOpenChange={(open) => open && onSelect(project.id)}
            />
            <button
              type="button"
              className={styles.caption}
              aria-pressed={active}
              onClick={() => onSelect(project.id)}
            >
              <span className={styles.name}>{project.name}</span>
              <span className={styles.count}>
                {projectDocuments.length} {projectDocuments.length === 1 ? "file" : "files"}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
