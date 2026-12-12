import React, { useEffect, useRef, useState } from "react";
import { AiOutlineClose, AiOutlineDownload, AiOutlineRobot } from "react-icons/ai";
import { FiSend } from "react-icons/fi";

const welcomeMessage =
  "Hi! I'm Teja AI. I can help you learn about Hima Teja's professional background, Cisco experience, technical skills, projects, education, and certifications. What would you like to know?";

export const suggestedQuestions = [
  "Tell me about Hima Teja.",
  "What does he do at Cisco?",
  "What are his technical skills?",
  "What projects has he built?",
  "How many certifications does he have?",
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

export function groundedProfileFallback(question) {
  const text = question.toLowerCase();

  if (/resume|cv|download/.test(text)) {
    return "Yes, Hima Teja's resume is available through the Download Resume action on this portfolio.";
  }
  if (/where is he from|where from|hometown|native place|birthplace/.test(text)) {
    return "Hima Teja's hometown or birthplace is not stated in his current professional profile. The profile confirms that he studied at Sree Rama Engineering College in Tirupati and works at Cisco Systems in Bangalore; those locations do not establish his hometown.";
  }
  if (/how many|how much|number of|total|years?|yrs?|exp(erience)?|tenure|career duration|working since|when did he start|since when/.test(text) && /exp(erience)?|year|years|yr|yrs|tenure|career|working|since|start|duration/.test(text)) {
    return "The profile states that Hima Teja started his Cisco Software Automation Engineer (Apprenticeship) in September 2026 and that it is currently ongoing. It does not provide enough employment history to state a total number of years of professional experience.";
  }
  if (/cisco|experience|automation engineer|apprentice/.test(text)) {
    return "Hima Teja is a Software Automation Engineer (Apprenticeship) at Cisco Systems in Bangalore, starting September 2026. He manually deploys and validates virtual firewall test environments on AWS and VMware and automates provisioning and teardown with Python and pyATS. His work includes Cisco ASAv, FTDv, and FMCv deployments, AWS multi-AZ cluster and autoscale setups, CloudFormation, Gateway Load Balancer, Lambda layers, S3 templates, firewall image workflows, and reliable traffic tests with IPv6 and resource cleanup.";
  }
  if (/skill|technolog|networking|firewall|python|django|react|backend|frontend/.test(text)) {
    return "His primary technical areas are Cisco ASAv, FTDv, FMCv, firewall testing, networking, TCP/IP, routing and switching, Python, pyATS, CI/CD, pytest, AWS, and VMware. His secondary Python Full Stack skills include FastAPI, Django, Django REST Framework, React.js, JavaScript, SQL, MySQL, ChromaDB, SQLAlchemy, Alembic, JWT, RBAC, Git, GitHub Copilot, Codex, and Claude.";
  }
  if (/freelance/.test(text) && /(ai smart|factoryiq|food ordering|restaurant assistant|manufacturing erp)/.test(text)) {
    return "Hima Teja's profile lists these projects, but it doesn't specify whether they were freelance work.";
  }
  if (/freelance|client project|projects for clients|build for clients|built for clients|developed for clients|work for clients/.test(text)) {
    return "Hima Teja has confirmed freelance client projects: Crown Home Spaces — Luxury Interiors & Construction and Fighters Combat Academy. Crown Home Spaces used React.js, Vite, Tailwind CSS, Framer Motion, GSAP, React Router DOM, and Swiper.js. Fighters Combat Academy used React.js, Vite, Tailwind CSS, Framer Motion, and Swiper.js.";
  }
  if (/personal project|personal projects|made personally|built personally/.test(text)) {
    return "Hima Teja's profile lists AI Smart Food Ordering & Restaurant Assistant and FactoryIQ, but it doesn't specify whether they were personal projects. The confirmed freelance projects are Crown Home Spaces and Fighters Combat Academy.";
  }
  if (/project|rag|ai smart|restaurant|factoryiq|ai agent/.test(text)) {
    return "Hima Teja developed AI Smart Food Ordering & Restaurant Assistant using FastAPI, React.js, MySQL 8, SQLAlchemy, Alembic, Google Gemini, allowlisted tool calling, and a RAG pipeline with document parsing, Gemini embeddings, and ChromaDB retrieval. The repository is https://github.com/himateja27/foodmanagement27. He also developed FactoryIQ, a React.js and Django REST Framework manufacturing ERP system using MySQL and JWT with role-based access control.";
  }
  if (/education|college|degree|bachelor|cgpa|study/.test(text)) {
    return "Hima Teja earned a Bachelor of Technology in Electronics and Communication Engineering from Sree Rama Engineering College, Tirupati, from 2022 to 2025, with a CGPA of 7.20.";
  }
  if (/how many|number of|total/.test(text) && /certif|certificate|certificates|certs/.test(text)) {
    return "Hima Teja has 3 certifications.";
  }
  if (/certif|certificate|certificates|certs|training/.test(text)) {
    if (/list|what cert|which cert|organizations|providers|completed/.test(text)) {
      return "Hima Teja has 3 certifications: Python Full Stack Development — Vcube Software Solutions; Python & MySQL Training — Besant Technologies; Python Programming and MySQL — Infosys Springboard.";
    }
    return "His certifications and training are: Python Full Stack Development from Vcube Software Solutions; Python & MySQL Training from Besant Technologies; and Python Programming and MySQL from Infosys Springboard.";
  }
  if (/about|tell me|hima teja|profile|summary/.test(text)) {
    return "Hima Teja Vankayalapati is primarily a Cisco Software Automation Engineer (Apprentice) working on Secure Firewall virtual test environments across VMware and AWS. He works with ASAv, FTDv, FMCv, networking traffic validation, Python, pyATS, CI/CD, and firewall regression testing. As secondary expertise, he is a Python Full Stack Developer using FastAPI, Django, Django REST Framework, React.js, SQL, MySQL, SQLAlchemy, Alembic, JWT, RBAC, RAG, and embeddings.";
  }

  return "I don't have that information in Hima Teja's current professional profile.";
}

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

    if (!isLocalhost && !process.env.REACT_APP_API_BASE_URL) {
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: groundedProfileFallback(message),
          sources: [],
        },
      ]);
      setIsLoading(false);
      return;
    }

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
      const fallbackAnswer = groundedProfileFallback(message);
      const unavailable =
        error.name === "AbortError"
          ? "Teja AI took too long to respond. Please try again."
          : fallbackAnswer;
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: unavailable,
          sources: [],
          isError: error.name === "AbortError",
        },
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
