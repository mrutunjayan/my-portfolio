import { profile, skills } from "./config";

export const suggestedQuestions = [
  "Who is Mrutyunjaya Nayak?",
  "Which technologies does he work with?",
  "Can you tell me about his projects?",
  "What did he do at Web Bocket?",
  "How can I contact him?",
  "Is he open to entry-level opportunities?",
];

const faq = [
  {
    keywords: ["who", "about", "profile", "background", "mrutyunjaya"],
    answer: `${profile.name} is a ${profile.role} based in ${profile.location}. ${profile.summary}`,
  },
  {
    keywords: ["skill", "skills", "technology", "technologies", "tech", "stack", "tools"],
    answer: `His skills include ${skills.map((skill) => skill.name).join(", ")}.`,
  },
  {
    keywords: ["project", "projects", "wanderlust", "shopnest", "e-commerce", "ecommerce", "zemmeet", "video conferencing", "careerai", "resume builder"],
    answer: `Featured work: ${profile.projects.map((project) => `${project.name}: ${project.description}${project.stack.length ? ` Technologies: ${project.stack.join(", ")}` : ""}`).join("; ")}`,
  },
  {
    keywords: ["internship", "intern", "experience", "web bocket", "work"],
    answer: `${profile.experience.role} at ${profile.experience.company}, ${profile.experience.location} — ${profile.experience.duration}. Work included a MERN application, authentication, REST CRUD APIs, MVC structure, image uploads, and a responsive Bootstrap interface.`,
  },
  {
    keywords: ["contact", "email", "phone", "call", "reach"],
    answer: `Email ${profile.email} or call ${profile.phone}. LinkedIn: ${profile.linkedin} GitHub: ${profile.github}`,
  },
  {
    keywords: ["available", "entry-level", "entry level", "opportunity", "opportunities", "job", "role"],
    answer: `${profile.name} is seeking an entry-level role. For opportunities, contact him at ${profile.email}.`,
  },
  {
    keywords: ["education", "degree", "college", "cgpa", "school"],
    answer: `Education: ${profile.education.map((item) => `${item.qualification}${item.subject ? ` in ${item.subject}` : ""} at ${item.institution} (${item.period}, ${item.result})`).join("; ")}.`,
  },
  {
    keywords: ["certification", "certifications", "certificate", "certificates"],
    answer: `Certifications: ${profile.certifications.map((item) => `${item.name} — ${item.issuer}`).join("; ")}.`,
  },
  {
    keywords: ["achievement", "achievements", "campus"],
    answer: `${profile.achievement.title}: ${profile.achievement.description}`,
  },
];

export function getPortfolioAnswer(question) {
  const normalized = question.toLowerCase();
  const match = faq
    .map((item) => ({
      answer: item.answer,
      score: item.keywords.reduce((score, keyword) => score + (normalized.includes(keyword) ? keyword.length : 0), 0),
    }))
    .sort((left, right) => right.score - left.score)[0];

  return match?.score
    ? match.answer
    : "I can answer questions about Mrutyunjaya’s background, skills, projects, internship, education, certifications, and contact details. Try one of the suggested questions.";
}
