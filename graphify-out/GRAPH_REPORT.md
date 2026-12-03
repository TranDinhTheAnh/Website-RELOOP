# Graph Report - RELOOP  (2026-11-30)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 404 nodes · 1141 edges · 21 communities (17 shown, 4 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 3 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `bfba2398`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Community 0
- Community 1
- Community 2
- Community 3
- Community 4
- Community 5
- Community 6
- Community 7
- Community 8
- Community 9
- Community 10
- Community 11
- Community 12
- Community 13
- Community 14
- Community 15
- Community 16
- Community 17
- Community 18
- Community 19

## God Nodes (most connected - your core abstractions)
1. `get_db()` - 81 edges
2. `AuditFixTests` - 44 edges
3. `checkout_order()` - 17 edges
4. `create_seller_review()` - 17 edges
5. `_utc_naive_datetime()` - 16 edges
6. `edit_seller_review()` - 15 edges
7. `QA` - 14 edges
8. `_is_admin_user()` - 13 edges
9. `init_db()` - 13 edges
10. `create_complaint()` - 12 edges

## Surprising Connections (you probably didn't know these)
- `impact_client()` --calls--> `get_db()`  [EXTRACTED]
  tests/test_impact.py → reloop_backend.py
- `review_client()` --calls--> `get_db()`  [EXTRACTED]
  tests/test_seller_reviews.py → reloop_backend.py
- `insert_complaint()` --calls--> `get_db()`  [EXTRACTED]
  tests/test_impact.py → reloop_backend.py
- `insert_order()` --calls--> `get_db()`  [EXTRACTED]
  tests/test_impact.py → reloop_backend.py
- `insert_product()` --calls--> `get_db()`  [EXTRACTED]
  tests/test_impact.py → reloop_backend.py

## Import Cycles
- None detected.

## Communities (21 total, 4 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.10
Nodes (55): _advance_simulated_orders(), ai_customer_support_chat(), cancel_admin_cod_order(), cancel_complaint(), cancel_my_seller_listing(), cancel_order(), _cancel_order(), _complaint_admin_ids() (+47 more)

### Community 1 - "Community 1"
Cohesion: 0.09
Nodes (19): checkout_order(), CheckoutRequest, get_current_user(), get_my_orders(), get_optional_user(), hash_session_token(), init_db(), login_user() (+11 more)

### Community 3 - "Community 3"
Cohesion: 0.09
Nodes (18): ChatHistoryMessage, ChatRequest, _clean_review_text(), CreateComplaintRequest, CreateConversationRequest, CreateListingRequest, CreateReviewPayload, EditReviewPayload (+10 more)

### Community 4 - "Community 4"
Cohesion: 0.07
Nodes (6): get_conversation_participants(), get_impact_methodology(), _is_message_user_online(), _mark_message_user_active(), messages_websocket(), _validate_complaint_evidence()

### Community 5 - "Community 5"
Cohesion: 0.18
Nodes (19): get_summary(), insert_complaint(), insert_order(), insert_product(), test_cancelled_pending_and_accepted_complaint_refunds_are_excluded(), test_empty_summary_and_single_reference_category_formula(), test_impact_api_auth_privacy_and_public_methodology(), test_resale_counts_only_after_second_sale_and_completion_is_idempotent() (+11 more)

### Community 6 - "Community 6"
Cohesion: 0.13
Nodes (13): confirm_email_verification(), confirm_password_reset(), _email_verification_page(), ensure_admin_account(), hash_password(), _password_reset_page(), PasswordResetRequest, request_password_reset() (+5 more)

### Community 7 - "Community 7"
Cohesion: 0.14
Nodes (16): ai_analyze_garment(), _begin_review_write(), _check_review_rate_limit(), _clean_uploaded_review_files(), create_seller_review(), delete_stored_product_image(), edit_seller_review(), _invalidate_seller_review_cache() (+8 more)

### Community 8 - "Community 8"
Cohesion: 0.11
Nodes (11): active_ai_model(), ai_recommend_products(), ai_stylist_recommendations(), call_vilao_chat_completion(), enrich_product_dict(), _get_compact_seller_review_summaries(), get_product_detail(), list_products() (+3 more)

### Community 9 - "Community 9"
Cohesion: 0.13
Nodes (4): get_migration_db(), HybridRow, PostgresConnection, PostgresCursor

### Community 10 - "Community 10"
Cohesion: 0.19
Nodes (7): _allow_immediate_verification_resend(), normalize_vietnamese_phone(), register_user(), RegisterRequest, resend_email_verification(), ResendVerificationRequest, send_email_verification()

### Community 11 - "Community 11"
Cohesion: 0.20
Nodes (5): outputPath, redirectsPath, root, scriptTags, sourcePath

### Community 12 - "Community 12"
Cohesion: 0.33
Nodes (8): _format_vnd(), _order_email_items_html(), _reloop_order_email_html(), send_buyer_order_confirmation(), send_order_notification_emails(), send_password_reset_email(), _send_resend_email(), send_seller_order_notification()

### Community 13 - "Community 13"
Cohesion: 0.31
Nodes (8): _calculate_review_metrics(), get_seller_review_profile(), _review_badges(), _review_month_window(), _review_reward_remaining(), _review_time_weight(), _seller_completed_sale_counts(), _seller_level()

### Community 14 - "Community 14"
Cohesion: 0.28
Nodes (7): dependencies, @neon/config@^1.14.8, @neon/env@^2.1.11, scripts, build, @neon/config, @neon/env

### Community 15 - "Community 15"
Cohesion: 0.25
Nodes (7): _build_impact_summary(), _calculate_impact_summary(), donate_points_to_charity(), DonateCharityRequest, _empty_impact_summary(), get_platform_impact(), _impact_batches()

### Community 16 - "Community 16"
Cohesion: 0.29
Nodes (8): _decode_review_cursor(), _encode_review_cursor(), _fallback_review_summary(), _get_review_ai_summary(), get_seller_reviews(), _review_json_list(), _serialize_seller_review(), _short_review_name()

### Community 19 - "Community 19"
Cohesion: 0.50
Nodes (3): on_shutdown(), on_startup(), _reservation_cleanup_loop()

## Knowledge Gaps
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `get_db()` connect `Community 0` to `Community 1`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 13`, `Community 15`, `Community 16`, `Community 19`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.10153358011634056 - nodes in this community are weakly interconnected._
- **Why does `AuditFixTests` connect `Community 1` to `Community 2`, `Community 3`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 12`, `Community 18`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.09183673469387756 - nodes in this community are weakly interconnected._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.10695187165775401 - nodes in this community are weakly interconnected._
- **Should `Community 3` be split into smaller, more focused modules?**
  _Cohesion score 0.08817204301075268 - nodes in this community are weakly interconnected._
- **Should `Community 4` be split into smaller, more focused modules?**
  _Cohesion score 0.07389162561576355 - nodes in this community are weakly interconnected._