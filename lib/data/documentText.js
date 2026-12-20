// Keeps the text of readable documents in this browser's IndexedDB. localStorage is too
// small for file contents, so only document records live there.
const DB_NAME = "askit.documents";
const STORE = "text";

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function run(mode, work) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE, mode);
    const result = work(transaction.objectStore(STORE));
    transaction.oncomplete = () => {
      db.close();
      resolve(result?.result);
    };
    transaction.onerror = () => {
      db.close();
      reject(transaction.error);
    };
  });
}

export function saveDocumentText(documentId, text) {
  return run("readwrite", (store) => store.put(text, documentId));
}

export function deleteDocumentTexts(documentIds) {
  return run("readwrite", (store) => documentIds.forEach((id) => store.delete(id)));
}

export function clearDocumentTexts() {
  return run("readwrite", (store) => store.clear());
}

export async function loadDocumentTexts(documentIds) {
  const db = await openDatabase();
  const store = db.transaction(STORE, "readonly").objectStore(STORE);
  const texts = await Promise.all(
    documentIds.map(
      (id) =>
        new Promise((resolve) => {
          const request = store.get(id);
          request.onsuccess = () => resolve([id, request.result]);
          request.onerror = () => resolve([id, undefined]);
        })
    )
  );
  db.close();
  return new Map(texts.filter(([, text]) => typeof text === "string"));
}
