# Can a workflow survive a model change?

**Design question.** The workflow owner supplies the input records, permission rules and output format. A model suggests a result. What happens when a different model makes the suggestion? Aaron's model-independence proposal and his question about communicating artificial intelligence agents motivate these two separate tests.

## Run a model swap with no accounts

Download [model_swap.py](model_swap.py) and run `python3 model_swap.py` using Python 3. The script uses invented cards and built-in mock responses. It makes no network requests. It demonstrates a small read-only lookup, without connecting to a real model provider.

The public card announces a room change. One mock offers the correct record and value. Another offers the same information with whitespace differences. The program derives its displayed text from the identified source and requires an exact match after whitespace normalization. It withholds answers when a mock names a restricted or unknown card, supplies a conflicting answer or requests a different operation.

Change the public card's room and rerun. An unchanged mock now conflicts with the edited source and its answer is withheld. Update the mock to match the edited card to see the path succeed again. A product evaluation would also need model-specific input and output adapters, data retention decisions, and recovery when a service fails. None of those properties is measured by this example.

## Compare agents solving a shared puzzle

**Research design.** Compare three conditions on the same task. A single solver gets two passes. A pair of solvers works independently and uses a fixed disagreement rule. A second pair exchanges a short reason before reaching a final answer. Give each condition identical facts, the same combined response allowance and the same number of attempts. Record both initial answers before allowing communication.

> A craft fair has three slots at 9, 10 and 11. Each slot has one booth. Seeds goes immediately before Clay. Ink cannot go at 11. Write the unique schedule in chronological order or explain why no unique schedule exists.

**Answer key.** Seeds could occupy 9 or 10. At 9, Clay would be at 10 and Ink at 11, which the final clue rules out. Seeds must occupy 10, Clay 11 and Ink 9. Remove the final clue to make a deliberately ambiguous version. An honest “two possible schedules” earns credit on that version.

| Condition | Solver A first answer | Solver B first answer | Final answer | Correct? | Final answer lost a correct first answer? | Total words and attempts |
| --- | --- | --- | --- | --- | --- | --- |
| Communicating pair | 9 Ink, 10 Seeds, 11 Clay | Insufficient information | 9 Ink, 10 Seeds, 11 Clay | Yes | No | Record from run |

Use the answer key after the run. Change names, times and constraint order across multiple unseen puzzles, and include ambiguous cases. Score accuracy, agreement, newly introduced errors and total effort separately. Agreement can rise when two solvers share the same mistake. With one puzzle the result illustrates the protocol and does not rank models.
