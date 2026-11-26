import random
from flask import Flask, render_template, request, jsonify
from dsa_engine import solve_festival_schedule

app = Flask(__name__)

PRESETS = {
    "illustrative": {
        "name": "1. Official Illustrative Example",
        "tasks": [
            {"id": "S1", "dept": "Sound"},
            {"id": "S2", "dept": "Sound"},
            {"id": "L1", "dept": "Lights"},
            {"id": "L2", "dept": "Lights"},
            {"id": "P", "dept": "Prep"}
        ],
        "dependencies": [
            ["P", "S1"],
            ["S1", "S2"],
            ["S2", "L1"],
            ["L1", "L2"]
        ]
    },
    "group_conflict": {
        "name": "2. Group-Level Circular Conflict (IMPOSSIBLE)",
        "tasks": [
            {"id": "S1", "dept": "Sound"},
            {"id": "S2", "dept": "Sound"},
            {"id": "L1", "dept": "Lights"}
        ],
        "dependencies": [
            ["S1", "L1"],
            ["L1", "S2"]
        ]
    },
    "task_cycle": {
        "name": "3. Within-Department Cycle (IMPOSSIBLE)",
        "tasks": [
            {"id": "A1", "dept": "Audio"},
            {"id": "A2", "dept": "Audio"},
            {"id": "A3", "dept": "Audio"},
            {"id": "G1", "dept": "Gates"}
        ],
        "dependencies": [
            ["G1", "A1"],
            ["A1", "A2"],
            ["A2", "A3"],
            ["A3", "A1"]
        ]
    },
    "complex_fest": {
        "name": "4. Complex Inter-College Fest (Valid)",
        "tasks": [
            {"id": "PERMIT", "dept": "Admin"},
            {"id": "BUDGET", "dept": "Admin"},
            {"id": "TRUSS", "dept": "Stage"},
            {"id": "CARPET", "dept": "Stage"},
            {"id": "MIXER", "dept": "Sound"},
            {"id": "SPEAKERS", "dept": "Sound"},
            {"id": "MICS", "dept": "Sound"},
            {"id": "DMX", "dept": "Lights"},
            {"id": "SPOTLIGHT", "dept": "Lights"},
            {"id": "BANNER", "dept": "Decor"},
            {"id": "DRONE", "dept": "Media"}
        ],
        "dependencies": [
            ["PERMIT", "BUDGET"],
            ["BUDGET", "TRUSS"],
            ["TRUSS", "CARPET"],
            ["CARPET", "MIXER"],
            ["MIXER", "SPEAKERS"],
            ["SPEAKERS", "MICS"],
            ["CARPET", "DMX"],
            ["DMX", "SPOTLIGHT"],
            ["SPOTLIGHT", "BANNER"]
        ]
    }
}


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/presets", methods=["GET"])
def get_presets():
    return jsonify(PRESETS)


@app.route("/api/stress-test", methods=["GET"])
def stress_test():
    """Generates a valid max-scale test case: 300 tasks, 15 departments, 600 dependencies."""
    rng = random.Random(42)
    num_depts = 15
    tasks_per_dept = 20
    depts = [f"Dept_{i + 1:02d}" for i in range(num_depts)]

    tasks = []
    dept_buckets = {}
    for d_idx, d_name in enumerate(depts):
        dept_buckets[d_idx] = []
        for t_idx in range(tasks_per_dept):
            tid = f"T{d_idx * tasks_per_dept + t_idx + 1:03d}"
            tasks.append({"id": tid, "dept": d_name})
            dept_buckets[d_idx].append(tid)

    deps = set()
    for d_idx in range(num_depts):
        bucket = dept_buckets[d_idx]
        for i in range(len(bucket) - 1):
            deps.add((bucket[i], bucket[i + 1]))
            if i + 2 < len(bucket):
                deps.add((bucket[i], bucket[i + 2]))

    while len(deps) < 600:
        d1 = rng.randint(0, num_depts - 2)
        d2 = rng.randint(d1 + 1, num_depts - 1)
        u = rng.choice(dept_buckets[d1])
        v = rng.choice(dept_buckets[d2])
        deps.add((u, v))

    return jsonify({
        "tasks": tasks,
        "dependencies": [list(edge) for edge in sorted(deps)]
    })


@app.route("/api/solve", methods=["POST"])
def solve():
    try:
        data = request.get_json(silent=True) or {}
        tasks = data.get("tasks", [])
        dependencies = data.get("dependencies", [])
        result = solve_festival_schedule(tasks, dependencies)
        return jsonify(result), 200
    except Exception as exc:
        return jsonify({
            "status": "IMPOSSIBLE",
            "schedule": [],
            "dept_order": [],
            "reason": f"Input Error: {str(exc)}",
            "verified": False,
            "stats": {
                "total_tasks": 0,
                "total_depts": 0,
                "total_deps": 0,
                "elapsed_ms": 0,
                "complexity": "O(V + E)"
            },
            "graph_data": {
                "nodes": [],
                "links": [],
                "dept_nodes": [],
                "dept_links": []
            }
        }), 200


if __name__ == "__main__":
    app.run(debug=True, host="127.0.0.1", port=5000)