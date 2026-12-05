import React, { useCallback, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import emailjs from "@emailjs/browser";
import {
  ArrowDown,
  ArrowDownRight,
  ArrowRight,
  ArrowUp,
  Award,
  BriefcaseBusiness,
  Check,
  ChevronRight,
  Code2,
  Download,
  ExternalLink,
  FileText,
  Github,
  GraduationCap,
  Linkedin,
  MapPin,
  Mail,
  Menu,
  Moon,
  Phone,
  Send,
  Sparkles,
  Sun,
  Terminal,
  Trophy,
  X,
} from "lucide-react";
import { profile, skills } from "./config";
import Chatbot from "./Chatbot";
import CommandTerminal from "./CommandTerminal";
import ColorStudio from "./ColorStudio";
import { COLOR_GRADES, DEFAULT_COLOR_GRADE } from "./colorGrades";
import GitHubDashboard from "./GitHubDashboard";
import ProjectDetailsModal from "./ProjectDetailsModal";
import ProjectsShowcase from "./ProjectsShowcase";
import RecruiterBriefModal from "./RecruiterBriefModal";
import SkillsConstellation from "./SkillsConstellation";
import "./styles.css";

const emailJsConfig = {
  serviceId: import.meta.env.VITE_EMAILJS_SERVICE_ID,
  templateId: import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
  publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY,
};

function SocialLink({ href, label, children }) {
  return href ? (
    <a className="social-link" href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
      {children}
    </a>
  ) : (
    <span className="social-link is-unconfigured" title={`Add your ${label} URL in src/config.js`} aria-label={`${label} link not configured`}>
      {children}
    </span>
  );
}

function SectionHeading({ eyebrow, title, detail, id }) {
  return (
    <div className="section-heading" data-reveal>
      <div>
        <p className="eyebrow"><span className="eyebrow-mark" />{eyebrow}</p>
        <h2 id={id}>{title}</h2>
      </div>
      {detail && <p className="section-detail">{detail}</p>}
    </div>
  );
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [recruiterBriefOpen, setRecruiterBriefOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [prefersReducedMotion] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [theme, setTheme] = useState(() => localStorage.getItem("portfolio-theme") || "dark");
  const [colorGrade, setColorGrade] = useState(() => {
    const savedGrade = sessionStorage.getItem("portfolio-color-grade");
    return COLOR_GRADES.some((grade) => grade.id === savedGrade) ? savedGrade : DEFAULT_COLOR_GRADE;
  });
  const [resumeAvailable, setResumeAvailable] = useState(null);
  const [formState, setFormState] = useState({ status: "idle", message: "" });
  const [cursorVisible, setCursorVisible] = useState(false);
  const cursorRef = useRef(null);
  const commandDialogRef = useRef(null);
  const isSubmittingRef = useRef(false);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("portfolio-theme", theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.dataset.colorGrade = colorGrade;
    sessionStorage.setItem("portfolio-color-grade", colorGrade);
  }, [colorGrade]);

  useEffect(() => {
    let active = true;
    fetch(profile.resume, { method: "HEAD" })
      .then((response) => { if (active) setResumeAvailable(response.ok); })
      .catch(() => { if (active) setResumeAvailable(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const revealItems = document.querySelectorAll("[data-reveal]");
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      revealItems.forEach((item) => item.classList.add("is-revealed"));
      return undefined;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, [prefersReducedMotion]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      }
      if (event.key === "Escape") {
        setPaletteOpen(false);
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (paletteOpen) commandDialogRef.current?.querySelector("button")?.focus();
  }, [paletteOpen]);

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reducedMotion) return undefined;
    const onMove = (event) => {
      setCursorVisible(true);
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
      }
    };
    const onLeave = () => setCursorVisible(false);
    window.addEventListener("pointermove", onMove);
    document.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const closeMenu = () => setMenuOpen(false);
  const closeProjectModal = useCallback(() => setSelectedProject(null), []);
  const closeTerminal = useCallback(() => setTerminalOpen(false), []);
  const openRecruiterBrief = useCallback(() => setRecruiterBriefOpen(true), []);
  const closeRecruiterBrief = useCallback(() => setRecruiterBriefOpen(false), []);
  const openRecruiterBriefFromTerminal = useCallback(() => {
    setTerminalOpen(false);
    setRecruiterBriefOpen(true);
  }, []);
  const navigate = (id) => {
    setPaletteOpen(false);
    setMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
  };

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmittingRef.current) return;
    isSubmittingRef.current = true;
    setFormState({ status: "sending", message: "" });
    const form = event.currentTarget;
    try {
      const formData = new FormData(form);
      const templateParams = {
        from_name: String(formData.get("name") || "").trim(),
        from_email: String(formData.get("email") || "").trim(),
        subject: String(formData.get("subject") || "").trim(),
        message: String(formData.get("message") || "").trim(),
      };
      if (
        templateParams.from_name.length < 2 || templateParams.from_name.length > 100 ||
        templateParams.from_email.length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(templateParams.from_email) ||
        templateParams.subject.length < 3 || templateParams.subject.length > 150 ||
        templateParams.message.length < 10 || templateParams.message.length > 5000
      ) {
        throw new Error("Please check your details and try again.");
      }

      const requiredConfig = [
        ["VITE_EMAILJS_SERVICE_ID", emailJsConfig.serviceId],
        ["VITE_EMAILJS_TEMPLATE_ID", emailJsConfig.templateId],
        ["VITE_EMAILJS_PUBLIC_KEY", emailJsConfig.publicKey],
      ];
      const missingConfig = requiredConfig.filter(([, value]) => !value?.trim()).map(([name]) => name);
      if (missingConfig.length) {
        throw new Error(`Contact form configuration is missing ${missingConfig.join(", ")}. Add these to .env and restart Vite.`);
      }

      await emailjs.send(emailJsConfig.serviceId, emailJsConfig.templateId, templateParams, {
        publicKey: emailJsConfig.publicKey,
      });
      form.reset();
      setFormState({ status: "success", message: "Thanks for reaching out. Your message is on its way." });
    } catch (error) {
      const detail = typeof error?.text === "string"
        ? error.text
        : error instanceof Error
          ? error.message
          : "";
      setFormState({
        status: "error",
        message: detail || "We couldn't send your message. Please try again or use the direct email option.",
      });
    } finally {
      isSubmittingRef.current = false;
    }
  }

  return (
    <div className="site-shell">
      <div ref={cursorRef} className={`cursor-glow ${cursorVisible ? "is-visible" : ""}`} aria-hidden="true" />
      <header className="site-header">
        <a className="brand" href="#home" onClick={closeMenu} aria-label="Mrutyunjaya Nayak home">
          <span className="brand-mark">M<span>.</span></span>
          <span className="brand-name">MRUTYUNJAYA NAYAK<span>DEVELOPER / ENGINEER</span></span>
        </a>
        <nav className={`main-nav ${menuOpen ? "is-open" : ""}`} aria-label="Main navigation">
          {[["About", "about"], ["Skills", "skills"], ["Experience", "experience"], ["Projects", "work"], ["GitHub", "github"], ["Education", "education"], ["Certificates", "certifications"], ["Contact", "contact"]].map(([label, id]) => (
            <a key={id} href={`#${id}`} onClick={closeMenu}>{label}</a>
          ))}
          <a className="nav-cta" href="#contact" onClick={closeMenu}>Let’s talk <ArrowDownRight size={15} /></a>
          <div className="nav-socials" aria-label="Social profiles">
            <SocialLink href={profile.linkedin} label="LinkedIn"><Linkedin size={16} /></SocialLink>
            <SocialLink href={profile.github} label="GitHub"><Github size={16} /></SocialLink>
          </div>
        </nav>
        <div className="header-actions">
          <button className="recruiter-trigger" type="button" onClick={openRecruiterBrief} aria-label="Open recruiter brief">
            <BriefcaseBusiness size={15} /><span>Recruiter brief</span>
          </button>
          <button className="icon-button theme-toggle" type="button" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}>
            {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <button className="menu-toggle" type="button" onClick={() => setMenuOpen((open) => !open)} aria-expanded={menuOpen} aria-label={menuOpen ? "Close menu" : "Open menu"}>
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </header>

      <main>
        <section className="hero" id="home" aria-labelledby="hero-title">
          <div className="hero-content">
            <div className="availability" data-reveal><span /> OPEN TO OPPORTUNITIES <span className="availability-dot">✳</span></div>
            <p className="hero-kicker" data-reveal>HI, I’M</p>
            <h1 id="hero-title" data-reveal>MRUTYUNJAYA<br /><span>NAYAK<span className="hero-period">.</span></span></h1>
            <div className="hero-bottom" data-reveal>
              <div className="hero-intro">
                <p className="hero-role">{profile.role}</p>
                <p className="hero-location"><MapPin size={14} />{profile.location}</p>
                <p>{profile.intro}</p>
              </div>
              <div className="hero-cta-row">
                <div className="hero-actions">
                  <a className="button button-primary" href="#work">View Projects <ArrowDownRight size={17} /></a>
                  {resumeAvailable ? (
                    <a className="button button-quiet" href={profile.resume} download="Mrutyunjaya-Nayak-Resume.pdf"><Download size={16} /> Download Resume</a>
                  ) : (
                    <span className="resume-unavailable" title="Add the PDF at public/resume/Mrutyunjaya-Nayak-CV.pdf"><FileText size={16} /> Resume not found</span>
                  )}
                  <a className="button button-quiet" href="#contact"><Mail size={16} /> Contact Me</a>
                </div>
                <div className="hero-socials" aria-label="Social profiles">
                  <SocialLink href={profile.github} label="GitHub"><Github size={17} /></SocialLink>
                  <SocialLink href={profile.linkedin} label="LinkedIn"><Linkedin size={17} /></SocialLink>
                </div>
              </div>
            </div>
          </div>
          <div className="hero-media" aria-hidden="true">
            <img className="hero-fallback" src={profile.portrait} alt="" />
            <video
              autoPlay={!prefersReducedMotion}
              muted
              loop
              playsInline
              preload="metadata"
              poster={profile.portrait}
              onCanPlay={(event) => event.currentTarget.classList.add("video-ready")}
              onLoadedMetadata={(event) => { event.currentTarget.playbackRate = 0.82; }}
              onError={(event) => event.currentTarget.classList.add("video-failed")}
              aria-hidden="true"
            >
              <source src={profile.video} type="video/mp4" />
            </video>
          </div>
          <a className="hero-scroll" href="#about"><span>SCROLL TO EXPLORE</span><ArrowDown size={15} /></a>
        </section>

        <section className="intro-strip" aria-label="Profile summary">
          <p>Building with intention.</p><span /><p>Learning without limits.</p><span /><p>Engineering for people.</p>
        </section>

        <section className="section about-section" id="about">
          <SectionHeading eyebrow="A LITTLE ABOUT ME" title={<>Curious by nature.<br /><span>Developer by choice.</span></>} />
          <div className="about-grid">
            <div className="about-portrait" data-reveal>
              <img src={profile.portrait} alt="Portrait of Mrutyunjaya Nayak" loading="lazy" />
              <span className="portrait-caption"><span>01 / 04</span> THE PERSON BEHIND THE PIXELS</span>
            </div>
            <div className="about-copy" data-reveal>
              <p className="about-lead">From product interfaces to backend APIs, I enjoy bringing the full application together.</p>
              <div className="about-story">{profile.about.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
              <a className="text-link" href="#experience">More about my journey <ArrowRight size={16} /></a>
              <div className="about-socials" aria-label="Connect with Mrutyunjaya">
                <SocialLink href={profile.linkedin} label="LinkedIn"><Linkedin size={16} />LinkedIn</SocialLink>
                <SocialLink href={profile.github} label="GitHub"><Github size={16} />GitHub</SocialLink>
              </div>
              <div className="about-facts">
                <div><span className="fact-icon"><BriefcaseBusiness size={18} /></span><span><b>Experience</b><small>Full Stack MERN Intern</small></span></div>
                <div><span className="fact-icon"><Code2 size={18} /></span><span><b>Education</b><small>BTech, Computer Science</small></span></div>
              </div>
            </div>
          </div>
          <div className="about-note" data-reveal><span>THE WAY I THINK</span><p>“Good software doesn’t just work.<br />It makes someone’s day a little easier.”</p><ArrowDownRight size={20} /></div>
        </section>

        <section className="section work-section" id="work">
          <SectionHeading eyebrow="SELECTED WORK" title={<>Ideas, brought<br /><span>to life.</span></>} detail="Explore selected work across resume creation, e-commerce, travel listings, and real-time communication." />
          <ProjectsShowcase onDetails={setSelectedProject} />
        </section>

        <GitHubDashboard />

        <section className="section skills-section" id="skills">
          <SectionHeading eyebrow="THE TOOLKIT" title={<>The right tools<br /><span>for the job.</span></>} detail="A growing set of technologies I use to take ideas from the first sketch to a working product." />
          <div className="skills-intro" data-reveal><span>{skills.length}</span><p>TOOLS & TECHNOLOGIES<br /><small>Grouped by where they shine</small></p><ArrowDownRight size={19} /></div>
          <SkillsConstellation onProjectSelect={setSelectedProject} />
        </section>

        <section className="section experience-section" id="experience">
          <SectionHeading eyebrow="WHERE I’VE BEEN" title={<>Learning by<br /><span>building.</span></>} />
          <div className="experience-layout">
            <p className="experience-note" data-reveal>Every experience is a chance to ask better questions, collaborate openly, and leave the work a little better than I found it.</p>
            <div className="timeline" data-reveal>
              {[profile.experience, ...profile.additionalExperiences].map((experience, index) => (
                <article className={`timeline-item ${experience.confirmationNeeded ? "timeline-item-pending" : ""}`} key={`${experience.company}-${index}`}>
                  <span className="timeline-marker" />
                  <div className="timeline-meta"><span>{experience.duration}</span><span>{experience.location.toUpperCase()}</span></div>
                  <h3>{experience.role}</h3>
                  <p className="timeline-company">{experience.company}</p>
                  {experience.responsibilities.length ? (
                    <>
                      <ul className="timeline-responsibilities">
                        {experience.responsibilities.map((item) => <li key={item}>{item}</li>)}
                      </ul>
                      <div className="tag-list"><span>MongoDB</span><span>Express.js</span><span>React.js</span><span>Node.js</span><span>Bootstrap</span><span>REST APIs</span><span>MVC</span></div>
                    </>
                  ) : (
                    <div className="experience-confirmation">
                      <p>CTTC details were not available in the existing portfolio or resume. Confirm these fields before publishing this entry:</p>
                      <ul>{experience.confirmationNeeded.map((field) => <li key={field}>{field}</li>)}</ul>
                    </div>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section education-section" id="education">
          <SectionHeading eyebrow="EDUCATION" title={<>Grounded in<br /><span>the fundamentals.</span></>} detail="A steady foundation in computer science, engineering, and continued learning." />
          <div className="education-grid">
            {profile.education.map((item, index) => (
              <article className="education-card" key={item.institution} data-reveal>
                <span className="education-index">0{index + 1}</span>
                <GraduationCap size={21} />
                <p className="education-period">{item.period}</p>
                <h3>{item.qualification}</h3>
                {item.subject && <p className="education-subject">{item.subject}</p>}
                <p className="education-institution">{item.institution}</p>
                <span className="education-result">{item.result}</span>
              </article>
            ))}
          </div>
          <div className="personal-details-grid" data-reveal>
            <div><p className="eyebrow"><span className="eyebrow-mark" /> LANGUAGES</p><div className="tag-list">{profile.languages.map((language) => <span key={language}>{language}</span>)}</div></div>
            <div><p className="eyebrow"><span className="eyebrow-mark" /> INTERESTS</p><div className="tag-list">{profile.interests.map((interest) => <span key={interest}>{interest}</span>)}</div></div>
          </div>
        </section>

        <section className="section certifications-section" id="certifications">
          <SectionHeading eyebrow="CERTIFICATIONS" title={<>Proof of<br /><span>curiosity.</span></>} />
          <div className="certification-grid">
            {profile.certifications.map((certification, index) => (
              <article className="certification-card" key={certification.name} data-reveal>
                <span className="education-index">0{index + 1}</span>
                <Award size={21} />
                <h3>{certification.name}</h3>
                <p>{certification.issuer}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="achievement-band" id="achievements">
          <div className="achievement-card" data-reveal>
            <span className="achievement-icon"><Trophy size={22} /></span>
            <div><p className="eyebrow"><span className="eyebrow-mark" /> ACHIEVEMENT</p><h2>{profile.achievement.title}</h2><p>{profile.achievement.description}</p></div>
          </div>
        </section>

        <section className="resume-band" id="resume">
          <div className="resume-decoration" aria-hidden="true"><FileText size={126} strokeWidth={0.7} /></div>
          <div className="resume-copy" data-reveal>
            <p className="eyebrow"><span className="eyebrow-mark" /> THE SHORT VERSION</p>
            <h2>Let’s make<br /><span>something matter.</span></h2>
            <p>Want the details in one place? Take a look at my CV or keep the conversation going.</p>
          </div>
          <div className="resume-actions" data-reveal>
            {resumeAvailable ? (
              <>
                <a className="button button-primary" href={profile.resume} download="Mrutyunjaya-Nayak-Resume.pdf"><Download size={16} /> Download Resume <ArrowDownRight size={16} /></a>
                <a className="button button-outline" href={profile.resume} target="_blank" rel="noopener noreferrer"><FileText size={16} /> View Resume <ExternalLink size={15} /></a>
              </>
            ) : (
              <p className="resume-note"><FileText size={18} /> Add your PDF to <code>public/resume/Mrutyunjaya-Nayak-CV.pdf</code> to enable downloads.</p>
            )}
          </div>
        </section>

        <section className="section contact-section" id="contact">
          <SectionHeading eyebrow="YOUR TURN" title={<>Have a good one?<br /><span>Let’s talk.</span></>} detail="A project, an opportunity, or just a thoughtful hello—I’m always happy to connect." />
          <div className="contact-grid">
            <div className="contact-aside" data-reveal>
              <p className="contact-aside-lead">The best things<br />start with a<br /><span>conversation.</span></p>
              <div className="contact-details">
                <p>CONTACT & SOCIAL</p>
                <div className="contact-socials">
                  <SocialLink href={profile.github} label="GitHub"><Github size={17} />GitHub</SocialLink>
                  <SocialLink href={profile.linkedin} label="LinkedIn"><Linkedin size={17} />LinkedIn</SocialLink>
                </div>
                <a className="contact-email" href={`mailto:${profile.email}`}><Mail size={17} />Email Me · {profile.email}</a>
                <a className="contact-email" href={`tel:${profile.phone.replace(/[^\d+]/g, "")}`}><Phone size={17} />Call Me · {profile.phone}</a>
                <a className="contact-location" href={`https://maps.google.com/?q=${encodeURIComponent(profile.location)}`} target="_blank" rel="noopener noreferrer"><MapPin size={16} />{profile.location}<ExternalLink size={13} /></a>
                <a className="gmail-link" href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(profile.email)}`} target="_blank" rel="noopener noreferrer">Open in Gmail <ExternalLink size={14} /></a>
                {(!profile.github || !profile.linkedin) && <p className="config-hint">Add your GitHub and LinkedIn profile URLs in <code>src/config.js</code>.</p>}
              </div>
            </div>
            <form className="contact-form" onSubmit={handleSubmit} data-reveal>
              <div className="form-row">
                <label>Name<input name="name" type="text" autoComplete="name" placeholder="Your name" minLength="2" maxLength="100" required /></label>
                <label>Email<input name="email" type="email" autoComplete="email" placeholder="you@example.com" maxLength="254" required /></label>
              </div>
              <label>Subject<input name="subject" type="text" placeholder="What’s on your mind?" minLength="3" maxLength="150" required /></label>
              <label>Message<textarea name="message" rows="5" placeholder="Tell me a little about it..." minLength="10" maxLength="5000" required /></label>
              <div className="form-footer">
                <button className="button button-primary" type="submit" disabled={formState.status === "sending"}>
                  {formState.status === "sending" ? "Sending..." : "Send message"} {formState.status === "success" ? <Check size={16} /> : <Send size={15} />}
                </button>
                <p className={`form-feedback ${formState.status}`} role="status" aria-live="polite">{formState.message}</p>
              </div>
              <p className="form-privacy">Your details are only used to reply to this message.</p>
            </form>
          </div>
        </section>

        <section className="closing-cta" aria-label="Get in touch">
          <span data-reveal>HAVE SOMETHING IN MIND?</span>
          <a href="#contact" data-reveal>Let’s build<br /><span>what’s next.</span><ArrowUp size={28} /></a>
        </section>
      </main>

      <footer className="site-footer">
        <a className="footer-brand" href="#home">M<span>.</span></a>
        <p>Thoughtfully built by <b>{profile.name}</b><br /><span>© {new Date().getFullYear()} — MADE WITH CURIOSITY</span></p>
        <div className="footer-socials" aria-label="Social profiles">
          <SocialLink href={profile.linkedin} label="LinkedIn"><Linkedin size={16} /></SocialLink>
          <SocialLink href={profile.github} label="GitHub"><Github size={16} /></SocialLink>
        </div>
        <button className="back-to-top" type="button" onClick={() => window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" })}>BACK TO TOP <ArrowUp size={14} /></button>
      </footer>

      <button className="command-trigger" type="button" onClick={() => setPaletteOpen(true)} aria-label="Open command menu">⌘ K</button>
      <button className="terminal-trigger" type="button" onClick={() => setTerminalOpen(true)} aria-label="Open portfolio terminal"><Terminal size={13} /> TERMINAL</button>
      <ColorStudio activeGrade={colorGrade} onChange={setColorGrade} theme={theme} />
      <Chatbot />
      {selectedProject && <ProjectDetailsModal project={selectedProject} onClose={closeProjectModal} />}
      {terminalOpen && (
        <CommandTerminal
          onClose={closeTerminal}
          onRecruiter={openRecruiterBriefFromTerminal}
          resumeAvailable={resumeAvailable}
        />
      )}
      {recruiterBriefOpen && <RecruiterBriefModal onClose={closeRecruiterBrief} resumeAvailable={resumeAvailable} />}
      {paletteOpen && (
        <div className="command-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setPaletteOpen(false); }}>
          <div className="command-dialog" ref={commandDialogRef} role="dialog" aria-modal="true" aria-labelledby="command-title">
            <div className="command-heading"><span id="command-title"><Sparkles size={16} /> QUICK NAVIGATION</span><button type="button" onClick={() => setPaletteOpen(false)} aria-label="Close command menu"><X size={18} /></button></div>
            <p className="command-prompt">Where would you like to go?</p>
            {[["Home", "home"], ["About", "about"], ["Selected work", "work"], ["GitHub", "github"], ["Skills", "skills"], ["Experience", "experience"], ["Education", "education"], ["Certifications", "certifications"], ["Contact", "contact"]].map(([label, id]) => (
              <button className="command-item" key={id} type="button" onClick={() => navigate(id)}><span>{label}</span><ChevronRight size={16} /></button>
            ))}
            <div className="command-foot"><span>ESC TO CLOSE</span><span>CTRL / ⌘ + K</span></div>
          </div>
        </div>
      )}
      <a className="sr-only" href="#home">Back to home</a>
    </div>
  );
}

const root = createRoot(document.getElementById("root"));
root.render(<App />);

if (import.meta.hot) import.meta.hot.dispose(() => root.unmount());
