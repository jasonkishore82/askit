"use client";

import { useEffect, useRef, useState } from "react";
import { ChatIcon, PlusIcon, SendIcon } from "@/components/Icons";
import { useData } from "@/lib/data/DataProvider";
import { formatTime } from "@/lib/format";
import styles from "./ChatPanel.module.css";

const NOT_CONNECTED_NOTICE =
  "The assistant isn't connected yet, so there's no answer. Your question is saved on this device.";
const MAX_COMPOSER_HEIGHT = 160;

function Message({ message }) {
  if (message.role === "notice") {
    return <p className={styles.notice}>{message.text}</p>;
  }
  return (
    <div className={styles.userMessage}>
      <p className={styles.bubble}>{message.text}</p>
      <time className={styles.time} dateTime={message.createdAt}>
        {formatTime(message.createdAt)}
      </time>
    </div>
  );
}

// Shows one conversation, or a fresh one when `conversation` is null.
// The first message creates the conversation and reports its id upward.
export default function ChatPanel({ project, conversation, documentCount, onSelectConversation, showNewChat = true }) {
  const { createConversation, addMessage } = useData();
  const [draft, setDraft] = useState("");
  const listRef = useRef(null);
  const textareaRef = useRef(null);

  const messages = conversation?.messages ?? [];

  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages.length]);

  function resizeComposer() {
    const textarea = textareaRef.current;
    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, MAX_COMPOSER_HEIGHT)}px`;
  }

  function send() {
    const text = draft.trim();
    if (!text) return;
    const target = conversation ?? createConversation(project.id);
    addMessage(target.id, { role: "user", text });
    if (!target.messages.some((m) => m.role === "notice")) {
      addMessage(target.id, { role: "notice", text: NOT_CONNECTED_NOTICE });
    }
    if (!conversation) onSelectConversation(target.id);
    setDraft("");
    requestAnimationFrame(resizeComposer);
  }

  return (
    <section className={styles.panel} aria-label="Assistant">
      <header className={styles.header}>
        <div>
          <h2 className={styles.title}>{conversation?.title || "New chat"}</h2>
          <p className={styles.status}>
            <span className={styles.statusDot} aria-hidden="true" />
            Not connected
          </p>
        </div>
        {showNewChat && conversation && (
          <button type="button" className="btn btn-secondary btn-small" onClick={() => onSelectConversation(null)}>
            <PlusIcon width={15} height={15} />
            New chat
          </button>
        )}
      </header>

      <div ref={listRef} className={styles.messages}>
        {messages.length === 0 ? (
          <div className={styles.empty}>
            <ChatIcon />
            <p className={styles.emptyTitle}>Ask about {project.name}</p>
            <p className={styles.emptyText}>
              {documentCount === 0
                ? "Upload documents first, then ask questions about them here."
                : `Questions are answered from the ${documentCount} ${documentCount === 1 ? "document" : "documents"} in this project.`}
            </p>
          </div>
        ) : (
          messages.map((message) => <Message key={message.id} message={message} />)
        )}
      </div>

      <form
        className={styles.composer}
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <div className={styles.inputRow}>
          <textarea
            ref={textareaRef}
            rows={1}
            value={draft}
            placeholder="Ask a question about your documents"
            aria-label="Message"
            onChange={(e) => {
              setDraft(e.target.value);
              resizeComposer();
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
          />
          <button type="submit" className={styles.send} disabled={!draft.trim()} aria-label="Send">
            <SendIcon width={16} height={16} />
          </button>
        </div>
        <p className={styles.disclaimer}>Answers come from your documents. Check anything important.</p>
      </form>
    </section>
  );
}
