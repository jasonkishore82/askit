// Streams a chat completion from OpenRouter straight from the browser.
// Docs: https://openrouter.ai/docs/api-reference/chat-completion
const ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";
const APP_NAME = "askit";

export class OpenRouterError extends Error {}

function describeFailure(status, body) {
  if (status === 401) return "OpenRouter didn't accept the API key. Check it in Settings.";
  if (status === 402) return "The OpenRouter account has no credits left.";
  if (status === 429) return "OpenRouter is limiting requests right now. Try again in a moment.";
  const detail = body?.error?.message;
  return detail ? `OpenRouter returned an error: ${detail}` : `OpenRouter returned an error (${status}).`;
}

export async function streamChat({ apiKey, model, messages, signal, onText }) {
  const response = await fetch(ENDPOINT, {
    method: "POST",
    signal,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": window.location.origin,
      "X-Title": APP_NAME,
    },
    body: JSON.stringify({ model, messages, stream: true }),
  });

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new OpenRouterError(describeFailure(response.status, body));
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let text = "";

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop();
    for (const line of lines) {
      if (!line.startsWith("data: ")) continue; // comments keep the connection open
      const payload = line.slice(6).trim();
      if (payload === "[DONE]") return text;
      const event = JSON.parse(payload);
      if (event.error) throw new OpenRouterError(`OpenRouter returned an error: ${event.error.message}`);
      const delta = event.choices?.[0]?.delta?.content;
      if (delta) {
        text += delta;
        onText(text);
      }
    }
  }
  return text;
}
