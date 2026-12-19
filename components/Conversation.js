"use client";

import { useEffect, useRef, useState } from "react";
import Composer from "@/components/Composer";
import Markdown from "@/components/Markdown";
import { CopyIcon, RetryIcon, SpeakerIcon, StopIcon } from "@/components/Icons";
import { DEFAULT_CHAT_MODEL } from "@/lib/data/constants";
import { buildMessage } from "@/lib/data/state";
import { useActiveConversation, useData } from "@/lib/data/DataProvider";
import { streamChat } from "@/lib/openrouter";
import { onTtsEvent, speak, stopSpeaking, unlockAudio } from "@/lib/pocketTts";
import styles from "./Conversation.module.css";

const ENV_API_KEY = process.env.NEXT_PUBLIC_OPENROUTER_API_KEY || "";
const SYSTEM_PROMPT =
  "You are the assistant inside askit, an app for asking questions about documents. " +
  "The person's documents can't be searched yet, so answer from general knowledge and say so " +
  "when a question needs their documents. Be clear and brief.";
const NO_KEY_NOTICE = "Add your OpenRouter API key in Settings to get answers.";

function toApiMessages(messages) {
  return messages
    .filter((m) => (m.role === "user" || m.role === "assistant") && m.text && !m.error)
    .map((m) => ({ role: m.role, content: m.text }));
}

function percent(loaded, total) {
  return Math.min(100, Math.round((loaded / total) * 100));
}

export default function Conversation({ project }) {
  const { state, createConversation, addMessage, updateMessage, removeMessagesFrom, updateSettings } = useData();
  const conversation = useActiveConversation(project.id);
  const { settings } = state;
  const apiKey = settings.apiKey || ENV_API_KEY;
  const model = settings.chatModel || DEFAULT_CHAT_MODEL;

  const [streaming, setStreaming] = useState(null); // { messageId, controller }
  const [speakingId, setSpeakingId] = useState(null);
  const [voiceStatus, setVoiceStatus] = useState("");
  const [copiedId, setCopiedId] = useState(null);
  const scrollRef = useRef(null);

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
      finalText = await streamChat({
        apiKey,
        model,
        signal: controller.signal,
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...toApiMessages([...history, userMessage])],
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
    const target = conversation ?? createConversation(project.id);
    ask(target, conversation?.messages ?? [], text);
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

  const composer = (
    <Composer
      busy={streaming !== null}
      voiceReplies={settings.voiceReplies}
      onToggleVoiceReplies={() => updateSettings({ voiceReplies: !settings.voiceReplies })}
      onSend={send}
      onStop={() => streaming?.controller.abort()}
      status={voiceStatus}
    />
  );

  if (messages.length === 0) {
    return (
      <div className={styles.start}>
        <div className={styles.startInner}>
          <h1>Ask about {project.name}</h1>
          <p className={styles.startHint}>
            {apiKey
              ? "Answers come from OpenRouter. Searching your documents comes next."
              : "Add your OpenRouter API key in Settings to get answers."}
          </p>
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
        <div className={styles.column}>{composer}</div>
      </div>
    </div>
  );
}
