import json
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta

import pytest
from fastapi.testclient import TestClient

import reloop_backend as backend


@pytest.fixture
def review_client(tmp_path, monkeypatch):
    monkeypatch.setattr(backend, "DATABASE_URL", "")
    monkeypatch.setattr(backend, "DATABASE_URL_UNPOOLED", "")
    monkeypatch.setattr(backend, "_postgres_pool", None)
    monkeypatch.setattr(backend, "DB_PATH", str(tmp_path / "reviews-test.db"))
    backend._review_rate_limit_events.clear()
    backend._seller_profile_cache.clear()
    backend._review_summary_cache.clear()
    backend.init_db()
    tokens = {}
    with backend.get_db() as conn:
        cursor = conn.cursor()
        for user_id, name in (
            ("review-buyer", "Hà Nguyễn"),
            ("review-seller", "Người Bán"),
            ("review-reporter-1", "Người Báo Một"),
            ("review-reporter-2", "Người Báo Hai"),
            ("review-admin", "Quản Trị"),
        ):
            cursor.execute(
                """
                INSERT INTO users (
                    id, name, email, password_hash, salt, green_points,
                    co2_saved, water_saved, donated_vnd, created_at, email_verified
                ) VALUES (?, ?, ?, '', '', 0, 0, 0, 0, ?, 1)
                """,
                (
                    user_id,
                    name,
                    f"{user_id}@example.test",
                    datetime.utcnow().isoformat(),
                ),
            )
            token = f"token-{user_id}"
            cursor.execute(
                "INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)",
                (
                    backend.hash_session_token(token),
                    user_id,
                    (datetime.utcnow() + timedelta(hours=1)).isoformat(),
                ),
            )
            tokens[user_id] = token
        cursor.execute(
            """
            INSERT INTO products (
                id, seller_id, title, category, size, color, material,
                condition_score, condition_label, ai_note, price, original_price,
                cycle, points_reward, trend, fit_advice, image_url, status, created_at
            ) VALUES (
                'review-product', 'review-seller', 'Áo secondhand', 'Áo',
                'M', 'Đen', 'Cotton', 90, 'Tốt', 'Mô tả', 100000, 150000,
                2, 70, 'Basic', 'Lời khuyên', 'https://example.test/a.jpg',
                'available', ?
            )
            """,
            (datetime.utcnow().isoformat(),),
        )
        cursor.execute(
            """
            INSERT INTO orders (
                id, user_id, items_json, subtotal_vnd, total_vnd, created_at,
                order_status, completed_at
            ) VALUES (?, ?, ?, 100000, 100000, ?, 'completed', ?)
            """,
            (
                "review-order",
                "review-buyer",
                json.dumps(["review-product"]),
                datetime.utcnow().isoformat(),
                (datetime.utcnow() - timedelta(days=1)).isoformat(),
            ),
        )
    with TestClient(backend.app) as client:
        yield client, tokens


def auth(token):
    return {"Authorization": f"Bearer {token}"}


def create_review(client, token, *, comment="Giao dịch tốt, sản phẩm đúng mô tả."):
    return client.post(
        "/api/reviews",
        headers=auth(token),
        data={
            "order_id": "review-order",
            "product_id": "review-product",
            "rating": "5",
            "criteria": json.dumps(
                {
                    "accuracy": 5,
                    "quality": 4,
                    "packaging": 5,
                    "communication": 4,
                }
            ),
            "tags": json.dumps(["Đúng mô tả", "Đóng gói cẩn thận"]),
            "comment": comment,
        },
    )


