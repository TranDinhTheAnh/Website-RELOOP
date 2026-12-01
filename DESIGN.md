---
name: "RE:LOOP"
description: "Nền tảng thời trang tuần hoàn mang vẻ ấm áp, thân thiện và có chất xuất bản."
colors:
  page-bg:
    type: "color"
    value: "#FAF8F5"
  surface:
    type: "color"
    value: "#FFFFFF"
  surface-muted:
    type: "color"
    value: "#F5F2EB"
  ink:
    type: "color"
    value: "#111827"
  ink-soft:
    type: "color"
    value: "#374151"
  ink-muted:
    type: "color"
    value: "#6B7280"
  emerald:
    type: "color"
    value: "#047857"
  emerald-deep:
    type: "color"
    value: "#064E3B"
  mint:
    type: "color"
    value: "#D1FAE5"
  sage:
    type: "color"
    value: "#607966"
  clay:
    type: "color"
    value: "#B36F58"
  sand:
    type: "color"
    value: "#A58A5D"
  lavender:
    type: "color"
    value: "#817197"
  border:
    type: "color"
    value: "#E8E2D5"
typography:
  display:
    fontFamily: "Fraunces, Georgia, serif"
    fontWeight: 700
    lineHeight: 1.15
  body:
    fontFamily: "Plus Jakarta Sans, Inter, -apple-system, BlinkMacSystemFont, sans-serif"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "IBM Plex Mono, monospace"
    fontWeight: 500
    lineHeight: 1.4
rounded:
  sm: "0.65rem"
  md: "1rem"
  lg: "1.75rem"
  pill: "999px"
spacing:
  sm: "0.5rem"
  md: "1rem"
  lg: "1.5rem"
  xl: "2rem"
components:
  button-primary:
    backgroundColor: "{colors.emerald}"
    textColor: "#FFFFFF"
    rounded: "{rounded.sm}"
    padding: "0.65rem 1rem"
  button-primary-hover:
    backgroundColor: "{colors.emerald-deep}"
    textColor: "#FFFFFF"
    rounded: "{rounded.sm}"
    padding: "0.65rem 1rem"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "1rem"
---

# Hệ thống thiết kế: RE:LOOP

## Tổng quan

**Ngôi sao sáng tạo: "Tủ đồ tuần hoàn"**

RE:LOOP thể hiện thời trang tuần hoàn theo cách quen thuộc, ấm áp và chu đáo thay vì quá công nghệ. Các mặt nền kem và cát tạo cảm giác giống giấy mềm, trong khi màu xanh ngọc lục sâu thể hiện độ tin cậy và hành động. Những nét serif mang chất xuất bản tạo điểm nhấn, nhưng các màn hình vận hành vẫn gọn gàng và dễ đọc.

Hệ thống cân bằng không khí thị trường có cảm giác hữu hình với các công cụ bán hàng và quản lý đơn hàng thực tế. Sắc nhấn ấm nhẹ, góc bo mềm và bóng đổ tiết chế giúp trải nghiệm thân thiện mà không biến quy trình nhiều dữ liệu thành màn hình trang trí.

**Đặc điểm chính:**
- Mặt nền trung tính ấm với xanh ngọc lục sâu làm màu hành động
- Chữ serif mang tính xuất bản kết hợp với chữ sans hình học thân thiện
- Khung bo mềm và bóng đổ lệch thấp
- Độ dày vừa đủ cho vận hành, đủ thoáng để đọc
- Nội dung tiếng Việt với ngôn ngữ trạng thái và hành động rõ ràng

## Màu sắc

Bảng màu trung tính ấm và dịu, trong đó xanh ngọc lục dành riêng cho các tín hiệu bền vững có ý nghĩa, độ tin cậy và hành động chính.

### Màu chính
- **Xanh ngọc lục rừng sâu** (`#047857`): Nút lấp đầy chính, trạng thái đang hoạt động và tín hiệu sinh thái nổi bật.
- **Xanh xanh lá đậm** (`#064E3B`): Nhấn mạnh, số liệu người bán và trạng thái độ tin cậy cao.

### Màu phụ
- **Xanh sage tuần hoàn** (`#607966`): Sắc nhấn thực vật hỗ trợ trong phần giới thiệu và giải thích.
- **Gạch nung ấm** (`#B36F58`): Sắc nhấn ấm mang tính con người cho nội dung kể chuyện phụ.
- **Cát trầm** (`#A58A5D`): Sắc trung tính có cảm giác hữu hình cho chi tiết xuất bản và minh họa.
- **Oải hương dịu** (`#817197`): Sắc nhấn tần suất thấp tạo điểm nhấn và nhịp thị giác.

### Màu trung tính
- **Nền giấy** (`#FAF8F5`): Mặt nền chính của trang.
- **Mặt ấm** (`#F5F2EB`): Bảng dịu và khu vực phụ.
- **Mặt trắng** (`#FFFFFF`): Thẻ và điều khiển.
- **Mực** (`#111827`): Tiêu đề và văn bản chính.
- **Mực nhẹ** (`#374151`): Nội dung chính và dữ liệu bảng.
- **Mực trầm** (`#6B7280`): Nhãn phụ và siêu dữ liệu.
- **Đường kẻ ấm** (`#E8E2D5`): Viền và đường phân cách.

## Kiểu chữ

**Chữ hiển thị:** Fraunces, Georgia, serif
**Chữ nội dung:** Plus Jakarta Sans, Inter, -apple-system, BlinkMacSystemFont, sans-serif
**Chữ nhãn/mono:** IBM Plex Mono, monospace

