from flask import Flask, jsonify, render_template, request

from alg import detect_cycle, normalize, parse_graph

app = Flask(__name__)


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/run", methods=["POST"])
def run():
    data = request.get_json(silent=True) or {}
    try:
        graph = parse_graph(data.get("graph", ""))
    except ValueError as error:
        return jsonify({"error": str(error)}), 400

    steps = []
    cycle = detect_cycle(graph, steps)
    vertices, adjacency = normalize(graph)
    edges = [[u, v] for u in vertices for v in adjacency[u]]

    return jsonify({
        "cycle_found": cycle is not None,
        "cycle": cycle,
        "vertices": vertices,
        "edges": edges,
        "steps": steps,
    })


if __name__ == "__main__":
    app.run(debug=True)
