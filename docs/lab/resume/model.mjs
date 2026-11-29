import { entryAudience, validVersion, versionFor } from "./versions.mjs";

export const kinds = {
  experience: ["Work experience", "Professional experience", "Experience"],
  content: ["Published content", "Selected publications and content", "Published content"],
  venture: ["Venture or product", "Entrepreneurship and ventures", "Entrepreneurship and ventures"],
  project: ["Project or demo", "Projects", "Projects and demonstrations"],
  presence: ["Online profile", "Professional profiles", "Find me online"],
  education: ["Education or credential", "Education and credentials", "Education and credentials"],
  skill: ["Skill or tool", "Skills", "Skills in practice"]
};
export const cues = {
  company: "Company",
  recruiter: "Recruiter",
  role: "Position",
  referral: "Referral source"
};
export const treatments = {
  editorial: {
    label: "Editorial serif",
    font: 'Georgia, "Times New Roman", serif',
    note: "Serif titles separate the author and publication names from the body copy."
  },
  humanist: {
    label: "Humanist sans serif",
    font: '"Segoe UI", Calibri, Arial, sans-serif',
    note: "Open letterforms keep names, introductions, and relationship details easy to scan."
  },
  analytical: {
    label: "Analytical sans serif",
    font: "Arial, Helvetica, sans-serif",
    note: "Compact headings and aligned numerals make figures and technical terms easy to compare."
  }
};
const isHex = (value) => typeof value === "string" && /^#[a-f\d]{6}$/i.test(value);
const bounded = (value, min, max, fallback) =>
  Number.isFinite(Number(value)) && value !== ""
    ? Math.min(max, Math.max(min, Number(value)))
    : fallback;
