
from alg import detect_cycle, normalize


def is_valid_cycle(graph, cycle):
    if cycle is None or len(cycle) < 2 or cycle[0] != cycle[-1]:
        return False

    _, adjacency = normalize(graph)

    return all(
        v in adjacency[u]
        for u, v in zip(cycle, cycle[1:])
    )


tests = [
    ({"A": ["B"], "B": ["C"], "C": []}, False),
    ({"A": ["B"], "B": ["C"], "C": ["A"]}, True),
    ({"A": ["B"], "B": ["A"], "C": ["D"], "D": ["C"]}, True),
    ({}, False),
    ({"A": ["A"]}, True),
    ({"A": ["B"]}, False),
    ({"A": ["B"], "B": [], "X": ["Y"], "Y": ["X"]}, True),
    ({"A": ["B"], "B": ["C"], "C": ["D"], "D": ["E"], "E": ["A"]}, True),
]


for graph, expected in tests:
    result = detect_cycle(graph)

    assert (result is not None) == expected, graph

    if result:
        assert is_valid_cycle(graph, result), (graph, result)


print("All", len(tests), "tests passed.")
