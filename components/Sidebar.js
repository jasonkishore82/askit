"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import Brand from "@/components/Brand";
import ConfirmDialog from "@/components/ConfirmDialog";
import ProjectDialog from "@/components/ProjectDialog";
import {
  BookIcon,
  ChatIcon,
  FolderIcon,
  LogOutIcon,
  PencilIcon,
  PlusIcon,
  SettingsIcon,
  TrashIcon,
} from "@/components/Icons";
import { useData } from "@/lib/data/DataProvider";
import { endSession } from "@/lib/demoAuth";
import styles from "./Sidebar.module.css";

const WORKSPACE_LINKS = [
  { href: "/workspace/", label: "Knowledge base", icon: BookIcon },
  { href: "/workspace/chats/", label: "Chats", icon: ChatIcon },
];

export default function Sidebar({ username }) {
  const pathname = usePathname();
  const router = useRouter();
  const { state, createProject, renameProject, deleteProject, setActiveProject } = useData();
  const [creating, setCreating] = useState(false);
  const [renaming, setRenaming] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const documentCount = (projectId) => state.documents.filter((d) => d.projectId === projectId).length;

  function logOut() {
    endSession();
    router.replace("/");
  }

  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>
        <Brand height={28} />
      </div>

      <nav className={styles.nav} aria-label="Workspace">
        <p className={styles.groupLabel}>Workspace</p>
        {WORKSPACE_LINKS.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={styles.navItem}
            aria-current={pathname === href ? "page" : undefined}
          >
            <Icon />
            {label}
          </Link>
        ))}
      </nav>

      <div className={styles.nav}>
        <div className={styles.groupHeader}>
          <p className={styles.groupLabel}>Projects</p>
          <button type="button" className="icon-button" onClick={() => setCreating(true)} aria-label="New project">
            <PlusIcon width={16} height={16} />
          </button>
        </div>
        <ul className={styles.projectList}>
          {state.projects.map((project) => (
            <li key={project.id} className={styles.projectRow}>
              <button
                type="button"
                className={styles.projectButton}
                aria-pressed={project.id === state.activeProjectId}
                onClick={() => setActiveProject(project.id)}
              >
                <FolderIcon />
                <span className={styles.projectName}>{project.name}</span>
                <span className={styles.count}>{documentCount(project.id)}</span>
              </button>
              <span className={styles.projectActions}>
                <button
                  type="button"
                  className="icon-button"
                  onClick={() => setRenaming(project)}
                  aria-label={`Rename ${project.name}`}
                >
                  <PencilIcon width={15} height={15} />
                </button>
                {state.projects.length > 1 && (
                  <button
                    type="button"
                    className="icon-button"
                    onClick={() => setDeleting(project)}
                    aria-label={`Delete ${project.name}`}
                  >
                    <TrashIcon width={15} height={15} />
                  </button>
                )}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className={styles.footer}>
        <Link
          href="/workspace/settings/"
          className={styles.navItem}
          aria-current={pathname === "/workspace/settings/" ? "page" : undefined}
        >
          <SettingsIcon />
          Settings
        </Link>
        <div className={styles.account}>
          <span className={styles.avatar} aria-hidden="true">
            {username.charAt(0).toUpperCase()}
          </span>
          <span className={styles.username}>{username}</span>
          <button type="button" className="icon-button" onClick={logOut} aria-label="Log out">
            <LogOutIcon width={16} height={16} />
          </button>
        </div>
      </div>

      <ProjectDialog
        open={creating}
        title="New project"
        submitLabel="Create project"
        onSubmit={createProject}
        onClose={() => setCreating(false)}
      />
      <ProjectDialog
        open={renaming !== null}
        initialName={renaming?.name}
        title="Rename project"
        submitLabel="Save"
        onSubmit={(name) => renameProject(renaming.id, name)}
        onClose={() => setRenaming(null)}
      />
      <ConfirmDialog
        open={deleting !== null}
        title={`Delete ${deleting?.name ?? "project"}?`}
        message="This removes the project with its documents and chats from this device. It can't be undone."
        confirmLabel="Delete project"
        onConfirm={() => deleteProject(deleting.id)}
        onClose={() => setDeleting(null)}
      />
    </aside>
  );
}