const string = (value) => (typeof value === "string" ? value.trim() : "");
const own = (collection, key) => Object.prototype.hasOwnProperty.call(collection, key);
export function safeLink(raw) {
  try {
    const url = new URL(string(raw));
    return ["https:", "http:"].includes(url.protocol) && !url.username && !url.password
      ? url.href
      : "";
  } catch {
    return "";
  }
}
export function newId() {
  return (
    globalThis.crypto?.randomUUID?.() ||
    "entry-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2)
  );
}
export function blankDraft() {
  return {
    format: "resume-machine",
    version: 1,
    versionChoice: "auto",
    showTarget: false,
    person: { name: "", headline: "", bio: "", contact: "", linkedin: "", github: "", portfolioHeadline: "", portfolioBio: "", webHeadline: "", webBio: "" },
    target: { title: "", brief: "", company: "", recruiter: "", referral: "" },
    evidence: [],
    design: {
      source: "company",
      font: "auto",
      nameSize: 32,
      headingSize: 13,
      bodySize: 11,
      colors: {},
      palettes: {}
    }
  };
}
export function newEntry(fields = {}) {
  return {
    id: newId(),
    kind: "experience",
    title: "",
    detail: "",
    body: "",
    url: "",
    source: "",
    inApplication: false,
    resumeAudience: "default",
    isPublic: false,
    ...fields
  };
}
export function publicExample() {
  const draft = blankDraft();
  draft.person = {
    name: "Aaron Breitbarth",
    headline: "Field sales leadership and revenue operations",
    bio: "I lead field sales teams and build tools that help them decide where to sell, who to coach, and what to measure.",
    portfolioHeadline: "Field sales leader and independent product builder",
    portfolioBio: "I build working demos from questions I meet in the field. My projects explore how managers choose sales territories and how listeners hear a live performance.",
    contact: "Greater St. Louis, Missouri",
    linkedin: "https://www.linkedin.com/in/abreitbarth/",
    github: "https://github.com/breitbarth",
    webHeadline: "Field sales leader, writer, and independent builder",
    webBio:
      "I turn field sales problems into working demos and practical writing. My public work covers territory decisions, coaching, and early product experiments."
  };
  draft.target.title = "Growth and field sales lead";
  draft.target.brief =
    "Coach a field sales team\nUse territory data to decide where to sell\nCreate practical content for sales leaders";
  const base = "https://breitbarth.github.io/breitbarth/";
  draft.evidence = [
    [
      "experience",
      "Regional field sales leadership",
      "Eastern Missouri",
      "Moved from residential sales into field supervision. Planned coverage in Fulton and Osage Beach and coached representatives on questions customers raised at the door.",
      ""
    ],
    [
      "project",
      "Territory Intelligence Dashboard",
      "Interactive demonstration · territory operations",
      "Built a dashboard that lets a reader filter fictional sales territories by service eligibility and see which locations qualify for assignment.",
      base + "lab/territory.html"
    ],
    [
      "content",
      "Sales Field Notes",
      "Author · field sales playbook",
      "Wrote practical guides for recruiting, coaching, and opening new sales territories. The worked examples show how a manager can use each method in the field.",
      "https://github.com/breitbarth/breitbarth/tree/main/field-notes"
    ],
    [
      "content",
      "Skiing can be ‘good medicine’",
      "United States Army · February 2014",
      "Interviewed soldiers and recreation staff at Joint Base Lewis-McChord about adaptive skiing and snowboarding.",
      "https://www.army.mil/article/120067/skiing_can_be_good_medicine"
    ],
    [
      "venture",
      "Tune the Show",
      "Independent audio prototype",
      "Built a listening test that compares three mixes of the same recording at matched loudness. It asks which mix makes the words easiest to follow.",
      "https://github.com/breitbarth/tune-the-show"
    ],
    [
      "presence",
      "People, Places & Patterns",
      "Professional portfolio",
      "Working demos, field notes, and research questions with links to the underlying work.",
      base
    ],
    [
      "presence",
      "GitHub",
      "Public code and writing",
      "Project files, research notes, and the methods behind the portfolio.",
      "https://github.com/breitbarth"
    ],
    [
      "presence",
      "LinkedIn",
      "Professional profile",
      "Field sales leadership, revenue operations, and professional projects.",
      "https://www.linkedin.com/in/abreitbarth/"
    ]
  ].map(([kind, title, detail, body, url]) =>
    newEntry({
      kind,
      title,
      detail,
      body,
      url,
      inApplication: kind !== "presence" || title === "People, Places & Patterns",
      isPublic: true
    })
  );
  return draft;
}
export function readDraft(raw) {
  if (raw?.format !== "resume-machine" || raw.version !== 1 || !Array.isArray(raw.evidence))
    throw new Error("Choose a version 1 Résumé Machine draft.");
  const d = blankDraft();
  d.versionChoice = validVersion(raw.versionChoice) ? raw.versionChoice : "auto";
  d.showTarget = raw.showTarget === true;
  for (const group of ["person", "target"])
    for (const key of Object.keys(d[group])) d[group][key] = string(raw[group]?.[key]);
  d.evidence = raw.evidence.map((item) => {
    if (!item || typeof item !== "object") throw new Error("An evidence entry could not be read.");
    const e = newEntry();
    for (const k of ["title", "detail", "body", "source"]) e[k] = string(item[k]);
    e.url = safeLink(item.url);
    e.kind = own(kinds, item.kind) ? item.kind : "experience";
    e.inApplication = item.inApplication === true;
    e.resumeAudience = validVersion(item.resumeAudience) || item.resumeAudience === "both"
      ? item.resumeAudience : "default";
    e.isPublic = item.isPublic === true;
    return e;
  });
  const s = raw.design ?? {};
  d.design.source = own(cues, s.source) ? s.source : "company";
  d.design.font = own(treatments, s.font) ? s.font : "auto";
  for (const [key, min, max] of [
    ["nameSize", 20, 48],
    ["headingSize", 11, 20],
    ["bodySize", 10, 15]
  ])
    d.design[key] = bounded(s[key], min, max, d.design[key]);
  for (const cue of Object.keys(cues)) {
    if (isHex(s.colors?.[cue])) d.design.colors[cue] = s.colors[cue].toLowerCase();
    if (Array.isArray(s.palettes?.[cue]))
      d.design.palettes[cue] = s.palettes[cue].filter(isHex).slice(0, 5);
  }
  return d;
}
function words(raw) {
  return String(raw ?? "")
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}+#]+/gu, " ")
    .trim();
}
const ignore = new Set(
  "a an the for with of in to at and or as we our your you have work use using will about by it is on this that my what own required something someone some lead job tasks position role team who looking years experience ability responsible including excellent good strong seeking general into from".split(
    " "
  )
);
const topics = [
  [
    "Business development",
    "prospect prospecting pipeline growth sales outbound acquisition partnerships accounts selling customers revenue territory territories commercial"
  ],
  [
    "People leadership",
    "manager management leadership lead team teams coaching coach coached hiring training supervise supervisory supervision recruiting mentorship onboard"
  ],
  [
    "Analysis and reporting",
    "analysis analytics analyst data dashboard dashboards reporting reports spreadsheet spreadsheets excel sql metrics forecasts forecasting measure performance"
  ],
  [
    "Operations and delivery",
    "operations operational logistics delivery execution process processes workflow workflows scheduling coordinate coordinated planning"
  ],
  [
    "Writing and content",
    "content writing wrote writer editing editorial copywriter publication published publish articles newsletters guides playbook media communications messaging"
  ],
  [
    "Online presence",
    "online portfolio website social audience community github linkedin discovery search digital seo profiles"
  ],
  [
    "Entrepreneurship and product",
    "entrepreneur entrepreneurship founder founding founded startup venture ventures owner product products prototype prototypes validation experiment experiments build built launch launched"
  ],
  [
    "Software and systems",
    "software engineer engineering code coding programming python developer development systems automation integration"
  ],
  [
    "Customer relationships",
    "customer client service support success retention renewals relationships relationship service clients"
  ],
  [
    "Design and research",
    "design designer research interview interviews discovery usability creative user experiments"
  ],
  [
    "Financial operations",
    "finance financial accounting accountant budget budgeting audit reconciliation controller"
  ],
  [
    "Education and learning",
    "educator education teaching instruction curriculum taught instructor classroom tutoring"
  ]
].map(([label, tokens]) => ({ label, tokens: new Set(tokens.split(" ")) }));
const tokenSet = (raw) =>
  new Set(
    words(raw)
      .split(" ")
      .filter((x) => x.length > 1 && !ignore.has(x))
  );
