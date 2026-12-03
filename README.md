# RE:LOOP

## Chạy backend

Cài các gói trong `requirements.txt`, cấu hình môi trường rồi chạy:

```powershell
$env:ADMIN_EMAIL = "admin@example.vn"
$env:ADMIN_PASSWORD = "<mật khẩu quản trị riêng, tối thiểu 12 ký tự>"
uvicorn reloop_backend:app --port 8000
```

`ADMIN_EMAIL` và `ADMIN_PASSWORD` đều cần được cấu hình để bật tài khoản quản trị. Không có thông tin mặc định trong mã nguồn; nếu cấu hình thiếu hoặc mật khẩu ngắn hơn 12 ký tự, backend không tạo tài khoản admin. Khi email đã tồn tại trong cơ sở dữ liệu, backend chỉ đổi mật khẩu nếu mật khẩu hiện tại không khớp cấu hình và thu hồi các phiên cũ.

Tài khoản Minh Anh chỉ còn là dữ liệu mẫu, không thể đăng nhập. Session token được lưu dưới dạng hash; token cũ được chuyển đổi khi khởi động, và endpoint đăng xuất thu hồi phiên hiện tại. Backend giới hạn 10 lần đăng nhập sai cho mỗi email trong 15 phút. Các kết nối SQLite bật kiểm tra khóa ngoại.

`RELOOP_CORS_ORIGINS` là danh sách origin được phép, phân cách bằng dấu phẩy. Mặc định gồm website Render, `https://reloop.help`, `https://www.reloop.help` và `localhost`/`127.0.0.1:8080`; các origin `localhost` và `127.0.0.1` ở cổng bất kỳ cũng được phép để hỗ trợ máy chủ phát triển như VS Code Live Server. Khi đặt biến này trên Render, hãy giữ các origin frontend cần dùng trong danh sách tùy chỉnh. CORS không bật cookie credentials.

`ORDER_SIMULATION_ENABLED` mặc định là `1`, cho phép mô phỏng trạng thái giao hàng của đơn cũ và chặng giao sau khi người bán bàn giao; đặt `0` để tắt. `ORDER_SIM_STEP_SECONDS` điều chỉnh thời gian mỗi bước mô phỏng (được giới hạn trong khoảng 20–30 giây). `PLATFORM_FEE_RATE` mặc định là `0.05` và cấu hình tỷ lệ phí sàn được trừ khỏi sổ người bán khi đơn hoàn tất.

Sổ người bán ghi giá bán dương và phí sàn âm trong cùng giao dịch hoàn tất đơn; yêu cầu rút tạo bút toán âm để giữ số dư ngay, rồi mô phỏng thành `paid` sau `SELLER_PAYOUT_SIM_SECONDS` (mặc định 5 giây, giới hạn 3–30 giây). Trạng thái payout tiến triển khi ứng dụng đọc số dư/sổ giao dịch; giao diện doanh thu tự làm mới trong khi còn yêu cầu đang xử lý. Không có ngân hàng hoặc dịch vụ thanh toán bên ngoài. Tài khoản nhận tiền chỉ dành cho dữ liệu giả và API chỉ trả bốn số cuối. Phân xử hoàn tiền toàn bộ ghi âm giá sản phẩm; hoàn một phần yêu cầu admin nhập số tiền và ghi âm đúng số tiền đó. Số dư người bán được phép âm sau hoàn tiền và khi số dư không dương thì không thể rút.

Seller Center có API sửa tin chỉ cho sản phẩm đang bán, kiểm tra lại trạng thái và giữ chỗ trong câu lệnh cập nhật để tránh đua với checkout. Danh mục và tình trạng AI không thể sửa. Doanh thu 30 ngày tính tổng sale/phí/hoàn tiền trên sổ (không tính payout); tỷ lệ khiếu nại là số đơn hoàn tất có khiếu nại chia cho tổng đơn hoàn tất; điểm uy tín dùng điểm đánh giá đã công bố hiện có. API xuất CSV cho đơn hàng, sổ giao dịch và tin bán chỉ lọc dữ liệu của người bán đang đăng nhập; giá trị bắt đầu bằng `=`, `+`, `-` hoặc `@` được thêm dấu nháy đơn để giảm nguy cơ CSV formula injection.

Dữ liệu demo Seller Center được tạo riêng, không tự chạy khi khởi động backend:

