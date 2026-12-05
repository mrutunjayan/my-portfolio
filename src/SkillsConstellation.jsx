import { useEffect, useMemo, useState } from "react";
import { ArrowDownRight, ArrowRight, Sparkles } from "lucide-react";
import { profile, skills } from "./config";

const groups = [...new Set(skills.map((skill) => skill.group))];
const positions = [
  [90, 90], [225, 160], [100, 235], [235, 305],
  [385, 90], [505, 165], [385, 275],
  [620, 90], [780, 155], [625, 245], [790, 290],
  [285, 400], [455, 405],
  [620, 410], [790, 430], [890, 75], [865, 210], [710, 325],
];

function SkillNode({ skill, position, active, muted, onSelect }) {
  const [x, y] = position;
  const width = Math.min(196, Math.max(104, skill.name.length * 7.1 + 28));
  const selectOnKey = (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect(skill);
    }
  };

  return (
    <g
      className={`constellation-node ${active ? "is-active" : ""} ${muted ? "is-muted" : ""}`}
      role="button"
      tabIndex={muted ? -1 : 0}
      aria-label={`${skill.name}, ${skill.group}`}
      aria-pressed={active}
      onClick={() => onSelect(skill)}
      onMouseEnter={() => onSelect(skill)}
      onFocus={() => onSelect(skill)}
      onKeyDown={selectOnKey}
    >
      <title>{`${skill.name} · ${skill.group}`}</title>
      <rect x={x - width / 2} y={y - 19} width={width} height="38" rx="19" />
      <text x={x} y={y + 4}>{skill.name}</text>
    </g>
  );
}

export default function SkillsConstellation({ onProjectSelect }) {
  const [group, setGroup] = useState("All");
  const [activeSkill, setActiveSkill] = useState(skills.find((skill) => skill.name === "React.js") || skills[0]);
  const filteredSkills = useMemo(
    () => group === "All" ? skills : skills.filter((skill) => skill.group === group),
    [group],
  );
  const relatedProjects = profile.projects.filter((project) => activeSkill?.relatedProjects?.includes(project.name));

  useEffect(() => {
    if (activeSkill && !filteredSkills.includes(activeSkill)) setActiveSkill(filteredSkills[0]);
  }, [activeSkill, filteredSkills]);

  return (
    <div className="skill-explorer" data-reveal>
      <div className="skill-filters" role="group" aria-label="Filter skills by category">
        {["All", ...groups].map((item) => (
          <button
            type="button"
            className={group === item ? "is-active" : ""}
            aria-pressed={group === item}
            key={item}
            onClick={() => setGroup(item)}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="skill-explorer-layout">
        <div className="constellation-canvas" aria-label="Interactive skills constellation">
          <svg viewBox="0 0 980 500" role="group" aria-label="Select a technology node to see details">
            <g className="constellation-links" aria-hidden="true">
              {positions.slice(0, skills.length).map(([x, y], index) => (
                <line
                  key={`hub-${skills[index].name}`}
                  x1="490"
                  y1="250"
                  x2={x}
                  y2={y}
                  className={group === "All" || skills[index].group === group ? "is-visible" : ""}
                />
              ))}
              {skills.map((skill, index) => {
                const nextIndex = index + 1;
                if (nextIndex >= skills.length || skills[nextIndex].group !== skill.group) return null;
                return (
                  <line
                    key={`group-${skill.name}`}
                    x1={positions[index][0]}
                    y1={positions[index][1]}
                    x2={positions[nextIndex][0]}
                    y2={positions[nextIndex][1]}
                    className={group === "All" || skill.group === group ? "is-visible" : ""}
                  />
                );
              })}
            </g>
            <g className="constellation-core" aria-hidden="true">
              <circle cx="490" cy="250" r="44" />
              <text x="490" y="247">FULL-STACK</text>
              <text x="490" y="263">TOOLKIT</text>
            </g>
            {skills.map((skill, index) => (
              <SkillNode
                key={skill.name}
                skill={skill}
                position={positions[index]}
                active={activeSkill?.name === skill.name}
                muted={group !== "All" && skill.group !== group}
                onSelect={setActiveSkill}
              />
            ))}
          </svg>
          <div className="skill-node-list" role="group" aria-label="Select a technology">
            {filteredSkills.map((skill) => (
              <button
                type="button"
                key={skill.name}
                className={activeSkill?.name === skill.name ? "is-active" : ""}
                aria-pressed={activeSkill?.name === skill.name}
                onClick={() => setActiveSkill(skill)}
              >
                {skill.name}
              </button>
            ))}
          </div>
          <p className="constellation-hint"><Sparkles size={14} /> Select a node to explore its connections</p>
        </div>

        <aside className="skill-detail" aria-live="polite">
          <p className="eyebrow"><span className="eyebrow-mark" /> {activeSkill?.group}</p>
          <h3>{activeSkill?.name}</h3>
          <p>{activeSkill?.description}</p>
          <div className="skill-related">
            <span>RELATED PROJECTS</span>
            {relatedProjects.length ? relatedProjects.map((project) => (
              <button type="button" key={project.name} onClick={() => onProjectSelect(project)}>
                {project.name}<ArrowRight size={14} />
              </button>
            )) : <small>No directly linked featured project.</small>}
          </div>
          <div className="skill-detail-foot"><span>SKILLS, NOT SCORES</span><ArrowDownRight size={16} /></div>
        </aside>
      </div>
    </div>
  );
}
