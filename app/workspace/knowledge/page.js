"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import DocumentTable from "@/components/DocumentTable";
import Dropzone from "@/components/Dropzone";
import EmptyState from "@/components/EmptyState";
import PageHeader from "@/components/PageHeader";
import ProjectDialog from "@/components/ProjectDialog";
import ProjectFolders from "@/components/ProjectFolders";
import { FileIcon, PlusIcon, UploadIcon } from "@/components/Icons";
import { useActiveProject, useData, useProjectDocuments } from "@/lib/data/DataProvider";
import styles from "./page.module.css";

export default function KnowledgeBasePage() {
  const { state, newProjectId, createProject, clearNewProject, setActiveProject, addDocuments, removeDocument } =
    useData();
  const project = useActiveProject();
  const fileInputRef = useRef(null);
  const [query, setQuery] = useState("");
  const [creating, setCreating] = useState(false);
  // Keeps the new project's id after the provider clears it, so its folder keeps its entrance.
  const [introProjectId, setIntroProjectId] = useState(newProjectId);

  useEffect(() => {
    if (!newProjectId) return;
    setIntroProjectId(newProjectId);
    clearNewProject();
  }, [newProjectId, clearNewProject]);

  const projectDocuments = useProjectDocuments(project.id);

  const visibleDocuments = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return projectDocuments;
    return projectDocuments.filter((d) => d.name.toLowerCase().includes(needle));
  }, [projectDocuments, query]);

  return (
    <div className={styles.page}>
      <section className={styles.content}>
        <PageHeader
          title="Knowledge base"
          actions={
            <button type="button" className="btn btn-secondary" onClick={() => setCreating(true)}>
              <PlusIcon width={16} height={16} />
              New project
            </button>
          }
        />

        <section className={styles.section} aria-labelledby="projects-heading">
          <h2 id="projects-heading" className={styles.sectionTitle}>
            Projects <span className={styles.count}>{state.projects.length}</span>
          </h2>
          <ProjectFolders
            projects={state.projects}
            documents={state.documents}
            activeProjectId={project.id}
            introProjectId={newProjectId ?? introProjectId}
            onSelect={setActiveProject}
          />
        </section>

        <section className={styles.section} aria-labelledby="documents-heading">
          <div className={styles.listHeader}>
            <h2 id="documents-heading" className={styles.sectionTitle}>
              {project.name} <span className={styles.count}>{projectDocuments.length}</span>
            </h2>
            <button type="button" className="btn btn-primary" onClick={() => fileInputRef.current?.click()}>
              <UploadIcon width={16} height={16} />
              Upload files
            </button>
          </div>

          <Dropzone ref={fileInputRef} onFiles={(files) => addDocuments(project.id, files)} />
          <p className={styles.notice}>
            Files are listed on this device only. Indexing starts once the backend is connected.
          </p>

          {projectDocuments.length > 0 && (
            <input
              type="search"
              className={`input ${styles.search}`}
              placeholder="Search by name"
              aria-label="Search documents by name"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          )}

          {projectDocuments.length === 0 ? (
            <EmptyState icon={FileIcon} title={`No documents in ${project.name} yet`}>
              Upload PDF, TXT, MD or DOCX files to build this project&apos;s knowledge base.
            </EmptyState>
          ) : visibleDocuments.length === 0 ? (
            <EmptyState title="No documents match your search" />
          ) : (
            <DocumentTable documents={visibleDocuments} onRemove={removeDocument} />
          )}
        </section>
      </section>

      <ProjectDialog
        open={creating}
        title="New project"
        submitLabel="Create project"
        onSubmit={createProject}
        onClose={() => setCreating(false)}
      />
    </div>
  );
}
