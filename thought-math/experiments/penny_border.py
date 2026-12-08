# /// script
# requires-python = ">=3.12"
# dependencies = ["marimo==0.26.1"]
# ///

import marimo

__generated_with = "0.26.1"
app = marimo.App(width="medium", app_title="Thought Math · The penny border")


@app.cell
def _():
    import marimo as mo

    return (mo,)


@app.cell(hide_code=True)
def _(mo):
    mo.md("""
    # Thought Math · The penny border

    Lay nine pennies in three rows of three. Without moving them, how many
    more would you need for a square with four pennies along each side?
    Make a guess before opening the picture. A pencil and paper work too.
    """)
    return


@app.cell
def _(mo):
    def border_counts(rows: int, columns: int) -> tuple[int, int, int]:
        """Return the original area, new border and final area."""
        original = rows * columns
        border = rows + columns + 1
        return original, border, original + border

    def explain_border(rows: int, columns: int):
        original, border, total = border_counts(rows, columns)
        old_dot = '<span aria-hidden="true" style="color:#546474">○</span>'
        new_dot = '<span aria-hidden="true" style="color:#984500">●</span>'
        old_row = " ".join([old_dot] * columns + [new_dot])
        bottom_row = " ".join([new_dot] * (columns + 1))
        drawing = "<br>".join([old_row] * rows + [bottom_row])
        description = (
            f"{rows} old rows of {columns} pennies. One new penny at the right "
            f"of each old row and {columns + 1} new pennies across the bottom."
        )
        return mo.vstack([
            mo.Html(
                f'<div role="img" aria-label="{description}" '
                'style="font:1.3rem/1.25 monospace;white-space:nowrap;'
                f'overflow-x:auto;padding:.5rem 0">{drawing}</div>'
            ),
            mo.md(f"""
            Open circles are the **{original} original pennies**.
            Filled circles are the **{border} new pennies**.

            Add **{rows}** down the right side. Then add **{columns + 1}** across
            the bottom, including the new corner. The corner gets counted once.
            That makes **{rows} + {columns + 1} = {border}** new pennies and
            **{original} + {border} = {total}** pennies altogether.
            """),
        ])

    return border_counts, explain_border


@app.cell(hide_code=True)
def _(mo):
    side = mo.ui.slider(1, 9, value=3, label="Pennies along one side", show_value=True)
    side
    return (side,)


@app.cell(hide_code=True)
def _(mo, side):
    reveal_square = mo.ui.checkbox(label="Show the square and count its border")
    mo.vstack([
        mo.md(f"Grow a **{side.value} by {side.value}** square to **{side.value + 1} by {side.value + 1}**. How many pennies will you add?"),
        reveal_square,
    ])
    return (reveal_square,)


@app.cell(hide_code=True)
def _(explain_border, mo, reveal_square, side):
    explain_border(side.value, side.value) if reveal_square.value else mo.md(
        "You can count the new pennies without counting the old ones again."
    )
    return


@app.cell(hide_code=True)
def _(mo):
    rows = mo.ui.slider(1, 9, value=2, label="Old rows", show_value=True)
    columns = mo.ui.slider(1, 9, value=6, label="Old columns", show_value=True)
    mo.vstack([
        mo.md("""
        ## Will the same trick work for a rectangle?

        Start with **two rows of six**. Add one row and one column, keeping
        every old penny in place. On paper, write down the number you would
        add and circle where the new corner belongs. Then try your own rectangle.
        """),
        rows,
        columns,
    ])
    return columns, rows


@app.cell(hide_code=True)
def _(columns, mo, rows):
    reveal_rectangle = mo.ui.checkbox(label="Show the rectangle and check my count")
    mo.vstack([
        mo.md(f"Your starting rectangle has **{rows.value} rows and {columns.value} columns**. How many new pennies go on its border?"),
        reveal_rectangle,
    ])
    return (reveal_rectangle,)


@app.cell(hide_code=True)
def _(columns, explain_border, mo, reveal_rectangle, rows):
    explain_border(rows.value, columns.value) if reveal_rectangle.value else mo.md(
        "Hint if you want it: count each part of the new border separately."
    )
    return


@app.cell(hide_code=True)
def _(mo):
    mo.md("""
    ## One more, away from the picture

    A friend says, “Growing a rectangle always adds an odd number, just like
    growing a square.” Test the claim using two rows of five. Explain your
    answer before opening the check.
    """)
    return


@app.cell(hide_code=True)
def _(mo):
    mo.accordion({
        "Check the friend's claim": mo.md("""
        Two rows of five grow into three rows of six. You add two on the
        right and six across the bottom: **eight** new pennies. A square
        always adds two equal side lengths plus one corner, an odd number.
        For a rectangle, the old height and width can differ.
        """)
    })
    return


@app.cell(hide_code=True)
def _(mo):
    mo.md("""
    [Thought Math project and research question](https://github.com/breitbarth/breitbarth/tree/main/thought-math).
    Aaron Breitbarth originated Thought Math. This lesson was developed with
    artificial intelligence assistance and runs on the community's
    [marimo](https://github.com/marimo-team/marimo) notebook software.
    """)
    return


if __name__ == "__main__":
    app.run()
