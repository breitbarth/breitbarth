export const versions = {
  portfolio: {
    name: "Portfolio",
    order: ["project", "venture", "presence", "experience", "content", "skill", "education"]
  },
  professional: {
    name: "Professional",
    order: ["experience", "content", "education", "skill", "project", "venture", "presence"]
  }
};

export function validVersion(value) {
  return value === "portfolio" || value === "professional";
}

export function defaultAudience(kind) {
  if (["project", "venture", "presence"].includes(kind)) return "portfolio";
  return kind === "content" ? "professional" : "both";
}

export function entryAudience(entry) {
  const scope = entry.resumeAudience;
  return scope === "both" || validVersion(scope) ? scope : defaultAudience(entry.kind);
}

// Each type of request counts once. Repeated words in a long posting do not cast extra votes.
const signals = {
  portfolio: [
    [3, /\b(?:portfolios?|personal (?:websites?|sites?)|online presence|work samples?|links? to (?:your |previous )?work|show (?:us )?what you(?:’ve|'ve| have) (?:built|made))\b/gi],
    [3, /\b(?:github|open[ -]source|(?:independent|personal|side) projects?|code samples?|(?:working|interactive) demos?|prototyp(?:e|es|ing)|build in public)\b/gi],
    [2, /\b(?:co[ -]?founders?|founders?|founding|entrepreneurs?|entrepreneurship|product experiments?|zero[ -]to[ -]one|launch (?:a |an |our )?(?:new )?(?:product|venture)|(?:startup|start-up) (?:builder|operator))\b/gi],
    [2, /\b(?:content creators?|creator partnerships?|social media|community manager|developer advocacy|developer advocates?|grow (?:our |an? |your )?(?:online )?audience|community[ -]building|personal brand|newsletters?)\b/gi]
  ],
  professional: [
    [3, /\b(?:publications?|published (?:work|works|writing|research|articles?|papers?)|peer[ -]reviewed|bylines?|bylined|white[ -]?papers?|(?:journal|research|scholarly|academic) (?:articles?|papers?)|publication record)\b/gi],
    [2, /\b(?:regulatory (?:reporting|filings?)|policy (?:briefs?|memos?)|technical (?:writer|writing|documentation)|annual reports?|audit(?:ing|s)?|compliance|clinical practice|licensure|credentials?|certifications?|professors?|faculty|principal investigator)\b/gi],
    [2, /\b(?:directors?|supervisors?|supervise|supervision|(?:sales|operations|regional|district|finance|accounting|territory) (?:manager|management|lead|leadership)|(?:manage|lead|coach|supervise|oversee) (?:a |an |the |our |your )?(?:(?:field|sales|regional|clinical|operations|research|finance) ){0,2}teams?|budget (?:ownership|management)|performance reviews?)\b/gi],
    [2, /\b(?:account executives?|account management|territory accounts?|field sales|business sales|financial analysts?|financial reporting|investment (?:analyst|manager|portfolio)|portfolio (?:manager|management)|manage (?:a |an |the )?(?:book|portfolio) of (?:business|accounts|investments))\b/gi]
  ]
};

function requestedPhrase(text, pattern) {
  for (const match of text.matchAll(pattern)) {
    const before = text.slice(Math.max(0, match.index - 65), match.index)
      .split(/[,;:.!?\n]|\b(?:but|however|instead)\b/i).at(-1);
    const after = text.slice(match.index + match[0].length, match.index + match[0].length + 60);
    if (/\b(?:no|without|not|excluding|don['’]t)\s+(?:[\w'’-]+\s+){0,4}$/i.test(before) ||
        /^\s+(?:(?:is|are|was|were)\s+)?(?:not\s+(?:needed|required|necessary)|(?:is |are )?optional)\b/i.test(after))
      continue;
    if (/^portfolios?$/i.test(match[0]) &&
        (/\b(?:account|client|customer|investment|credit|loan|product|property|stock|financial)\s+$/i.test(before) ||
         /^\s+(?:manager|management|risk|of\s+(?:(?:client|customer|financial|commercial)\s+)?(?:accounts|clients|investments|assets|loans|products|properties))\b/i.test(after)))
      continue;
    return match[0];
  }
  return "";
}

export function recommendVersion(target = {}) {
  const brief = String(target.brief || "");
  const title = String(target.title || "");
  const matches = { portfolio: [], professional: [] };
  for (const [version, rules] of Object.entries(signals)) {
    for (const [weight, pattern] of rules) {
      const duty = requestedPhrase(brief, pattern);
      const phrase = duty || requestedPhrase(title, pattern);
      if (phrase) {
        const points = weight + (duty ? 2 : 0);
        matches[version].push({ phrase, source: duty ? "brief" : "title", points });
      }
    }
    matches[version].sort((a, b) => b.points - a.points);
  }
  const hasDuties = Object.values(matches).flat().some((s) => s.source === "brief");
  const score = (list) => hasDuties
    ? list.filter((s) => s.source === "brief").reduce((sum, s) => sum + s.points, 0) +
      Number(list.some((s) => s.source === "title"))
    : list.reduce((sum, s) => sum + s.points, 0);
  const scores = { portfolio: score(matches.portfolio), professional: score(matches.professional) };
  const difference = scores.portfolio - scores.professional;
  const mixed = scores.portfolio > 0 && scores.professional > 0 && Math.abs(difference) < 2;
  const winner = !mixed && difference ? (difference > 0 ? "portfolio" : "professional") : null;
  const publicationFirst = Boolean(requestedPhrase(brief, signals.professional[0][1]) ||
                                   requestedPhrase(title, signals.professional[0][1]));
  return { winner, mixed, matches, publicationFirst };
}

export function versionFor(draft, recommendation = recommendVersion(draft.target)) {
  return validVersion(draft.versionChoice) ? draft.versionChoice : recommendation.winner || "professional";
}
