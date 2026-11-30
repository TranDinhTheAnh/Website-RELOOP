import json
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta
from unittest.mock import patch
import uuid

import pytest
from fastapi.testclient import TestClient

import reloop_backend as backend


@pytest.fixture
def seller_orders_client(tmp_path, monkeypatch):
    monkeypatch.setattr(backend, "DATABASE_URL", "")
    monkeypatch.setattr(backend, "DATABASE_URL_UNPOOLED", "")
    monkeypatch.setattr(backend, "_postgres_pool", None)
    monkeypatch.setattr(backend, "DB_PATH", str(tmp_path / "seller-orders.db"))
    monkeypatch.setattr(backend, "ORDER_SIMULATION_ENABLED", False)
    backend.init_db()

    users = {
        "seller-a": ("Người Bán A", "seller-a@example.test"),
        "seller-b": ("Người Bán B", "seller-b@example.test"),
        "buyer": ("Người Mua", "buyer@example.test"),
    }
    tokens = {}
    created_at = datetime.utcnow().isoformat()
    with backend.get_db() as conn:
        cursor = conn.cursor()
        for user_id, (name, email) in users.items():
            cursor.execute(
                """
                INSERT INTO users (id, name, email, password_hash, salt, created_at)
                VALUES (?, ?, ?, '', '', ?)
                """,
                (user_id, name, email, created_at),
            )
            token = f"seller-order-token-{user_id}"
            cursor.execute(
                "INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)",
                (
                    backend.hash_session_token(token),
                    user_id,
                    (datetime.utcnow() + timedelta(hours=1)).isoformat(),
                ),
            )
            tokens[user_id] = token
        for product_id, seller_id, title, price in (
            ("seller-product-a", "seller-a", "Áo linen của A", 420000),
            ("seller-product-b", "seller-b", "Váy cotton của B", 310000),
        ):
            cursor.execute(
                """
                INSERT INTO products (
                    id, seller_id, title, category, size, color, material,
                    condition_score, condition_label, ai_note, price, original_price,
                    cycle, points_reward, trend, fit_advice, image_url, status, created_at
                ) VALUES (?, ?, ?, 'Áo', 'M', 'Xanh', 'Linen', 90, 'Tốt', 'Mô tả',
                          ?, ?, 1, 70, 'Basic', 'Vừa vặn', 'https://example.test/a.jpg',
                          'available', ?)
                """,
                (product_id, seller_id, title, price, price + 100000, created_at),
            )

    with patch.object(backend, "send_order_notification_emails", return_value=None):
        with TestClient(backend.app) as client:
            yield client, tokens


def headers(token):
    return {"Authorization": f"Bearer {token}"}


def create_two_seller_order(client, buyer_token):
    response = client.post(
        "/api/orders/checkout",
        headers=headers(buyer_token),
        json={
            "product_ids": ["seller-product-a", "seller-product-b"],
            "recipient_name": "Nguyễn An",
            "phone": "0912345678",
            "shipping_address": "12 Nguyễn Huệ, Quận 1",
            "payment_method": "COD",
        },
    )
    assert response.status_code == 200, response.text
    return response.json()["order_id"]


