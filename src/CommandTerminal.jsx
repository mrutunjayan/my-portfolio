import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, Github, Linkedin, Mail, Phone, Terminal, X } from "lucide-react";
import { profile, skills } from "./config";
import "./feature-panels.css";

const focusableSelector = "a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex='-1'])";

function runCommand(rawCommand, resumeAvailable) {
  const command = rawCommand.trim().toLowerCase();
  switch (command) {
    case "help":
      return { lines: ["Available commands:", "whoami · about · skills · projects · contact · resume · recruiter · clear"] };
    case "whoami":
      return { lines: [`${profile.name} — ${profile.role}`, profile.location] };
    case "about":
      return { lines: [profile.summary] };
    case "skills":
      return { lines: skills.map((skill) => `${skill.group}: ${skill.name}`) };
    case "projects":
      return { lines: profile.projects.map((project) => `${project.name} — ${project.type}`) };
    case "contact":
      return {
        lines: [`${profile.email}`, profile.phone],
        links: [
          { label: "Email", href: `mailto:${profile.email}`, icon: "mail" },
          { label: "LinkedIn", href: profile.linkedin, icon: "linkedin", external: true },
          { label: "GitHub", href: profile.github, icon: "github", external: true },
        ],
      };
    case "resume":
      return {
        lines: [resumeAvailable === null ? "Checking resume availability…" : resumeAvailable ? "Resume PDF is available." : "Resume PDF is not currently available."],
        links: resumeAvailable ? [{ label: "Open resume PDF", href: profile.resume, external: true }] : [],
      };
    case "recruiter":
      return { action: "recruiter", lines: ["Opening the verified recruiter brief…"] };
    default:
      return { lines: [`Command not found: ${command || "(empty)"}`, "Type help to see the available commands."] };
  }
}

const linkIcons = { mail: Mail, linkedin: Linkedin, github: Github };

export default function CommandTerminal({ onClose, onRecruiter, resumeAvailable }) {
  const [input, setInput] = useState("");
  const [entries, setEntries] = useState([{ id: "welcome", command: "", lines: ["Portfolio terminal ready.", "No shell commands are executed here. Type help to explore."] }]);
  const dialogRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    inputRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = [...dialog.querySelectorAll(focusableSelector)]
        .filter((element) => element.getClientRects().length > 0);
      if (!focusable.length) {
        event.preventDefault();
        inputRef.current?.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus();
    };
  }, [onClose]);

  function submitCommand(event) {
    event.preventDefault();
    const command = input.trim();
    if (!command) return;
    if (command.toLowerCase() === "clear") {
      setEntries([]);
      setInput("");
      return;
    }
    const result = runCommand(command, resumeAvailable);
    setEntries((current) => [...current, { id: `${Date.now()}-${current.length}`, command, ...result }]);
    setInput("");
    if (result.action === "recruiter") onRecruiter();
  }

  return createPortal(
    <div className="terminal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="terminal-dialog" ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="terminal-title">
        <header className="terminal-header">
          <div><Terminal size={16} /><h2 id="terminal-title">Portfolio terminal</h2><span>SAFE MODE</span></div>
          <button type="button" onClick={onClose} aria-label="Close terminal"><X size={18} /></button>
        </header>
        <div className="terminal-output" role="log" aria-live="polite">
          {entries.map((entry) => (
            <article key={entry.id}>
              {entry.command && <p className="terminal-command"><span>visitor@portfolio</span> $ {entry.command}</p>}
              {entry.lines.map((line, index) => <p className="terminal-line" key={`${entry.id}-${index}`}>{line}</p>)}
              {entry.links?.length > 0 && (
                <div className="terminal-links">
                  {entry.links.map((link) => {
                    const Icon = linkIcons[link.icon] || ArrowRight;
                    return <a key={link.label} href={link.href} target={link.external ? "_blank" : undefined} rel={link.external ? "noopener noreferrer" : undefined}><Icon size={13} />{link.label}</a>;
                  })}
                </div>
              )}
            </article>
          ))}
        </div>
        <form className="terminal-input-row" onSubmit={submitCommand}>
          <label htmlFor="terminal-input"><span>visitor@portfolio</span> $</label>
          <input id="terminal-input" ref={inputRef} value={input} onChange={(event) => setInput(event.target.value)} autoComplete="off" spellCheck="false" aria-label="Enter a portfolio command" />
          <button type="submit" aria-label="Run command"><ArrowRight size={17} /></button>
        </form>
        <p className="terminal-footnote">Commands are limited to portfolio information; this is not a system shell.</p>
      </section>
    </div>,
    document.body,
  );
}
