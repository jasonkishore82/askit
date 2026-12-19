"use client";

import { useState } from "react";
import ChatPanel from "@/components/ChatPanel";
import ConfirmDialog from "@/components/ConfirmDialog";
import EmptyState from "@/components/EmptyState";
import { ChatIcon, PlusIcon, TrashIcon } from "@/components/Icons";
import { useActiveProject, useData, useProjectDocuments } from "@/lib/data/DataProvider";
import { formatDate } from "@/lib/format";
import { useChatSelection } from "@/lib/useChatSelection";
import styles from "./page.module.css";

export default function ChatsPage() {
  const { deleteConversation } = useData();
  const project = useActiveProject();
  const documents = useProjectDocuments(project.id);
  const chat = useChatSelection(project.id);
  const [deleting, setDeleting] = useState(null);

  return (
    <div className={styles.page}>
      <section className={styles.list} aria-label="Chats">
        <header className={styles.listHeader}>
          <div className={styles.listTitles}>
            <p className={styles.eyebrow}>Chats</p>
            <h1>{project.name}</h1>
          </div>
          <button type="button" className="btn btn-primary btn-small" onClick={() => chat.select(null)}>
            <PlusIcon width={15} height={15} />
            New chat
          </button>
        </header>

        {chat.conversations.length === 0 ? (
          <EmptyState icon={ChatIcon} title="No chats yet">
            Your questions about {project.name} will be listed here.
          </EmptyState>
        ) : (
          <ul className={styles.items}>
            {chat.conversations.map((conversation) => (
              <li key={conversation.id} className={styles.item}>
                <button
                  type="button"
                  className={styles.itemButton}
                  aria-current={conversation.id === chat.active?.id ? "true" : undefined}
                  onClick={() => chat.select(conversation.id)}
                >
                  <span className={styles.itemTitle}>{conversation.title || "Untitled chat"}</span>
                  <span className={styles.itemMeta}>{formatDate(conversation.updatedAt)}</span>
                </button>
                <button
                  type="button"
                  className={`icon-button ${styles.itemDelete}`}
                  onClick={() => setDeleting(conversation)}
                  aria-label={`Delete ${conversation.title || "untitled chat"}`}
                >
                  <TrashIcon width={15} height={15} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className={styles.panel}>
        <ChatPanel
          key={project.id}
          project={project}
          conversation={chat.active}
          documentCount={documents.length}
          onSelectConversation={chat.select}
          showNewChat={false}
        />
      </div>

      <ConfirmDialog
        open={deleting !== null}
        title="Delete chat?"
        message={`"${deleting?.title || "Untitled chat"}" will be deleted from this device.`}
        confirmLabel="Delete chat"
        onConfirm={() => {
          deleteConversation(deleting.id);
          chat.select(undefined);
        }}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
