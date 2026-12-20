export const DOCUMENT_STATUS = {
  NOT_INDEXED: "not_indexed",
  PROCESSING: "processing",
  INDEXED: "indexed",
  FAILED: "failed",
};

export const ACCEPTED_EXTENSIONS = ["pdf", "txt", "md", "docx"];
export const MAX_FILE_BYTES = 10 * 1024 * 1024;
// Plain-text files are read in the browser; PDF and DOCX wait for the backend's parser.
export const READABLE_EXTENSIONS = ["txt", "md"];

// OpenRouter's router picks a suitable model when none is set in Settings.
export const DEFAULT_CHAT_MODEL = "openrouter/auto";

export const POCKET_VOICES = ["alba", "marius", "javert", "jean", "fantine", "cosette", "eponine", "azelma"];

export const DEFAULT_SETTINGS = {
  apiKey: "",
  chatModel: "",
  embeddingModel: "",
  chunkSize: 800,
  chunkOverlap: 100,
  topK: 4,
  voice: POCKET_VOICES[0],
  voiceReplies: false,
};

export const DEFAULT_PROJECT_NAME = "General";

// Chat scope value for asking across every project folder.
export const ALL_FOLDERS = "all";