const topicSet = (raw) => {
  const tokens = words(raw).split(" ");
  return topics.filter((t) => tokens.some((x) => t.tokens.has(x))).map((t) => t.label);
};
function entryText(e) {
  return [e.title, e.detail, e.body].join(" ");
}
function matchScore(query, entry) {
  const text = entryText(entry),
    term = words(query);
  if (!term) return { score: 0, exact: false };
  const exact = (" " + words(text) + " ").includes(" " + term + " ");
  const tokens = tokenSet(text),
    shared = [...tokenSet(query)].filter((t) => tokens.has(t)).length;
  const covered = new Set(topicSet(text)),
    themes = topicSet(query).filter((t) => covered.has(t)).length;
  return { score: (exact ? 20 : 0) + shared * 3 + themes, exact };
}
export function briefItems(target) {
  const parts = String(target.brief ?? "")
    .split(/(?:\r?\n|[;•▪●]|[.!?]\s+(?=[\p{Lu}\d]))+/u)
    .map((t) => t.replace(/^\s*(?:[-–*]|\d+[.)])\s*/, "").trim())
    .filter(Boolean);
  const items = [...new Map(parts.map((p) => [words(p), p])).values()];
  if (items.length) return { inferred: false, items };
  const focus = topicSet(target.title);
  return {
    inferred: true,
    items: focus.length ? focus : string(target.title) ? [string(target.title)] : []
  };
}
export function coverage(draft, extra = []) {
  const { items, inferred } = briefItems(draft.target);
  const bank = [...draft.evidence, ...extra].filter((e) => e.body.trim());
  return {
    inferred,
    rows: items.map((item) => {
      const hits = bank
        .map((entry) => ({ entry, ...matchScore(item, entry) }))
        .filter((m) => m.score > 0)
        .sort((a, b) => b.score - a.score);
      return { item, match: hits[0] ?? null };
    })
  };
}
export function selectedEntries(draft, mode, version) {
  if (mode === "web") return draft.evidence.filter((e) => e.isPublic && e.body.trim());
  const activeVersion = version || versionFor(draft);
  const items = briefItems(draft.target).items;
  return draft.evidence
    .filter((e) => {
      const audience = entryAudience(e);
      return e.inApplication && e.body.trim() && (audience === "both" || audience === activeVersion);
    })
    .map((entry, index) => {
      const score =
        matchScore(draft.target.title, entry).score * 2 +
        items.reduce((v, q) => v + Math.min(12, matchScore(q, entry).score), 0);
      return { entry, score, index };
    })
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((m) => m.entry);
}
const channels = {
  company: {
    color: "#12665e",
    font: "humanist",
    why: "A restrained accent marks the name rule and section headings."
  },
  recruiter: {
    color: "#345b82",
    font: "analytical",
    why: "A cool accent and compact headings support quick comparison across applications."
  },
  role: {
    color: "#315f56",
    font: "analytical",
    why: "A measured heading style brings duties and results into focus."
  },
  referral: {
    color: "#80455e",
    font: "humanist",
    why: "A warmer accent draws attention to the introduction someone will forward."
  }
};
function roleCue(title) {
  const labels = topicSet(title);
  if (labels.includes("Writing and content") || labels.includes("Design and research"))
    return {
      color: "#743e63",
      font: "editorial",
      why: "An editorial treatment gives authored work and project titles a clear place on the page."
    };
  if (labels.includes("Analysis and reporting") || labels.includes("Software and systems"))
    return {
      color: "#315c85",
      font: "analytical",
      why: "A compact treatment makes metrics, tools, and methods easy to locate."
    };
  if (labels.includes("Entrepreneurship and product"))
    return {
      color: "#97502d",
      font: "humanist",
      why: "The accent draws the eye to the product, its stage, and the work you owned."
    };
  return channels.role;
}
export function textInk(color) {
  let rgb = color
    .slice(1)
    .match(/../g)
    .map((x) => parseInt(x, 16));
  const luminance = () =>
    rgb
      .map((x) => {
        const n = x / 255;
        return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
      })
      .reduce((s, n, i) => s + n * [0.2126, 0.7152, 0.0722][i], 0);
  while (1.05 / (luminance() + 0.05) < 4.5) rgb = rgb.map((x) => Math.floor(x * 0.94));
  return "#" + rgb.map((x) => x.toString(16).padStart(2, "0")).join("");
}
export function appearance(draft, version = versionFor(draft)) {
  const { source, font, colors } = draft.design;
  let suggestion = source === "role" ? roleCue(draft.target.title) : channels[source];
  if (version === "professional" && source === "company")
    suggestion = {
      color: "#854735",
      font: "editorial",
      why: "A fine accent rule and serif name give the experience and publication headings room to stand out."
    };
  const accent = colors[source] || suggestion.color;
  const treatment = treatments[font === "auto" ? suggestion.font : font];
  const name = source === "role" ? draft.target.title : draft.target[source];
  return {
    ...draft.design,
    accent,
    ink: textInk(accent),
    treatment,
    name,
    why: suggestion.why,
    custom: Boolean(colors[source])
  };
}
