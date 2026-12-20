"use client";

import { useEffect, useRef, useState } from "react";
import { FolderIcon, MicIcon, PaperclipIcon, SendIcon, SpeakerIcon, StopIcon } from "@/components/Icons";
import { ACCEPT_ATTRIBUTE, splitFiles } from "@/lib/acceptedFiles";
import { listen, speechInputSupported } from "@/lib/speechInput";
import styles from "./Composer.module.css";

const MAX_HEIGHT = 220;

const MIC_ERRORS = {
  "not-allowed": "Microphone access is blocked for this site.",
  "no-speech": "No speech was heard. Try again.",
  "audio-capture": "No microphone was found.",
};

export default function Composer({
  busy,
  voiceReplies,
  onToggleVoiceReplies,
  scope,
  scopeOptions,
  onScopeChange,
  onAttach,
  onSend,
  onStop,
  status,
}) {
  const [draft, setDraft] = useState("");
  const [listening, setListening] = useState(false);
  const [micError, setMicError] = useState("");
  const [canListen, setCanListen] = useState(false);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);
  const stopListeningRef = useRef(null);

  useEffect(() => {
    setCanListen(speechInputSupported());
    return () => stopListeningRef.current?.();
  }, []);

  useEffect(() => {
    const textarea = textareaRef.current;
    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, MAX_HEIGHT)}px`;
  }, [draft]);

  function submit(text = draft) {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    onSend(trimmed);
    setDraft("");
  }

  function toggleMic() {
    if (listening) {
      stopListeningRef.current?.();
      return;
    }
    setMicError("");
    setListening(true);
    stopListeningRef.current = listen({
      onText: (text, isFinal) => {
        setDraft(text);
        // With spoken replies on, a finished sentence is sent right away, like a conversation.
        if (isFinal && voiceReplies) submit(text);
      },
      onError: (code) => setMicError(MIC_ERRORS[code] ?? "The microphone stopped unexpectedly."),
      onEnd: () => {
        setListening(false);
        stopListeningRef.current = null;
      },
    });
  }

  const message = micError || status;

  return (
    <div className={styles.wrap}>
      <form
        className={styles.box}
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <textarea
          ref={textareaRef}
          rows={1}
          value={draft}
          placeholder={listening ? "Listening" : "Ask a question"}
          aria-label="Message"
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              submit();
            }
          }}
        />
        <div className={styles.toolbar}>
          <div className={styles.tools}>
            <button
              type="button"
              className={styles.tool}
              onClick={() => fileInputRef.current?.click()}
              aria-label="Attach files"
            >
              <PaperclipIcon width={16} height={16} />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept={ACCEPT_ATTRIBUTE}
              hidden
              onChange={(e) => {
                const { accepted, rejected } = splitFiles(Array.from(e.target.files));
                onAttach(accepted, rejected);
                e.target.value = "";
              }}
            />
            <label className={styles.scope}>
              <FolderIcon width={16} height={16} aria-hidden="true" />
              <span className="visually-hidden">Folder to ask about</span>
              <select value={scope} onChange={(e) => onScopeChange(e.target.value)}>
                {scopeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            {canListen && (
              <button
                type="button"
                className={styles.tool}
                onClick={toggleMic}
                aria-pressed={listening}
                aria-label={listening ? "Stop listening" : "Speak your question"}
              >
                <MicIcon width={16} height={16} />
              </button>
            )}
            <button
              type="button"
              className={styles.tool}
              onClick={onToggleVoiceReplies}
              aria-pressed={voiceReplies}
            >
              <SpeakerIcon width={16} height={16} />
              Voice replies
            </button>
          </div>
          {busy ? (
            <button type="button" className={styles.send} onClick={onStop} aria-label="Stop answer">
              <StopIcon width={14} height={14} />
            </button>
          ) : (
            <button type="submit" className={styles.send} disabled={!draft.trim()} aria-label="Send">
              <SendIcon width={16} height={16} />
            </button>
          )}
        </div>
      </form>
      <p className={message === micError && micError ? styles.error : styles.hint} role="status">
        {message || "Answers can be wrong. Check anything important."}
      </p>
    </div>
  );
}