def test_review_create_reward_and_public_profile(review_client):
    client, tokens = review_client
    unauthorized = client.post(
        "/api/reviews",
        data={"order_id": "review-order", "product_id": "review-product", "rating": 5},
    )
    assert unauthorized.status_code == 401

    response = create_review(client, tokens["review-buyer"])
    assert response.status_code == 200, response.text
    result = response.json()
    assert result["reward_points"] == 20
    assert result["green_points"] == 20
    assert result["review"]["buyer_display_name"] == "Hà N."
    assert "buyer_id" not in result["review"]
    assert "buyer_email" not in result["review"]

    with backend.get_db() as conn:
        cursor = conn.cursor()
        cursor.execute(
            "SELECT green_points FROM users WHERE id = 'review-buyer'"
        )
        assert cursor.fetchone()["green_points"] == 20
        cursor.execute(
            "SELECT SUM(delta) AS total FROM points_ledger WHERE user_id = 'review-buyer'"
        )
        assert cursor.fetchone()["total"] == 20
        cursor.execute(
            """
            SELECT notification_type FROM notifications
            WHERE user_id = 'review-seller'
            """
        )
        assert cursor.fetchone()["notification_type"] == "new_review"

    duplicate = create_review(client, tokens["review-buyer"])
    assert duplicate.status_code == 409
    eligible = client.get(
        "/api/reviews/eligible", headers=auth(tokens["review-buyer"])
    )
    assert eligible.status_code == 200
    assert eligible.json()["items"] == []

    profile = client.get("/api/sellers/review-seller/profile")
    assert profile.status_code == 200
    assert profile.json()["score"] == 4.33
    assert profile.json()["rating_distribution"] == {
        "1": 0,
        "2": 0,
        "3": 0,
        "4": 0,
        "5": 1,
    }
    assert profile.json()["stats"]["sold_items"] == 1
    assert profile.json()["level"]["xp"] == 120
    catalog = client.get("/api/products?limit=10")
    assert catalog.status_code == 200
    product = next(item for item in catalog.json()["items"] if item["id"] == "review-product")
    assert product["review_summary"]["review_count"] == 1
    assert product["review_summary"]["score"] == 4.33


def test_review_edit_report_threshold_reply_and_admin_moderation(
    review_client,
    monkeypatch,
):
    client, tokens = review_client
    created = create_review(client, tokens["review-buyer"])
    assert created.status_code == 200
    review_id = created.json()["review"]["id"]

    edited = client.patch(
        f"/api/reviews/{review_id}",
        headers=auth(tokens["review-buyer"]),
        data={"comment": "Nội dung đánh giá được cập nhật sau khi mua."},
    )
    assert edited.status_code == 200, edited.text
    assert edited.json()["reward_points"] == 0
    assert edited.json()["review"]["comment"] == "Nội dung đánh giá được cập nhật sau khi mua."

    seller_reply_denied = client.post(
        f"/api/reviews/{review_id}/reply",
        headers=auth(tokens["review-buyer"]),
        json={"reply": "Cảm ơn bạn đã đánh giá."},
    )
    assert seller_reply_denied.status_code == 403

    for user_id in (
        "review-reporter-1",
        "review-reporter-2",
        "review-seller",
    ):
        report = client.post(
            f"/api/reviews/{review_id}/report",
            headers=auth(tokens[user_id]),
            json={"reason": "Nội dung này cần được kiểm tra."},
        )
        assert report.status_code == 200, report.text
    assert report.json()["status"] == "flagged"
    repeated = client.post(
        f"/api/reviews/{review_id}/report",
        headers=auth(tokens["review-reporter-1"]),
        json={"reason": "Báo cáo lặp lại."},
    )
    assert repeated.status_code == 409

    seller_reply = client.post(
        f"/api/reviews/{review_id}/reply",
        headers=auth(tokens["review-seller"]),
        json={"reply": "Cảm ơn bạn đã đánh giá."},
    )
    assert seller_reply.status_code == 200, seller_reply.text
    repeated_reply = client.post(
        f"/api/reviews/{review_id}/reply",
        headers=auth(tokens["review-seller"]),
        json={"reply": "Xin cảm ơn."},
    )
    assert repeated_reply.status_code == 409

    monkeypatch.setattr(backend, "ADMIN_EMAIL", "review-admin@example.test")
    admin_list = client.get(
        "/api/admin/reviews?status=flagged",
        headers=auth(tokens["review-admin"]),
    )
    assert admin_list.status_code == 200, admin_list.text
    assert admin_list.json()["items"][0]["id"] == review_id
    moderated = client.post(
        f"/api/admin/reviews/{review_id}/status",
        headers=auth(tokens["review-admin"]),
        json={"status": "published"},
    )
    assert moderated.status_code == 200
    public = client.get("/api/sellers/review-seller/reviews?filter=all")
    assert public.status_code == 200
    assert public.json()["items"][0]["id"] == review_id


def test_review_upload_checks_image_content(review_client):
    client, tokens = review_client
    invalid = client.post(
        "/api/reviews",
        headers=auth(tokens["review-buyer"]),
        data={
            "order_id": "review-order",
            "product_id": "review-product",
            "rating": "5",
        },
        files={"photos": ("fake.jpg", b"not an image", "image/jpeg")},
    )
    assert invalid.status_code == 415


