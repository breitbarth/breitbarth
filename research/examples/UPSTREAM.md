# Two contributions to try locally

These two patches connect Aaron Breitbarth’s math and network projects to marimo. Both can be applied in a local checkout. They are drafts for the upstream maintainers to consider.

## Teach the new border in Python

[Lesson patch](../../thought-math/experiments/penny-border-lesson.patch) · [Upstream base commit](https://github.com/marimo-team/learn/commit/41b9b1a5b1ae2cbad2291a153b268e0dac3d76a4) · [Contribution guide](https://github.com/marimo-team/learn#adding-notebooks)

**Proposal for the maintainers.** Could a beginner use Python multiplication and subtraction to explain how many pennies a growing rectangle needs? The learner predicts a border, reveals its marked pennies, and reads the matching Python calculation. A two-by-five rectangle gives a counterexample to the idea that every new border is odd. Learners can use paper, the labeled picture, or the written counts.

The patch adds one optional lesson at `python/penny_border.py`. The suggested file location and lesson are open for review. The repository asks contributors to propose a notebook in an issue and wait for the maintainers’ acceptance before submitting a pull request.

Download the lesson patch into a checkout of [marimo learn](https://github.com/marimo-team/learn). From its root, use [uv](https://docs.astral.sh/uv/) to apply and run the lesson.

```sh
git switch -c try-penny-border 41b9b1a5b1ae2cbad2291a153b268e0dac3d76a4
git apply --check penny-border-lesson.patch
git apply penny-border-lesson.patch
uvx marimo@0.26.1 edit --sandbox python/penny_border.py
```

The patch passed an application check, a strict marimo notebook check, and an executed export. The two-by-five case displayed eight added pennies and the matching Python calculation. The [original portfolio lesson](../../thought-math/experiments/penny_border.py) also passed a count of both the original and border marks for all 81 supported shapes.

## Make the graph controls match the drawing

[Graph control patch](spectral-graph-controls.patch) · [Upstream base commit](https://github.com/marimo-team/gallery-examples/commit/8a12c3191a5b3b4ac0de09699eabca81df66d061) · [Original notebook](https://github.com/marimo-team/gallery-examples/blob/8a12c3191a5b3b4ac0de09699eabca81df66d061/notebooks/math/spectral_graph_drawing.py)

In the original notebook, selecting 30 grid nodes draws 36. The Petersen graph always has ten nodes, but its slider invites readers to change that count. The patch offers valid square sizes for the grid, explains the fixed ten for the Petersen graph, and restores the multiplication sign in the matrix dimensions. The path, cycle, and random graph retain their size controls.

Download the graph control patch into a checkout of the [marimo gallery](https://github.com/marimo-team/gallery-examples). The patch contains the source change. The gallery’s own command below creates the matching saved output for publication.

```sh
git switch -c match-graph-controls 8a12c3191a5b3b4ac0de09699eabca81df66d061
git apply --check spectral-graph-controls.patch
git apply spectral-graph-controls.patch
uv run scripts/create-sessions.py notebooks/math/spectral_graph_drawing.py
uv run scripts/validate-sessions.py
```

The five graph choices ran with Python 3.14, NumPy 2.4.3 and Matplotlib 3.10.8. Each default matrix contained the number of points shown to the reader. The upstream session validator passed its presence, error and freshness checks on the changed notebook.

Aaron Breitbarth originated Thought Math and The Knot. These draft contributions were prepared with artificial intelligence assistance. The marimo team and gallery contributors maintain the upstream software and examples.
