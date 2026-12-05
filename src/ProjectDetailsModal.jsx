import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { ExternalLink, Github, X } from "lucide-react";
import "./project-modal.css";

const focusableSelector = "a[href], button:not(:disabled), [tabindex]:not([tabindex='-1'])";

export default function ProjectDetailsModal({ project, onClose }) {
  const dialogRef = useRef(null);
  const screenshots = project.screenshots?.length
    ? project.screenshots
    : project.image
      ? [project.image]
      : [];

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
    <div
      className="project-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="project-modal"
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
        aria-describedby="project-modal-overview"
        tabIndex={-1}
      >
        <header className="project-modal-header">
          <div>
            <p className="eyebrow"><span className="eyebrow-mark" /> PROJECT DETAILS</p>
            <p className="project-modal-type">{project.type}</p>
          </div>
          <button type="button" className="project-modal-close" data-dialog-close onClick={onClose} aria-label="Close project details">
            <X size={19} />
          </button>
        </header>

        <h2 id="project-modal-title">{project.name}</h2>
        <p id="project-modal-overview" className="project-modal-overview">{project.description}</p>

        <div className="project-modal-grid">
          <section className="project-modal-section project-modal-problem">
            <h3>Problem it solves</h3>
            <p>{project.problem || "A project-specific problem statement has not been documented yet."}</p>
          </section>

          <section className="project-modal-section">
            <h3>Key features</h3>
            {project.features?.length ? (
              <ul className="project-modal-features">
                {project.features.map((feature) => <li key={feature}>{feature}</li>)}
              </ul>
            ) : (
              <p className="project-modal-pending">Verified feature details have not been added yet.</p>
            )}
          </section>

          <section className="project-modal-section">
            <h3>Technology stack</h3>
            {project.stack.length ? (
              <div className="tag-list">{project.stack.map((item) => <span key={item}>{item}</span>)}</div>
            ) : (
              <p className="project-modal-pending">Stack details have not been provided yet.</p>
            )}
          </section>

          <section className="project-modal-section project-modal-architecture">
            <h3>Architecture overview</h3>
            <p>{project.architecture || "Architecture details have not been provided yet. Add verified notes in src/config.js."}</p>
          </section>

          <section className="project-modal-section project-modal-challenges">
            <h3>Challenges &amp; solutions</h3>
            <p>{project.challengesAndSolutions || "Project-specific challenge and solution notes are not documented in the available materials."}</p>
          </section>

          <section className="project-modal-section project-modal-screenshots">
            <h3>Screenshots</h3>
            {screenshots.length ? (
              <div className="project-modal-images">
                {screenshots.map((screenshot, index) => (
                  <img key={screenshot} src={screenshot} alt={`${project.name} screenshot ${index + 1}`} loading="lazy" />
                ))}
              </div>
            ) : (
              <div className="project-modal-image-placeholder">Project screenshots have not been configured.</div>
            )}
          </section>
        </div>

        <footer className="project-modal-links">
          {project.github
            ? <a href={project.github} target="_blank" rel="noopener noreferrer"><Github size={16} /> Source code <ExternalLink size={14} /></a>
            : <span>Repository URL not provided</span>}
          {project.demo
            ? <a className="project-modal-live-demo" href={project.demo} target="_blank" rel="noopener noreferrer"><ExternalLink size={15} /> Live Demo</a>
            : <span>Live demo URL not provided</span>}
        </footer>
      </section>
    </div>,
    document.body,
  );
}
