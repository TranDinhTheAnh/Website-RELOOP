# CHƯƠNG 5: THIẾT KẾ WEBSITE VÀ TRIỂN KHAI CÁC KÊNH BÁN HÀNG

## 5.1. Thiết kế và phát triển Website thương mại điện tử

### 5.1.1. Cấu trúc sơ đồ trang (Sitemap) và trải nghiệm người dùng (UX/UI)

Giao diện website RE:LOOP được thiết kế theo mô hình thương mại điện tử chuyên biệt về thời trang tuần hoàn. Hệ thống trang bao gồm:

- **Trang chủ:** giới thiệu mô hình thời trang tuần hoàn, quy trình mua và bán sản phẩm, cơ chế tích điểm cũng như các câu hỏi thường gặp.
- **Gian hàng:** hiển thị các sản phẩm thời trang tái sử dụng được phân loại theo danh mục.
- **Chi tiết sản phẩm:** cung cấp hình ảnh, giá bán, kích thước, tình trạng sản phẩm, độ mới, số vòng đời và thông tin kiểm định.
- **Giỏ hàng:** cho phép khách hàng lựa chọn sản phẩm và thực hiện thanh toán.
- **Tủ đồ số:** lưu trữ các sản phẩm đã mua hoặc đang được ký gửi.
- **Đơn hàng đã mua:** theo dõi trạng thái thanh toán, vận chuyển và tình trạng đơn hàng.
- **Trung tâm người bán:** quản lý đơn bán, doanh thu, lịch sử giao dịch, tin bán và khiếu nại.
- **Trang cá nhân:** quản lý hồ sơ, Điểm Xanh, voucher và các hoạt động liên quan đến tài khoản.

Giao diện được xây dựng theo phong cách tối giản, thân thiện và dễ sử dụng. Các thao tác quan trọng như tìm kiếm, lọc sản phẩm, thêm vào giỏ hàng, thanh toán và theo dõi đơn hàng được bố trí trực quan để người dùng có thể hoàn thành quy trình mua sắm một cách thuận tiện.

### 5.1.2. Danh mục sản phẩm và nội dung chi tiết

Website cung cấp các danh mục sản phẩm phù hợp với nhu cầu mua sắm thời trang, bao gồm:

- **Áo:** áo thun, áo sơ mi, áo kiểu và các loại áo khác.
- **Quần:** quần dài, quần short, quần jean và quần kaki.
- **Váy:** váy ngắn, váy dài, váy công sở và váy dự tiệc.
- **Áo khoác:** áo khoác mỏng, áo gió và áo khoác thời trang.
- **Set & phụ kiện:** bộ trang phục, túi xách, giày và phụ kiện liên quan.

Mỗi sản phẩm đều được hiển thị với các thông tin cơ bản gồm:

- Tên sản phẩm, hình ảnh và danh mục;
- Giá bán, kích thước và phần trăm độ mới;
- Số vòng đời đã qua và trạng thái kiểm định;
- Trạng thái còn hàng hoặc đã được bán;
- Thông tin xuất xứ và mô tả tình trạng món đồ;
- Trường hợp đạt tiêu chí kiểm định, hệ thống hiển thị thông tin “đồ tuần hoàn đã kiểm định”.

Người dùng có thể tìm kiếm theo tên, chất liệu hoặc màu sắc, lọc sản phẩm theo danh mục và độ mới, đồng thời sắp xếp theo thời gian cập nhật, giá, tình trạng hoặc số vòng đời.

## 5.2. Chức năng giỏ hàng, đặt hàng và tích hợp thanh toán điện tử

### 5.2.1. Quy trình giỏ hàng và thanh toán

Hệ thống cho phép người dùng thực hiện quy trình mua hàng theo các bước sau:

1. Chọn sản phẩm mong muốn và thêm món đồ vào giỏ hàng.
2. Kiểm tra danh sách sản phẩm, hình ảnh, kích thước, độ mới và giá bán trong giỏ hàng.
3. Chọn hoặc xóa voucher Điểm Xanh khi đơn hàng đáp ứng điều kiện giá trị tối thiểu.
4. Nhập họ tên, số điện thoại và địa chỉ nhận hàng đầy đủ.
5. Chọn phương thức thanh toán và xác nhận tạo đơn hàng.
6. Theo dõi đơn hàng trong mục **Đơn hàng đã mua** cho đến khi nhận được hàng.

Sau khi đơn hàng hoàn tất, sản phẩm được lưu vào Tủ đồ số. Người dùng có thể tiếp tục sử dụng món đồ, gửi ký gửi hoặc chuyển món đồ sang vòng tuần hoàn tiếp theo.

### 5.2.2. Phương thức thanh toán điện tử

Website hỗ trợ ba phương thức thanh toán:

- **Thanh toán khi nhận hàng (COD):** đơn hàng được chuyển sang trạng thái chờ xác nhận và chuẩn bị vận chuyển.
- **Chuyển khoản ngân hàng:** hệ thống hiển thị QR minh họa cùng thông tin tài khoản mô phỏng để người dùng xác nhận thanh toán.
- **Ví điện tử:** người dùng có thể chọn ví MoMo, ZaloPay hoặc ShopeePay trong môi trường mô phỏng và sử dụng mã OTP demo.

Tất cả giao dịch trên website được thực hiện trong môi trường mô phỏng. Hệ thống không thu tiền thật, không yêu cầu người dùng nhập thông tin thẻ hoặc ví chính thức. Sau khi thanh toán mô phỏng thành công, người dùng có thể theo dõi tiến trình giao hàng và xác nhận đã nhận hàng.
