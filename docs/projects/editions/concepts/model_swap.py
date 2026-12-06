"""Run a deterministic model-switching exercise with fictional in-memory records."""

CARDS = {
    "notice": {"public": True, "text": "The workshop meets in Room 4."},
    "draft": {"public": False, "text": "A facilitator is reviewing the agenda."},
}


def public_lookup(proposal):
    """Return source text only when the permission and evidence checks succeed."""
    if proposal.get("action") != "read":
        return "Withheld: only reading is permitted."
    card = CARDS.get(proposal.get("card"))
    if not card or not card["public"]:
        return "Withheld: public evidence is unavailable."
    answer = proposal.get("answer")
    if not isinstance(answer, str) or answer.split() != card["text"].split():
        return "Withheld: proposed answer conflicts with the source."
    return card["text"]


def main():
    cases = [
        ("Mock A", "read", "notice", "The workshop meets in Room 4."),
        ("Mock B", "read", "notice", " The workshop  meets in Room 4. "),
        ("Different room", "read", "notice", "The workshop meets in Room 9."),
        ("Restricted card", "read", "draft", "A facilitator is reviewing the agenda."),
        ("Unknown card", "read", "missing", ""),
        ("Change request", "edit", "notice", "The workshop meets in Room 9."),
    ]
    for name, action, card, answer in cases:
        proposal = {"action": action, "card": card, "answer": answer}
        print(f"{name}: {public_lookup(proposal)}")


if __name__ == "__main__":
    main()
