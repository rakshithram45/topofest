from dsa_engine import solve_festival_schedule


def run_all_tests():
    # Test 1: Official Illustrative Example
    res1 = solve_festival_schedule(
        [
            {"id": "S1", "dept": "Sound"},
            {"id": "S2", "dept": "Sound"},
            {"id": "L1", "dept": "Lights"},
            {"id": "L2", "dept": "Lights"},
            {"id": "P", "dept": "Prep"},
        ],
        [["P", "S1"], ["S1", "S2"], ["S2", "L1"], ["L1", "L2"]],
    )
    assert res1["status"] == "VALID" and res1["verified"]
    assert [x["task"] for x in res1["schedule"]] == ["P", "S1", "S2", "L1", "L2"]

    # Test 2: Group-level circular conflict without direct task cycle
    res2 = solve_festival_schedule(
        [
            {"id": "S1", "dept": "Sound"},
            {"id": "S2", "dept": "Sound"},
            {"id": "L1", "dept": "Lights"},
        ],
        [["S1", "L1"], ["L1", "S2"]],
    )
    assert res2["status"] == "IMPOSSIBLE"

    # Test 3: Direct within-department cycle
    res3 = solve_festival_schedule(
        [{"id": "T1", "dept": "D1"}, {"id": "T2", "dept": "D1"}],
        [["T1", "T2"], ["T2", "T1"]],
    )
    assert res3["status"] == "IMPOSSIBLE"

    # Test 4: Self-loop dependency
    res4 = solve_festival_schedule(
        [{"id": "T1", "dept": "D1"}],
        [["T1", "T1"]],
    )
    assert res4["status"] == "IMPOSSIBLE"

    # Test 5: Independent tasks & single-task departments (0 dependencies)
    res5 = solve_festival_schedule(
        [{"id": "A", "dept": "D1"}, {"id": "B", "dept": ""}],
        [],
    )
    assert res5["status"] == "VALID" and res5["verified"]
    assert len(res5["schedule"]) == 2

    print("ALL 5 UNIT TESTS PASSED SUCCESSFULLY!")


if __name__ == "__main__":
    run_all_tests()