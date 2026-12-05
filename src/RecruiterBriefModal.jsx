import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Download, ExternalLink, FileText, Github, Linkedin, Mail, MapPin, Phone, X } from "lucide-react";
import { profile, skills } from "./config";
import "./feature-panels.css";

const focusableSelector = "a[href], button:not([disabled]), [tabindex]:not([tabindex='-1'])";

export default function RecruiterBriefModal({ onClose, resumeAvailable }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.querySelector("[data-dialog-close]")?.focus();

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
        dialog.focus();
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

  return createPortal(
    <div className="brief-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="brief-dialog" ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="brief-title" tabIndex={-1}>
        <header className="brief-header">
          <div><p className="eyebrow"><span className="eyebrow-mark" /> RECRUITER BRIEF</p><p>Verified professional snapshot</p></div>
          <button type="button" data-dialog-close onClick={onClose} aria-label="Close recruiter brief"><X size={19} /></button>
        </header>
        <h2 id="brief-title">{profile.name}</h2>
        <p className="brief-role">{profile.role} <span>·</span> {profile.secondaryRole}</p>
        <p className="brief-location"><MapPin size={15} />{profile.location}</p>
        <p className="brief-summary">{profile.summary}</p>

        <div className="brief-grid">
          <section><span>EXPERIENCE</span><h3>{profile.experience.role}</h3><p>{profile.experience.company} · {profile.experience.location}</p><small>{profile.experience.duration}</small></section>
          <section><span>EDUCATION</span><h3>{profile.education[0].qualification} · {profile.education[0].subject}</h3><p>{profile.education[0].institution}</p><small>{profile.education[0].period} · {profile.education[0].result}</small></section>
        </div>

        <section className="brief-skills">
          <span>TECHNICAL SKILLS</span>
          <div className="tag-list">{skills.slice(0, 13).map((skill) => <span key={skill.name}>{skill.name}</span>)}</div>
        </section>

        <div className="brief-contact">
          <a href={`mailto:${profile.email}`}><Mail size={15} />Email</a>
          <a href={`tel:${profile.phone.replace(/[^\d+]/g, "")}`}><Phone size={15} />Call</a>
          <a href={profile.linkedin} target="_blank" rel="noopener noreferrer"><Linkedin size={15} />LinkedIn <ExternalLink size={12} /></a>
          <a href={profile.github} target="_blank" rel="noopener noreferrer"><Github size={15} />GitHub <ExternalLink size={12} /></a>
        </div>

        <footer className="brief-actions">
          {resumeAvailable ? (
            <>
              <a className="button button-primary" href={profile.resume} download="Mrutyunjaya-Nayak-Resume.pdf"><Download size={15} /> Download resume</a>
              <a className="button button-outline" href={profile.resume} target="_blank" rel="noopener noreferrer"><FileText size={15} /> Preview PDF <ExternalLink size={13} /></a>
            </>
          ) : <p className="resume-note"><FileText size={16} /> {resumeAvailable === null ? "Checking resume availability…" : "Resume PDF is not currently available."}</p>}
        </footer>
      </section>
    </div>,
    document.body,
  );
}
