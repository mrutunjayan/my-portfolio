import { useEffect, useRef, useState } from "react";
import { ArrowRight, ExternalLink, Github, MoveUpRight } from "lucide-react";
import { profile } from "./config";
import "./project-showcase.css";

const filters = [
  { id: "all", label: "All" },
  { id: "full-stack", label: "Full Stack" },
  { id: "ai", label: "AI" },
  { id: "real-time", label: "Real-time" },
];

function ProjectMockup({ project }) {
  return (
    <div className={`project-showcase__mockup project-showcase__mockup--${project.visual}`} aria-hidden="true">
      <div className="project-showcase__browser-bar">
        <i /><i /><i />
        <span>{project.name.toLowerCase().replaceAll(" ", "-")}.app</span>
      </div>
      {project.visual === "resume" && (
        <div className="project-showcase__resume-ui">
          <aside><i /><i /><i /><i /><i /></aside>
          <div className="project-showcase__resume-sheet">
            <span className="project-showcase__resume-avatar" />
            <span className="project-showcase__resume-line project-showcase__resume-line--title" />
            <span className="project-showcase__resume-line project-showcase__resume-line--wide" />
            <span className="project-showcase__resume-line" />
            <div className="project-showcase__resume-columns">
              <span><i /><i /><i /></span>
              <span><i /><i /><i /><i /></span>
            </div>
          </div>
        </div>
      )}
      {project.visual === "shopnest" && (
        <div className="project-showcase__shop-ui">
          <div className="project-showcase__shop-nav"><b>SHOPNEST</b><i /><i /><i /></div>
          <div className="project-showcase__shop-layout">
            <div className="project-showcase__shop-heading"><i /><i /><i /></div>
            <div className="project-showcase__product-grid">
              <i /><i /><i /><i />
            </div>
          </div>
        </div>
      )}
      {project.visual === "zemmeet" && (
        <div className="project-showcase__meet-ui">
          <div className="project-showcase__meet-heading"><i /> MEETING ROOM</div>
          <div className="project-showcase__meet-tiles">
            <i><b /></i><i><b /></i><i><b /></i><i><b /></i>
          </div>
          <div className="project-showcase__meet-controls"><i /><i /><i /><i /></div>
        </div>
      )}
      {project.visual === "wanderlust" && (
        <div className="project-showcase__travel-ui">
          <div className="project-showcase__travel-heading"><i /><i /><i /></div>
          <div className="project-showcase__travel-list">
            <i><b /></i><span><b /><b /><b /></span>
            <i><b /></i><span><b /><b /><b /></span>
            <i><b /></i><span><b /><b /><b /></span>
          </div>
        </div>
      )}
    </div>
  );
}

function ProjectArtwork({ project }) {
  const [imageStatus, setImageStatus] = useState(project.image ? "loading" : "fallback");

  useEffect(() => {
    setImageStatus(project.image ? "loading" : "fallback");
  }, [project.image]);

  return (
    <div className={`project-showcase__art project-showcase__art--${project.visual}`}>
      {project.image && imageStatus !== "error" && (
        <>
          {imageStatus === "loading" && <span className="project-showcase__image-loading" role="status">Loading preview…</span>}
          <img
            className={`project-showcase__image${imageStatus === "loaded" ? " is-loaded" : ""}`}
            src={project.image}
            alt={`${project.name} project preview`}
            loading="lazy"
            onLoad={() => setImageStatus("loaded")}
            onError={() => setImageStatus("error")}
          />
        </>
      )}
      {(!project.image || imageStatus === "error") && (
        <>
          <ProjectMockup project={project} />
          {imageStatus === "error" && <span className="project-showcase__image-error" role="status">Preview unavailable — showing a visual mockup</span>}
        </>
      )}
      <span className="project-showcase__art-index">{project.featured ? "FEATURED" : "SELECTED BUILD"}</span>
      <span className="project-showcase__art-arrow"><MoveUpRight size={17} /></span>
    </div>
  );
}

