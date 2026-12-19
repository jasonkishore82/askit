"use client";

import { useMemo, useRef, useState } from "react";
import ChatPanel from "@/components/ChatPanel";
import DocumentTable from "@/components/DocumentTable";
import Dropzone from "@/components/Dropzone";
import EmptyState from "@/components/EmptyState";
import PageHeader from "@/components/PageHeader";
import { FileIcon, UploadIcon } from "@/components/Icons";
import { useActiveProject, useData, useProjectDocuments } from "@/lib/data/DataProvider";
import { useChatSelection } from "@/lib/useChatSelection";
import styles from "./page.module.css";

export default function KnowledgeBasePage() {
  const { addDocuments, removeDocument } = useData();
  const project = useActiveProject();
  const fileInputRef = useRef(null);
  const [query, setQuery] = useState("");

  const projectDocuments = useProjectDocuments(project.id);
  const chat = useChatSelection(project.id);

  const visibleDocuments = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return projectDocuments;
    return projectDocuments.filter((d) => d.name.toLowerCase().includes(needle));
  }, [projectDocuments, query]);

  return (
    <div className={styles.page}>
      <section className={styles.content}>
        <PageHeader
          eyebrow="Knowledge base"
          title={project.name}
          actions={
            <button type="button" className="btn btn-primary" onClick={() => fileInputRef.current?.click()}>
              <UploadIcon width={16} height={16} />
              Upload files
            </button>
          }
        />

        <Dropzone ref={fileInputRef} onFiles={(files) => addDocuments(project.id, files)} />
        <p className={styles.notice}>
          Files are listed on this device only. Indexing starts once the backend is connected.
        </p>

        <div className={styles.listHeader}>
          <h2>
            Documents <span className={styles.count}>{projectDocuments.length}</span>
          </h2>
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
        </div>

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

      <aside className={styles.chat}>
        <ChatPanel
          key={project.id}
          project={project}
          conversation={chat.active}
          documentCount={projectDocuments.length}
          onSelectConversation={chat.select}
        />
      </aside>
    </div>
  );
}
