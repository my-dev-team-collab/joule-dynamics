import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const config = JSON.parse(await readFile(resolve(root, "src/data/config.json"), "utf8"));
const home = config.home;
const strictMode = process.argv.join(" ").includes("strict");
const baselinePaths = (await readFile(
  resolve(root, "docs/revamp/baseline/config.keys.txt"),
  "utf8",
)).split(/\r?\n/).filter(Boolean);
const validBases = new Set(["measured", "documented", "design", "simulated"]);
const bannedWords = /\b(unlock|supercharge|leverage|seamless|cutting-edge|revolutionize|game-changing|empower|elevate|holistic|robust|next-generation)\b|in today's fast-paced world|take your business to the next level|AI-powered solutions/i;
const failures = [];
const warnings = [];

const placeholderTestimonials = [
  ...(home.testimonials ?? []),
  ...(config.socialProof?.testimonials ?? []),
].filter((item) => item._placeholder === true);
if (placeholderTestimonials.length > 0
  && (strictMode || process.env.VERCEL_ENV === "production")) {
  failures.push("Remove placeholder testimonials from config.json");
}

function pathExists(value, segments, index = 0) {
  if (index === segments.length) return true;
  const segment = segments[index];
  const isArray = segment.endsWith("[]");
  const key = isArray ? segment.slice(0, -2) : segment;
  if (!value || typeof value !== "object" || !Object.hasOwn(value, key)) return false;
  const next = value[key];
  if (!isArray) return pathExists(next, segments, index + 1);
  return Array.isArray(next)
    && next.some((item) => pathExists(item, segments, index + 1));
}

function isEligible(item, audience = "portfolio") {
  return item?.published !== false
    && item?.isPublished !== false
    && item?.hidden !== true
    && item?.needsConfirmation !== true
    && item?.visibility?.[audience] !== false;
}

function isHomeEligible(item) {
  return item?.published !== false
    && item?.hidden !== true
    && item?.needsConfirmation !== true
    && item?.visibility?.home !== false;
}

function recordDuplicateIds(value, path = "$") {
  if (Array.isArray(value)) {
    const ids = value.filter((item) => item && typeof item.id === "string")
      .map((item) => item.id);
    if (ids.length > 0) {
      const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
      if (duplicates.length > 0) {
        failures.push(`${path} contains duplicate ids: ${[...new Set(duplicates)].join(", ")}`);
      }
    }
    value.forEach((item, index) => recordDuplicateIds(item, `${path}[${index}]`));
    return;
  }
  if (value && typeof value === "object") {
    Object.entries(value).forEach(([key, child]) => recordDuplicateIds(child, `${path}.${key}`));
  }
}

function checkMetrics(metrics, path) {
  for (const [index, metric] of (metrics ?? []).entries()) {
    if (metric.needsConfirmation === true || metric.hidden === true || metric.published === false) {
      continue;
    }
    if (!validBases.has(metric.basis)) {
      failures.push(`${path}[${index}] has no allowed basis`);
    }
    if (typeof metric.text !== "string" && typeof metric.value !== "string") {
      failures.push(`${path}[${index}] must provide visible metric text or a value`);
    }
  }
}

function walkForConfirmations(value, path = "$", results = []) {
  if (Array.isArray(value)) {
    value.forEach((item, index) => walkForConfirmations(item, `${path}[${index}]`, results));
  } else if (value && typeof value === "object") {
    if (value.needsConfirmation === true) results.push(path);
    if (value.liveUrlNeedsConfirmation === true) results.push(`${path}.liveUrl (URL needs confirmation)`);
    if (value.githubUrlNeedsConfirmation === true) results.push(`${path}.githubUrl (URL needs confirmation)`);
    if (value.roiVectorNeedsConfirmation === true) results.push(`${path}.roiVector`);
    Object.entries(value).forEach(([key, child]) => {
      walkForConfirmations(child, `${path}.${key}`, results);
    });
  }
  return results;
}