function ProjectCard({ project, onDetails, filterId }) {
  const cardRef = useRef(null);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return undefined;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      card.classList.add("is-revealed");
      return undefined;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        card.classList.add("is-revealed");
        observer.disconnect();
      }
    }, { threshold: 0.12 });
    observer.observe(card);
    return () => observer.disconnect();
  }, [filterId]);

  return (
    <article
      ref={cardRef}
      className={`project-showcase__card${project.featured ? " project-showcase__card--featured" : ""}`}
      data-project-reveal
    >
      <ProjectArtwork project={project} />
      <div className="project-showcase__copy">
        <div className="project-showcase__title-row">
          <div>
            <p className="project-showcase__eyebrow">{project.featured ? "FEATURED PROJECT" : project.type}</p>
            <h3>{project.name}</h3>
          </div>
          {project.github && (
            <a className="project-showcase__source" href={project.github} target="_blank" rel="noopener noreferrer" aria-label={`${project.name} source code`}>
              <Github size={16} />
            </a>
          )}
        </div>
        <p className="project-showcase__description">{project.description}</p>
        <div className="project-showcase__tags" aria-label="Technology stack">
          {project.stack.slice(0, 5).map((technology) => <span key={technology}>{technology}</span>)}
          {project.stack.length > 5 && <span className="project-showcase__more-tags">+{project.stack.length - 5} more</span>}
        </div>
        <div className="project-showcase__actions">
          {project.demo && (
            <a className="project-showcase__live-demo" href={project.demo} target="_blank" rel="noopener noreferrer">
              Live Demo <ExternalLink size={15} />
            </a>
          )}
          <button type="button" className="project-showcase__details" aria-haspopup="dialog" onClick={() => onDetails(project)}>
            View Details <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </article>
  );
}

export default function ProjectsShowcase({ onDetails }) {
  const [activeFilter, setActiveFilter] = useState("all");
  const projects = profile.projects.filter((project) => activeFilter === "all" || project.categories.includes(activeFilter));
  const featuredProject = projects.find((project) => project.featured);
  const otherProjects = projects.filter((project) => !project.featured);

  return (
    <div className="project-showcase">
      <div className="project-showcase__filterbar" role="group" aria-label="Filter projects by category">
        <span className="project-showcase__filter-label">EXPLORE BY TYPE</span>
        <div className="project-showcase__filters">
          {filters.map((filter) => {
            const count = filter.id === "all"
              ? profile.projects.length
              : profile.projects.filter((project) => project.categories.includes(filter.id)).length;
            return (
              <button
                type="button"
                key={filter.id}
                className={`project-showcase__filter${activeFilter === filter.id ? " is-active" : ""}`}
                aria-pressed={activeFilter === filter.id}
                onClick={() => setActiveFilter(filter.id)}
              >
                {filter.label}<span>{String(count).padStart(2, "0")}</span>
              </button>
            );
          })}
        </div>
      </div>
      <p className="project-showcase__results" aria-live="polite">
        Showing {projects.length} {projects.length === 1 ? "project" : "projects"}
      </p>

      {featuredProject && (
        <ProjectCard key={`${activeFilter}-${featuredProject.name}`} project={featuredProject} onDetails={onDetails} filterId={activeFilter} />
      )}
      {otherProjects.length > 0 && (
        <div className="project-showcase__grid">
          {otherProjects.map((project) => (
            <ProjectCard key={`${activeFilter}-${project.name}`} project={project} onDetails={onDetails} filterId={activeFilter} />
          ))}
        </div>
      )}

      <section className="project-showcase__journey" aria-labelledby="project-journey-title">
        <div className="project-showcase__journey-heading">
          <p className="eyebrow"><span className="eyebrow-mark" /> PROJECT JOURNEY</p>
          <h3 id="project-journey-title">From first sketch to live experience.</h3>
        </div>
        <ol>
          <li><span>01</span><div><b>Shape the experience</b><p>Start with the user flow and the core problem to solve.</p></div></li>
          <li><span>02</span><div><b>Build the system</b><p>Connect the interface, application logic, and data.</p></div></li>
          <li><span>03</span><div><b>Ship the product</b><p>Bring the working experience to a live environment.</p></div></li>
        </ol>
      </section>
      <p className="project-showcase__note"><span className="eyebrow-mark" /> Live demos open in a new tab. Detailed challenge notes are shown only when documented.</p>
    </div>
  );
}