def test_review_validates_order_owner_completion_window_and_own_listing(review_client):
    client, tokens = review_client
    with backend.get_db() as conn:
        conn.cursor().execute(
            "UPDATE orders SET order_status = 'preparing' WHERE id = 'review-order'"
        )
    not_completed = create_review(client, tokens["review-buyer"])
    assert not_completed.status_code == 409

    with backend.get_db() as conn:
        conn.cursor().execute(
            "UPDATE orders SET order_status = 'completed' WHERE id = 'review-order'"
        )
    wrong_owner = create_review(client, tokens["review-reporter-1"])
    assert wrong_owner.status_code == 403

    with backend.get_db() as conn:
        conn.cursor().execute(
            "UPDATE orders SET completed_at = ? WHERE id = 'review-order'",
            ((datetime.utcnow() - timedelta(days=15)).isoformat(),),
        )
    expired = create_review(client, tokens["review-buyer"])
    assert expired.status_code == 409

    with backend.get_db() as conn:
        conn.cursor().execute(
            "UPDATE orders SET completed_at = ? WHERE id = 'review-order'",
            ((datetime.utcnow() - timedelta(days=1)).isoformat(),),
        )
        conn.cursor().execute(
            "UPDATE products SET seller_id = 'review-buyer' WHERE id = 'review-product'"
        )
    self_review = create_review(client, tokens["review-buyer"])
    assert self_review.status_code == 403


def test_parallel_duplicate_reviews_and_photo_reward_are_safe(review_client):
    client, tokens = review_client

    def submit():
        return create_review(
            client,
            tokens["review-buyer"],
            comment="Trải nghiệm mua hàng tuyệt vời, sản phẩm như mô tả.",
        )

    with ThreadPoolExecutor(max_workers=2) as executor:
        responses = list(executor.map(lambda _: submit(), range(2)))
    assert sorted(response.status_code for response in responses) == [200, 409]


def test_photo_review_reward_respects_monthly_cap(review_client):
    client, tokens = review_client
    created_at = datetime.utcnow().isoformat()
    with backend.get_db() as conn:
        cursor = conn.cursor()
        for index in range(3):
            order_id = f"review-prior-order-{index}"
            cursor.execute(
                """
                INSERT INTO orders (
                    id, user_id, items_json, subtotal_vnd, total_vnd, created_at,
                    order_status, completed_at
                ) VALUES (?, 'review-buyer', ?, 100000, 100000, ?, 'completed', ?)
                """,
                (
                    order_id,
                    json.dumps(["review-product"]),
                    created_at,
                    created_at,
                ),
            )
            cursor.execute(
                """
                INSERT INTO seller_reviews (
                    id, order_id, product_id, seller_id, buyer_id, rating,
                    tags_json, comment, photos_json, status, reward_points,
                    created_at, updated_at
                ) VALUES (?, ?, 'review-product', 'review-seller', 'review-buyer',
                          5, '[]', '', '[]', 'published', 30, ?, ?)
                """,
                (f"review-prior-{index}", order_id, created_at, created_at),
            )
    response = client.post(
        "/api/reviews",
        headers=auth(tokens["review-buyer"]),
        data={
            "order_id": "review-order",
            "product_id": "review-product",
            "rating": "5",
            "comment": "Sản phẩm rất tốt và đóng gói cẩn thận.",
        },
        files={"photos": ("proof.png", b"\x89PNG\r\n\x1a\nimage", "image/png")},
    )
    assert response.status_code == 200, response.text
    assert response.json()["reward_points"] == 10
    assert response.json()["review"]["photos"][0].startswith(
        "data:image/png;base64,"
    )


def test_review_cors_preflight_and_business_errors_include_headers(review_client):
    client, tokens = review_client
    origin = "http://127.0.0.1:8080"
    preflight = client.options(
        "/api/reviews/review-id",
        headers={
            "Origin": origin,
            "Access-Control-Request-Method": "PATCH",
            "Access-Control-Request-Headers": "authorization,content-type",
        },
    )
    assert preflight.status_code == 200
    assert preflight.headers["access-control-allow-origin"] == origin
    assert "authorization" in preflight.headers["access-control-allow-headers"].lower()
    rejected_preflight = client.options(
        "/api/reviews/review-id",
        headers={
            "Origin": "https://not-allowed.example",
            "Access-Control-Request-Method": "PATCH",
            "Access-Control-Request-Headers": "authorization",
        },
    )
    assert "access-control-allow-origin" not in rejected_preflight.headers

    create_review(client, tokens["review-buyer"])
    duplicate = client.post(
        "/api/reviews",
        headers={**auth(tokens["review-buyer"]), "Origin": origin},
        data={
            "order_id": "review-order",
            "product_id": "review-product",
            "rating": "5",
        },
    )
    assert duplicate.status_code == 409
    assert duplicate.headers["access-control-allow-origin"] == origin