function collectStrings(value, output = []) {
  if (typeof value === "string") {
    output.push(value);
  } else if (Array.isArray(value)) {
    value.forEach((item) => collectStrings(item, output));
  } else if (value && typeof value === "object") {
    Object.entries(value).forEach(([key, child]) => {
      if (!["hidden", "needsConfirmation", "published", "visibility"].includes(key)) {
        collectStrings(child, output);
      }
    });
  }
  return output;
}

function logArrayCounts(value, path = "home") {
  if (Array.isArray(value)) {
    console.log(`${path}: total=${value.length} eligible=${value.filter(isHomeEligible).length}`);
    value.forEach((item, index) => logArrayCounts(item, `${path}[${index}]`));
    return;
  }
  if (value && typeof value === "object") {
    Object.entries(value).forEach(([key, child]) => logArrayCounts(child, `${path}.${key}`));
  }
}

for (const path of baselinePaths) {
  if (!pathExists(config, path.split("."))) failures.push(`Missing baseline key path: ${path}`);
}

recordDuplicateIds(config);
recordDuplicateIds(home, "$home");

const projectIds = new Set((config.projects ?? []).map((project) => project.id));
const experienceIds = new Set((config.experience ?? []).map((entry) => entry.id));
const referenceIds = new Set([...projectIds, ...experienceIds]);
const homeSolutionIds = new Set((home.solutions ?? []).map((solution) => solution.id));
const homeTestimonialIds = new Set((home.testimonials ?? []).map((item) => item.id));
const eligibleHomeCases = (home.useCases ?? []).filter(isHomeEligible);

if ((home.solutions?.length ?? 0) < 6) failures.push("Expected at least 6 homepage solutions");
if ((home.useCases?.length ?? 0) < 16) failures.push("Expected at least 16 homepage use cases");
if (eligibleHomeCases.filter((item) => item.status !== "on-request").length < 9) {
  failures.push("Expected at least 9 eligible built, pilot or ongoing homepage use cases");
}
if (eligibleHomeCases.filter((item) => item.status === "on-request").length < 6) {
  failures.push("Expected at least 6 eligible on-request homepage use cases");
}
const featuredHomeCases = eligibleHomeCases.filter((item) => item.featured === true);
if (featuredHomeCases.length < 5 || featuredHomeCases.length > 6) {
  failures.push(`Expected between 5 and 6 featured homepage use cases; found ${featuredHomeCases.length}`);
}

for (const [index, useCase] of (home.useCases ?? []).entries()) {
  const path = `home.useCases[${index}]`;
  for (const id of useCase.solutionIds ?? []) {
    if (!homeSolutionIds.has(id)) failures.push(`${path}.solutionIds references missing solution ${id}`);
  }
  for (const id of useCase.proofProjectIds ?? []) {
    if (!projectIds.has(id)) failures.push(`${path}.proofProjectIds references missing project ${id}`);
  }
  for (const id of useCase.testimonialIds ?? []) {
    if (!homeTestimonialIds.has(id)) failures.push(`${path}.testimonialIds references missing testimonial ${id}`);
  }
  if (useCase.status === "on-request") {
    if (useCase.evidence?.length || useCase.proofProjectIds?.length || useCase.testimonialIds?.length) {
      failures.push(`${path} is on-request and must not include evidence or proof references`);
    }
    // A proposal case carries the full design skeleton, and every impact
    // figure is labelled an illustrative target, never a measured result.
    const proposal = useCase.proposal;
    const proposalSections = [
      proposal?.deliveryScope, proposal?.timeline,
      proposal?.challengeSolution, proposal?.architecture, proposal?.guardrails,
      proposal?.capabilities, proposal?.phases, proposal?.impact,
    ];
    if (proposalSections.some((section) => !section || (Array.isArray(section) && section.length === 0))) {
      failures.push(`${path} is on-request and must include the full proposal skeleton`);
    }
    for (const item of proposal?.impact ?? []) {
      if (item.note !== "Illustrative target") {
        failures.push(`${path}.proposal.impact must label every figure "Illustrative target"`);
      }
    }
    const buyerFacingCopy = [
      useCase.niche, useCase.industry, useCase.title, useCase.plainSummary,
      useCase.challenge, useCase.howThisWorks, useCase.before, useCase.after,
      ...(useCase.youGet ?? []),
    ].join("\n");
    if (/\d|\b(?:I|we)\s+(?:have\s+)?built\b|haven't built|delivered|we tracked/i.test(buyerFacingCopy)) {
      failures.push(`${path} contains a figure or past-tense delivery claim`);
    }
  } else if (!useCase.proofProjectIds?.length) {
    failures.push(`${path} must reference a source project`);
  }
}

