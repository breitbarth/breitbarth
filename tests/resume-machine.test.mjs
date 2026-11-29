import test from "node:test";
import assert from "node:assert/strict";
import {
  appearance,
  blankDraft,
  briefItems,
  coverage,
  newEntry,
  publicExample,
  readDraft,
  selectedEntries
} from "../docs/lab/resume/model.mjs";
import { canExport, filename, renderOutput } from "../docs/lab/resume/documents.mjs";
import { recommendVersion, versionFor } from "../docs/lab/resume/versions.mjs";
import { applicationContact, profileURL } from "../docs/lab/resume/profiles.mjs";
import { wordingChecks } from "../docs/lab/resume/wording.mjs";

test("a title can suggest a focus and a task list takes precedence", () => {
  const d = blankDraft();
  d.target.title = "Something in growth";
  assert.deepEqual(briefItems(d.target), { inferred: true, items: ["Business development"] });
  d.target.brief = "• Coach reps\n- Reveal eligibility; Write a guide";
  assert.deepEqual(briefItems(d.target), {
    inferred: false,
    items: ["Coach reps", "Reveal eligibility", "Write a guide"]
  });
  assert.equal(canExport(d, "human"), false);
});

test("word boundaries, related wording, and missing phrases remain distinct", () => {
  const d = blankDraft();
  d.target.brief = "territory strategy\ncoaching\nquantum cryptography";
  d.evidence.push(newEntry({ body: "Used territory strategy and coached field representatives." }));
  const { rows } = coverage(d);
  assert.equal(rows[0].match.exact, true);
  assert.equal(rows[1].match.exact, false);
  assert.equal(rows[2].match, null);
  d.target.brief = "sale";
  d.evidence[0].body = "Presales engineering";
  assert.equal(coverage(d).rows[0].match, null);
  assert.deepEqual(selectedEntries(d, "application"), []);
});

test("changing the target ranks included evidence without inventing results", () => {
  const d = blankDraft();
  d.target.title = "content writer";
  const writing = newEntry({
    kind: "content",
    body: "Published a newsletter and writing guide.",
    inApplication: true
  });
  const ops = newEntry({
    kind: "experience",
    body: "Built a dashboard for logistics operations.",
    inApplication: true
  });
  d.evidence = [ops, writing];
  assert.equal(selectedEntries(d, "human")[0].id, writing.id);
  d.target.title = "logistics operations";
  assert.equal(selectedEntries(d, "human")[0].id, ops.id);
  assert.equal(
    renderOutput(d, "application").text.includes("Published a newsletter and writing guide."),
    true
  );
});

test("public files exclude all private fields, unapproved links and targeting", () => {
  const d = publicExample();
  Object.assign(d.person, {
    bio: "SENSITIVE_SUMMARY",
    contact: "PRIVATE_PHONE",
    headline: "PRIVATE_HEADLINE"
  });
  Object.assign(d.target, {
    title: "UNANNOUNCED_ROLE",
    company: "CONFIDENTIAL_BUYER",
    recruiter: "PRIVATE_RECRUITER",
    referral: "PRIVATE_REFERRAL"
  });
  d.evidence.push(
    newEntry({
      title: "PRIVATE_ENTRY",
      body: "PRIVATE_OUTCOME",
      url: "https://example.org/private-path",
      inApplication: true
    })
  );
  d.evidence[0].source = "PRIVATE_RECORD";
  d.evidence[0].detail = "Public stage";
  const web = renderOutput(d, "web"),
    application = renderOutput(d, "application");
  for (const value of [
    "SENSITIVE_SUMMARY",
    "PRIVATE_PHONE",
    "PRIVATE_HEADLINE",
    "UNANNOUNCED_ROLE",
    "CONFIDENTIAL_BUYER",
    "PRIVATE_RECRUITER",
    "PRIVATE_REFERRAL",
    "PRIVATE_ENTRY",
    "PRIVATE_OUTCOME",
    "private-path",
    "PRIVATE_RECORD"
  ]) {
    assert.ok(!web.html.includes(value));
    assert.ok(!web.text.includes(value));
  }
  assert.ok(application.text.includes("PRIVATE_OUTCOME"));
  assert.ok(!application.text.includes("PRIVATE_RECORD"));
  const schema = JSON.parse(
    web.html.match(/<script type="application\/ld\+json">([^]*?)<\/script>/)[1]
  );
  assert.equal(schema.mainEntity.name, d.person.name);
  assert.ok(schema.mainEntity.sameAs.includes("https://github.com/breitbarth"));
  assert.ok(web.html.includes("Tune the Show"));
  assert.ok(web.html.includes("Sales Field Notes"));
});