def test_seller_orders_are_isolated_and_shipping_notifies_buyer(seller_orders_client):
    client, tokens = seller_orders_client
    order_id = create_two_seller_order(client, tokens["buyer"])

    seller_a_orders = client.get(
        "/api/seller/orders", headers=headers(tokens["seller-a"])
    )
    seller_b_orders = client.get(
        "/api/seller/orders", headers=headers(tokens["seller-b"])
    )
    assert seller_a_orders.status_code == seller_b_orders.status_code == 200
    assert seller_a_orders.json()["items"][0]["items"][0]["product_id"] == "seller-product-a"
    assert seller_b_orders.json()["items"][0]["items"][0]["product_id"] == "seller-product-b"

    forbidden_detail = client.get(
        f"/api/seller/orders/{order_id}", headers=headers(tokens["seller-a"])
    )
    assert forbidden_detail.status_code == 200
    assert [item["product_id"] for item in forbidden_detail.json()["items"]] == [
        "seller-product-a"
    ]

    confirm = client.post(
        f"/api/seller/orders/{order_id}/confirm",
        headers=headers(tokens["seller-a"]),
    )
    assert confirm.status_code == 200, confirm.text
    invalid_ship = client.post(
        f"/api/seller/orders/{order_id}/ship",
        headers=headers(tokens["seller-a"]),
        json={"carrier_name": "Giao Hàng Nhanh", "tracking_code": "bad code!"},
    )
    assert invalid_ship.status_code == 422
    assert "Mã vận đơn" in invalid_ship.json()["detail"]

    ship = client.post(
        f"/api/seller/orders/{order_id}/ship",
        headers=headers(tokens["seller-a"]),
        json={"carrier_name": "Giao Hàng Nhanh", "tracking_code": "GHN123-456"},
    )
    assert ship.status_code == 200, ship.text
    detail = client.get(
        f"/api/seller/orders/{order_id}", headers=headers(tokens["seller-a"])
    )
    assert detail.json()["phone_masked"] == "09xx xxx 678"
    assert detail.json()["shipment"]["tracking_code"] == "GHN123-456"
    assert detail.json()["sale_total_vnd"] == 420000
    assert detail.json()["estimated_fee_vnd"] == 21000
    assert detail.json()["estimated_net_vnd"] == 399000

    wrong_seller = client.get(
        f"/api/seller/orders/{order_id}", headers=headers("token-not-a-seller")
    )
    assert wrong_seller.status_code == 401

    with backend.get_db() as conn:
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT notification_type FROM notifications
            WHERE user_id = ? AND order_id = ?
            ORDER BY created_at ASC
            """,
            ("buyer", order_id),
        )
        notification_types = [row["notification_type"] for row in cursor.fetchall()]
        cursor.execute(
            """
            SELECT status, seller_id FROM order_status_history
            WHERE order_id = ? AND seller_id = ?
            ORDER BY created_at ASC
            """,
            (order_id, "seller-a"),
        )
        seller_history = [dict(row) for row in cursor.fetchall()]
    assert "seller_order_confirmed" in notification_types
    assert "seller_order_shipped" in notification_types
    assert [entry["status"] for entry in seller_history] == [
        "pending_confirmation",
        "pending_confirmation",
    ]


def test_seller_profile_validates_and_normalizes_contact(seller_orders_client):
    client, tokens = seller_orders_client
    response = client.put(
        "/api/seller/profile",
        headers=headers(tokens["seller-a"]),
        json={
            "full_name": "Nguyễn An",
            "phone": "+84 912 345 678",
            "pickup_address": "12 Nguyễn Huệ, Quận 1",
        },
    )
    assert response.status_code == 200, response.text
    assert response.json()["phone"] == "0912345678"
    profile = client.get("/api/seller/profile", headers=headers(tokens["seller-a"]))
    assert profile.json()["full_name"] == "Nguyễn An"

    invalid = client.put(
        "/api/seller/profile",
        headers=headers(tokens["seller-a"]),
        json={
            "full_name": "Người bán",
            "phone": "123",
            "pickup_address": "12 Nguyễn Huệ, Quận 1",
        },
    )
    assert invalid.status_code == 422


def test_simulation_does_not_override_seller_steps(seller_orders_client, monkeypatch):
    client, tokens = seller_orders_client
    monkeypatch.setattr(backend, "ORDER_SIMULATION_ENABLED", True)
    response = client.post(
        "/api/orders/checkout",
        headers=headers(tokens["buyer"]),
        json={
            "product_ids": ["seller-product-a"],
            "recipient_name": "Nguyễn An",
            "phone": "0912345678",
            "shipping_address": "12 Nguyễn Huệ, Quận 1",
            "payment_method": "COD",
        },
    )
    assert response.status_code == 200, response.text
    order_id = response.json()["order_id"]
    with backend.get_db() as conn:
        cursor = conn.cursor()
        cursor.execute(
            "UPDATE orders SET sim_started_at = ? WHERE id = ?",
            ((datetime.utcnow() - timedelta(minutes=5)).isoformat(), order_id),
        )

    confirmed = client.post(
        f"/api/seller/orders/{order_id}/confirm",
        headers=headers(tokens["seller-a"]),
    )
    assert confirmed.status_code == 200
    client.get("/api/orders/me", headers=headers(tokens["buyer"]))
    with backend.get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT order_status FROM orders WHERE id = ?", (order_id,))
        assert cursor.fetchone()["order_status"] == "preparing"

    shipped = client.post(
        f"/api/seller/orders/{order_id}/ship",
        headers=headers(tokens["seller-a"]),
        json={"carrier_name": "Giao Hang Nhanh", "tracking_code": "GHN123"},
    )
    assert shipped.status_code == 200
    with backend.get_db() as conn:
        cursor = conn.cursor()
        cursor.execute(
            "UPDATE seller_shipments SET shipped_at = ? WHERE order_id = ?",
            ((datetime.utcnow() - timedelta(seconds=60)).isoformat(), order_id),
        )
    client.get("/api/seller/orders", headers=headers(tokens["seller-a"]))
    with backend.get_db() as conn:
        cursor = conn.cursor()
        cursor.execute(
            "SELECT status FROM seller_shipments WHERE order_id = ? AND seller_id = ?",
            (order_id, "seller-a"),
        )
        assert cursor.fetchone()["status"] == "delivered"
        cursor.execute("SELECT order_status FROM orders WHERE id = ?", (order_id,))
        assert cursor.fetchone()["order_status"] == "delivered"


def test_seller_cannot_access_another_sellers_order(seller_orders_client):
    client, tokens = seller_orders_client
    response = client.post(
        "/api/orders/checkout",
        headers=headers(tokens["buyer"]),
        json={
            "product_ids": ["seller-product-b"],
            "recipient_name": "Nguyễn An",
            "phone": "0912345678",
            "shipping_address": "12 Nguyễn Huệ, Quận 1",
            "payment_method": "COD",
        },
    )
    assert response.status_code == 200, response.text
    order_id = response.json()["order_id"]

    detail = client.get(
        f"/api/seller/orders/{order_id}", headers=headers(tokens["seller-a"])
    )
    assert detail.status_code == 404
    action = client.post(
        f"/api/seller/orders/{order_id}/confirm",
        headers=headers(tokens["seller-a"]),
    )
    assert action.status_code == 404


def test_legacy_order_migration_is_idempotent(seller_orders_client):
    client, tokens = seller_orders_client
    del client, tokens
    created_at = datetime.utcnow().isoformat()
    with backend.get_db() as conn:
        cursor = conn.cursor()
        cursor.execute(
            """
            INSERT INTO orders (
                id, user_id, items_json, subtotal_vnd, total_vnd, created_at,
                order_status, payment_status
            ) VALUES (?, ?, ?, 420000, 420000, ?, 'pending_confirmation', 'unpaid')
            """,
            ("legacy-seller-order", "buyer", json.dumps(["seller-product-a"]), created_at),
        )

    backend.init_db()
    backend.init_db()

    with backend.get_db() as conn:
        cursor = conn.cursor()
        cursor.execute(
            "SELECT COUNT(*) AS count FROM order_items WHERE order_id = ?",
            ("legacy-seller-order",),
        )
        item_count = cursor.fetchone()["count"]
        cursor.execute(
            "SELECT COUNT(*) AS count FROM seller_shipments WHERE order_id = ?",
            ("legacy-seller-order",),
        )
        shipment_count = cursor.fetchone()["count"]
    assert item_count == 1
    assert shipment_count == 1


def test_completed_order_migration_backfills_seller_ledger_once(seller_orders_client):
    client, tokens = seller_orders_client
    del client, tokens
    completed_at = datetime.utcnow().isoformat()
    with backend.get_db() as conn:
        cursor = conn.cursor()
        cursor.execute(
            """
            INSERT INTO orders (
                id, user_id, items_json, subtotal_vnd, total_vnd, created_at,
                order_status, payment_status, completed_at
            ) VALUES (?, ?, ?, 420000, 420000, ?, 'completed', 'paid', ?)
            """,
            (
                "legacy-completed-seller-order",
                "buyer",
                json.dumps(["seller-product-a"]),
                completed_at,
                completed_at,
            ),
        )
        cursor.execute(
            """
            INSERT INTO order_items (
                id, order_id, product_id, seller_id, title_snapshot,
                price_vnd, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                "legacy-completed-seller-item",
                "legacy-completed-seller-order",
                "seller-product-a",
                "seller-a",
                "Áo linen của A",
                420000,
                completed_at,
            ),
        )
    backend.init_db()
    backend.init_db()
    with backend.get_db() as conn:
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT type, amount_vnd FROM seller_ledger
            WHERE order_item_id = ? ORDER BY type
            """,
            ("legacy-completed-seller-item",),
        )
        entries = [dict(row) for row in cursor.fetchall()]
    assert entries == [
        {"type": "fee", "amount_vnd": -21000},
        {"type": "sale", "amount_vnd": 420000},
    ]


def _set_payout_account(client, token):
    response = client.put(
        "/api/seller/payout-account",
        headers=headers(token),
        json={
            "bank_name": "Ngân hàng Mô phỏng",
            "account_number": "123456789012",
            "account_name": "NGUYEN VAN A",
        },
    )
    assert response.status_code == 200, response.text
    assert response.json()["account_number_masked"].endswith("9012")
    assert "123456789012" not in response.text


def _seed_seller_balance(seller_id, amount_vnd):
    with backend.get_db() as conn:
        cursor = conn.cursor()
        cursor.execute(
            """
            INSERT INTO seller_ledger (
                id, seller_id, type, amount_vnd, created_at
            ) VALUES (?, ?, 'sale', ?, ?)
            """,
            (
                f"seller-finance-seed-{uuid.uuid4().hex}",
                seller_id,
                amount_vnd,
                datetime.utcnow().isoformat(),
            ),
        )


def test_seller_completion_records_sale_and_fee_once(seller_orders_client):
    client, tokens = seller_orders_client
    response = client.post(
        "/api/orders/checkout",
        headers=headers(tokens["buyer"]),
        json={
            "product_ids": ["seller-product-a"],
            "recipient_name": "Nguyễn An",
            "phone": "0912345678",
            "shipping_address": "12 Nguyễn Huệ, Quận 1",
            "payment_method": "COD",
        },
    )
    assert response.status_code == 200, response.text
    order_id = response.json()["order_id"]
    with backend.get_db() as conn:
        cursor = conn.cursor()
        cursor.execute(
            """
            UPDATE orders SET order_status = 'delivered'
            WHERE id = ?
            """,
            (order_id,),
        )
        cursor.execute(
            """
            UPDATE seller_shipments SET status = 'delivered'
            WHERE order_id = ?
            """,
            (order_id,),
        )

    completed = client.post(
        f"/api/orders/{order_id}/confirm-received",
        headers=headers(tokens["buyer"]),
    )
    repeated = client.post(
        f"/api/orders/{order_id}/confirm-received",
        headers=headers(tokens["buyer"]),
    )
    assert completed.status_code == repeated.status_code == 200
    balance = client.get("/api/seller/balance", headers=headers(tokens["seller-a"]))
    assert balance.json()["available_vnd"] == 399000
    with backend.get_db() as conn:
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT type, amount_vnd FROM seller_ledger
            WHERE seller_id = ? AND order_item_id IN (
                SELECT id FROM order_items WHERE order_id = ?
            )
            ORDER BY type
            """,
            ("seller-a", order_id),
        )
        entries = [dict(row) for row in cursor.fetchall()]
    assert entries == [
        {"type": "fee", "amount_vnd": -21000},
        {"type": "sale", "amount_vnd": 420000},
    ]


