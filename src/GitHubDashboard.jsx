import { useEffect, useState } from "react";
import { Activity, ArrowRight, ExternalLink, GitFork, Github, RefreshCw, Star } from "lucide-react";
import { profile } from "./config";

const apiRoot = "https://api.github.com";

async function requestGitHub(path, signal) {
  const response = await fetch(`${apiRoot}${path}`, {
    headers: { Accept: "application/vnd.github+json" },
    signal,
  });
  const remaining = response.headers.get("X-RateLimit-Remaining");
  const reset = response.headers.get("X-RateLimit-Reset");
  let payload;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }
  if (!response.ok) {
    const error = new Error(payload?.message || `GitHub returned HTTP ${response.status}.`);
    error.status = response.status;
    error.remaining = remaining;
    error.reset = reset;
    throw error;
  }
  const collectionResponse = path.includes("/repos?") || path.includes("/events/");
  if (payload === null || (collectionResponse && !Array.isArray(payload)) || (!collectionResponse && (typeof payload !== "object" || Array.isArray(payload)))) {
    const error = new Error("GitHub returned data in an unexpected format.");
    error.status = response.status;
    error.remaining = remaining;
    error.reset = reset;
    throw error;
  }
  return { data: payload, remaining };
}

function eventDescription(event) {
  const repo = event.repo?.name?.replace(`${profile.github.split("/").pop()}/`, "") || "a repository";
  switch (event.type) {
    case "PushEvent": return `Pushed changes to ${repo}`;
    case "CreateEvent": return `Created a branch or repository in ${repo}`;
    case "PullRequestEvent": return `Updated a pull request in ${repo}`;
    case "IssuesEvent": return `Updated an issue in ${repo}`;
    case "WatchEvent": return `Starred ${repo}`;
    case "ForkEvent": return `Forked ${repo}`;
    default: return `${event.type?.replace("Event", "") || "Activity"} in ${repo}`;
  }
}

function formatUpdated(value) {
  if (!value) return "Update date unavailable";
  return `Updated ${new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(value))}`;
}

function apiFailureMessage(error) {
  const rateLimited = error?.status === 429
    || (error?.status === 403 && (error.remaining === "0" || /rate limit/i.test(error.message || "")));
  if (rateLimited) {
    const resetTime = error.reset ? new Date(Number(error.reset) * 1000).toLocaleTimeString() : "";
    return `GitHub’s public API rate limit was reached.${resetTime ? ` Try again after ${resetTime}.` : " Try again later."}`;
  }
  return error?.message || "GitHub data could not be loaded. Check your connection and retry.";
}

