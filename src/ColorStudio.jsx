import { useEffect, useRef, useState } from "react";
import { Check, Palette, RotateCcw, SlidersHorizontal, X } from "lucide-react";
import { COLOR_GRADES, DEFAULT_COLOR_GRADE } from "./colorGrades";
import "./feature-panels.css";

export default function ColorStudio({ activeGrade, onChange, theme }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef(null);
  const panelRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const panel = panelRef.current;
    panel.querySelector(`[data-grade="${activeGrade}"]`)?.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
      }
    }

    function handleOutsidePointer(event) {
      if (!panel.contains(event.target) && !triggerRef.current?.contains(event.target)) setOpen(false);
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handleOutsidePointer);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handleOutsidePointer);
      triggerRef.current?.focus();
    };
  }, [open]);

  const selectedPreset = COLOR_GRADES.find((grade) => grade.id === activeGrade) || COLOR_GRADES[COLOR_GRADES.length - 1];

  return (
    <>
      <button
        ref={triggerRef}
        className="color-studio-trigger"
        type="button"
        aria-expanded={open}
        aria-controls="color-studio-panel"
        aria-label={open ? "Close Color Studio" : "Open Color Studio"}
        onClick={() => setOpen((current) => !current)}
      >
        <Palette size={16} /><span>Color Studio</span>
      </button>

      {open && (
        <section
          className="color-studio-panel"
          id="color-studio-panel"
          ref={panelRef}
          role="dialog"
          aria-modal="false"
          aria-labelledby="color-studio-title"
        >
          <header className="color-studio-header">
            <div className="color-studio-icon"><SlidersHorizontal size={17} /></div>
            <div>
              <p>LOOK DEVELOPMENT</p>
              <h2 id="color-studio-title">Color Studio</h2>
            </div>
            <button type="button" className="color-studio-close" onClick={() => setOpen(false)} aria-label="Close Color Studio"><X size={17} /></button>
          </header>

          <p className="color-studio-description">Choose a cinematic grade for the portfolio. Your selection stays for this visit.</p>
          {theme === "light" && <p className="color-studio-light-note">Grades are tuned for dark mode. Switch back to dark to preview the selected palette.</p>}

          <div className="color-grade-options" role="group" aria-label="Color grading presets">
            {COLOR_GRADES.map((grade) => (
              <button
                type="button"
                key={grade.id}
                data-grade={grade.id}
                className={`color-grade-option ${activeGrade === grade.id ? "is-selected" : ""}`}
                aria-pressed={activeGrade === grade.id}
                onClick={() => onChange(grade.id)}
              >
                <span className="color-grade-swatches" aria-hidden="true">
                  {grade.swatches.map((color) => <i key={color} style={{ backgroundColor: color }} />)}
                </span>
                <span className="color-grade-copy"><b>{grade.name}</b><small>{grade.description}</small></span>
                {activeGrade === grade.id && <Check size={16} aria-hidden="true" />}
              </button>
            ))}
          </div>

          <footer className="color-studio-footer">
            <span>ACTIVE LOOK · {selectedPreset.name.toUpperCase()}</span>
            <button type="button" onClick={() => onChange(DEFAULT_COLOR_GRADE)} disabled={activeGrade === DEFAULT_COLOR_GRADE}>
              <RotateCcw size={13} /> Reset
            </button>
          </footer>
        </section>
      )}
    </>
  );
}