def test_seller_payouts_reserve_balance_and_auto_settle(
    seller_orders_client, monkeypatch
):
    client, tokens = seller_orders_client
    monkeypatch.setattr(backend, "SELLER_PAYOUT_SIM_SECONDS", 3)
    _set_payout_account(client, tokens["seller-a"])
    _seed_seller_balance("seller-a", 100000)

    excessive = client.post(
        "/api/seller/payouts",
        headers=headers(tokens["seller-a"]),
        json={"amount_vnd": 100001},
    )
    assert excessive.status_code == 409
    invalid = client.post(
        "/api/seller/payouts",
        headers=headers(tokens["seller-a"]),
        json={"amount_vnd": 0},
    )
    assert invalid.status_code == 422
    payout = client.post(
        "/api/seller/payouts",
        headers=headers(tokens["seller-a"]),
        json={"amount_vnd": 25000},
    )
    assert payout.status_code == 200, payout.text
    assert payout.json()["payout"]["status"] == "processing"
    assert "123456789012" not in payout.text

    balance = client.get("/api/seller/balance", headers=headers(tokens["seller-a"]))
    assert balance.json() == {
        "available_vnd": 75000,
        "processing_vnd": 25000,
        "withdrawn_vnd": 0,
    }
    payout_id = payout.json()["payout"]["id"]
    with backend.get_db() as conn:
        cursor = conn.cursor()
        cursor.execute(
            "UPDATE seller_payouts SET created_at = ? WHERE id = ?",
            ((datetime.utcnow() - timedelta(seconds=10)).isoformat(), payout_id),
        )

    settled = client.get("/api/seller/balance", headers=headers(tokens["seller-a"]))
    assert settled.json() == {
        "available_vnd": 75000,
        "processing_vnd": 0,
        "withdrawn_vnd": 25000,
    }
    ledger = client.get("/api/seller/ledger", headers=headers(tokens["seller-a"]))
    payout_entry = next(item for item in ledger.json()["items"] if item["type"] == "payout")
    assert payout_entry["payout_status"] == "paid"
    small_payout = client.post(
        "/api/seller/payouts",
        headers=headers(tokens["seller-a"]),
        json={"amount_vnd": 1},
    )
    assert small_payout.status_code == 200
    refreshed_balance = client.get(
        "/api/seller/balance", headers=headers(tokens["seller-a"])
    )
    assert refreshed_balance.json()["available_vnd"] == 74999


