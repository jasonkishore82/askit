// Which files askit takes, shared by the knowledge base drop zone and the chat attach button.
import { ACCEPTED_EXTENSIONS, MAX_FILE_BYTES } from "@/lib/data/constants";
import { fileExtension, formatBytes } from "@/lib/format";

export const ACCEPT_ATTRIBUTE = ACCEPTED_EXTENSIONS.map((ext) => `.${ext}`).join(",");
export const TYPES_LABEL = ACCEPTED_EXTENSIONS.map((ext) => ext.toUpperCase()).join(", ");

export function splitFiles(fileList) {
  const accepted = [];
  const rejected = [];
  for (const file of fileList) {
    if (!ACCEPTED_EXTENSIONS.includes(fileExtension(file.name))) {
      rejected.push(`${file.name} isn't a supported file type.`);
    } else if (file.size > MAX_FILE_BYTES) {
      rejected.push(`${file.name} is larger than ${formatBytes(MAX_FILE_BYTES)}.`);
    } else {
      accepted.push(file);
    }
  }
  return { accepted, rejected };
}
