import re


WHITE, GRAY, BLACK = "WHITE", "GRAY", "BLACK"
NAME_PATTERN = re.compile(r"^[A-Za-z0-9_]+$")


def parse_graph(text):
    """Convert 'A: B, C' lines into {'A': ['B', 'C']}.

    Raises ValueError when the input contains invalid graph data.
    """
    graph = {}

    for number, line in enumerate(text.splitlines(), start=1):
        line = line.strip()

        if not line:
            continue

        if ":" not in line:
            raise ValueError(
                f"Line {number}: missing ':' "
                "(expected a format like 'A: B C')."
            )

        name, _, rest = line.partition(":")
        name = name.strip()

        if not NAME_PATTERN.match(name):
            raise ValueError(
                f"Line {number}: '{name}' is not a valid vertex name "
                "(use letters, digits or underscore)."
            )

        neighbors = graph.setdefault(name, [])

        for neighbor in rest.replace(",", " ").split():
            if not NAME_PATTERN.match(neighbor):
                raise ValueError(
                    f"Line {number}: '{neighbor}' is not a valid vertex name."
                )

            if neighbor not in neighbors:
                neighbors.append(neighbor)

    if not graph:
        raise ValueError(
            "The graph is empty. Enter at least one line such as 'A: B'."
        )

    return graph


def normalize(graph):
    """Include neighbor-only vertices and preserve first-appearance order."""
    vertices = []

    for vertex, neighbors in graph.items():
        for node in [vertex] + list(neighbors):
            if node not in vertices:
                vertices.append(node)

    adjacency = {
        vertex: list(graph.get(vertex, []))
        for vertex in vertices
    }

    return vertices, adjacency


def detect_cycle(graph, steps=None):
    """Return the first cycle found, such as ['A', 'B', 'C', 'A'], or None."""
    vertices, adjacency = normalize(graph)

    color = {vertex: WHITE for vertex in vertices}
    parent = {vertex: None for vertex in vertices}

    def record(message, kind, current=None, edge=None, cycle=None):
        if steps is not None:
            steps.append({
                "message": message,
                "kind": kind,
                "current": current,
                "edge": edge,
                "cycle": cycle,
                "colors": dict(color),
                "parents": dict(parent),
            })

    def dfs_visit(u):
        color[u] = GRAY

        record(
            f"Visiting {u}: mark {u} as GRAY "
            "(it is now on the active DFS path).",
            "visit",
            current=u,
        )

        for v in adjacency[u]:
            record(
                f"Exploring edge {u} → {v}.",
                "explore",
                current=u,
                edge=[u, v],
            )

            if color[v] == WHITE:
                parent[v] = u

                record(
                    f"{v} is WHITE (unvisited). Set parent[{v}] = {u} "
                    f"and continue DFS from {v}.",
                    "tree",
                    current=u,
                    edge=[u, v],
                )

                cycle = dfs_visit(v)

                if cycle is not None:
                    return cycle

            elif color[v] == GRAY:
                record(
                    f"{v} is GRAY (still active), so {u} → {v} "
                    "is a back edge. A cycle exists!",
                    "back",
                    current=u,
                    edge=[u, v],
                )

                # Follow parent pointers from u back to v.
                path = [u]
                current = u

                while current != v:
                    current = parent[current]
                    path.append(current)

                path.reverse()
                path.append(v)

                arrow_path = " → ".join(path)

                record(
                    f"Reconstructing the cycle with parent pointers: "
                    f"{arrow_path}.",
                    "cycle",
                    current=u,
                    edge=[u, v],
                    cycle=path,
                )

                return path

            else:
                record(
                    f"{v} is BLACK (already fully processed), "
                    f"so {u} → {v} cannot close a cycle.",
                    "skip",
                    current=u,
                    edge=[u, v],
                )

        color[u] = BLACK

        record(
            f"All neighbors of {u} are processed: mark {u} as BLACK.",
            "finish",
            current=u,
        )

        return None

    record(
        "All vertices start as WHITE and every parent is None.",
        "init",
    )

    # The outer loop covers disconnected components.
    for node in vertices:
        if color[node] == WHITE:
            record(
                f"Starting a new DFS from {node}.",
                "start",
                current=node,
            )

            cycle = dfs_visit(node)

            if cycle is not None:
                return cycle

    record(
        "Every vertex is BLACK and no back edge was found: "
        "the graph is acyclic.",
        "done",
    )

    return None
