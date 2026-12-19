// Speech to text with the browser's built-in recognition (Chrome, Edge, Safari).
export function speechInputSupported() {
  return typeof window !== "undefined" && Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function listen({ onText, onEnd, onError }) {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new Recognition();
  recognition.lang = navigator.language || "en-US";
  recognition.interimResults = true;
  recognition.continuous = false;
  recognition.onresult = (event) => {
    const transcript = Array.from(event.results)
      .map((result) => result[0].transcript)
      .join("");
    onText(transcript, event.results[event.results.length - 1].isFinal);
  };
  recognition.onerror = (event) => onError(event.error);
  recognition.onend = onEnd;
  recognition.start();
  return () => recognition.stop();
}
