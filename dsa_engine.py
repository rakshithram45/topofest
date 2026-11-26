import time


class CustomQueue:
    """Array-based Queue ADT implemented from scratch (Module 2)."""
    def __init__(self):
        self._items = []
        self._front = 0

    def enqueue(self, item):
        self._items.append(item)

    def dequeue(self):
        if self.is_empty():
            raise IndexError("Queue Underflow")
        item = self._items[self._front]
        self._front += 1
        if self._front > 64 and self._front * 2 >= len(self._items):
            self._items = self._items[self._front:]
            self._front = 0
        return item

    def is_empty(self):
        return self._front >= len(self._items)

    def snapshot(self):
        return list(self._items[self._front:])


class DirectedGraph:
    """Adjacency List Directed Graph with Kahn's Topological Sort (Module 5)."""
    def __init__(self, vertices):
        self.vertices = list(dict.fromkeys(vertices))
        self.adj = {v: [] for v in self.vertices}
        self.in_degree = {v: 0 for v in self.vertices}
        self._edge_set = set()

    def add_edge(self, u, v):
        if u not in self.adj or v not in self.adj:
            raise ValueError(f"Unknown node in edge: {u} -> {v}")
        if (u, v) not in self._edge_set:
            self._edge_set.add((u, v))
            self.adj[u].append(v)
            self.in_degree[v] += 1

    def topological_sort(self, label="Graph", trace_out=None):
        in_deg = dict(self.in_degree)
        q = CustomQueue()

        for v in self.vertices:
            if in_deg[v] == 0:
                q.enqueue(v)

        if trace_out is not None:
            trace_out.append(f"[{label}] Init Queue (in-degree 0): {q.snapshot()}")

        order = []
        while not q.is_empty():
            curr = q.dequeue()
            order.append(curr)
            unlocked = []
            for neighbor in self.adj[curr]:
                in_deg[neighbor] -= 1
                if in_deg[neighbor] == 0:
                    q.enqueue(neighbor)
                    unlocked.append(neighbor)
            if trace_out is not None:
                trace_out.append(
                    f"[{label}] Pop '{curr}' -> Unlocked: {unlocked if unlocked else 'None'} | Queue: {q.snapshot()}"
                )

        if len(order) != len(self.vertices):
            blocked = [v for v in self.vertices if in_deg[v] > 0]
            if trace_out is not None:
                trace_out.append(f"[{label}] DEADLOCK! Remaining in-degree > 0: {blocked}")
            return False, [], blocked

        return True, order, []


def verify_schedule(schedule, task_to_dept, dependencies):
    if len(schedule) != len(task_to_dept):
        return False

    pos = {}
    seen_depts = set()
    last_dept = None

    for idx, item in enumerate(schedule):
        tid = item["task"]
        dept = item["dept"]
        if tid in pos:
            return False
        pos[tid] = idx

        if dept != last_dept:
            if dept in seen_depts:
                return False
            seen_depts.add(dept)
            last_dept = dept

    for u, v in dependencies:
        if pos[u] >= pos[v]:
            return False

    return True


