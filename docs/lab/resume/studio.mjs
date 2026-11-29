import {
  appearance,
  blankDraft,
  coverage,
  cues,
  kinds,
  newEntry,
  publicExample,
  readDraft,
  safeLink,
  selectedEntries
} from "./model.mjs";
import { canExport, filename, renderOutput } from "./documents.mjs";
import { decodeImage, imageFromTransfer, palette, readScreenshot } from "./images.mjs";
import { defaultAudience, entryAudience, recommendVersion, versionFor, versions } from "./versions.mjs";
import { profileURL } from "./profiles.mjs";
import { wordingChecks } from "./wording.mjs";

const $ = (id) => document.getElementById(id);
const all = (selector) => [...document.querySelectorAll(selector)];
const node = (tag, text, cls) => {
  const el = document.createElement(tag);
  if (text) el.textContent = text;
  if (cls) el.className = cls;
  return el;
};
const modes = {
  human: {
    note: "A designed résumé for a person to read, print, or forward.",
    download: "Download résumé",
    label: "Designed résumé"
  },
  application: {
    note: "Single-column plain text with standard headings and visible links for an application form.",
    download: "Download text",
    label: "Application text"
  },
  web: {
    note: "A standalone web page with your approved public writing, ventures, and profiles. Publish the downloaded page on your own site to make it discoverable.",
    download: "Download web profile",
    label: "Web profile"
  }
};
const targetInputs = {
  targetTitle: "title",
  req: "brief",
  company: "company",
  recruiter: "recruiter",
  referral: "referral"
};
const personInputs = {
  personName: "name",
  headline: "headline",
  bio: "bio",
  contact: "contact",
  linkedin: "linkedin",
  github: "github",
  portfolioHeadline: "portfolioHeadline",
  portfolioBio: "portfolioBio",
  webHeadline: "webHeadline",
  webBio: "webBio"
};
const entryHints = {
  experience: "What did you own? Include the unit and period for any result.",
  content: "What did you publish, for whom, and what will a reader learn?",
  venture:
    "What problem did you take on? Name your contribution, stage, and any result you can support.",
  project: "What did you build, and what can someone try or inspect?",
  presence: "What can someone find at this professional profile or portfolio?",
  education: "What did you complete or study? Use the credential or coursework you can verify.",
  skill: "Where did you use this tool or skill, and what did you do with it?"
};
let draft = publicExample(),
  mode = "human",
  panel = "opportunity",
  origin = "example",
  dirty = false;
let entryId = null,
  uploadTo = "brief",
  activeImage = null,
  noticeTimer,
  renderTimer,
  latestOutput;

function notice(message) {
  clearTimeout(noticeTimer);
  $("status").textContent = message;
  $("status").hidden = false;
  noticeTimer = setTimeout(() => {
    $("status").hidden = true;
  }, 5500);
}
function setPanel(value) {
  panel = value;
  for (const button of all("[data-panel]")) {
    const active = button.dataset.panel === panel;
    button.setAttribute("aria-pressed", String(active));
    $(button.dataset.panel).hidden = !active;
  }
}
function markChanged() {
  dirty = true;
  if (origin === "example") origin = "edited";
  updateLabel();
}
function updateLabel() {
  $("draftLabel").textContent =
    origin === "example"
      ? "Exploring Aaron’s public example"
      : origin === "edited"
      ? "Editing a copy of Aaron’s public example"
      : draft.person.name.trim()
      ? draft.person.name.trim() + "’s draft"
      : "Your new draft";
  $("example").hidden = origin === "example";
}
function syncFields() {
  for (const [id, key] of Object.entries(targetInputs)) $(id).value = draft.target[key];
  for (const [id, key] of Object.entries(personInputs)) $(id).value = draft.person[key];
  $("showTarget").checked = draft.showTarget;
  $("styleSource").value = draft.design.source;
  $("font").value = draft.design.font;
  for (const id of ["nameSize", "headingSize", "bodySize"]) $(id).value = draft.design[id];
}
function lines(raw) {
  return raw
    .split(/\r?\n/)
    .map((t) => t.replace(/^\s*[-*•▪]\s*/, "").trim())
    .filter(Boolean);
}
const audienceName = (audience) => audience === "both" ? "Both résumés" : versions[audience].name;

