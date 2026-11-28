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
import { canExport, renderOutput } from "../docs/lab/resume/documents.mjs";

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
