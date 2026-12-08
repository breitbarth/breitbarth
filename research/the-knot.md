# The Knot
*Where can you touch a system that you are already inside?*

Originator: Aaron Breitbarth. Recovered August 10–17, 2026 discussions. AI-assisted organization; this is a reconstructed research note, not a verbatim transcript.

[Try The Knot Laboratory](https://breitbarth.github.io/breitbarth/lab/knot.html). Choose A, then choose B at the same strength. Compare the numbers at D and E to see how far the change travels along each path.

## Process
Represent interacting constraints as a configuration of rope. Ask what maintains its shape, how a local movement propagates, and what transformations remain available to an embedded actor.

## Problem
An actor inside a system has incomplete knowledge and limited access. Changing one component may redistribute constraints instead of removing them.

## Example
Move, whip, tangle or untangle a rope. Pulling an accessible segment can tighten a distant loop, loosen another or leave the configuration essentially unchanged. “Sneak a system into a system” was Aaron's phrasing for introducing an intervention within an existing arrangement.

## Impact
A framework for asking better questions about organizations, institutions, networks and adaptation. The physical analogy is not evidence that social systems obey mathematical knot theory.

## Confirm
Specify a concrete network, permitted operations, measurable state and candidate invariant. Compare a local intervention against a baseline and observe downstream changes, unintended effects and reversibility.

## Relevant features
- Topology: distinguish transformations from invariants.
- Cybernetics: feedback and regulation.
- Complexity: local interactions and emergent structure.
- [Embedded Systems Intervention](embedded-systems-intervention.md): authorized practical application.
- [Social Cymatics](social-cymatics.md): repeated interactions can change the structure itself.
- [Worked examples](EXAMPLES.md): rope, plate and hammer.

Open questions: Which constraints are intrinsic versus imposed? Where are leverage points accessible? When does altering a local rule change the system's future possibilities?

## Try a detour with NetworkX

The [five-point example](examples/knot_detour.py) uses the same one-way paths as the browser lab. Imagine a message starting at A. When D closes, which places can still hear it? Predict what happens if you add a link from C to E, then reverse that link and compare.

Run the following from the repository root with [uv](https://docs.astral.sh/uv/) installed. The script uses [NetworkX](https://github.com/networkx/networkx) to follow the arrows.

```sh
uv run --script research/examples/knot_detour.py
```

With D closed, A can still reach B and C. A link from C to E brings E back within reach. Reversing that link leaves E out. This exercise counts reachable places. The browser lab measures how strongly a change travels. The two questions use the same diagram and measure different things.

![Four diagrams compare a message sent from A. With D closed, a C-to-E detour reaches E. The reverse detour does not.](examples/knot-detour.png)

[Open the four-panel drawing in Aaron’s NetworkX fork](https://github.com/breitbarth/networkx/blob/example-directed-detour/examples/basic/plot_directed_detour.py). Run the example with NetworkX and Matplotlib installed to redraw each case.

[Try the related graph drawing fix for the marimo gallery](examples/UPSTREAM.md#make-the-graph-controls-match-the-drawing).