function paintVersion(result, active) {
  for (const button of all("[data-version]"))
    button.setAttribute("aria-pressed", String(button.dataset.version === active));
  const auto = draft.versionChoice === "auto";
  $("followJob").checked = auto;
  const quote = (signal) => "“" + signal.phrase + "”";
  let heading = "Choose either version";
  let reason = "";
  if (result.winner) {
    heading = "Job suggests " + versions[result.winner].name;
    const signals = result.matches[result.winner].slice(0, 2);
    const source = signals.every((s) => s.source === "title") ? "Your title"
      : signals.every((s) => s.source === "brief") ? "Your brief" : "Your job input";
    reason = source + " mentions " + signals.map(quote).join(" and ") + ".";
  } else if (result.mixed) {
    heading = "Both versions fit";
    reason = quote(result.matches.portfolio[0]) + " points to Portfolio. " +
      quote(result.matches.professional[0]) + " points to Professional.";
  } else {
    reason = draft.target.title.trim() || draft.target.brief.trim()
      ? "The wording is broad. Add a duty or a work sample the employer wants."
      : "Add a job title, posting, task list, or screenshot for a suggestion.";
  }
  if (!result.winner && auto) reason += " Professional is the starting view.";
  if (!auto && result.winner !== active) reason += " Your " + versions[active].name + " choice is active.";
  if ($("versionVerdict").textContent !== heading) $("versionVerdict").textContent = heading;
  if ($("versionReason").textContent !== reason) $("versionReason").textContent = reason;
}
function paintWording() {
  const list = $("wordingList");
  list.replaceChildren();
  const findings = [];
  for (const [id, label] of [["headline", "Application headline"], ["bio", "Application summary"],
    ["portfolioHeadline", "Portfolio headline"], ["portfolioBio", "Portfolio summary"],
    ["webHeadline", "Public headline"], ["webBio", "Public introduction"]]) {
    for (const finding of wordingChecks(draft.person[id])) findings.push({ finding, label, id });
  }
  for (const entry of draft.evidence)
    for (const [key, field] of [["title", "entryTitle"], ["detail", "entryDetail"], ["body", "entryBody"]])
      for (const finding of wordingChecks(entry[key]))
        findings.push({ finding, label: entry.title || kinds[entry.kind][0], entry, field });
  for (const { finding, label, id, entry, field } of findings) {
    const row = node("div", "", "match-line");
    row.append(node("strong", "“" + finding.original + "” · " + label), node("p", finding.suggestion));
    const edit = node("button", entry ? "Edit entry" : "Edit wording", "inline");
    edit.type = "button";
    edit.addEventListener("click", () => {
      if (entry) {
        openEntry(entry);
        $(field).focus();
      } else {
        $("identityDetails").open = true;
        $(id).closest("details").open = true;
        $(id).focus();
      }
    });
    row.append(edit);
    if (finding.url) {
      const link = node("a", "Publisher");
      link.href = finding.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      row.append(" · ", link);
    }
    list.append(row);
  }
  $("wordingSummary").textContent = "Review software names and wording" + (findings.length ? " (" + findings.length + ")" : "");
  $("showWording").hidden = !findings.length;
  $("showWording").textContent = "Review wording in your draft (" + findings.length + ")";
  if (!findings.length) list.append(node("p", "No matches in the built-in list of software names and stock phrases.", "hint"));
  const invalid = ["linkedin", "github"].filter((service) => draft.person[service] && !profileURL(service, draft.person[service]));
  $("profileWarning").hidden = !invalid.length;
  $("profileWarning").textContent = invalid.length ? "Enter a personal profile address for " +
    invalid.map((s) => s === "linkedin" ? "LinkedIn" : "GitHub").join(" and ") + " to include its link." : "";
}
function paintMatches() {
  const extra = lines($("cv").value).map((body) => ({ title: "Pasted evidence", body }));
  const { inferred, rows } = coverage(draft, extra),
    list = $("matches"),
    summary = $("matchSummary");
  summary.replaceChildren();
  list.replaceChildren();
  if (!rows.length) {
    summary.append(
      node("p", "Enter a rough title or add duties to identify the evidence you need.", "hint")
    );
    return;
  }
  const exact = rows.filter((r) => r.match?.exact).length,
    related = rows.filter((r) => r.match && !r.match.exact).length;
  const counts =
    exact +
    " exact · " +
    related +
    " related · " +
    (rows.length - exact - related) +
    " without evidence";
  summary.append(
    node(
      "p",
      inferred
        ? "Possible focus from your title. Confirm these duties with the employer."
        : "Compared with your evidence bank and pasted accomplishments.",
      "hint"
    ),
    node("p", counts, "mark")
  );
  let extraBox;
  rows.forEach((row, index) => {
    if (index === 4) {
      extraBox = node("details");
      extraBox.append(node("summary", "Show " + (rows.length - 4) + " more"));
      list.append(extraBox);
    }
    const block = node("div", "", "match-line");
    block.append(node("strong", row.item));
    if (row.match) {
      const e = row.match.entry;
      const label = row.match.exact ? "Exact words" : "Related wording · check fit";
      block.append(node("small", label + " — " + (e.title || e.body), "matched"));
    } else block.append(node("small", "No supporting entry yet", "review"));
    (index >= 4 ? extraBox : list).append(block);
  });
}
function paintEntries() {
  const list = $("entries");
  list.replaceChildren();
  if (!draft.evidence.length)
    list.append(
      node("p", "Add an accomplishment, a piece you published, a project, or a venture.", "hint")
    );
  for (const e of draft.evidence) {
    const button = node("button", "", "entry-row");
    button.type = "button";
    const usage =
      [e.inApplication ? audienceName(entryAudience(e)) : "", e.isPublic ? "Public profile" : ""]
        .filter(Boolean)
        .join(" + ") || "Draft only";
    button.append(
      node("strong", e.title || e.body),
      node("span", kinds[e.kind][0] + " · " + usage, "entry-meta")
    );
    button.addEventListener("click", () => openEntry(e));
    list.append(button);
  }
}
function paintSwatches(box, colors, selected, choose) {
  box.replaceChildren();
  for (const color of colors) {
    const button = node("button", "", "swatch");
    button.type = "button";
    button.style.backgroundColor = color;
    button.title = "Use " + color;
    button.setAttribute("aria-label", "Use color " + color);
    button.setAttribute("aria-pressed", String(selected === color));
    button.addEventListener("click", () => choose(color));
    box.append(button);
  }
}
function setAccent(color) {
  draft.design.colors[draft.design.source] = color.toLowerCase();
  markChanged();
  refresh();
}
function paintDesign(version) {
  const a = appearance(draft, version),
    source = draft.design.source;
  $("cueNote").textContent =
    cues[source] +
    (a.name ? " · " + a.name : "") +
    ". " +
    (a.custom
      ? "Using your selected reference color."
      : "Using a suggested palette. Add a reference or enter a known brand color for an exact match.");
  $("color").value = a.accent;
  $("hexColor").value = a.accent.toUpperCase();
  $("inkNote").textContent =
    a.why + (a.ink !== a.accent ? " Headings use a darker tone so the text stays readable." : "");
  $("typeNote").textContent = a.treatment.label + ". " + a.treatment.note;
  paintSwatches($("swatches"), draft.design.palettes[source] || [], a.accent, setAccent);
}
function paintOutput(recommendation, active) {
  const n = selectedEntries(draft, mode, active).length,
    ready = Boolean(draft.person.name.trim() && n),
    frame = $("preview");
  $("included").textContent = n + " " + (n === 1 ? "entry" : "entries");
  $("modeNote").textContent = mode === "web" ? modes.web.note : versions[active].name + " · " + modes[mode].note;
  $("downloadOutput").textContent = modes[mode].download;
  $("printOutput").hidden = mode !== "human";
  for (const id of ["downloadOutput", "copyOutput", "printOutput"]) $(id).disabled = !ready;
  for (const button of all("[data-mode]"))
    button.setAttribute("aria-pressed", String(button.dataset.mode === mode));
  $("empty").hidden = ready;
  frame.hidden = !ready;
  if (!ready) {
    latestOutput = null;
    frame.removeAttribute("srcdoc");
    $("emptyText").textContent = !draft.person.name.trim()
      ? "Add your name and choose the evidence you want in this version."
      : mode === "web"
      ? "Approve an evidence entry for your public profile to see it here."
      : "Choose an evidence entry for " + versions[active].name + " or both résumés to see it here.";
    return;
  }
  latestOutput = renderOutput(draft, mode, recommendation);
  if (frame.getAttribute("srcdoc") !== latestOutput.html) frame.srcdoc = latestOutput.html;
  frame.title = (mode === "web" ? "" : versions[active].name + " · ") + modes[mode].label + " preview";
}
function refresh() {
  clearTimeout(renderTimer);
  const recommendation = recommendVersion(draft.target);
  const active = versionFor(draft, recommendation);
  updateLabel();
  paintVersion(recommendation, active);
  paintWording();
  paintDesign(active);
  paintMatches();
  paintOutput(recommendation, active);
}
function soon() {
  clearTimeout(renderTimer);
  renderTimer = setTimeout(refresh, 100);
}
function setDraft(next, newOrigin) {
  draft = next;
  origin = newOrigin;
  dirty = false;
  mode = "human";
  $("cv").value = "";
  $("identityDetails").open = false;
  $("bulkDetails").open = false;
  syncFields();
  paintEntries();
  setPanel("opportunity");
  refresh();
}
function canReplace() {
  return (
    !dirty ||
    window.confirm(
      "Replace the draft in this tab? Save a draft first if you want to keep these edits."
    )
  );
}
function saveFile(data, type, name) {
  const url = URL.createObjectURL(new Blob([data], { type })),
    a = node("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const field = node("textarea");
    field.value = text;
    field.style.position = "fixed";
    field.style.top = "-10000px";
    document.body.append(field);
    field.select();
    const copied = document.execCommand("copy");
    field.remove();
    if (!copied) throw new Error("Copy was unavailable. Download the version instead.");
  }
}
function openEntry(e = null) {
  entryId = e?.id ?? null;
  const v = e || newEntry({ inApplication: true });
  $("entryDialogTitle").textContent = e ? "Edit evidence" : "Add evidence";
  for (const [id, key] of [
    ["entryKind", "kind"],
    ["entryTitle", "title"],
    ["entryDetail", "detail"],
    ["entryBody", "body"],
    ["entryUrl", "url"],
    ["entrySource", "source"]
  ])
    $(id).value = v[key];
  $("entryBody").placeholder = entryHints[v.kind];
  $("entryPrivate").checked = v.inApplication;
  $("entryAudience").value = v.resumeAudience || "default";
  syncEntryAudience();
  $("entryPublic").checked = v.isPublic;
  $("removeEntry").hidden = !e;
  $("entryUrl").setCustomValidity("");
  $("entryBody").setCustomValidity("");
  $("entryDialog").showModal();
}
for (const [key, labels] of Object.entries(kinds)) {
  const option = node("option", labels[0]);
  option.value = key;
  $("entryKind").append(option);
}
function syncEntryAudience() {
  $("defaultAudience").textContent = "By evidence type · " + audienceName(defaultAudience($("entryKind").value));
  $("entryAudience").disabled = !$("entryPrivate").checked;
}
$("entryPrivate").addEventListener("change", syncEntryAudience);
$("entryKind").addEventListener("change", () => {
  $("entryBody").placeholder = entryHints[$("entryKind").value];
  syncEntryAudience();
});
$("entryBody").addEventListener("input", () => $("entryBody").setCustomValidity(""));
$("entryUrl").addEventListener("input", () => $("entryUrl").setCustomValidity(""));
$("entryForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const body = $("entryBody").value.trim(),
    rawUrl = $("entryUrl").value.trim();
  if (!body) {
    $("entryBody").setCustomValidity("Describe the work first.");
    $("entryBody").reportValidity();
    return;
  }
  if (rawUrl && !safeLink(rawUrl)) {
    $("entryUrl").setCustomValidity("Use a full http or https link.");
    $("entryUrl").reportValidity();
    return;
  }
  const e = newEntry({
    kind: $("entryKind").value,
    title: $("entryTitle").value.trim(),
    detail: $("entryDetail").value.trim(),
    body,
    url: safeLink(rawUrl),
    source: $("entrySource").value.trim(),
    inApplication: $("entryPrivate").checked,
    resumeAudience: $("entryAudience").value,
    isPublic: $("entryPublic").checked
  });
  if (entryId) {
    e.id = entryId;
    draft.evidence = draft.evidence.map((old) => (old.id === entryId ? e : old));
  } else draft.evidence.push(e);
  $("entryDialog").close();
  markChanged();
  paintEntries();
  refresh();
});
$("removeEntry").addEventListener("click", () => {
  if (window.confirm("Remove this evidence entry from the draft?")) {
    draft.evidence = draft.evidence.filter((e) => e.id !== entryId);
    $("entryDialog").close();
    markChanged();
    paintEntries();
    refresh();
  }
});
function addLines(raw) {
  const parts = lines(raw);
  if (!parts.length) {
    notice("Paste at least one accomplishment first.");
    return false;
  }
  draft.evidence.push(...parts.map((body) => newEntry({ body })));
  markChanged();
  paintEntries();
  refresh();
  notice(
    parts.length +
      " draft " +
      (parts.length === 1 ? "entry added." : "entries added.") +
      " Open an entry to review and include it."
  );
  return true;
}
$("importLines").addEventListener("click", () => {
  if (addLines($("cv").value)) {
    $("cv").value = "";
    paintMatches();
  }
});
$("run").addEventListener("click", () => {
  setPanel("opportunity");
  paintMatches();
  $("matchSummary").scrollIntoView({ block: "center" });
});
$("cv").addEventListener("input", () => {
  markChanged();
  paintMatches();
});
for (const [map, group] of [
  [targetInputs, "target"],
  [personInputs, "person"]
]) {
  for (const [id, key] of Object.entries(map))
    $(id).addEventListener("input", () => {
      draft[group][key] = $(id).value;
      markChanged();
      soon();
    });
}
for (const button of all("[data-panel]"))
  button.addEventListener("click", () => setPanel(button.dataset.panel));
