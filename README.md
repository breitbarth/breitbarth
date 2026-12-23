# Aaron Breitbarth

*Sales Leader | Business Intelligence | Software & Product Development | Open-Source Contributor | U.S. Army Veteran*

I lead field sales teams and build tools that help them decide where to sell, who to coach, and what to measure. My largest team had 23 people. In regional field sales, I helped launch new territories with survey and construction teams.

**[Professional portfolio](https://breitbarth.github.io/breitbarth/) · [Professional profile](https://breitbarth.github.io/breitbarth/resume/) · [Proof of work](https://breitbarth.github.io/breitbarth/#proof-of-work) · [Contact me on LinkedIn](https://www.linkedin.com/in/abreitbarth/)**

[Try the territory dashboard](https://breitbarth.github.io/breitbarth/lab/territory.html). My website is the central collection of professional evidence; this GitHub profile links to selected projects and original discussions.

[**Browse my public products, games and research**](docs/projects/README.md) · [Try the projects online](https://breitbarth.github.io/breitbarth/projects/)

**GoPost Golf** is a five-hole soccer golf game I guide in St. Peters, Missouri. [Book a group round](https://breitbarth.github.io/breitbarth/gopost/#round) · [Request a sample for your shop](https://breitbarth.github.io/breitbarth/gopost/#retail)

## Proof of work

Selected public contributions: reproducible investigations, tests, and reviews that help others improve their projects. These investigations used Codex assistance; each source distinguishes my work from maintainers’ implementations.

- **[Cboard · Accessibility](https://github.com/cboard-org/cboard/issues/2680)** — Issue closed as completed · December 19, 2026. Reported that unavailable communication-board navigation buttons still responded to Enter and Space. Reproduced the behavior in an isolated component, including saving while Space was held. A developer reproduced it, a maintainer assigned the fix, and the issue was closed as completed. Full-app and assistive-technology testing were not part of my reproduction.
- **[mplsoccer · Sports data reliability](https://github.com/andrewRowlinson/mplsoccer/issues/128)** — Maintainer confirmed fix · December 14, 2026. Helped investigate how missing kickoff times were handled across pandas versions. Tested a proposed workaround offline with synthetic rows, preserving missing and valid times; documented the version I could not test. The maintainer credited both reporters and confirmed a fix.
- **[Okproof · Software quality and accessibility](https://github.com/okproof/okproof/pull/190)** — Maintainer’s pull request merged · December 23, 2026. Independently tested generated proof reports on a 320-pixel-wide viewport across light, dark and forced-color settings. Checked keyboard navigation, accessible region names and scrolling. The maintainer reproduced the comparison before merging the change. I contributed verification, not the implementation; the full command-line tool and screen readers were outside my test.
- **[PantryPal · Business logic and data quality](https://github.com/tironiluca/PantryPal/issues/18)** — Issue closed as completed · December 23, 2026. Found a missing regression case for two recipes sharing an ingredient: the shopping list requested 1,030 grams instead of 40. Reproduced it using extracted methods and a simulated database. The maintainer added the example to the acceptance criteria; I did not run the full application.
- **[Boeing configuration file validator · Numeric precision](https://github.com/Boeing/config-file-validator/issues/762)** — Open report · Candidate fix tested locally. Reproduced a validator accepting an integer one above an external schema’s maximum at the precision boundary. Proposed a Go change and a regression fixture; the full Go test suite passed locally with the change. Project-specific lint and coverage gates remain unverified; the fix has not been accepted upstream.

[Read the proof-of-work collection on my website](https://breitbarth.github.io/breitbarth/#proof-of-work).

## Selected writing

- [Skiing can be ‘good medicine’](https://www.army.mil/article/120067/skiing_can_be_good_medicine) — Reporting for the United States Army on adaptive skiing at Joint Base Lewis-McChord.
- [Bringing Soldiers ‘Back Into the Light’](https://www.army.mil/article/113047/bringing_soldiers_back_into_the_light) — A chaplain talks with veterans about moral injury and coming home.
- [My articles on DEV Community](https://dev.to/abreitbarth) — How I measured two blockers on one defensive lineman, and how to compare two sales teams with four leads each.

## Try something I built

### [Which team would you coach first?](https://coach-territory-check.base44.app/)

Two sales teams have four leads each. Look at both territories and decide which team gets your first coaching conversation.

### Territory Intelligence

Explore a fictional sales territory by area and service eligibility. Start in Central and see which group drops out when you turn on the eligibility filter.

[Open the Central scenario](https://breitbarth.github.io/breitbarth/lab/territory.html?area=central) · [Open the dashboard](https://breitbarth.github.io/breitbarth/lab/territory.html) · [View the source](docs/lab/territory.html)

### Thought Reserve

If spending 20 points costs the same in two imaginary worlds, does resting help equally in both? Spend 60 points in each model, then press Rest to see what each rule gives back.

[Try Thought Reserve](https://breitbarth.github.io/breitbarth/lab/reserve.html) · [See the rules in the source](docs/lab/reserve.html)

### Tune the Show

Listen to three mixes of the same eight-second melody and pick the one you’d keep playing. Reveal what changed, then ask yourself whether your favorite also made the higher notes easiest to follow.

[Play Tune the Show](https://breitbarth.github.io/breitbarth/projects/editions/listen/) · [Read the original listening question](https://gist.github.com/breitbarth/eb8809da0d086c5a84bee8ba3389498c)

## <img src="docs/assets/curiosity.png" width="30" height="30" alt=""> The Curiosity Cabinet

### The Knot

What can you change when you’re inside a system and can only reach part of it? The note uses a tangled rope to show how one pull can loosen one loop and tighten another.

[Try The Knot Laboratory](https://breitbarth.github.io/breitbarth/lab/knot.html) · [Read The Knot](research/the-knot.md)

### Thought Math

Can you grow a square of nine pennies without moving any of them? Make a square of sixteen, point to the seven new pennies, then try the idea on a rectangle.

[Try Thought Math](https://breitbarth.github.io/breitbarth/lab/representation.html) · [Read the research](thought-math/README.md)

### Social Cymatics

Rules shape how people behave, but can repeated behavior reshape the rules? The note proposes a way to test the idea with a computer model.

[Read Social Cymatics](research/social-cymatics.md)

### Human Solvency

What makes a resource usable in practice? The note uses computing capacity to explore the roles of power, cooling, permissions, and people.

[Read Human Solvency](research/human-solvency.md)

### Embedded Systems Intervention

What happens when you change one part of a process people already use? A sales team’s feedback routine shows what you could change and measure.

[Read Embedded Systems Intervention](research/embedded-systems-intervention.md)

### Where the ideas came from

The intellectual history traces how these ideas developed. The worked examples show what they look like in everyday situations.

[Intellectual history](research/INTELLECTUAL_HISTORY.md) · [Worked examples](research/EXAMPLES.md)

## <img src="docs/assets/engine.png" width="30" height="30" alt=""> The Engine Room

### Sales Field Notes

See how I approach recruiting, coaching, and opening new sales territories. The examples show how to turn those responsibilities into routines a team can repeat.

[Read the sales field notes](field-notes/README.md)

### Job Search Operating System

Turn a job hunt into a routine you can improve each week. Choose roles, prepare applications, and track which sources actually lead to interviews.

[Explore the job search workflow](career/README.md)

### Résumé Engineering

Match a job’s requirements to accomplishments you can verify. The guide shows how to rank that evidence and check each claim before you send your résumé.

[Try Résumé Machine](https://breitbarth.github.io/breitbarth/lab/resume.html) · [Read the résumé guide](career/RESUME_ENGINEERING.md)

### Project Template

Start with a structure for documenting an idea or a prototype. The template prompts you to explain how it works, show an example, and say how you checked it.

[Open the project template](templates/README.md)

## More resources

### Project Index

Browse the public tools, research notes, and prototypes in one place. The index shows what exists today so you can decide where to start.

[Browse the full project index](PORTFOLIO.md)

### Development Principles

See how I use artificial intelligence while building and documenting projects. I explain how I check claims and credit contributions.

[Read the development principles](AI_USAGE.md)

## Get in touch

I’m open to conversations about sales leadership, revenue operations, analytics, and product work. Reach out on LinkedIn to talk about a role, a collaboration, or something you tried.

[Connect with me on LinkedIn](https://www.linkedin.com/in/abreitbarth/).
