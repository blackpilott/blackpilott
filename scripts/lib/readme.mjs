import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { escapeXml as esc } from "./xml.mjs";

export const ACTIVITY_START = "<!-- AUTO:ACTIVITY:START -->";
export const ACTIVITY_END = "<!-- AUTO:ACTIVITY:END -->";

function picture(path, alt) {
  const dark = `${path}-dark.svg`;
  return `<img src="${dark}" alt="${esc(alt)}" width="100%">`;
}

export async function generateProfileReadme({ config, readmePath }) {
  let existing = "";
  try { existing = await readFile(readmePath, "utf8"); }
  catch (error) { if (error.code !== "ENOENT") throw error; }
  const start = existing.indexOf(ACTIVITY_START), end = existing.indexOf(ACTIVITY_END);
  const activity = start >= 0 && end > start ? existing.slice(start + ACTIVITY_START.length, end).trim() : "";
  const image = (id, alt) => picture(`./assets/contributions/${id}`, alt);
  const linked = (url, body) => `<a href="${esc(url)}">\n${body}\n</a>`;
  const section = (name, body) => `## ${name}\n\n${body}`;
  const parts = [
    "<!-- Generated profile. Edit profile.config.json; run npm run cards and npm run generate:readme. -->",
    image("header", `${config.profile.name} — ${config.profile.headline}. ${config.profile.affiliation} / ${config.profile.location}`),
    section("About", image("about", config.profile.about.join(" "))),
    section("Tech stack", image("stack", config.techStack.join(", "))),
    section("Contribution streak", image("streak", "GitHub contribution calendar and longest streak in the displayed period")),
    section("Selected work", config.projects.slice(0,4).map((project,i) => linked(project.url, image(`project-${i+1}`, `${project.name} — ${project.heroLabel}. ${project.summary}`))).join("\n\n")),
    `<details>\n<summary>What I build and explore</summary>\n\n${config.focus.map(item => `- **${item.name}:** ${item.description}`).join("\n")}\n\n${config.research.narrative}\n\n</details>`,
    section("Contribution Invaders", `<img src="./assets/commit-invaders-dark.svg" alt="Commit Invaders" width="100%">`),
    ...(config.activity.enabled ? [`<details>\n<summary>Recent public activity</summary>\n\n${ACTIVITY_START}\n${activity || "_Recent public activity will appear here after the workflow runs._"}\n${ACTIVITY_END}\n\n</details>`] : []),
    section("Links", config.links.map((link,i) => linked(link.url, image(`link-${i+1}`, link.label))).join("\n\n")),
    image("footer", `Git push animation. ${config.footer}`),
  ];
  const output = parts.join("\n\n") + "\n";
  await writeFile(resolve(readmePath), output);
  return output;
}
