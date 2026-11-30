#!/usr/bin/env python3
"""Create a small, synthetic Seller Center dataset for an explicit local demo run."""

import argparse
import json
import secrets
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))


DEMO_USERS = (
    ("demo-seller-a", "Người bán Mẫu A", "seller-a.demo@reloop.invalid", "seller"),
    ("demo-seller-b", "Người bán Mẫu B", "seller-b.demo@reloop.invalid", "seller"),
    ("demo-buyer", "Người mua Mẫu", "buyer.demo@reloop.invalid", "buyer"),
)


PRODUCTS = (
    ("demo-product-a-pending", "demo-seller-a", "Áo linen chờ xác nhận", 220000, "reserved"),
    ("demo-product-b-preparing", "demo-seller-b", "Váy cotton đang chuẩn bị", 310000, "reserved"),
    ("demo-product-a-shipping", "demo-seller-a", "Áo khoác đang vận chuyển", 480000, "reserved"),
    ("demo-product-b-out-for-delivery", "demo-seller-b", "Quần denim sắp giao", 390000, "reserved"),
    ("demo-product-a-completed", "demo-seller-a", "Sơ mi linen đã hoàn tất", 420000, "sold"),
    ("demo-product-a-available", "demo-seller-a", "Áo thun đang bán", 180000, "available"),
    ("demo-product-b-available", "demo-seller-b", "Chân váy đang bán", 260000, "available"),
    ("demo-product-a-cancelled", "demo-seller-a", "Áo len đã hủy tin", 340000, "cancelled"),
)


ORDERS = (
    ("demo-order-pending", "demo-product-a-pending", "demo-seller-a", "pending_confirmation", 220000, 0),
    ("demo-order-preparing", "demo-product-b-preparing", "demo-seller-b", "preparing", 310000, 1),
    ("demo-order-shipping", "demo-product-a-shipping", "demo-seller-a", "shipping", 480000, 2),
    ("demo-order-out-for-delivery", "demo-product-b-out-for-delivery", "demo-seller-b", "out_for_delivery", 390000, 3),
    ("demo-order-completed", "demo-product-a-completed", "demo-seller-a", "completed", 420000, 4),
)


def _insert_user(cursor, backend, user_spec, created_at):
    user_id, name, email, role = user_spec
    cursor.execute("SELECT id FROM users WHERE id = ?", (user_id,))
    if cursor.fetchone():
        return None
    cursor.execute("SELECT id FROM users WHERE LOWER(email) = ?", (email.lower(),))
    if cursor.fetchone():
        raise RuntimeError(f"Email dữ liệu demo đã thuộc tài khoản khác: {email}")

    password = secrets.token_urlsafe(18)
    password_hash, salt = backend.hash_password(password)
    cursor.execute(
        """
        INSERT INTO users (
            id, name, email, password_hash, salt, green_points,
            co2_saved, water_saved, donated_vnd, created_at, email_verified
        ) VALUES (?, ?, ?, ?, ?, 0, 0, 0, 0, ?, 1)
        """,
        (user_id, name, email, password_hash, salt, created_at),
    )
    if role == "seller":
        cursor.execute(
            """
            UPDATE users
            SET seller_full_name = ?, seller_phone = ?, seller_pickup_address = ?
            WHERE id = ?
            """,
            (name, "0900000000", "Địa chỉ lấy hàng mô phỏng", user_id),
        )
    return {"email": email, "password": password}


