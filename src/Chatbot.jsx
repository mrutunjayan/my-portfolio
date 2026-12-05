import { useEffect, useRef, useState } from "react";
import { MessageCircle, RotateCcw, Send, X } from "lucide-react";
import { getPortfolioAnswer, suggestedQuestions } from "./chatbotData";
import "./chatbot.css";

function timestamp() {
  return new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(new Date());
}

function welcomeMessage() {
  return {
    id: `welcome-${Date.now()}`,
    role: "assistant",
    text: "Hi, I’m Ask My Portfolio. I can answer questions about Mrutyunjaya’s skills, projects, experience, and how to get in touch.",
    time: timestamp(),
  };
}

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState(() => [welcomeMessage()]);
  const inputRef = useRef(null);
  const endRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    endRef.current?.scrollIntoView({ behavior, block: "end" });
  }, [messages, typing]);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  function ask(question) {
    const text = question.trim();
    if (!text || typing) return;

    setMessages((current) => [...current, {
      id: `user-${Date.now()}`,
      role: "user",
      text,
      time: timestamp(),
    }]);
    setDraft("");
    setTyping(true);
    timerRef.current = window.setTimeout(() => {
      setMessages((current) => [...current, {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        text: getPortfolioAnswer(text),
        time: timestamp(),
      }]);
      setTyping(false);
    }, 450);
  }

  function clearChat() {
    window.clearTimeout(timerRef.current);
    setTyping(false);
    setMessages([welcomeMessage()]);
  }

  function handleSubmit(event) {
    event.preventDefault();
    ask(draft);
  }

  return (
    <>
      {open && (
        <section className="chat-window" id="portfolio-chat" role="dialog" aria-modal="false" aria-labelledby="chat-title">
          <header className="chat-header">
            <div className="chat-avatar" aria-hidden="true"><MessageCircle size={18} /></div>
            <div className="chat-heading">
              <h2 id="chat-title">Ask My Portfolio</h2>
              <p><span /> Portfolio guide · offline</p>
            </div>
            <button type="button" className="chat-icon-button" onClick={clearChat} aria-label="Clear conversation"><RotateCcw size={16} /></button>
            <button type="button" className="chat-icon-button" onClick={() => setOpen(false)} aria-label="Close chat"><X size={18} /></button>
          </header>

          <div className="chat-messages" role="log" aria-live="polite" aria-relevant="additions text">
            {messages.map((message) => (
              <article className={`chat-message ${message.role}`} key={message.id}>
                <p>{message.text}</p>
                <time>{message.time}</time>
              </article>
            ))}
            {messages.length === 1 && (
              <div className="chat-suggestions" aria-label="Suggested questions">
                {suggestedQuestions.map((question) => (
                  <button type="button" key={question} onClick={() => ask(question)}>{question}</button>
                ))}
              </div>
            )}
            {typing && (
              <div className="chat-typing" role="status" aria-label="Assistant is typing">
                <span /><span /><span />
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form className="chat-form" onSubmit={handleSubmit}>
            <label className="sr-only" htmlFor="chat-input">Ask about the portfolio</label>
            <input
              id="chat-input"
              ref={inputRef}
              type="text"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Ask a question..."
              maxLength={300}
              autoComplete="off"
            />
            <button type="submit" disabled={!draft.trim() || typing} aria-label="Send question"><Send size={17} /></button>
          </form>
        </section>
      )}
      <button
        type="button"
        className={`chat-launcher ${open ? "is-open" : ""}`}
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        aria-controls="portfolio-chat"
        aria-label={open ? "Close Ask My Portfolio" : "Open Ask My Portfolio"}
      >
        {open ? <X size={21} /> : <MessageCircle size={21} />}
        <span>Ask My Portfolio</span>
      </button>
    </>
  );
}
