import { DOCUMENT_STATUS } from "@/lib/data/constants";
import styles from "./StatusBadge.module.css";

const LABELS = {
  [DOCUMENT_STATUS.NOT_INDEXED]: "Not indexed",
  [DOCUMENT_STATUS.PROCESSING]: "Processing",
  [DOCUMENT_STATUS.INDEXED]: "Indexed",
  [DOCUMENT_STATUS.FAILED]: "Failed",
};

export default function StatusBadge({ status }) {
  return <span className={`${styles.badge} ${styles[status]}`}>{LABELS[status]}</span>;
}