def seed_demo_data(backend):
    backend.init_db()
    now = datetime.now(timezone.utc).replace(tzinfo=None)
    now_text = now.isoformat()
    credentials = []
    product_details = {}
    with backend.get_db() as conn:
        cursor = conn.cursor()

        for user_spec in DEMO_USERS:
            new_credentials = _insert_user(cursor, backend, user_spec, now_text)
            if new_credentials:
                credentials.append(new_credentials)

        for product_id, seller_id, title, price_vnd, status in PRODUCTS:
            product_details[product_id] = (seller_id, title, price_vnd)
            cursor.execute(
                """
                INSERT INTO products (
                    id, seller_id, title, description, category, size, color, material,
                    condition_score, condition_label, ai_note, price, original_price,
                    cycle, points_reward, trend, fit_advice, image_url, status, created_at
                ) VALUES (
                    ?, ?, ?, ?, 'Áo', 'M', 'Xanh rêu', 'Linen tái chế',
                    92, 'Rất tốt', 'Thông tin tình trạng AI kiểm định mô phỏng.',
                    ?, ?, 1, 70, 'Minimalist', 'Phom dáng thoải mái.',
                    'https://placehold.co/600x800/FAF8F5/047857?text=RE+LOOP', ?, ?
                )
                ON CONFLICT DO NOTHING
                """,
                (
                    product_id,
                    seller_id,
                    title,
                    f"Mô tả demo cho {title}. Dữ liệu chỉ dùng trong buổi trình bày.",
                    price_vnd,
                    price_vnd + 180000,
                    status,
                    now_text,
                ),
            )

        for index, (order_id, product_id, seller_id, status, price_vnd, age_days) in enumerate(ORDERS):
            product_seller, title, product_price = product_details[product_id]
            if product_seller != seller_id:
                raise RuntimeError(f"Người bán trong đơn demo không khớp sản phẩm {product_id}")
            created_at = (now - timedelta(days=age_days)).isoformat()
            completed = status == "completed"
            completed_at = (now - timedelta(days=age_days) + timedelta(hours=5)).isoformat() if completed else None
            delivered_at = completed_at if completed else None
            order_status = status
            shipment_status = "completed" if completed else status
            payment_status = "paid" if completed else "unpaid"
            tracking_code = f"DEMO{index + 1:08d}" if status in {"shipping", "out_for_delivery"} or completed else None
            carrier = "RE:LOOP Demo" if tracking_code else None
            cursor.execute(
                """
                INSERT INTO orders (
                    id, user_id, items_json, subtotal_vnd, discount_vnd, total_vnd,
                    voucher_code, points_earned, created_at, recipient_name, phone,
                    shipping_address, payment_method, payment_status, order_status,
                    reservation_expires_at, completed_at, paid_at, delivered_at,
                    sim_started_at, carrier_name, tracking_code
                ) VALUES (?, 'demo-buyer', ?, ?, 0, ?, NULL, 0, ?,
                          'Người mua Mẫu', '0900000000', 'Địa chỉ giao hàng mô phỏng',
                          'COD', ?, ?, NULL, ?, ?, ?, NULL, ?, ?)
                ON CONFLICT DO NOTHING
                """,
                (
                    order_id,
                    json.dumps([product_id], ensure_ascii=False),
                    product_price,
                    product_price,
                    created_at,
                    payment_status,
                    order_status,
                    completed_at,
                    completed_at if completed else None,
                    delivered_at,
                    carrier,
                    tracking_code,
                ),
            )

            order_item_id = f"demo-item-{order_id}"
            cursor.execute(
                """
                INSERT INTO order_items (
                    id, order_id, product_id, seller_id, title_snapshot,
                    price_vnd, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT DO NOTHING
                """,
                (order_item_id, order_id, product_id, seller_id, title, product_price, created_at),
            )
            cursor.execute(
                """
                INSERT INTO seller_shipments (
                    id, order_id, seller_id, status, carrier_name, tracking_code,
                    shipped_at, simulated, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?)
                ON CONFLICT DO NOTHING
                """,
                (
                    f"demo-shipment-{order_id}",
                    order_id,
                    seller_id,
                    shipment_status,
                    carrier,
                    tracking_code,
                    created_at if tracking_code else None,
                    created_at,
                ),
            )
            history = (
                ("pending_confirmation", "Đơn demo đã được tạo"),
                ("preparing", "Người bán đang chuẩn bị hàng demo"),
                ("shipping", "Đơn demo đang trên đường vận chuyển"),
                ("out_for_delivery", "Đơn demo sắp được giao"),
                ("delivered", "Đơn demo đã giao"),
                ("completed", "Đơn demo đã hoàn tất"),
            )
            status_order = [value[0] for value in history]
            last_status_index = status_order.index("completed" if completed else status)
            for step_index, (history_status, note) in enumerate(history[:last_status_index + 1]):
                event_at = (now - timedelta(days=age_days) + timedelta(minutes=step_index * 10)).isoformat()
                cursor.execute(
                    """
                    INSERT INTO order_status_history (
                        id, order_id, status, note, created_at, seller_id
                    ) VALUES (?, ?, ?, ?, ?, ?)
                    ON CONFLICT DO NOTHING
                    """,
                    (
                        f"demo-history-{order_id}-{history_status}",
                        order_id,
                        history_status,
                        note,
                        event_at,
                        seller_id,
                    ),
                )

            if not completed:
                cursor.execute(
                    """
                    INSERT INTO product_reservations (product_id, order_id, expires_at)
                    VALUES (?, ?, NULL)
                    ON CONFLICT DO NOTHING
                    """,
                    (product_id, order_id),
                )
            else:
                for ledger_type, amount in (
                    ("sale", product_price),
                    ("fee", -backend._platform_fee_vnd(product_price)),
                ):
                    cursor.execute(
                        """
                        INSERT INTO seller_ledger (
                            id, seller_id, order_item_id, type, amount_vnd, created_at
                        ) VALUES (?, ?, ?, ?, ?, ?)
                        ON CONFLICT DO NOTHING
                        """,
                        (
                            f"demo-ledger-{order_id}-{ledger_type}",
                            seller_id,
                            order_item_id,
                            ledger_type,
                            amount,
                            completed_at,
                        ),
                    )

        complaint_id = "demo-refund-complaint"
        complaint_order_id = "demo-order-completed"
        complaint_product_id = "demo-product-a-completed"
        refund_amount = 50000
        complaint_created = (now - timedelta(days=3)).isoformat()
        complaint_resolved = (now - timedelta(days=2)).isoformat()
        snapshot = {
            "title": product_details[complaint_product_id][1],
            "category": "Áo",
            "size": "M",
            "color": "Xanh rêu",
            "material": "Linen tái chế",
            "condition_label": "Rất tốt",
            "condition_score": 92,
            "image_url": "https://placehold.co/600x800/FAF8F5/047857?text=RE+LOOP",
        }
        cursor.execute(
            """
            INSERT INTO complaints (
                id, order_id, product_id, buyer_id, seller_id, reason_code,
                description, desired_resolution, evidence_json, product_snapshot_json,
                status, seller_response, seller_responded_at, resolution_type,
                resolution_note, resolved_by, created_at, updated_at, resolved_at,
                refund_amount_vnd
            ) VALUES (?, ?, ?, 'demo-buyer', 'demo-seller-a', 'condition_worse',
                      'Dữ liệu khiếu nại mô phỏng: mô tả tình trạng sản phẩm.',
                      'partial_refund', '[]', ?, 'resolved',
                      'Đã phản hồi trong buổi demo.', ?, 'partial_refund',
                      'Hoàn một phần mô phỏng theo kết quả phân xử.',
                      'u-system', ?, ?, ?, ?)
            ON CONFLICT DO NOTHING
            """,
            (
                complaint_id,
                complaint_order_id,
                complaint_product_id,
                json.dumps(snapshot, ensure_ascii=False),
                complaint_created,
                complaint_created,
                complaint_resolved,
                complaint_resolved,
                refund_amount,
            ),
        )
        cursor.execute(
            """
            INSERT INTO seller_ledger (
                id, seller_id, order_item_id, complaint_id, type, amount_vnd, created_at
            ) VALUES (?, 'demo-seller-a', ?, ?, 'refund', ?, ?)
            ON CONFLICT DO NOTHING
            """,
            (
                f"demo-ledger-{complaint_id}",
                f"demo-item-{complaint_order_id}",
                complaint_id,
                -refund_amount,
                complaint_resolved,
            ),
        )
        cursor.execute(
            """
            UPDATE users
            SET seller_bank_name = COALESCE(seller_bank_name, 'Ngân hàng Mô phỏng'),
                seller_bank_account_number = COALESCE(seller_bank_account_number, '000000000000'),
                seller_bank_account_name = COALESCE(seller_bank_account_name, 'NGUOI BAN MAU A')
            WHERE id = 'demo-seller-a'
            """
        )

    return credentials