for (const [index, testimonial] of (home.testimonials ?? []).entries()) {
  if (typeof testimonial.consent !== "boolean") {
    failures.push(`home.testimonials[${index}].consent must be boolean`);
  }
  if (testimonial.quote.length > 400) {
    failures.push(`home.testimonials[${index}].quote exceeds 400 characters`);
  }
  for (const id of testimonial.relatedUseCaseIds ?? []) {
    if (!(home.useCases ?? []).some((item) => item.id === id)) {
      failures.push(`home.testimonials[${index}] references missing use case ${id}`);
    }
  }
}

const homeText = collectStrings(home).join("\n");
if (bannedWords.test(homeText)) failures.push("Homepage copy contains a banned marketing phrase");
if (/wheelchair|biogas|Arduino|Raspberry|NFC|students|teach|Datadome|PerimeterX|bypass rate|99\.8|\$250K|3\.4×/i.test(homeText)) {
  failures.push("Homepage data contains a prohibited hardware, teaching, or unverified claim");
}

for (const [index, project] of (config.projects ?? []).entries()) {
  const path = `projects[${index}]`;
  if (isEligible(project)) {
    const detailTexts = (project.resultsDetailed ?? []).map((result) => result.text);
    if (!Array.isArray(project.resultsDetailed) || project.resultsDetailed.length === 0) {
      failures.push(`${path} has no resultsDetailed evidence`);
    }
    if (JSON.stringify(project.results) !== JSON.stringify(detailTexts)) {
      failures.push(`${path}.results must match resultsDetailed[].text`);
    }
    checkMetrics(project.resultsDetailed, `${path}.resultsDetailed`);
    checkMetrics(project.highlightMetricEvidence ? [project.highlightMetricEvidence] : [], `${path}.highlightMetricEvidence`);
    checkMetrics(project.scaleEvidence ? [project.scaleEvidence] : [], `${path}.scaleEvidence`);
    if (/\d/.test(project.highlightMetric) && !project.highlightMetricEvidence) {
      failures.push(`${path}.highlightMetric contains a number but has no evidence`);
    }
    if (/\d/.test(project.scale ?? "") && !project.scaleEvidence) {
      failures.push(`${path}.scale contains a number but has no evidence`);
    }
  }
  for (const id of project.relatedProjectIds ?? []) {
    if (!projectIds.has(id)) failures.push(`${path}.relatedProjectIds references missing project ${id}`);
  }
}

for (const [index, experience] of (config.experience ?? []).entries()) {
  const path = `experience[${index}]`;
  checkMetrics(experience.metrics, `${path}.metrics`);
  if (experience.group && !(config.experienceGroups ?? []).some((group) => group.id === experience.group)) {
    warnings.push(`${path} has unknown group "${experience.group}"; the UI will place it in Other`);
  }
  for (const id of experience.relatedProjectIds ?? []) {
    if (!projectIds.has(id)) failures.push(`${path}.relatedProjectIds references missing project ${id}`);
  }
}

const zibehExperience = (config.experience ?? []).find((entry) => entry.id === "zibeh-lead");
const completionBullet = zibehExperience?.achievementDetails?.find((item) => /80%/.test(item.text));
if (completionBullet && completionBullet.hidden !== true) {
  failures.push("The Zibeh 80% project-completion bullet must stay hidden");
}

for (const [index, evidence] of (config.skillsEvidence ?? []).entries()) {
  for (const id of evidence.usedIn ?? []) {
    if (!referenceIds.has(id)) failures.push(`skillsEvidence[${index}].usedIn references missing item ${id}`);
  }
}