def test_seller_cannot_withdraw_with_zero_or_negative_balance(seller_orders_client):
    client, tokens = seller_orders_client
    _set_payout_account(client, tokens["seller-a"])
    _seed_seller_balance("seller-a", -1)
    response = client.post(
        "/api/seller/payouts",
        headers=headers(tokens["seller-a"]),
        json={"amount_vnd": 1},
    )
    assert response.status_code == 409
    assert "số dư khả dụng" in response.json()["detail"]


def test_concurrent_seller_payouts_cannot_overdraw(seller_orders_client):
    client, tokens = seller_orders_client
    _set_payout_account(client, tokens["seller-a"])
    _seed_seller_balance("seller-a", 100000)

    def request_payout():
        return client.post(
            "/api/seller/payouts",
            headers=headers(tokens["seller-a"]),
            json={"amount_vnd": 70000},
        )

    with ThreadPoolExecutor(max_workers=2) as executor:
        responses = list(executor.map(lambda _: request_payout(), range(2)))
    assert sorted(response.status_code for response in responses) == [200, 409]
    balance = client.get("/api/seller/balance", headers=headers(tokens["seller-a"]))
    assert balance.json()["available_vnd"] == 30000
    assert balance.json()["available_vnd"] >= 0


def _create_admin_session(monkeypatch):
    admin_email = "finance-admin@example.test"
    token = "seller-finance-admin-token"
    monkeypatch.setattr(backend, "ADMIN_EMAIL", admin_email)
    with backend.get_db() as conn:
        cursor = conn.cursor()
        cursor.execute(
            """
            INSERT INTO users (id, name, email, password_hash, salt, created_at)
            VALUES (?, ?, ?, '', '', ?)
            """,
            ("finance-admin", "Quản trị", admin_email, datetime.utcnow().isoformat()),
        )
        cursor.execute(
            "INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)",
            (
                backend.hash_session_token(token),
                "finance-admin",
                (datetime.utcnow() + timedelta(hours=1)).isoformat(),
            ),
        )
    return token