```powershell
python scripts\seed_seller_demo.py --confirm-demo-data
```

Lệnh tạo hai người bán, một người mua, tin bán, đơn ở nhiều trạng thái và khiếu nại hoàn một phần; mật khẩu ngẫu nhiên chỉ in ra ở lần tạo tài khoản đầu tiên. Script từ chối chạy khi `DATABASE_URL` đang trỏ tới PostgreSQL/Neon, trừ khi người vận hành chủ động thêm `--allow-remote-database`. Không dùng dữ liệu này cho thanh toán thật.

Vé WebSocket được gửi qua subprotocol thay vì query string để tránh lộ trong access log; endpoint cũng từ chối vé đã dùng hoặc hết hạn.

Trong trang quản trị tài khoản, admin có thể xóa vĩnh viễn người dùng cùng phiên đăng nhập, đơn hàng, tin nhắn, khiếu nại và dữ liệu liên quan. Tài khoản admin không thể bị xóa; việc xóa bị chặn khi sản phẩm của người bán còn nằm trong đơn chưa kết thúc. Tin đăng đã xuất hiện trong lịch sử mua của người khác sẽ được ẩn khỏi sàn và gỡ liên kết người bán nhưng giữ bản ghi để lịch sử đơn/tủ đồ không bị hỏng. Ảnh lưu trong Neon Object Storage của tin đăng không cần giữ sẽ được xóa cùng tài khoản.

Admin có thể gỡ tin đăng khỏi gian hàng. Nếu tin đã có hội thoại, hệ thống giữ lịch sử tin nhắn và đánh dấu tin là đã gỡ; tin đang được giữ chỗ trong đơn hàng sẽ không thể xóa cho đến khi đơn được xử lý.

## Neon và Render

Ứng dụng dùng custom auth hiện tại; Neon Auth đã được provision nhưng không dùng để đăng nhập. Để dùng Neon Postgres, cấu hình các biến môi trường sau trong Render Web Service:

- `DATABASE_URL`: pooled connection string của Neon, dùng cho truy vấn runtime.
- `DATABASE_URL_UNPOOLED`: direct connection string, dùng lúc khởi động để khởi tạo/cập nhật schema.
- `ADMIN_EMAIL` và `ADMIN_PASSWORD`: thông tin tài khoản quản trị riêng.
- `RESEND_API_KEY` và `RESEND_FROM_EMAIL`: cấu hình Resend để gửi email xác minh, đặt lại mật khẩu, chào mừng và thông báo đơn hàng; địa chỉ gửi cần được xác minh trong Resend.
- `RELOOP_PUBLIC_API_URL`: URL công khai của backend để tạo liên kết xác minh và đặt lại mật khẩu; mặc định là `https://website-reloop-1.onrender.com` (chạy local thì đặt `http://127.0.0.1:8000`).
- `RESEND_WELCOME_TEMPLATE_ID`: tùy chọn; ID hoặc alias của template email chào mừng Resend đã publish. Email xác minh dùng mẫu HTML RE:LOOP tích hợp trong backend.

Tài khoản đăng ký mới chỉ đăng nhập được sau khi mở email xác minh và bấm nút xác nhận. Liên kết có hiệu lực 24 giờ; người dùng có thể yêu cầu gửi lại email xác minh từ màn hình đăng nhập, tối đa một email mỗi phút (gửi lại ngay được nếu lần gửi trước lỗi).

Người dùng có thể chọn **Quên mật khẩu?** tại màn hình đăng nhập để nhận email đặt lại mật khẩu. Liên kết đặt lại có hiệu lực một giờ, chỉ dùng được một lần; mỗi tài khoản chỉ nhận tối đa một email mỗi phút. Sau khi đổi mật khẩu, mọi phiên đăng nhập hiện tại của tài khoản sẽ bị thu hồi. API luôn trả thông báo chung để không tiết lộ email có đăng ký hay không.

Khi checkout được ghi nhận, RE:LOOP gửi email xác nhận cho người mua và email thông báo riêng cho từng người bán có sản phẩm trong đơn. Email người bán chỉ liệt kê sản phẩm của họ; đơn online đang chờ thanh toán được ghi rõ để người bán chưa gửi hàng sớm.

Không commit `.env.local`; dùng giá trị tương ứng từ `neon env pull`/Neon Console làm biến secret trên Render. Có thể đặt `RELOOP_DB_PATH` để chọn tệp SQLite khi chạy local mà không cấu hình `DATABASE_URL`.

