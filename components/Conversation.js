"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import AttachmentPrompt, { ATTACHMENT_STATUS } from "@/components/AttachmentPrompt";
import Composer from "@/components/Composer";
import Markdown from "@/components/Markdown";
import { CopyIcon, RetryIcon, SpeakerIcon, StopIcon } from "@/components/Icons";
import { ALL_FOLDERS, DEFAULT_CHAT_MODEL } from "@/lib/data/constants";
import { buildMessage } from "@/lib/data/state";
import { useActiveConversation, useData } from "@/lib/data/DataProvider";
import { streamChat } from "@/lib/openrouter";
import { onTtsEvent, speak, stopSpeaking, unlockAudio } from "@/lib/pocketTts";
import styles from "./Conversation.module.css";

const MAX_LISTED_UNREADABLE = 20;
const NO_KEY_NOTICE = "Add your OpenRouter API key in Settings to get answers.";

function toApiMessages(messages) {
  return messages
    .filter((m) => (m.role === "user" || m.role === "assistant") && m.text && !m.error)
    .map((m) => ({ role: m.role, content: m.text }));
}

function buildSystemPrompt(scopeLabel, { documents, readableCount, passages }) {
  const parts = [
    "You are the assistant inside askit, an app for asking questions about documents. Be clear and brief.",
    `The person is asking about ${scopeLabel}.`,
  ];
  if (documents.length === 0) {
    parts.push("It has no documents yet, so answer from general knowledge and say that no documents were used.");
    return parts.join("\n\n");
  }
  if (passages.length > 0) {
    parts.push(
      "Answer from the document passages below when they cover the question, and name the document you used. " +
        "If they don't cover it, say so, then answer from general knowledge."
    );
  } else if (readableCount > 0) {
    parts.push("No passage in its readable documents matched the question. Say so, then answer from general knowledge.");
  }
  const unreadable = documents.filter((d) => !d.hasText).map((d) => d.name);
  if (unreadable.length > 0) {
    parts.push(
      `These documents can't be read yet, because PDF and DOCX files need the backend: ${unreadable
        .slice(0, MAX_LISTED_UNREADABLE)
        .join(", ")}. If the question needs them, say so.`
    );
  }
  parts.push(...passages.map((passage) => `--- From ${passage.name} ---\n${passage.text}`));
  return parts.join("\n\n");
}

function percent(loaded, total) {
  return Math.min(100, Math.round((loaded / total) * 100));
}