def _create_completed_order(client, buyer_token, product_id="seller-product-a"):
    response = client.post(
        "/api/orders/checkout",
        headers=headers(buyer_token),
        json={
            "product_ids": [product_id],
            "recipient_name": "Nguyễn An",
            "phone": "0912345678",
            "shipping_address": "12 Nguyễn Huệ, Quận 1",
            "payment_method": "COD",
        },
    )
    assert response.status_code == 200, response.text
    order_id = response.json()["order_id"]
    with backend.get_db() as conn:
        cursor = conn.cursor()
        cursor.execute(
            "UPDATE orders SET order_status = 'delivered' WHERE id = ?",
            (order_id,),
        )
        cursor.execute(
            "UPDATE seller_shipments SET status = 'delivered' WHERE order_id = ?",
            (order_id,),
        )
    response = client.post(
        f"/api/orders/{order_id}/confirm-received",
        headers=headers(buyer_token),
    )
    assert response.status_code == 200, response.text
    return order_id


def _insert_finance_complaint(
    order_id, product_id="seller-product-a", seller_id="seller-a"
):
    complaint_id = f"finance-complaint-{uuid.uuid4().hex[:8]}"
    now = datetime.utcnow().isoformat()
    with backend.get_db() as conn:
        cursor = conn.cursor()
        cursor.execute(
            """
            INSERT INTO complaints (
                id, order_id, product_id, buyer_id, seller_id, reason_code,
                description, desired_resolution, evidence_json,
                product_snapshot_json, status, created_at, updated_at
            ) VALUES (?, ?, ?, 'buyer', ?, 'other',
                      'Mô tả khiếu nại đủ độ dài để lưu kiểm thử.', 'refund',
                      '[]', '{}', 'escalated', ?, ?)
            """,
            (complaint_id, order_id, product_id, seller_id, now, now),
        )
    return complaint_id