test("brand cues are independent, and web appearance is target-independent", () => {
  const d = publicExample(),
    web = renderOutput(d, "web").html;
  d.design.colors.company = "#ffff00";
  d.design.colors.recruiter = "#712252";
  d.design.nameSize = 44;
  const a = appearance(d);
  assert.equal(a.accent, "#ffff00");
  assert.notEqual(a.ink, a.accent);
  assert.ok(renderOutput(d, "human").html.includes("44pt"));
  d.design.source = "recruiter";
  assert.equal(appearance(d).accent, "#712252");
  assert.equal(renderOutput(d, "web").html, web);
});

test("saved drafts preserve approvals and exports keep markup inside text fields", () => {
  const d = publicExample();
  d.person.webBio = "Sample <em>text</em> & evidence";
  const e = newEntry({
    body: "Draft",
    isPublic: false,
    inApplication: false,
    url: "file:///private",
    source: "checking"
  });
  d.evidence.push(e);
  const restored = readDraft(JSON.parse(JSON.stringify(d)));
  assert.equal(restored.evidence.at(-1).url, "");
  assert.equal(restored.evidence.at(-1).source, "checking");
  assert.equal(restored.evidence.at(-1).isPublic, false);
  const out = renderOutput(restored, "web").html;
  assert.ok(out.includes("&lt;em&gt;text&lt;/em&gt;"));
  assert.ok(!out.includes("<em>text</em>"));
  assert.throws(() => readDraft({ version: 99 }), /draft/);
});

test("the input recommends a version, yields on a tie, and distinguishes financial portfolios", () => {
  const choose = (title, brief = "") => recommendVersion({ title, brief });
  assert.equal(choose("Founding designer").winner, "portfolio");
  assert.equal(choose("Field sales supervisor").winner, "professional");
  assert.equal(choose("Director of sales", "Send a working demo and a GitHub link").winner, "portfolio");
  assert.equal(choose("Creator", "Prepare regulatory filings and policy briefs").winner, "professional");
  assert.equal(choose("Portfolio manager", "Manage a portfolio of client accounts").winner, "professional");
  assert.equal(choose("Editor", "No portfolio required. Submit peer-reviewed papers").winner, "professional");
  const mixed = choose("", "Send a personal portfolio and a journal article.");
  assert.equal(mixed.winner, null);
  assert.equal(mixed.mixed, true);
  assert.match(mixed.matches.professional[0].phrase, /journal article/i);
  for (const title of ["Something in growth", ""]) assert.equal(choose(title).winner, null);
});

test("versions curate different evidence across designed and text exports, with explicit placement and protected web output", () => {
  const d = publicExample();
  d.target = { title: "", brief: "Submit published articles", company: "X".repeat(120) };
  const web = renderOutput(d, "web").html;
  const shared = newEntry({ kind: "project", title: "Shared work", body: "A case study.", inApplication: true, resumeAudience: "both" });
  const privateOnly = newEntry({ kind: "project", title: "Bank only", body: "Unreleased", resumeAudience: "both" });
  d.evidence.push(shared, privateOnly);
  for (const version of ["portfolio", "professional"]) {
    d.versionChoice = version;
    for (const format of ["human", "application"]) {
      const out = renderOutput(d, format);
      assert.ok(out.text.includes("Shared work"));
      assert.ok(!out.text.includes("Bank only"));
      assert.equal(out.text.includes("Tune the Show"), version === "portfolio");
      assert.equal(out.text.includes("Skiing can be"), version === "professional");
      assert.ok(out.text.indexOf(version === "portfolio" ? "Independent projects" : "Selected publications") <
                out.text.indexOf("Professional experience"));
      assert.ok(filename(d, format, out.extension).includes(version + "-"));
    }
    assert.equal(renderOutput(d, "web").html, web);
  }
  d.versionChoice = "portfolio";
  assert.equal(versionFor(readDraft(JSON.parse(JSON.stringify(d)))), "portfolio");
  assert.equal(readDraft(d).evidence.find((e) => e.title === "Shared work").resumeAudience, "both");
  delete d.versionChoice;
  delete shared.resumeAudience;
  const migrated = readDraft(d);
  assert.equal(migrated.versionChoice, "auto");
  assert.equal(versionFor(migrated), "professional");
  assert.equal(migrated.evidence.find((e) => e.title === "Shared work").resumeAudience, "default");
});