def solve_festival_schedule(tasks_data, dependencies):
    start_ns = time.perf_counter_ns()
    trace_steps = []

    if not isinstance(tasks_data, list) or not isinstance(dependencies, list):
        return _error_response("Invalid input format: expected lists of tasks and dependencies.")

    task_to_dept = {}
    dept_tasks = {}

    for raw_task in tasks_data:
        if not isinstance(raw_task, dict):
            continue
        tid = str(raw_task.get("id", "")).strip()
        if not tid:
            continue
        raw_dept = str(raw_task.get("dept", "")).strip()
        dept = raw_dept if raw_dept else f"Solo({tid})"

        if tid in task_to_dept:
            return _error_response(f"Duplicate task ID '{tid}' found. Task IDs must be unique.")

        task_to_dept[tid] = dept
        dept_tasks.setdefault(dept, []).append(tid)

    if not task_to_dept:
        return _error_response("Please add at least one valid task.")

    clean_deps = []
    seen_deps = set()
    for raw_dep in dependencies:
        if not isinstance(raw_dep, (list, tuple)) or len(raw_dep) < 2:
            continue
        u = str(raw_dep[0]).strip()
        v = str(raw_dep[1]).strip()
        if not u or not v:
            continue
        if u not in task_to_dept or v not in task_to_dept:
            return _error_response(f"Dependency '{u} -> {v}' references an unknown task ID.")
        if (u, v) not in seen_deps:
            seen_deps.add((u, v))
            clean_deps.append((u, v))

    dept_graph = DirectedGraph(dept_tasks.keys())
    intra_graphs = {d: DirectedGraph(t_list) for d, t_list in dept_tasks.items()}

    for u, v in clean_deps:
        du, dv = task_to_dept[u], task_to_dept[v]
        if du == dv:
            intra_graphs[du].add_edge(u, v)
        else:
            dept_graph.add_edge(du, dv)

    # Level 1: Department Ordering
    dept_ok, dept_order, blocked_depts = dept_graph.topological_sort("Level-1 Dept Macro-DAG", trace_steps)
    if not dept_ok:
        elapsed_ms = round((time.perf_counter_ns() - start_ns) / 1_000_000, 3)
        return _build_response(
            status="IMPOSSIBLE",
            schedule=[],
            dept_order=[],
            reason=f"IMPOSSIBLE — Department-level circular conflict among: {', '.join(blocked_depts)}.",
            task_to_dept=task_to_dept,
            dept_tasks=dept_tasks,
            dependencies=clean_deps,
            dept_graph=dept_graph,
            conflict_depts=set(blocked_depts),
            conflict_tasks=set(),
            elapsed_ms=elapsed_ms,
            verified=True,
            trace_steps=trace_steps
        )

    # Level 2: Intra-Department Task Ordering
    final_schedule = []
    for dept in dept_order:
        t_ok, t_order, blocked_tasks = intra_graphs[dept].topological_sort(f"Level-2 Dept '{dept}'", trace_steps)
        if not t_ok:
            elapsed_ms = round((time.perf_counter_ns() - start_ns) / 1_000_000, 3)
            return _build_response(
                status="IMPOSSIBLE",
                schedule=[],
                dept_order=[],
                reason=f"IMPOSSIBLE — Circular dependency inside department '{dept}' involving: {', '.join(blocked_tasks)}.",
                task_to_dept=task_to_dept,
                dept_tasks=dept_tasks,
                dependencies=clean_deps,
                dept_graph=dept_graph,
                conflict_depts={dept},
                conflict_tasks=set(blocked_tasks),
                elapsed_ms=elapsed_ms,
                verified=True,
                trace_steps=trace_steps
            )
        for tid in t_order:
            final_schedule.append({"task": tid, "dept": dept})

    is_verified = verify_schedule(final_schedule, task_to_dept, clean_deps)
    elapsed_ms = round((time.perf_counter_ns() - start_ns) / 1_000_000, 3)

    return _build_response(
        status="VALID" if is_verified else "IMPOSSIBLE",
        schedule=final_schedule if is_verified else [],
        dept_order=dept_order if is_verified else [],
        reason="VALID — All task prerequisites and uninterrupted department blocks satisfied."
        if is_verified else "IMPOSSIBLE — Schedule verification failed.",
        task_to_dept=task_to_dept,
        dept_tasks=dept_tasks,
        dependencies=clean_deps,
        dept_graph=dept_graph,
        conflict_depts=set(),
        conflict_tasks=set(),
        elapsed_ms=elapsed_ms,
        verified=is_verified,
        trace_steps=trace_steps
    )


def _error_response(message):
    return {
        "status": "IMPOSSIBLE",
        "schedule": [],
        "dept_order": [],
        "reason": message,
        "verified": True,
        "trace_steps": [f"Validation halted: {message}"],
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
    }


def _build_response(status, schedule, dept_order, reason, task_to_dept, dept_tasks,
                    dependencies, dept_graph, conflict_depts, conflict_tasks,
                    elapsed_ms, verified, trace_steps):
    order_index = {item["task"]: idx + 1 for idx, item in enumerate(schedule)}

    nodes = [
        {
            "id": tid,
            "dept": dept,
            "step": order_index.get(tid, -1),
            "conflict": (tid in conflict_tasks) or (dept in conflict_depts)
        }
        for tid, dept in task_to_dept.items()
    ]

    links = [
        {
            "source": u,
            "target": v,
            "cross_dept": task_to_dept[u] != task_to_dept[v]
        }
        for u, v in dependencies
    ]

    dept_nodes = [
        {
            "id": d,
            "count": len(dept_tasks[d]),
            "tasks": dept_tasks[d],
            "conflict": d in conflict_depts
        }
        for d in dept_tasks
    ]

    dept_links = [
        {"source": u, "target": v}
        for (u, v) in sorted(dept_graph._edge_set)
    ]

    return {
        "status": status,
        "schedule": schedule,
        "dept_order": dept_order,
        "reason": reason,
        "verified": verified,
        "trace_steps": trace_steps[:120],
        "stats": {
            "total_tasks": len(task_to_dept),
            "total_depts": len(dept_tasks),
            "total_deps": len(dependencies),
            "elapsed_ms": elapsed_ms,
            "complexity": f"O(V + E) = O({len(task_to_dept)} + {len(dependencies)})"
        },
        "graph_data": {
            "nodes": nodes,
            "links": links,
            "dept_nodes": dept_nodes,
            "dept_links": dept_links
        }
    }