for (const [index, award] of (config.awards ?? []).entries()) {
  checkMetrics(award.metrics, `awards[${index}].metrics`);
}
for (const [index, community] of (config.community ?? []).entries()) {
  checkMetrics(community.metrics, `community[${index}].metrics`);
}
checkMetrics(config.education?.finalProject?.metrics, "education.finalProject.metrics");

for (const [index, recommendation] of (config.socialProof?.testimonials ?? []).entries()) {
  if (typeof recommendation.consent !== "boolean") {
    failures.push(`socialProof.testimonials[${index}].consent must be boolean`);
  }
  if (recommendation.quote.length > 400) {
    failures.push(`socialProof.testimonials[${index}].quote exceeds 400 characters`);
  }
  for (const id of recommendation.relatedProjectIds ?? []) {
    if (!projectIds.has(id)) {
      failures.push(`socialProof.testimonials[${index}] references missing project ${id}`);
    }
  }
}

for (const [index, service] of (config.services ?? []).entries()) {
  if (service.roiVector && service.roiVectorNeedsConfirmation !== true) {
    failures.push(`services[${index}].roiVector must be flagged until verified`);
  }
}

const expectedProjectCounts = {
  "Agentic RAG": 6,
  "Model Training & Fine-Tuning": 2,
  "Data & Web Intelligence": 5,
  "Embedded & Robotics": 1,
};
const eligibleProjects = (config.projects ?? []).filter((project) => isEligible(project));
for (const [category, expected] of Object.entries(expectedProjectCounts)) {
  const actual = eligibleProjects.filter((project) => project.category === category).length;
  if (actual !== expected) failures.push(`${category} has ${actual} eligible projects; expected ${expected}`);
}
if (eligibleProjects.length !== 14) {
  failures.push(`Expected 14 eligible portfolio projects; found ${eligibleProjects.length}`);
}

for (const [index, project] of (config.projects ?? []).entries()) {
  if (!isEligible(project)) continue;
  for (const text of collectStrings(project)) {
    if (bannedWords.test(text)) failures.push(`projects[${index}] contains banned copy: ${text}`);
    if (/Datadome|PerimeterX|bypass rate|99\.8/i.test(text)) {
      failures.push(`projects[${index}] contains a prohibited scraper claim`);
    }
  }
}

const eligibleMemberships = (config.memberships ?? []).filter((membership) => isEligible(membership));
if (
  eligibleMemberships.length !== 1
  || eligibleMemberships[0]?.organization !== "Nigerian Institution of Mechanical Engineers (NiMechE)"
) {
  failures.push("Only the verified Graduate Member NiMechE membership may be published");
}
if ((config.awards ?? []).every((award) => !/NSE Kenol Creativity Challenge/i.test(award.title))) {
  failures.push("The NSE Kenol Creativity Challenge award must remain; only NSE membership is excluded");
}
if (/CGPA|\bGPA\b/i.test(JSON.stringify(config.education ?? {}))) {
  failures.push("Education content must not include a grade-point figure");
}

for (const [name, items] of Object.entries(config).filter(([, value]) => Array.isArray(value))) {
  const audience = ["services", "deployments", "labs", "solutions"].includes(name)
    ? "home"
    : "portfolio";
  console.log(`${name}: total=${items.length} eligible=${items.filter((item) => isEligible(item, audience)).length}`);
}
const testimonials = config.socialProof?.testimonials ?? [];
console.log(`socialProof.testimonials: total=${testimonials.length} eligible=${testimonials.filter((item) => isEligible(item) && item.consent === true).length}`);
logArrayCounts(home);

const confirmationItems = walkForConfirmations(config);
console.log(`Needs owner confirmation (${confirmationItems.length}):`);
for (const item of confirmationItems) console.log(`- ${item}`);

if (warnings.length > 0) {
  console.log("Warnings:");
  warnings.forEach((warning) => console.log(`- ${warning}`));
}

if (failures.length > 0) {
  console.error("Data validation failed:");
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exitCode = 1;
} else {
  console.log("Data validation passed.");
}
