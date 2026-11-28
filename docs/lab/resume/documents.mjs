import { appearance, kinds, safeLink, selectedEntries } from "./model.mjs";

export const escapeHTML = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
  );
const webOrder = ["content", "venture", "project", "experience", "skill", "education", "presence"];
const applicationOrder = [
  "experience",
  "venture",
  "project",
  "content",
  "skill",
  "education",
  "presence"
];
const joined = (parts) => parts.filter(Boolean).join(" · ");
function workGroups(entries, mode) {
  const order =
    mode === "web"
      ? webOrder
      : mode === "application"
      ? applicationOrder
      : [...new Set(entries.map((e) => e.kind))];
  return order
    .map((kind) => ({
      kind,
      label: kinds[kind][mode === "web" ? 2 : 1],
      entries: entries.filter((e) => e.kind === kind)
    }))
    .filter((g) => g.entries.length);
}
function pageData(draft, mode) {
  const web = mode === "web",
    p = draft.person;
  return {
    name: p.name,
    headline: web ? p.webHeadline : p.headline,
    bio: web ? p.webBio : p.bio,
    contact: web ? "" : p.contact,
    target: web ? "" : joined([draft.target.title, draft.target.company]),
    groups: workGroups(selectedEntries(draft, mode), mode)
  };
}
export function canExport(draft, mode) {
  return Boolean(draft.person.name.trim() && selectedEntries(draft, mode).length);
}
function applicationText(data) {
  const lines = [data.name, data.headline, data.contact].filter(Boolean);
  if (data.target) lines.push("Target opportunity: " + data.target);
  if (data.bio) lines.push("", "Summary", data.bio);
  for (const group of data.groups) {
    lines.push("", group.label);
    for (const e of group.entries) {
      const heading = joined([e.title, e.detail]);
      if (heading) lines.push(heading);
      lines.push("- " + e.body);
      if (safeLink(e.url)) lines.push(safeLink(e.url));
      lines.push("");
    }
  }
  return lines
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
function publicSchema(data) {
  const person = { "@type": "Person", name: data.name };
  if (data.bio) person.description = data.bio;
  const profileUrls = data.groups
    .filter((g) => g.kind === "presence")
    .flatMap((g) => g.entries.map((e) => safeLink(e.url)).filter(Boolean));
  if (profileUrls.length) person.sameAs = [...new Set(profileUrls)];
  const schema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    name: joined([data.name, data.headline]),
    mainEntity: person
  };
  const works = data.groups
    .filter((g) => ["content", "venture", "project"].includes(g.kind))
    .flatMap((g) =>
      g.entries
        .filter((e) => e.title && safeLink(e.url))
        .map((e) => ({
          "@type": "CreativeWork",
          name: e.title,
          description: e.body,
          url: safeLink(e.url)
        }))
    );
  if (works.length) schema.mentions = works;
  return JSON.stringify(schema)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");
}
function documentStyle(draft, web) {
  const a = appearance(draft);
  // The public page carries its own visual identity, independent of any application.
  const accent = web ? "#265f57" : a.accent,
    ink = web ? "#214f49" : a.ink;
  const nameFont = web ? 'Georgia, "Times New Roman", serif' : a.treatment.font;
  const name = web ? 32 : a.nameSize,
    heading = web ? 15 : a.headingSize,
    body = web ? 12 : a.bodySize;
  return [
    ":root{color-scheme:light;--accent:" + accent + ";--heading:" + ink + "}",
    "*{box-sizing:border-box}body{margin:0;color:#202c2a;background:white;font:" +
      body +
      "pt/1.51 'Segoe UI',Arial,sans-serif;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}",
    "main{max-width:52rem;margin:0 auto;padding:clamp(22px,5.2vw,54px)}header{border-top:5px solid var(--accent);padding-top:1.05rem}",
    "h1,h2{font-family:" +
      nameFont +
      ";line-height:1.16}h1{font-weight:600;letter-spacing:-.042em;font-size:" +
      name +
      "pt;margin:0 0 .25rem;color:#172e2c}h2{color:var(--heading);font-size:" +
      heading +
      "pt;letter-spacing:-.012em;margin:1.35rem 0 .55rem;padding-top:.6rem;border-top:1px solid #cad2ce;break-after:avoid}",
    ".headline{font-weight:650;font-size:1.08em;color:var(--heading);margin:.16rem 0}.meta,.contact,.target{font-size:.92em;color:#44554f}.target{margin:.42em 0}.contact{margin:.2em 0}.intro{margin:.8rem 0 0;white-space:pre-line}",
    "article{margin:.65rem 0 .85rem;break-inside:avoid}h3{font-size:1em;line-height:1.35;margin:0 0 .1em;color:#203633}p{margin:.18em 0 .35em}article p{white-space:pre-line}.meta{margin:0 0 .2em}a{color:var(--heading);text-underline-offset:.16em}.source{font-size:.91em}.source a{word-break:break-word}",
    "@page{size:auto;margin:16mm 17mm}@media print{main{max-width:none;padding:0}body{font-size:" +
      body +
      "pt}header{border-color:var(--accent);print-color-adjust:exact;-webkit-print-color-adjust:exact}h1{font-size:" +
      name +
      "pt}h2{font-size:" +
      heading +
      "pt}p{orphans:2;widows:2}a{color:var(--heading)}}"
  ].join("\n");
}
function htmlBody(data) {
  const h = escapeHTML;
  const groups = data.groups
    .map((g) => {
      const articles = g.entries.map((e) => {
        const url = safeLink(e.url);
        const link = url
          ? '<p class="source"><a href="' +
            h(url) +
            '" target="_blank" rel="noopener noreferrer">' +
            h(e.title ? "Open " + e.title : url) +
            "</a></p>"
          : "";
        return (
          "<article>" +
          (e.title ? "<h3>" + h(e.title) + "</h3>" : "") +
          (e.detail ? '<p class="meta">' + h(e.detail) + "</p>" : "") +
          "<p>" +
          h(e.body) +
          "</p>" +
          link +
          "</article>"
        );
      });
      return "<section><h2>" + h(g.label) + "</h2>" + articles.join("") + "</section>";
    })
    .join("");
  return (
    "<main><header><h1>" +
    h(data.name) +
    "</h1>" +
    (data.headline ? '<p class="headline">' + h(data.headline) + "</p>" : "") +
    (data.contact ? '<p class="contact">' + h(data.contact) + "</p>" : "") +
    (data.target ? '<p class="target">Target opportunity: ' + h(data.target) + "</p>" : "") +
    (data.bio ? '<p class="intro">' + h(data.bio) + "</p>" : "") +
    "</header>" +
    groups +
    "</main>"
  );
}
export function renderOutput(draft, mode) {
  const data = pageData(draft, mode),
    web = mode === "web",
    text = applicationText(data);
  const title = joined([data.name, web ? data.headline || "Professional profile" : "Résumé"]);
  const head =
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' +
    escapeHTML(title) +
    "</title>";
  if (mode === "application") {
    const html =
      head +
      "<style>body{margin:0;padding:clamp(18px,4vw,38px);color:#213932;background:white}pre{white-space:pre-wrap;overflow-wrap:anywhere;font:14px/1.65 Consolas,monospace}</style></head><body><pre>" +
      escapeHTML(text) +
      "</pre></body></html>";
    return { text, html, download: text, extension: "txt", mime: "text/plain;charset=utf-8" };
  }
  const metadata = web
    ? '<meta name="description" content="' +
      escapeHTML(data.bio || data.headline) +
      '"><script type="application/ld+json">' +
      publicSchema(data) +
      "</script>"
    : '<meta name="robots" content="noindex">';
  const html =
    head +
    metadata +
    "<style>" +
    documentStyle(draft, web) +
    "</style></head><body>" +
    htmlBody(data) +
    "</body></html>";
  return { text, html, download: html, extension: "html", mime: "text/html;charset=utf-8" };
}
export function filename(draft, mode, ext) {
  const parts =
    mode === "web"
      ? [draft.person.name, "web-profile"]
      : [
          draft.person.name,
          draft.target.company || draft.target.title,
          mode === "application" ? "application" : mode === "draft" ? "draft" : "resume"
        ];
  return (
    (parts
      .filter(Boolean)
      .join("-")
      .normalize("NFKD")
      .replace(/\p{M}/gu, "")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 110) || "resume-machine") +
    "." +
    ext
  );
}
