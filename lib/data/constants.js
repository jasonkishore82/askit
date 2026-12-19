export const DOCUMENT_STATUS = {
  NOT_INDEXED: "not_indexed",
  PROCESSING: "processing",
  INDEXED: "indexed",
  FAILED: "failed",
};

export const ACCEPTED_EXTENSIONS = ["pdf", "txt", "md", "docx"];
export const MAX_FILE_BYTES = 10 * 1024 * 1024;

export const DEFAULT_SETTINGS = {
  chatModel: "",
  embeddingModel: "",
  chunkSize: 800,
  chunkOverlap: 100,
  topK: 4,
};

export const DEFAULT_PROJECT_NAME = "General";
