import React, { useEffect, useRef, useState } from "react";
import { AiOutlineClose, AiOutlineDownload, AiOutlineRobot } from "react-icons/ai";
import { FiSend } from "react-icons/fi";

const welcomeMessage =
  "Hi! I'm Teja AI. I can help you learn about Hima Teja's professional background, Cisco experience, technical skills, projects, education, and certifications. What would you like to know?";

const suggestedQuestions = [
  "Tell me about Hima Teja.",
  "What is his current experience at Cisco?",
  "What automation technologies does he work with?",
  "Explain his AI and RAG projects.",
  "What are his technical skills?",
  "What projects has he developed?",
  "Can I download his resume?",
];

const resumeUrl =
  process.env.PUBLIC_URL + "/media/HimaTeja-FullStackDev (9).pdf";
const isLocalhost =
  window.location.hostname === "localhost" ||
  window.location.hostname === "127.0.0.1";

const apiBaseUrl = (
  process.env.REACT_APP_API_BASE_URL ||
  (isLocalhost ? "http://localhost:8000/api" : "/api")
).replace(/\/$/, "");

function TejaAI() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: "assistant", content: welcomeMessage, sources: [] },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState({});
  const closeButtonRef = useRef(null);
  const launcherRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (isOpen) closeButtonRef.current?.focus();
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const closePanel = () => {
    setIsOpen(false);
    window.setTimeout(() => launcherRef.current?.focus(), 0);
  };

  const sendMessage = async (question) => {
    const message = question?.trim() || input.trim();
    if (!message || isLoading) return;

    setInput("");
    setMessages((current) => [
      ...current,
      { role: "user", content: message, sources: [] },
    ]);
    setIsLoading(true);

    try {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 30000);
      const response = await fetch(`${apiBaseUrl}/ai/chat/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
        signal: controller.signal,
      });
      window.clearTimeout(timeoutId);

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.detail || "Teja AI is unavailable right now. Please try again.");
      }

      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content:
            data.answer ||
            "I don't have that information in Hima Teja's current professional profile.",
          sources: Array.isArray(data.sources) ? data.sources : [],
        },
      ]);
    } catch (error) {
      const unavailable =
        error.name === "AbortError"
          ? "Teja AI took too long to respond. Please try again."
          : error instanceof TypeError
            ? "Teja AI is unreachable. The portfolio API needs to be deployed and configured."
            : error.message || "Teja AI is unavailable right now. Please try again.";
      setMessages((current) => [
        ...current,
        { role: "assistant", content: unavailable, sources: [], isError: true },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Escape" && isOpen) closePanel();
  };

  return (
    <div className="teja-ai" onKeyDown={handleKeyDown}>
      {isOpen && (
        <section
          className="teja-ai-panel"
          role="dialog"
          aria-modal="false"
          aria-label="Teja AI personal portfolio assistant"
        >
          <header className="teja-ai-header">
            <div>
              <span className="teja-ai-status" aria-hidden="true" />
              <h2>Teja AI</h2>
            </div>
            <button
              ref={closeButtonRef}
              type="button"
              className="teja-ai-icon-button"
              onClick={closePanel}
              aria-label="Close Teja AI"
            >
              <AiOutlineClose />
            </button>
          </header>

          <div className="teja-ai-messages" aria-live="polite">
            {messages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={`teja-ai-message teja-ai-message-${message.role}${message.isError ? " teja-ai-message-error" : ""}`}
              >
                <p>{message.content}</p>

                {message.role === "assistant" && index > 0 && !message.isError && (
                  <div className="teja-ai-feedback">
                    <span>Was this helpful?</span>
                    <button
                      type="button"
                      aria-pressed={feedback[index] === "yes"}
                      onClick={() => setFeedback((current) => ({ ...current, [index]: "yes" }))}
                    >
                      Yes
                    </button>
                    <button
                      type="button"
                      aria-pressed={feedback[index] === "no"}
                      onClick={() => setFeedback((current) => ({ ...current, [index]: "no" }))}
                    >
                      No
                    </button>
                  </div>
                )}
              </div>
            ))}

            {messages.length === 1 && (
              <div className="teja-ai-suggestions" aria-label="Suggested questions">
                {suggestedQuestions.map((question) => (
                  <button
                    type="button"
                    key={question}
                    onClick={() => sendMessage(question)}
                  >
                    {question}
                  </button>
                ))}
              </div>
            )}

            {isLoading && (
              <div className="teja-ai-loading" role="status">
                <span /> Teja AI is thinking...
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <footer className="teja-ai-footer">
            <a href={resumeUrl} target="_blank" rel="noreferrer">
              <AiOutlineDownload /> Download Resume
            </a>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                sendMessage();
              }}
            >
              <label className="sr-only" htmlFor="teja-ai-input">
                Ask Teja AI
              </label>
              <input
                id="teja-ai-input"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Ask about Hima Teja"
                maxLength={500}
                disabled={isLoading}
              />
              <button
                type="submit"
                aria-label="Send message"
                disabled={!input.trim() || isLoading}
              >
                <FiSend />
              </button>
            </form>
          </footer>
        </section>
      )}

      {!isOpen && (
        <button
          ref={launcherRef}
          type="button"
          className="teja-ai-launcher"
          onClick={() => setIsOpen(true)}
          aria-label="Open Teja AI personal portfolio assistant"
          aria-expanded="false"
        >
          <AiOutlineRobot />
        </button>
      )}
    </div>
  );
}

export default TejaAI;