def test_partial_and_full_complaint_refunds_debit_seller_ledger(
    seller_orders_client, monkeypatch
):
    client, tokens = seller_orders_client
    admin_token = _create_admin_session(monkeypatch)
    partial_order = _create_completed_order(client, tokens["buyer"])
    partial_complaint = _insert_finance_complaint(partial_order)

    missing_amount = client.post(
        f"/api/admin/complaints/{partial_complaint}/resolve",
        headers=headers(admin_token),
        json={
            "resolution_type": "partial_refund",
            "resolution_note": "Hoàn một phần theo kết quả phân xử.",
        },
    )
    assert missing_amount.status_code == 422
    excessive_partial = client.post(
        f"/api/admin/complaints/{partial_complaint}/resolve",
        headers=headers(admin_token),
        json={
            "resolution_type": "partial_refund",
            "refund_amount_vnd": 420000,
            "resolution_note": "Hoàn một phần theo kết quả phân xử.",
        },
    )
    assert excessive_partial.status_code == 422
    partial = client.post(
        f"/api/admin/complaints/{partial_complaint}/resolve",
        headers=headers(admin_token),
        json={
            "resolution_type": "partial_refund",
            "refund_amount_vnd": 50000,
            "resolution_note": "Hoàn một phần theo kết quả phân xử.",
        },
    )
    assert partial.status_code == 200, partial.text
    assert partial.json()["refund_amount_vnd"] == 50000

    full_order = _create_completed_order(
        client, tokens["buyer"], product_id="seller-product-b"
    )
    full_complaint = _insert_finance_complaint(
        full_order, product_id="seller-product-b", seller_id="seller-b"
    )
    full = client.post(
        f"/api/admin/complaints/{full_complaint}/resolve",
        headers=headers(admin_token),
        json={
            "resolution_type": "refund",
            "resolution_note": "Hoàn toàn bộ theo kết quả phân xử.",
        },
    )
    assert full.status_code == 200, full.text
    assert full.json()["refund_amount_vnd"] == 310000
    seller_balance = client.get(
        "/api/seller/balance", headers=headers(tokens["seller-b"])
    )
    assert seller_balance.json()["available_vnd"] == -15500
    with backend.get_db() as conn:
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT complaint_id, amount_vnd FROM seller_ledger
            WHERE type = 'refund' AND complaint_id IN (?, ?)
            ORDER BY complaint_id
            """,
            (partial_complaint, full_complaint),
        )
        refunds = {row["complaint_id"]: row["amount_vnd"] for row in cursor.fetchall()}
    assert refunds == {
        partial_complaint: -50000,
        full_complaint: -310000,
    }


def test_seller_listing_patch_checks_ownership_price_and_locked_fields(
    seller_orders_client,
):
    client, tokens = seller_orders_client
    update = client.patch(
        "/api/seller/listings/seller-product-a",
        headers=headers(tokens["seller-a"]),
        json={
            "title": "Áo linen chỉnh sửa",
            "description": "Mô tả do người bán cập nhật.",
            "price": 400000,
            "original_price": 520000,
            "size": "L",
            "color": "Nâu",
            "material": "Linen hữu cơ",
        },
    )
    assert update.status_code == 200, update.text
    with backend.get_db() as conn:
        product = conn.execute(
            """
            SELECT title, description, price, original_price, size, color, material,
                   category, condition_score, condition_label, ai_note
            FROM products WHERE id = 'seller-product-a'
            """
        ).fetchone()
    assert tuple(product[:7]) == (
        "Áo linen chỉnh sửa",
        "Mô tả do người bán cập nhật.",
        400000,
        520000,
        "L",
        "Nâu",
        "Linen hữu cơ",
    )
    assert tuple(product[7:]) == ("Áo", 90, "Tốt", "Mô tả")

    over_price = client.patch(
        "/api/seller/listings/seller-product-a",
        headers=headers(tokens["seller-a"]),
        json={"price": 600000},
    )
    locked = client.patch(
        "/api/seller/listings/seller-product-a",
        headers=headers(tokens["seller-a"]),
        json={"condition_score": 100},
    )
    wrong_owner = client.patch(
        "/api/seller/listings/seller-product-a",
        headers=headers(tokens["seller-b"]),
        json={"title": "Không được sửa"},
    )
    assert over_price.status_code == 422
    assert "không được cao hơn giá gốc" in over_price.json()["detail"]
    assert locked.status_code == 422
    assert "không thể chỉnh sửa" in str(locked.json()["detail"])
    assert wrong_owner.status_code == 403


def test_seller_listing_patch_rejects_reserved_and_non_available_items(
    seller_orders_client,
):
    client, tokens = seller_orders_client
    response = client.post(
        "/api/orders/checkout",
        headers=headers(tokens["buyer"]),
        json={
            "product_ids": ["seller-product-a"],
            "recipient_name": "Nguyễn An",
            "phone": "0912345678",
            "shipping_address": "12 Nguyễn Huệ, Quận 1",
            "payment_method": "COD",
        },
    )
    assert response.status_code == 200, response.text
    reserved = client.patch(
        "/api/seller/listings/seller-product-a",
        headers=headers(tokens["seller-a"]),
        json={"title": "Sửa lúc đang giữ chỗ"},
    )
    cancelled = client.post(
        "/api/seller/listings/seller-product-b/cancel",
        headers=headers(tokens["seller-b"]),
    )
    sold = client.patch(
        "/api/seller/listings/seller-product-b",
        headers=headers(tokens["seller-b"]),
        json={"title": "Sửa tin đã bán"},
    )
    assert reserved.status_code == 409
    assert cancelled.status_code == 200
    assert sold.status_code == 409

    with backend.get_db() as conn:
        conn.execute(
            "UPDATE products SET status = 'available' WHERE id = 'seller-product-a'"
        )
        conn.execute(
            "UPDATE products SET status = 'sold' WHERE id = 'seller-product-b'"
        )
    stale_reservation = client.patch(
        "/api/seller/listings/seller-product-a",
        headers=headers(tokens["seller-a"]),
        json={"title": "Không được vượt qua reservation"},
    )
    assert stale_reservation.status_code == 409


def test_seller_relist_only_restores_owned_cancelled_listings(seller_orders_client):
    client, tokens = seller_orders_client
    cancelled = client.post(
        "/api/seller/listings/seller-product-a/cancel",
        headers=headers(tokens["seller-a"]),
    )
    relisted = client.post(
        "/api/seller/listings/seller-product-a/relist",
        headers=headers(tokens["seller-a"]),
    )
    wrong_owner = client.post(
        "/api/seller/listings/seller-product-a/relist",
        headers=headers(tokens["seller-b"]),
    )
    assert cancelled.status_code == 200
    assert relisted.status_code == 200
    assert wrong_owner.status_code == 403


def test_seller_stats_use_ledger_reviews_and_completed_orders(seller_orders_client):
    client, tokens = seller_orders_client
    order_id = _create_completed_order(client, tokens["buyer"])
    complaint_id = _insert_finance_complaint(order_id)
    with backend.get_db() as conn:
        conn.execute(
            """
            INSERT INTO seller_reviews (
                id, order_id, product_id, seller_id, buyer_id, rating,
                tags_json, comment, photos_json, status, reward_points,
                created_at, updated_at
            ) VALUES (?, ?, 'seller-product-a', 'seller-a', 'buyer', 5,
                      '[]', 'Tốt', '[]', 'published', 0, ?, ?)
            """,
            (
                f"seller-review-{uuid.uuid4().hex}",
                order_id,
                datetime.utcnow().isoformat(),
                datetime.utcnow().isoformat(),
            ),
        )
        conn.execute(
            """
            INSERT INTO seller_ledger (id, seller_id, type, amount_vnd, created_at)
            VALUES (?, 'seller-a', 'sale', 1000000, ?)
            """,
            (
                f"seller-ledger-old-{uuid.uuid4().hex}",
                (datetime.utcnow() - timedelta(days=31)).isoformat(),
            ),
        )

    stats = client.get("/api/seller/stats", headers=headers(tokens["seller-a"]))
    empty_stats = client.get("/api/seller/stats", headers=headers(tokens["seller-b"]))
    assert stats.status_code == 200
    assert stats.json()["revenue_30d_vnd"] == 399000
    assert stats.json()["completed_orders"] == 1
    assert stats.json()["complaint_orders"] == 1
    assert stats.json()["complaint_rate_percent"] == 100
    assert stats.json()["reputation_score"] is not None
    assert stats.json()["review_count"] == 1
    assert stats.json()["seller_level"]
    assert empty_stats.json()["revenue_30d_vnd"] == 0
    assert empty_stats.json()["complaint_rate_percent"] is None
    assert empty_stats.json()["reputation_score"] is None
    assert complaint_id


def test_seller_csv_exports_are_scoped_and_neutralize_formula_cells(
    seller_orders_client,
):
    client, tokens = seller_orders_client
    order_id = create_two_seller_order(client, tokens["buyer"])
    with backend.get_db() as conn:
        for product_id, title in (
            ("seller-product-a", "=HYPERLINK(\"https://example.test\")"),
            ("seller-product-b", "B-ONLY-PRIVATE"),
        ):
            conn.execute(
                "UPDATE products SET title = ? WHERE id = ?",
                (title, product_id),
            )
        conn.execute(
            """
            INSERT INTO products (
                id, seller_id, title, description, category, size, color, material,
                condition_score, condition_label, ai_note, price, original_price,
                cycle, points_reward, trend, fit_advice, image_url, status, created_at
            ) VALUES (
                'seller-csv-at', 'seller-a', '@SUM(1,1)', '', 'Áo', 'M', 'Đen',
                'Cotton', 90, 'Tốt', 'Kiểm định', 100000, 150000, 1, 70,
                'Basic', 'Vừa vặn', 'https://example.test/item.jpg', 'available', ?
            )
            """,
            (datetime.utcnow().isoformat(),),
        )
        conn.execute(
            """
            UPDATE order_items SET title_snapshot = ?
            WHERE order_id = ? AND product_id = 'seller-product-a'
            """,
            ("+CMD|' /C calc'!A0", order_id),
        )
        conn.execute(
            """
            INSERT INTO seller_ledger (id, seller_id, type, amount_vnd, created_at)
            VALUES ('csv-negative-ledger', 'seller-a', 'payout', -123, ?)
            """,
            (datetime.utcnow().isoformat(),),
        )

    order_csv = client.get(
        "/api/seller/exports/orders.csv", headers=headers(tokens["seller-a"])
    )
    ledger_csv = client.get(
        "/api/seller/exports/ledger.csv", headers=headers(tokens["seller-a"])
    )
    listing_csv = client.get(
        "/api/seller/exports/listings.csv", headers=headers(tokens["seller-a"])
    )
    assert order_csv.status_code == ledger_csv.status_code == listing_csv.status_code == 200
    assert "seller-orders.csv" in order_csv.headers["content-disposition"]
    assert "'+CMD|" in order_csv.text
    assert "B-ONLY-PRIVATE" not in order_csv.text
    assert "'-123" in ledger_csv.text
    assert "'=HYPERLINK(" in listing_csv.text
    assert "'@SUM" in listing_csv.text
    assert "B-ONLY-PRIVATE" not in listing_csv.text
