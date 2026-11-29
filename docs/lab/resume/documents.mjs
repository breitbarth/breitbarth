import { appearance, kinds, safeLink, selectedEntries } from "./model.mjs";
import { recommendVersion, versionFor, versions } from "./versions.mjs";
import { applicationContact } from "./profiles.mjs";

export const escapeHTML = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
  );
const webOrder = ["content", "venture", "project", "experience", "skill", "education", "presence"];
const versionHeadings = {
  portfolio: { project: "Independent projects", venture: "Entrepreneurship and ventures", presence: "Online presence" },
  professional: { content: "Selected publications" }
};
const joined = (parts) => parts.filter(Boolean).join(" · ");
function pageData(draft, mode, suggestion) {
  const web = mode === "web",
    p = draft.person;
  const recommendation = web ? null : suggestion || recommendVersion(draft.target);
  const version = web ? null : versionFor(draft, recommendation);
  const portfolio = version === "portfolio";
  const entries = selectedEntries(draft, mode, version);
  let order = web ? webOrder : versions[version].order;
  if (version === "professional" && recommendation.publicationFirst)
    order = ["content", ...order.filter((kind) => kind !== "content")];
  // An employer can have several roles. Keep the applicant's career progression together.
  const included = new Set(entries);
  const groups = order.map((kind) => ({
    kind,
    label: web ? kinds[kind][2] : versionHeadings[version][kind] || kinds[kind][1],
    entries: kind === "experience" && !web
      ? draft.evidence.filter((entry) => entry.kind === kind && included.has(entry))
      : entries.filter((entry) => entry.kind === kind)
  })).filter((group) => group.entries.length);
  return {
    version,
    name: p.name,
    headline: web ? p.webHeadline : (portfolio && p.portfolioHeadline) || p.headline,
    bio: web ? p.webBio : (portfolio && p.portfolioBio) || p.bio,
    contact: web ? { line: "", links: [] } : applicationContact(p),
    target: !web && draft.showTarget ? joined([draft.target.title, draft.target.company]) : "",
    groups
  };
}
export function canExport(draft, mode) {
  return Boolean(draft.person.name.trim() && selectedEntries(draft, mode).length);
}
function applicationText(data) {
  const lines = [data.name, data.headline, data.contact.line].filter(Boolean);
  for (const link of data.contact.links) lines.push(link.label + " · " + link.url);
  if (data.target) lines.push(data.target);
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
function documentStyle(draft, version) {
  const web = version === null;
  const a = appearance(draft, version);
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
    "pt}p{orphans:2;widows:2}a{color:var(--heading)}}",
    version === "professional"
      ? "header{border-top:0;border-bottom:1px solid var(--accent);padding:0 0 .85rem}h1{font-weight:500;line-height:1.06}.headline{color:#23383a}h2{font-family:'Segoe UI',Arial,sans-serif;text-transform:uppercase;letter-spacing:.055em;font-weight:650;border:0;padding:0;margin:1.4rem 0 .6rem}article{margin:.6rem 0 .78rem}"
      : version === "portfolio"
      ? "header{border:0;border-left:3px solid var(--accent);padding:.15rem 0 .2rem 1rem}h2{border-top:0;border-bottom:1px solid #c9d4ce;padding:0 0 .32rem}.source a{font-weight:600}"
      : "",
    ".profile-links{display:flex;flex-wrap:wrap;gap:.2em 1.05em;margin:.35em 0}.profile-links a{font-weight:650}.profile-links span{font-weight:400}",
    "@media screen and (max-width:600px){main{padding:18px 16px}body{font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;font-size:max(16px," + body + "pt);line-height:1.52}h1{font-size:clamp(1.9rem,8vw," + name + "pt);line-height:1.13;letter-spacing:-.025em}h2{font-size:max(1.04rem," + heading + "pt);line-height:1.3}.contact,.meta,.target{font-size:.94em}.profile-links a,.source a,article h3 a{display:inline-flex;align-items:center;gap:.25em;min-height:44px}.profile-links{column-gap:1em}article{margin:.8em 0 1em}}"
  ].join("\n");
}
function htmlBody(data) {
  const h = escapeHTML;
  const links = data.contact.links.map((link) => '<a href="' + h(link.url) +
    '" target="_blank" rel="noopener noreferrer">' + link.label + ' <span>' + h(link.handle) + '</span></a>');
  const groups = data.groups
    .map((g) => {
      const articles = g.entries.map((e) => {
        const url = safeLink(e.url);
        const linkedTitle = Boolean(data.version && url && e.title);
        const title = linkedTitle
          ? '<a href="' + h(url) + '" target="_blank" rel="noopener noreferrer">' + h(e.title) + '</a>'
          : h(e.title);
        const link = url && !linkedTitle
          ? '<p class="source"><a href="' +
            h(url) +
            '" target="_blank" rel="noopener noreferrer">' +
            h(e.title ? "Open " + e.title : url) +
            "</a></p>"
          : "";
        return (
          "<article>" +
          (e.title ? "<h3>" + title + "</h3>" : "") +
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
    (data.contact.line ? '<p class="contact">' + h(data.contact.line) + "</p>" : "") +
    (links.length ? '<p class="profile-links">' + links.join(" ") + "</p>" : "") +
    (data.target ? '<p class="target">' + h(data.target) + "</p>" : "") +
    (data.bio ? '<p class="intro">' + h(data.bio) + "</p>" : "") +
    "</header>" +
    groups +
    "</main>"
  );
}
export function renderOutput(draft, mode, recommendation) {
  const data = pageData(draft, mode, recommendation),
    web = mode === "web",
    text = applicationText(data);
  const title = joined([data.name, web ? data.headline || "Professional profile" : versions[data.version].name + " résumé"]);
  const head =
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' +
    escapeHTML(title) +
    "</title>";
  if (mode === "application") {
    const html =
      head +
      "<style>body{margin:0;padding:clamp(18px,4vw,38px);color:#213932;background:white}pre{white-space:pre-wrap;overflow-wrap:anywhere;font:14px/1.65 Consolas,monospace}@media(max-width:600px){pre{font:16px/1.55 system-ui,sans-serif}}</style></head><body><pre>" +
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
    documentStyle(draft, data.version) +
    "</style></head><body>" +
    htmlBody(data) +
    "</body></html>";
  return { text, html, download: html, extension: "html", mime: "text/html;charset=utf-8" };
}
export function filename(draft, mode, ext) {
  const parts = [draft.person.name];
  if (mode !== "web") parts.push(draft.target.company || draft.target.title);
  const suffix = mode === "web" ? "web-profile" : mode === "draft" ? "draft"
    : versionFor(draft) + (mode === "application" ? "-application" : "-resume");
  const stem = parts.filter(Boolean).join("-").normalize("NFKD").replace(/\p{M}/gu, "")
    .toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").slice(0, 109 - suffix.length)
    .replace(/^-|-$/g, "");
  return (stem ? stem + "-" : "") + suffix + "." + ext;
}