export default function GitHubDashboard() {
  const [retry, setRetry] = useState(0);
  const [state, setState] = useState({ status: "loading", repositories: [], activity: [], profileData: null });

  useEffect(() => {
    const controller = new AbortController();
    setState({ status: "loading", repositories: [], activity: [], profileData: null });

    Promise.allSettled([
      requestGitHub("/users/mrutunjayan/repos?sort=updated&per_page=100", controller.signal),
      requestGitHub("/users/mrutunjayan", controller.signal),
      requestGitHub("/users/mrutunjayan/events/public?per_page=5", controller.signal),
    ]).then(([reposResult, profileResult, activityResult]) => {
      if (controller.signal.aborted) return;
      const results = [reposResult, profileResult, activityResult];
      const remainingValues = results
        .map((result) => result.status === "fulfilled" ? result.value.remaining : result.reason?.remaining)
        .filter((value) => value !== null && value !== undefined)
        .map(Number);
      const rateLimitRemaining = remainingValues.length ? Math.min(...remainingValues) : null;

      if (reposResult.status === "rejected") {
        setState({
          status: "error",
          error: reposResult.reason,
          rateLimitRemaining,
        });
        return;
      }

      setState({
        status: "success",
        repositories: reposResult.value.data,
        profileData: profileResult.status === "fulfilled" ? profileResult.value.data : null,
        profileError: profileResult.status === "rejected" ? profileResult.reason : null,
        activity: activityResult.status === "fulfilled" ? activityResult.value.data : [],
        activityError: activityResult.status === "rejected" ? activityResult.reason : null,
        rateLimitRemaining,
      });
    });

    return () => controller.abort();
  }, [retry]);

  const projectsWithRepos = profile.projects.filter((project) => project.github);
  if (state.status === "error") {
    return (
      <section className="section github-section" id="github">
        <div className="github-heading">
          <div><p className="eyebrow"><span className="eyebrow-mark" /> OPEN SOURCE</p><h2>Code in the<br /><span>open.</span></h2></div>
          <a className="button button-outline" href={profile.github} target="_blank" rel="noopener noreferrer"><Github size={16} /> Visit GitHub <ExternalLink size={14} /></a>
        </div>
        <div className="github-state github-error" role="status">
          <Github size={21} />
          <div><h3>Live repository data is unavailable</h3><p>{apiFailureMessage(state.error)}</p></div>
          <button type="button" onClick={() => setRetry((value) => value + 1)}><RefreshCw size={15} /> Retry</button>
        </div>
        <div className="github-fallback">
          <p className="eyebrow"><span className="eyebrow-mark" /> CONFIGURED PROJECT REPOSITORIES</p>
          <div className="github-repo-grid">
            {projectsWithRepos.map((project) => (
              <a className="github-repo-card" key={project.name} href={project.github} target="_blank" rel="noopener noreferrer">
                <span><Github size={16} /> {project.name}</span><ExternalLink size={14} />
              </a>
            ))}
          </div>
          <p className="github-disclaimer">These are configured portfolio links, not live API results.</p>
        </div>
      </section>
    );
  }

  const repositories = state.repositories;
  const totalStars = repositories.reduce((sum, repository) => sum + repository.stargazers_count, 0);
  const totalForks = repositories.reduce((sum, repository) => sum + repository.forks_count, 0);
  const languageCount = new Set(repositories.map((repository) => repository.language).filter(Boolean)).size;

  return (
    <section className="section github-section" id="github">
      <div className="github-heading">
        <div><p className="eyebrow"><span className="eyebrow-mark" /> OPEN SOURCE</p><h2>Code in the<br /><span>open.</span></h2></div>
        <a className="button button-outline" href={profile.github} target="_blank" rel="noopener noreferrer"><Github size={16} /> Visit GitHub <ExternalLink size={14} /></a>
      </div>

      {state.status === "loading" ? (
        <div className="github-loading" role="status" aria-label="Loading GitHub data">
          {[0, 1].map((item) => <div className="github-skeleton" key={item} />)}
        </div>
      ) : (
        <>
          <div className="github-stats" aria-label="Public GitHub profile statistics">
            <div><span>PUBLIC REPOSITORIES</span><b>{state.profileData?.public_repos ?? repositories.length}</b></div>
            <div><span>STARS</span><b><Star size={15} />{totalStars}</b></div>
            <div><span>FORKS</span><b><GitFork size={15} />{totalForks}</b></div>
            <div><span>LANGUAGES</span><b>{languageCount}</b></div>
            <div><span>FOLLOWERS</span><b>{state.profileData?.followers ?? "—"}</b></div>
          </div>

          <div className="github-content-grid">
            <div className="github-repositories">
              <div className="github-subheading"><h3>Public repositories</h3><span>{repositories.length} loaded from GitHub</span></div>
              {repositories.length ? (
                <div className="github-repo-grid">
                  {repositories.slice(0, 6).map((repository) => (
                    <a className="github-repo-card" key={repository.id} href={repository.html_url} target="_blank" rel="noopener noreferrer">
                      <span className="github-repo-name"><Github size={15} />{repository.name}</span>
                      <p>{repository.description || "No repository description provided."}</p>
                      <span className="github-repo-meta">
                        {repository.language && <i>{repository.language}</i>}
                        <span><Star size={12} />{repository.stargazers_count}</span>
                        <span><GitFork size={12} />{repository.forks_count}</span>
                        <small>{formatUpdated(repository.updated_at)}</small>
                      </span>
                    </a>
                  ))}
                </div>
              ) : <p className="github-empty">No public repositories were returned for this profile.</p>}
              {repositories.length > 6 && <a className="github-more" href={`${profile.github}?tab=repositories`} target="_blank" rel="noopener noreferrer">See all {repositories.length} repositories <ArrowRight size={15} /></a>}
              {state.profileError && <p className="github-inline-error">Profile totals could not be loaded; repository totals are shown where available.</p>}
            </div>

            <aside className="github-activity">
              <div className="github-subheading"><h3>Recent public activity</h3><Activity size={17} /></div>
              {state.activityError ? (
                <p className="github-empty">{apiFailureMessage(state.activityError)}</p>
              ) : state.activity.length ? (
                <ul>{state.activity.slice(0, 5).map((event) => <li key={event.id}><span>{eventDescription(event)}</span><time>{formatUpdated(event.created_at)}</time></li>)}</ul>
              ) : (
                <p className="github-empty">No recent public activity was returned by GitHub.</p>
              )}
              {(state.activityError || state.profileError) && (
                <button className="github-retry" type="button" onClick={() => setRetry((value) => value + 1)}>
                  <RefreshCw size={13} /> Retry GitHub data
                </button>
              )}
              {state.rateLimitRemaining !== null && <small className="github-rate-limit">Public API requests remaining: {state.rateLimitRemaining}</small>}
            </aside>
          </div>
          <p className="github-disclaimer">Live data from GitHub’s public API. No token or private account data is used.</p>
        </>
      )}
    </section>
  );
}
