# /// script
# requires-python = ">=3.12"
# dependencies = ["networkx==3.7"]
# ///
"""Ask which places a message from A can still reach after D closes."""

import networkx as nx


def destinations(graph: nx.DiGraph, start: str) -> list[str]:
    return sorted(nx.descendants(graph, start))


def main() -> None:
    # Match the one-way links in the public Knot Laboratory.
    network = nx.DiGraph([("A", "B"), ("A", "C"), ("B", "D"), ("C", "D"), ("D", "E")])
    print("Start with all five places open.")
    print("A can reach:", ", ".join(destinations(network, "A")))

    closed = network.copy()
    closed.remove_node("D")
    print("Close D. A can reach:", ", ".join(destinations(closed, "A")))

    # Compare two possible directions for the same connection.
    for start, end in [("C", "E"), ("E", "C")]:
        detour = closed.copy()
        detour.add_edge(start, end)
        print(f"Add {start} → {end}. A can reach:", ", ".join(destinations(detour, "A")))


if __name__ == "__main__":
    main()
