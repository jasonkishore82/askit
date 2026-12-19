import Link from "next/link";
import Brand from "@/components/Brand";
import styles from "./status.module.css";

export default function NotFound() {
  return (
    <main className={styles.page}>
      <Brand height={32} />
      <h1>Page not found</h1>
      <p>This address doesn&apos;t match any page in askit.</p>
      <Link href="/workspace/" className="btn btn-primary">
        Go to the knowledge base
      </Link>
    </main>
  );
}