Neon AI Gateway được ưu tiên khi có cả `NEON_AI_GATEWAY_TOKEN` và `NEON_AI_GATEWAY_BASE_URL`; model mặc định là `gpt-5-4-mini`, có thể đổi bằng `NEON_AI_MODEL`. Nếu không có cấu hình Neon, backend tiếp tục dùng `VILAO_API_KEY` hoặc `KIMI_API_KEY`. AI Gateway cần credits và quyền truy cập model.

AI Stylist gửi món đồ neo, lựa chọn phong cách/dịp mặc/ngân sách và các sản phẩm còn bán phù hợp từ backend tới model để chọn tối đa hai cách phối cùng lời giải thích. Backend loại sản phẩm không còn hàng, của chính người dùng, khác danh mục khi có lựa chọn và vượt ngân sách; kết quả từ model chỉ được chấp nhận nếu ID nằm trong danh sách ứng viên. Nếu AI lỗi hoặc trả kết quả không hợp lệ, ứng dụng hiển thị rõ và dùng bộ quy tắc gợi ý cơ bản hiện có.

Bucket private `uploads` nhận ảnh dạng base64 khi đăng sản phẩm/ký gửi lại; backend lưu object key trong Postgres và trả presigned read URL có hạn 7 ngày. Ảnh cũ và URL ảnh ngoài tiếp tục hoạt động, không tự động migrate. Cần cấu hình đủ `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_ENDPOINT_URL_S3` và `AWS_REGION` từ Neon trên Render.

Neon Realtime đã được provision nhưng tin nhắn vẫn dùng WebSocket FastAPI hiện có; Neon Realtime live queries chưa được tích hợp vào UI. Neon Auth cũng chưa được nối vào đăng nhập theo lựa chọn giữ custom auth.

## Bảng tác động môi trường

Các endpoint `GET /api/impact/me` (cần đăng nhập), `GET /api/impact/platform` (công khai, cache 60 giây) và `GET /api/impact/methodology` (công khai) trả dữ liệu ước tính theo phương pháp `reloop-impact-2026.2`. Hai trường `co2e_avoided_kg` và `water_avoided_l` là số đơn theo một ước tính tham chiếu duy nhất; `by_category` cũng trả số đơn cho từng danh mục. Chỉ món trong đơn `completed` được tính; tin đăng/ký gửi chưa bán không tạo tác động. Sản phẩm có khiếu nại đã giải quyết theo hướng hoàn tiền, hoàn một phần hoặc đổi hàng bị loại. Việc ký gửi lại không tự cộng thêm, còn lần bán tiếp theo chỉ được tính khi đơn đó hoàn tất.

Hệ số nền tham khảo báo cáo EEA năm 2022; nguyên tắc đánh giá tái sử dụng dựa trên tổng quan Sandin & Peters năm 2018 và nghiên cứu LCA quần áo đã qua sử dụng của Farrant, Olsen & Wangel năm 2010. Mô hình chọn tỷ lệ thay thế tham chiếu 50%; tỷ lệ này cùng khối lượng theo danh mục và phần phát sinh vận chuyển/làm sạch/kiểm định là giả định dự án, không phải số đo riêng cho RE:LOOP hay kết quả chính xác cho từng món. Nước là dấu chân nước xanh lam + xanh lục, không thể hiểu là lượng nước sạch được tiết kiệm tại một địa điểm. Chi tiết nguồn, công thức và giới hạn được API phương pháp trả về để frontend hiển thị.

Các cột cũ `users.co2_saved` và `users.water_saved` vẫn được giữ cho tương thích, nhưng không còn được cộng khi đăng bán, hoàn tất đơn hay ký gửi lại. API đăng nhập, hồ sơ và chứng nhận quyên góp tính lại giá trị tương thích từ đơn hoàn tất; số hiển thị của thành viên hiện tại vì vậy có thể giảm so với số tích lũy cũ. Không có migration ghi đè hoặc xóa dữ liệu lịch sử.

## Build và kiểm thử

```powershell
npm run build
python -m py_compile reloop_backend.py
python -m unittest discover -s tests -v
```

Để chạy test API tác động bằng SQLite tạm và FastAPI TestClient:

```powershell
python -m pip install -r requirements-dev.txt
python -m pytest -q tests/test_impact.py
```