for (const button of all("[data-version]"))
  button.addEventListener("click", () => {
    draft.versionChoice = button.dataset.version;
    if (mode === "web") mode = "human";
    markChanged();
    refresh();
  });
$("showWording").addEventListener("click", () => {
  setPanel("evidence");
  $("wordingReview").open = true;
  $("wordingSummary").focus();
});
$("followJob").addEventListener("change", () => {
  draft.versionChoice = $("followJob").checked ? "auto" : versionFor(draft);
  markChanged();
  refresh();
});
$("showTarget").addEventListener("change", () => {
  draft.showTarget = $("showTarget").checked;
  markChanged();
  refresh();
});
for (const button of all("[data-mode]"))
  button.addEventListener("click", () => {
    mode = button.dataset.mode;
    refresh();
  });
for (const button of all("[data-close]"))
  button.addEventListener("click", () => $(button.dataset.close).close());
$("goEvidence").addEventListener("click", () => {
  setPanel("evidence");
  $("identityDetails").open = !draft.person.name.trim();
  $("evidence").scrollIntoView({ block: "start" });
});
$("addEntry").addEventListener("click", () => openEntry());
$("styleSource").addEventListener("change", () => {
  draft.design.source = $("styleSource").value;
  markChanged();
  refresh();
});
$("font").addEventListener("change", () => {
  draft.design.font = $("font").value;
  markChanged();
  refresh();
});
$("color").addEventListener("input", () => setAccent($("color").value));
$("hexColor").addEventListener("change", () => {
  const s = $("hexColor").value.trim();
  if (/^#?[\da-f]{6}$/i.test(s)) setAccent(s.startsWith("#") ? s : "#" + s);
  else {
    paintDesign();
    notice("Enter six hexadecimal digits for the accent color.");
  }
});
$("autoColor").addEventListener("click", () => {
  delete draft.design.colors[draft.design.source];
  markChanged();
  refresh();
});
for (const id of ["nameSize", "headingSize", "bodySize"])
  $(id).addEventListener("input", () => {
    if ($(id).value && $(id).checkValidity()) {
      draft.design[id] = Number($(id).value);
      markChanged();
      soon();
    }
  });
for (const id of ["nameSize", "headingSize", "bodySize"])
  $(id).addEventListener("change", () => {
    $(id).value = draft.design[id];
  });
$("saveDraft").addEventListener("click", () => {
  const data = { ...draft, stagedEvidence: $("cv").value };
  saveFile(JSON.stringify(data, null, 2), "application/json", filename(draft, "draft", "json"));
  dirty = false;
  notice("Draft downloaded, including private notes and entries.");
});
$("loadDraft").addEventListener("click", () => $("draftFile").click());
$("draftFile").addEventListener("change", async () => {
  const file = $("draftFile").files[0];
  $("draftFile").value = "";
  if (!file) return;
  try {
    if (file.size > 8 * 1024 * 1024)
      throw new Error("Choose a draft smaller than eight megabytes.");
    const data = JSON.parse(await file.text()),
      parsed = readDraft(data);
    if (canReplace()) {
      setDraft(parsed, "loaded");
      $("cv").value = typeof data.stagedEvidence === "string" ? data.stagedEvidence : "";
      paintMatches();
      notice("Draft opened.");
    }
  } catch (e) {
    notice(e instanceof SyntaxError ? "Choose a valid Résumé Machine draft file." : e.message);
  }
});
$("blank").addEventListener("click", () => {
  if (canReplace()) {
    setDraft(blankDraft(), "blank");
    $("targetTitle").focus();
  }
});
$("example").addEventListener("click", () => {
  if (canReplace()) {
    setDraft(publicExample(), "example");
    notice("Aaron’s public example is open.");
  }
});
$("downloadOutput").addEventListener("click", () => {
  refresh();
  if (!latestOutput) return;
  saveFile(latestOutput.download, latestOutput.mime, filename(draft, mode, latestOutput.extension));
  notice(modes[mode].label + " downloaded.");
});
$("printOutput").addEventListener("click", () => {
  if (!canExport(draft, "human")) return;
  const print = () => {
    try {
      $("preview").contentWindow.focus();
      $("preview").contentWindow.print();
    } catch {
      notice("Download the résumé and use Print in your browser.");
    }
  };
  const doc = renderOutput(draft, "human").html;
  if ($("preview").getAttribute("srcdoc") === doc) {
    print();
    return;
  }
  $("preview").addEventListener("load", print, { once: true });
  refresh();
});
$("copyOutput").addEventListener("click", async () => {
  refresh();
  if (!latestOutput) return;
  try {
    await copyText(latestOutput.text);
    notice("Text copied.");
  } catch (e) {
    notice(e.message);
  }
});
function chooseImage(dest) {
  uploadTo = dest;
  $("imageFile").click();
}
for (const button of all("[data-upload]"))
  button.addEventListener("click", () => chooseImage(button.dataset.upload));
$("imageFile").addEventListener("change", () => {
  const f = $("imageFile").files[0];
  $("imageFile").value = "";
  if (f) openImage(f, uploadTo);
});
for (const zone of all("[data-drop]")) {
  zone.addEventListener("dragover", (e) => {
    e.preventDefault();
    zone.classList.add("dragging");
  });
  zone.addEventListener("dragleave", () => zone.classList.remove("dragging"));
  zone.addEventListener("drop", (e) => {
    e.preventDefault();
    zone.classList.remove("dragging");
    const f = imageFromTransfer(e.dataTransfer);
    if (f) openImage(f, zone.dataset.drop);
    else notice("Drop a supported image file.");
  });
  zone.addEventListener("keydown", (e) => {
    if (e.target === zone && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      chooseImage(zone.dataset.drop);
    }
  });
}
document.addEventListener("paste", (e) => {
  const f = imageFromTransfer(e.clipboardData);
  if (!f || document.querySelector("dialog[open]")) return;
  e.preventDefault();
  openImage(f, panel === "design" ? "style" : panel === "evidence" ? "evidence" : "brief");
});
function imageChoices(job) {
  const box = $("imageColors");
  box.replaceChildren();
  if (!job.colors.length) return;
  box.append(
    node(
      "p",
      job.dest === "style"
        ? "Choose a reference color for " + cues[job.cue].toLowerCase() + "."
        : "Optional accent from this image for " + cues[job.cue].toLowerCase() + ".",
      "hint"
    )
  );
  const row = node("div", "", "swatches");
  box.append(row);
  paintSwatches(row, job.colors, job.color, (color) => {
    job.color = job.color === color && job.dest !== "style" ? null : color;
    imageChoices(job);
  });
}
async function openImage(file, dest) {
  const job = {
    dest,
    cue: draft.design.source,
    controller: new AbortController(),
    colors: [],
    color: null
  };
  activeImage?.controller.abort();
  activeImage = job;
  $("imageTitle").textContent = dest === "style" ? "Choose a reference color" : "Review image text";
  $("applyImage").textContent =
    dest === "style"
      ? "Apply reference color"
      : dest === "brief"
      ? "Add to brief"
      : "Add draft entries";
  $("applyImage").disabled = true;
  $("imageNote").textContent = "Opening the image…";
  $("imageColors").replaceChildren();
  $("ocrText").value = "";
  $("ocrLabel").hidden = dest === "style";
  if (!$("imageDialog").open) $("imageDialog").showModal();
  try {
    const canvas = await decodeImage(file);
    if (activeImage !== job) return;
    job.colors = palette(canvas);
    if (dest === "style") job.color = job.colors[0] || null;
    imageChoices(job);
    if (dest === "style") {
      $("imageNote").textContent = job.colors.length
        ? "Colors sampled from your image. Choose the color that represents the source."
        : "This image has no distinct colors. Use the accent picker to enter a color.";
      $("applyImage").disabled = !job.color;
      return;
    }
    const txt = await readScreenshot(
      canvas,
      (m) => {
        if (activeImage === job) $("imageNote").textContent = m;
      },
      job.controller.signal
    );
    if (activeImage !== job) return;
    $("ocrText").value = txt;
    $("imageNote").textContent = txt
      ? "Check names, figures, and line breaks before adding the text."
      : "No readable text was found. Paste text here or try a clearer crop.";
    $("applyImage").disabled = !txt.trim();
  } catch (error) {
    if (activeImage === job && !job.controller.signal.aborted) {
      $("imageNote").textContent = error.message;
      $("applyImage").disabled = dest === "style" ? !job.color : !$("ocrText").value.trim();
    }
  }
}
$("ocrText").addEventListener("input", () => {
  $("applyImage").disabled = !$("ocrText").value.trim();
});
$("imageDialog").addEventListener("close", () => {
  activeImage?.controller.abort();
  activeImage = null;
});
$("applyImage").addEventListener("click", () => {
  const job = activeImage;
  if (!job) return;
  if (job.dest !== "style" && !$("ocrText").value.trim()) return;
  if (job.colors.length) draft.design.palettes[job.cue] = job.colors;
  if (job.color) draft.design.colors[job.cue] = job.color;
  if (job.dest === "brief") {
    draft.target.brief = [draft.target.brief.trim(), $("ocrText").value.trim()]
      .filter(Boolean)
      .join("\n");
    $("req").value = draft.target.brief;
  }
  if (job.dest === "evidence") addLines($("ocrText").value);
  $("imageDialog").close();
  markChanged();
  refresh();
  if (job.dest !== "evidence")
    notice(
      job.dest === "brief" ? "Reviewed text added to the opportunity." : "Reference color applied."
    );
});
const requestedVersion = new URLSearchParams(location.search).get("version");
if (Object.hasOwn(versions, requestedVersion)) draft.versionChoice = requestedVersion;
setDraft(draft, "example");