def main(argv=None):
    parser = argparse.ArgumentParser(description="Tạo dữ liệu demo Seller Center (không chạy tự động).")
    parser.add_argument(
        "--confirm-demo-data",
        action="store_true",
        help="Xác nhận tạo dữ liệu demo tổng hợp trong database đang cấu hình.",
    )
    parser.add_argument(
        "--allow-remote-database",
        action="store_true",
        help="Cho phép chạy khi DATABASE_URL trỏ tới PostgreSQL/Neon từ xa.",
    )
    args = parser.parse_args(argv)
    if not args.confirm_demo_data:
        parser.error("Cần truyền --confirm-demo-data để tạo dữ liệu demo.")

    import reloop_backend as backend

    if backend.DATABASE_URL and not args.allow_remote_database:
        parser.error(
            "DATABASE_URL đang trỏ tới PostgreSQL/Neon. Chỉ tiếp tục có chủ đích bằng --allow-remote-database."
        )
    credentials = seed_demo_data(backend)
    print("Đã tạo/kiểm tra dữ liệu Seller Center demo (chỉ dữ liệu giả).")
    if credentials:
        print("Mật khẩu ngẫu nhiên chỉ hiển thị lần đầu, hãy lưu an toàn cho buổi trình bày:")
        for item in credentials:
            print(f"{item['email']} | {item['password']}")
    else:
        print("Các tài khoản demo đã tồn tại; không đổi mật khẩu hiện có.")
    if backend.DATABASE_URL:
        print("Đã xác nhận rõ ràng thao tác trên database từ xa.")


if __name__ == "__main__":
    main()