Fraunces tạo giọng điệu xuất bản đặc trưng cho tiêu đề chính và khoảnh khắc sản phẩm giàu biểu cảm. Plus Jakarta Sans giữ giao diện thị trường và quản lý rõ ràng. IBM Plex Mono được dùng tiết chế cho dữ liệu, mã và thông tin đo lường thay vì làm giọng điệu trang trí chung.

### Hệ phân cấp
- **Hiển thị:** Fraunces đậm, đáp ứng theo kích thước, khoảng 1.8–4.5rem cho tiêu đề khu vực và chiến dịch.
- **Tiêu đề lớn:** Plus Jakarta Sans độ đậm 800, khoảng 1.7–2.25rem cho tiêu đề người bán và nội dung.
- **Tiêu đề:** Độ đậm 700–800, khoảng 1.1–1.5rem cho thẻ và bảng.
- **Nội dung:** Độ đậm 400–600, 0.875–1rem, phù hợp với đoản văn đọc 65–75ch.
- **Nhãn:** Độ đậm 600–800, 0.7–0.82rem, giãn chữ chặt cho điều khiển và trạng thái.

## Bố cục

Hệ thống máy tính dùng khung chứa căn giữa, đáp ứng và có chiều rộng tối đa lớn cùng khoảng cách dọc cấp cao thoáng. Khu vực vận hành dùng khoảng cách mô-đun `0.75–1rem`, lưới tóm tắt bốn cột khi có đủ không gian và bộ lọc ngang tự thu gọn hoặc cuộn trên màn hình nhỏ.

Ở kích thước di động, bảng trở nên cuộn ngang hoặc bảng chi tiết dùng bố cục xếp chồng. Bottom sheet và điều khiển cố định tràn chiều rộng xuất hiện trong luồng cần tập trung. Giữ tối thiểu `1rem` lề ngang và vùng chạm điều khiển tối thiểu 44px.

## Chiều sâu và độ nổi

Chiều sâu chủ yếu dựa trên màu sắc: mặt nền ấm phân biệt với thẻ trắng, viền định nghĩa cấu trúc và bóng đổ mềm, gọn.

### Từ vựng bóng đổ
- **Thẻ:** `0 2px 6px rgba(17, 24, 39, 0.03), 0 14px 36px -22px rgba(17, 24, 39, 0.2)`: Thẻ mặc định và nội dung nổi.
- **Nổi:** `0 12px 30px -16px rgba(17, 24, 39, 0.22), 0 4px 12px rgba(17, 24, 39, 0.05)`: Thẻ hover, menu, hộp thoại và mặt tạm thời.

## Hình dạng

Ngôn ngữ thị giác dùng hình chữ nhật bo góc và dạng viên thuốc. Thẻ chính dùng bán kính `1–1.75rem`, điều khiển dùng `0.65–0.9rem`, còn trạng thái hoặc siêu dữ liệu gọn dùng hình viên thuốc. Viền mỏng và ấm thay vì đậm hoặc bão hòa.

## Thành phần

### Nút
- **Chính:** Nền xanh ngọc lục sâu, chữ trắng, chiều cao tối thiểu 44px, bo góc vừa và đệm dọc 0.65rem/ngang 1rem.
- **Phụ:** Nền trắng ấm hoặc cát, chữ tối và viền ấm mỏng.
- **Hover:** Làm xanh hoặc nền đậm hơn nhẹ; giữ chuyển động ngắn và tiết chế.
- **Focus:** Dùng vòng focus xanh ngọc lục rõ ràng và không bao giờ loại bỏ focus bàn phím.

### Thẻ và khung chứa
- Mặt trắng hoặc ấm, viền ấm mỏng, bán kính vừa đến lớn và bóng thẻ mềm.
- Bảng vận hành dùng cùng mặt nền và viền nhưng giảm bán kính và bóng trong khu vực dày.

### Trạng thái
- Dùng huy hiệu trạng thái hình viên thuốc với tổ hợp chữ và nền phân biệt.
- Nội dung trạng thái phải rõ bằng tiếng Việt; màu sắc không được là cách duy nhất truyền đạt trạng thái.

### Ô nhập
- Chiều cao tối thiểu 44px, khung bo 0.65–0.9rem, viền trung tính mỏng và vòng focus rõ ràng.
- Nội dung xác thực và lỗi đặt cạnh trường nhập và nêu cách khắc phục.

## Nên làm và không nên làm

- **Nên:** Dùng xanh ngọc lục cho hành động quan trọng và tín hiệu thời trang tuần hoàn.
- **Nên:** Giữ dữ liệu người bán và đơn hàng dễ quét bằng nhãn gọn và độ tương phản trạng thái mạnh.
- **Nên:** Giữ nội dung ưu tiên tiếng Việt và bảng màu trung tính ấm hiện có.
- **Nên:** Đánh dấu rõ thanh toán mô phỏng, rút tiền và dữ liệu demo.
- **Không:** Thêm họ sắc nhấn bão hòa khác lên trên bảng màu hiện tại.
- **Không:** Dùng bóng đổ lệch cứng nặng hoặc trang trí kính.
- **Không:** Dùng monospace làm văn bản trang trí; chỉ dành cho code, mã và dữ liệu đo lường.
- **Không:** Tự tạo số liệu bền vững hoặc bằng chứng xã hội chưa được xác nhận.
