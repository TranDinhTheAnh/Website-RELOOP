import os
import sqlite3
import subprocess
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
SCRIPT = ROOT / "scripts" / "seed_seller_demo.py"


def _demo_env(database_path):
    env = os.environ.copy()
    env["RELOOP_DB_PATH"] = str(database_path)
    env["DATABASE_URL"] = ""
    env["DATABASE_URL_UNPOOLED"] = ""
    env.pop("ADMIN_EMAIL", None)
    env.pop("ADMIN_PASSWORD", None)
    return env


def test_seller_demo_seed_requires_explicit_confirmation(tmp_path):
    database_path = tmp_path / "must-not-exist.db"
    result = subprocess.run(
        [sys.executable, str(SCRIPT)],
        cwd=ROOT,
        env=_demo_env(database_path),
        capture_output=True,
        text=True,
        check=False,
    )
    assert result.returncode == 2
    assert "--confirm-demo-data" in result.stderr
    assert not database_path.exists()


def test_seller_demo_seed_is_repeatable_and_creates_synthetic_scenarios(tmp_path):
    database_path = tmp_path / "seller-demo.db"
    env = _demo_env(database_path)
    first = subprocess.run(
        [sys.executable, str(SCRIPT), "--confirm-demo-data"],
        cwd=ROOT,
        env=env,
        capture_output=True,
        text=True,
        check=False,
    )
    assert first.returncode == 0, first.stderr
    assert "seller-a.demo@reloop.invalid" in first.stdout
    assert "password" not in first.stderr.lower()

    second = subprocess.run(
        [sys.executable, str(SCRIPT), "--confirm-demo-data"],
        cwd=ROOT,
        env=env,
        capture_output=True,
        text=True,
        check=False,
    )
    assert second.returncode == 0, second.stderr
    assert "không đổi mật khẩu hiện có" in second.stdout

    with sqlite3.connect(database_path) as connection:
        seller_count = connection.execute(
            "SELECT COUNT(*) FROM users WHERE id IN ('demo-seller-a', 'demo-seller-b')"
        ).fetchone()[0]
        buyer_count = connection.execute(
            "SELECT COUNT(*) FROM users WHERE id = 'demo-buyer'"
        ).fetchone()[0]
        order_statuses = {
            row[0]
            for row in connection.execute(
                "SELECT order_status FROM orders WHERE id LIKE 'demo-order-%'"
            )
        }
        complaint_count = connection.execute(
            "SELECT COUNT(*) FROM complaints WHERE id = 'demo-refund-complaint'"
        ).fetchone()[0]
        refund_entries = connection.execute(
            """
            SELECT COUNT(*) FROM seller_ledger
            WHERE complaint_id = 'demo-refund-complaint' AND amount_vnd = -50000
            """
        ).fetchone()[0]

    assert seller_count == 2
    assert buyer_count == 1
    assert order_statuses == {
        "pending_confirmation",
        "preparing",
        "shipping",
        "out_for_delivery",
        "completed",
    }
    assert complaint_count == refund_entries == 1
