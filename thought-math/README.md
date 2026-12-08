# Thought Math
Thought Math asks whether seeing a relationship helps you explain it and use it somewhere new. Its first lesson lets you grow a square of nine pennies into sixteen, then try the same idea on a rectangle.

[Try the penny-square lesson in your browser](https://breitbarth.github.io/breitbarth/lab/representation.html) · [Open the editable Python notebook](experiments/penny_border.py)

A research initiative originated by Aaron Anthony Breitbarth, with AI-assisted drafting. The sensory topology of mathematics was discussed September 4, 2026; the Thought Math working definition was articulated October 2, 2026.

**Working definition:** the disciplined study of how minds represent relationships—and how those representations expand what minds can think.

## Process
Translate a relationship across symbolic, spatial, tactile, auditory and narrative representations; identify what survives translation; test independent transfer.

## Problem
Correct answers do not necessarily establish understanding. Representations may affect which relationships learners can discover and use.

## Example
Compare multiplication as notation, an array and grouped objects; then test a novel problem without the original aids.

## Impact
Potential applications include education, accessible interfaces and human–AI collaboration. No experimental effects have been established.

## Confirm
Measure novel-problem accuracy, explanation quality, retention and transfer, not merely preference.

## Relevant features
[Thesis](THESIS.md) · [Research questions](research/QUESTIONS.md) · [Experiment protocol](experiments/TRANSFER.md) · [References](references/README.md) · [Citation](CITATION.cff)

## The interactive lesson

Choose Picture, Equation, Number pattern or In words. Predict the next border, then try growing a rectangle. The earlier multiplication example is preserved in the example ledger. The project asks whether a new representation helps people explain a relationship and use it independently. Learning outcomes have yet to be measured.

### Watch the seven new pennies

[Watch the nine-second animation](experiments/penny-border.gif). Nine open circles stay still while three filled circles appear down the right side and four across the bottom. The last frame asks what you would add to a two-by-five rectangle.

[Open the Manim scene in Aaron’s fork](https://github.com/breitbarth/manim/blob/example-penny-border/example_scenes/penny_border.py). With Manim Community 0.22.1 installed, run the following from that branch to render your own copy.

```sh
manim -ql example_scenes/penny_border.py PennyBorder
```

### Build on the lesson with marimo

Start with three rows of three. Guess the number of new pennies before revealing the border. Then try two rows of five. Can a rectangle add an even number of pennies? The [notebook](experiments/penny_border.py) lets you change both dimensions and see the answer as marks, words, and an equation.

From the repository root, run the following with [uv](https://docs.astral.sh/uv/) installed. The first run downloads the pinned notebook software. The lesson uses no outside data.

```sh
uvx marimo@0.26.1 edit --sandbox thought-math/experiments/penny_border.py
```

[marimo](https://github.com/marimo-team/marimo) supplies the controls and runs the notebook. Aaron Breitbarth originated the Thought Math project and penny-square lesson. The notebook implementation was developed with artificial intelligence assistance.

[Read the proposed teaching activity for marimo learn](../research/examples/UPSTREAM.md#teach-the-new-border-in-python).