test("work history keeps the applicant's role order when an older role matches more words", () => {
  const d = blankDraft();
  d.target.title = "Connectivity seller";
  d.evidence = ["Supervisor", "Connectivity seller"].map((title) => newEntry({ title, body: title, inApplication: true }));
  for (const format of ["human", "application"]) {
    const t = renderOutput(d, format).text;
    assert.ok(t.indexOf("Supervisor") < t.lastIndexOf("Connectivity seller"));
  }
});

test("a rough job idea is private and the applicant can print a formal target explicitly", () => {
  const d = publicExample();
  d.target.title = "Something maybe with people";
  assert.ok(!renderOutput(d, "human").text.includes(d.target.title));
  d.showTarget = true;
  assert.ok(renderOutput(readDraft(d), "application").text.includes(d.target.title));
  assert.ok(!renderOutput(d, "web").text.includes(d.target.title));
});

test("both résumé versions link the applicant's profiles and the public page uses its own approvals", () => {
  const d = blankDraft();
  d.evidence.push(newEntry({ title: "Analyst", body: "Wrote reports.", inApplication: true, isPublic: true }));
  Object.assign(d.person, { name: "Applicant", contact: "Missouri · linkedin.com/in/old-name · github.com/handle",
                            linkedin: "https://www.linkedin.com/in/new-name/?trk=sample" });
  const contact = applicationContact(d.person);
  assert.equal(contact.line, "Missouri");
  assert.deepEqual(contact.links.map((link) => link.url), ["https://www.linkedin.com/in/new-name", "https://github.com/handle"]);
  for (const choice of ["portfolio", "professional"]) {
    d.versionChoice = choice;
    const file = renderOutput(d, "human");
    for (const link of contact.links) {
      assert.ok(file.html.includes('href="' + link.url + '"'));
      assert.ok(renderOutput(d, "application").text.includes(link.url));
      assert.ok(!renderOutput(d, "web").html.includes(link.url));
    }
    assert.ok(!file.html.includes("old-name"));
  }
  assert.equal(profileURL("github", "https://github.com.evil.test/handle"), "");
  assert.equal(profileURL("github", "https://github.com/owner/repo"), "");
  assert.equal(profileURL("linkedin", "https://www.linkedin.com/company/example"), "");
});

test("wording review preserves addresses, accepts historical names, and requests confirmation for internal tools", () => {
  const found = wordingChecks("Hubspot, PowerBI, Sap Arriba and SalesForce. Used iCIMS and ICIMS. " +
    "ByFlow. Proven track record. https://github.com/Hubspot/PowerBI or name@Salesforce.com");
  assert.deepEqual(new Set(found.map((f) => f.original)),
    new Set(["Hubspot", "PowerBI", "Sap Arriba", "SalesForce", "ByFlow", "Proven track record"]));
  assert.ok(found.find((f) => f.original === "Hubspot").suggestion.includes("HubSpot"));
  assert.ok(!found.find((f) => f.original === "ByFlow").url);
  assert.equal(wordingChecks("GitHub, LinkedIn, HubSpot, Power BI, Salesforce, SAP Ariba, Hootsuite, ArcGIS.").length, 0);
});