def test_admin_delete_buyer_cleans_review_foreign_keys(review_client, monkeypatch):
    client, tokens = review_client
    created = create_review(client, tokens["review-buyer"])
    assert created.status_code == 200
    monkeypatch.setattr(backend, "ADMIN_EMAIL", "review-admin@example.test")
    deleted = client.delete(
        "/api/admin/users/review-buyer",
        headers=auth(tokens["review-admin"]),
    )
    assert deleted.status_code == 200, deleted.text
    with backend.get_db() as conn:
        cursor = conn.cursor()
        cursor.execute(
            "SELECT COUNT(*) AS count FROM seller_reviews WHERE buyer_id = 'review-buyer'"
        )
        assert cursor.fetchone()["count"] == 0
        cursor.execute("SELECT COUNT(*) AS count FROM orders WHERE user_id = 'review-buyer'")
        assert cursor.fetchone()["count"] == 0


def test_admin_delete_product_preserves_conversation_history(review_client, monkeypatch):
    client, tokens = review_client
    monkeypatch.setattr(backend, "ADMIN_EMAIL", "review-admin@example.test")
    now = datetime.utcnow().isoformat()
    with backend.get_db() as conn:
        cursor = conn.cursor()
        cursor.execute(
            """
            INSERT INTO conversations (
                id, product_id, buyer_id, seller_id, created_at, updated_at
            ) VALUES (?, 'review-product', 'review-buyer', 'review-seller', ?, ?)
            """,
            ("delete-product-conversation", now, now),
        )
        cursor.execute(
            """
            INSERT INTO messages (
                id, conversation_id, sender_id, recipient_id, content, created_at
            ) VALUES (
                'delete-product-message', 'delete-product-conversation',
                'review-buyer', 'review-seller', 'Xin chào', ?
            )
            """,
            (now,),
        )

    deleted = client.delete(
        "/api/products/review-product",
        headers=auth(tokens["review-admin"]),
    )

    assert deleted.status_code == 200, deleted.text
    assert deleted.json()["status"] == "admin_removed"
    assert "lịch sử trò chuyện được giữ nguyên" in deleted.json()["message"]
    catalog = client.get("/api/products?limit=1000")
    assert all(item["id"] != "review-product" for item in catalog.json()["items"])
    assert client.get("/api/products/review-product").status_code == 404
    with backend.get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT status FROM products WHERE id = 'review-product'")
        assert cursor.fetchone()["status"] == "admin_removed"
        cursor.execute(
            "SELECT COUNT(*) AS count FROM conversations WHERE id = 'delete-product-conversation'"
        )
        assert cursor.fetchone()["count"] == 1
        cursor.execute(
            "SELECT COUNT(*) AS count FROM messages WHERE id = 'delete-product-message'"
        )
        assert cursor.fetchone()["count"] == 1


def test_admin_cannot_delete_reserved_product(review_client, monkeypatch):
    client, tokens = review_client
    monkeypatch.setattr(backend, "ADMIN_EMAIL", "review-admin@example.test")
    with backend.get_db() as conn:
        cursor = conn.cursor()
        cursor.execute(
            "UPDATE products SET status = 'reserved' WHERE id = 'review-product'"
        )
        cursor.execute(
            """
            INSERT INTO product_reservations (product_id, order_id, expires_at)
            VALUES ('review-product', 'review-order', ?)
            """,
            ((datetime.utcnow() + timedelta(minutes=5)).isoformat(),),
        )

    deleted = client.delete(
        "/api/products/review-product",
        headers=auth(tokens["review-admin"]),
    )

    assert deleted.status_code == 409
    assert "đang được giữ chỗ" in deleted.json()["detail"]
    with backend.get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT status FROM products WHERE id = 'review-product'")
        assert cursor.fetchone()["status"] == "reserved"