export default function Conversation({ project }) {
  const {
    state,
    createConversation,
    addMessage,
    updateMessage,
    removeMessagesFrom,
    updateSettings,
    setConversationScope,
    addDocuments,
    findPassages,
  } = useData();
  const conversation = useActiveConversation(project.id);
  const { settings } = state;
  const apiKey = settings.apiKey;
  const model = settings.chatModel || DEFAULT_CHAT_MODEL;

  const [streaming, setStreaming] = useState(null); // { messageId, controller }
  const [speakingId, setSpeakingId] = useState(null);
  const [voiceStatus, setVoiceStatus] = useState("");
  const [copiedId, setCopiedId] = useState(null);
  const [draftScope, setDraftScope] = useState(project.id);
  const scrollRef = useRef(null);
  // Files attached in chat wait here, in memory, until the person says where they go.
  const pendingFilesRef = useRef(new Map());

  const chosenScope = conversation ? (conversation.scope ?? conversation.projectId) : draftScope;
  const scopeProject = state.projects.find((p) => p.id === chosenScope);
  const scope = scopeProject ? scopeProject.id : ALL_FOLDERS;
  const scopeOptions = [
    { value: ALL_FOLDERS, label: "All folders" },
    ...state.projects.map((p) => ({ value: p.id, label: p.name })),
  ];

  const messages = conversation?.messages ?? [];
  const lastMessage = messages[messages.length - 1];

  useEffect(() => {
    const scroller = scrollRef.current;
    if (scroller) scroller.scrollTop = scroller.scrollHeight;
  }, [messages.length, lastMessage?.text]);

  useEffect(
    () =>
      onTtsEvent((event) => {
        if (event.type === "progress" && !event.cached) {
          setVoiceStatus(`Downloading the voice model, ${percent(event.loaded, event.total)}%. This happens once.`);
        }
        if (event.type === "ready") setVoiceStatus("");
      }),
    []
  );

  useEffect(() => () => stopSpeaking(), []);

  async function readAloud(message) {
    if (speakingId === message.id) {
      stopSpeaking();
      setSpeakingId(null);
      return;
    }
    setSpeakingId(message.id);
    setVoiceStatus("Preparing the voice");
    try {
      await speak(message.text, settings.voice);
    } catch (error) {
      setVoiceStatus(`The voice couldn't play: ${error.message}`);
      setSpeakingId(null);
      return;
    }
    setVoiceStatus("");
    setSpeakingId((current) => (current === message.id ? null : current));
  }

  async function ask(target, history, text) {
    const userMessage = buildMessage("user", text);
    addMessage(target.id, userMessage);

    if (!apiKey) {
      addMessage(target.id, buildMessage("notice", NO_KEY_NOTICE));
      return;
    }

    const reply = buildMessage("assistant", "", { pending: true, model });
    addMessage(target.id, reply);
    const controller = new AbortController();
    setStreaming({ messageId: reply.id, controller });

    let finalText = "";
    try {
      const context = await findPassages(scope, text);
      const sources = [...new Set(context.passages.map((passage) => passage.name))];
      if (sources.length > 0) updateMessage(target.id, reply.id, { sources });
      const scopeLabel = scopeProject ? `the folder "${scopeProject.name}"` : "all of their folders";
      finalText = await streamChat({
        apiKey,
        model,
        signal: controller.signal,
        messages: [
          { role: "system", content: buildSystemPrompt(scopeLabel, context) },
          ...toApiMessages([...history, userMessage]),
        ],
        onText: (partial) => {
          finalText = partial;
          updateMessage(target.id, reply.id, { text: partial });
        },
      });
      updateMessage(target.id, reply.id, { text: finalText, pending: false });
    } catch (error) {
      if (error.name === "AbortError") {
        updateMessage(target.id, reply.id, { pending: false, stopped: true });
      } else {
        updateMessage(target.id, reply.id, { pending: false, error: error.message || "The answer couldn't load." });
      }
      finalText = "";
    } finally {
      setStreaming(null);
    }

    if (finalText && settings.voiceReplies) readAloud({ id: reply.id, text: finalText });
  }

  function send(text) {
    unlockAudio();
    const target = conversation ?? createConversation(project.id, scope);
    ask(target, conversation?.messages ?? [], text);
  }

  function changeScope(nextScope) {
    if (conversation) setConversationScope(conversation.id, nextScope);
    else setDraftScope(nextScope);
  }

  function attach(files, rejected) {
    if (files.length === 0 && rejected.length === 0) return;
    const target = conversation ?? createConversation(project.id, scope);
    if (files.length > 0) {
      const prompt = buildMessage("attachment", "", {
        files: files.map((file) => ({ name: file.name, size: file.size })),
        status: ATTACHMENT_STATUS.PENDING,
        suggestedProjectId: scopeProject?.id ?? project.id,
      });
      pendingFilesRef.current.set(prompt.id, files);
      addMessage(target.id, prompt);
    }
    if (rejected.length > 0) addMessage(target.id, buildMessage("notice", rejected.join(" ")));
  }

  function addAttachment(message, projectId) {
    const files = pendingFilesRef.current.get(message.id);
    if (!files) return;
    addDocuments(projectId, files);
    pendingFilesRef.current.delete(message.id);
    updateMessage(conversation.id, message.id, { status: ATTACHMENT_STATUS.ADDED, addedToProjectId: projectId });
  }

  function skipAttachment(message) {
    pendingFilesRef.current.delete(message.id);
    updateMessage(conversation.id, message.id, { status: ATTACHMENT_STATUS.SKIPPED });
  }

  function retry(assistantMessage) {
    const index = messages.findIndex((m) => m.id === assistantMessage.id);
    const userIndex = messages.slice(0, index).findLastIndex((m) => m.role === "user");
    if (userIndex === -1) return;
    const userMessage = messages[userIndex];
    removeMessagesFrom(conversation.id, userMessage.id);
    ask(conversation, messages.slice(0, userIndex), userMessage.text);
  }

  async function copy(message) {
    await navigator.clipboard.writeText(message.text);
    setCopiedId(message.id);
    setTimeout(() => setCopiedId((current) => (current === message.id ? null : current)), 1500);
  }

  const keySetup = !apiKey && (
    <div className={styles.keySetup}>
      <div>
        <p className={styles.keyTitle}>Add your OpenRouter API key to get answers</p>
        <p className={styles.keyText}>The key is kept only in this browser and is never saved with the site.</p>
      </div>
      <Link href="/workspace/settings/" className="btn btn-primary">
        Open settings
      </Link>
    </div>
  );

  const composer = (
    <Composer
      busy={streaming !== null}
      voiceReplies={settings.voiceReplies}
      onToggleVoiceReplies={() => updateSettings({ voiceReplies: !settings.voiceReplies })}
      scope={scope}
      scopeOptions={scopeOptions}
      onScopeChange={changeScope}
      onAttach={attach}
      onSend={send}
      onStop={() => streaming?.controller.abort()}
      status={voiceStatus}
    />
  );

  if (messages.length === 0) {
    return (
      <div className={styles.start}>
        <div className={styles.startInner}>
          <h1>Ask about {scopeProject ? scopeProject.name : "all folders"}</h1>
          <p className={styles.startHint}>
            Answers use the TXT and MD files in the folder you pick. PDF and DOCX files need the backend.
          </p>
          {keySetup}
          {composer}
        </div>
      </div>
    );
  }

  return (
    <div className={styles.chat}>
      <div ref={scrollRef} className={styles.scroller}>
        <div className={styles.column}>
          {messages.map((message) => {
            if (message.role === "user") {
              return (
                <div key={message.id} className={styles.user}>
                  <p>{message.text}</p>
                </div>
              );
            }
            if (message.role === "attachment") {
              return (
                <AttachmentPrompt
                  key={message.id}
                  message={message}
                  projects={state.projects}
                  filesAvailable={pendingFilesRef.current.has(message.id)}
                  onAdd={(projectId) => addAttachment(message, projectId)}
                  onSkip={() => skipAttachment(message)}
                />
              );
            }
            if (message.role === "notice") {
              return (
                <p key={message.id} className={styles.notice}>
                  {message.text}
                </p>
              );
            }
            const isLast = message.id === lastMessage.id;
            return (
              <div key={message.id} className={styles.assistant}>
                {message.text ? <Markdown text={message.text} /> : message.pending && <p className={styles.muted}>Writing</p>}
                {message.error && (
                  <p className={styles.error} role="alert">
                    {message.error}
                  </p>
                )}
                {message.stopped && <p className={styles.muted}>Stopped</p>}
                {message.sources && <p className={styles.sources}>From {message.sources.join(", ")}</p>}
                {!message.pending && (
                  <div className={styles.actions}>
                    {message.text && (
                      <>
                        <button type="button" className="icon-button" onClick={() => copy(message)} aria-label="Copy answer">
                          <CopyIcon width={16} height={16} />
                        </button>
                        <button
                          type="button"
                          className="icon-button"
                          onClick={() => readAloud(message)}
                          aria-label={speakingId === message.id ? "Stop reading" : "Read aloud"}
                          aria-pressed={speakingId === message.id}
                        >
                          {speakingId === message.id ? <StopIcon width={16} height={16} /> : <SpeakerIcon width={16} height={16} />}
                        </button>
                      </>
                    )}
                    {isLast && (
                      <button type="button" className="icon-button" onClick={() => retry(message)} aria-label="Try again">
                        <RetryIcon width={16} height={16} />
                      </button>
                    )}
                    {copiedId === message.id && <span className={styles.copied}>Copied</span>}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
      <div className={styles.dock}>
        <div className={styles.column}>
          {keySetup}
          {composer}
        </div>
      </div>
    </div>
  );
}
