# SORAE HOME v0.1.0 Beta

Theme Component độc lập cho diễn đàn Sorae.vn. Không phải plugin Ruby; không sửa
SORAE TRỰC TIẾP hoặc SORAE QUẢN LÝ HỒ CÂU, không migration, không ghi cơ sở dữ liệu,
không gọi API tạo/sửa/xóa.

## Nội dung

- Hai lối tắt Sorae Trực Tiếp và Quản lý hồ câu trên trang chủ (/, /categories, /latest).
- Màu xanh dương nhạt và xanh lá nhạt, icon, cùng hai cột trên mobile.
- Giải/sự kiện công khai đang diễn ra trước, sau đó sắp diễn ra; tối đa 2 mặc định.
- Một cột giải trên điện thoại; giao diện tự lấy màu sáng/tối từ palette Discourse.
- Không có giải phù hợp hoặc API không dùng được: ẩn phần giải, giữ các nút của
  plugin đang bật. Mặc định không hiển thị trên trang bài viết, trang quản lý hoặc trang giải đấu.
- Nút quản lý: tài khoản có `sorae_manager_allowed` được mở thẳng
  `/quan-ly-ho-cau`, kể cả nhân viên được mời. Người khác mở
  `manager_intro_path` (mặc định `/g/chu-ho-cau`).
- Làm mới danh sách khoảng mỗi 120 giây nếu mở trang; dừng khi rời component,
  không gọi khi tab đang ẩn. Timeout toàn bộ lượt tải 15 giây.

## Cài đặt trên Discourse

1. Đăng nhập tài khoản admin. Vào Admin → Appearance (Giao diện) →
   Themes & components (Chủ đề & thành phần) → Components.
2. Bấm Install (Cài đặt) → From your device (Từ thiết bị), chọn nguyên ZIP
   SORAE HOME, không giải nén khi upload.
3. Mở SORAE HOME, thêm theme đang sử dụng vào “Include component on these
   themes” hoặc thêm SORAE HOME tại “Included components” của theme.
   Gắn vào theme desktop và mobile nếu site sử dụng theme riêng.
4. Mở trang chủ. Tải lại trang sau khi lưu. Kiểm tra bằng cửa sổ ẩn danh,
   tài khoản thành viên, tài khoản admin/chủ hồ và điện thoại.
5. Nếu không thấy dưới ô tìm kiếm, đổi setting `position` từ
   `welcome_banner` sang `discovery_top`, lưu và tải lại. Chỉ một outlet
   được kích hoạt tại một thời điểm. Vị trí thay thế có thể nằm dưới dãy tab
   điều hướng nhưng trên danh sách nội dung, tùy phiên bản/theme.
6. Không cần chạy SSH hoặc `./launcher rebuild app` để cài theme component.

Cách cài từ GitHub (tùy chọn): giải nén ZIP sao cho about.json nằm ở gốc repo,
tạo repository dành riêng cho SORAE HOME, sau đó chọn Install from a Git
repository. Không ghi đè hai repo plugin. Chưa tạo repo/publish tự động từ bản này.

## Settings

| Setting | Mặc định | Ý nghĩa |
| --- | --- | --- |
| enabled | true | Bật toàn bộ SORAE HOME |
| position | welcome_banner | Dưới ô tìm kiếm; dự phòng discovery_top |
| show_live_shortcut | true | Nút Trực Tiếp |
| show_manager_shortcut | true | Nút Quản lý hồ câu |
| show_events | true | Giải và sự kiện công khai |
| event_limit | 2 | Số thẻ tối đa (1–3) |
| manager_intro_path | /g/chu-ho-cau | Link nội bộ cho người chưa có quyền; có thể đổi sang bài giới thiệu/đăng ký |

Các nút tự ẩn nếu plugin tương ứng không bật trong site settings.
Nếu nhóm Chủ hồ câu không công khai, hãy đổi manager_intro_path sang URL
bài giới thiệu công khai, ví dụ /t/gioi-thieu/123 (ID ví dụ, chọn bài thật).
Theme không cấp quyền vào nhóm, không tự cấp quyền Manager.

## Bảo mật và tương thích

Đối chiếu mã nguồn Sorae Trực Tiếp v0.1.27 và Manager v0.4.10:
- GET /giai-dau/list.json?status=running&page=1 (và upcoming khi cần).
- API công khai sử dụng `visibility_mode`, `display`, `list_bucket`,
  `server_now` và `logged_in`. Theme chủ động gửi fetch với
  `credentials: "omit"`, không gửi cookie/tài khoản để luôn lấy góc nhìn khách.
- Loại bỏ private, link-only, payload có quyền quản lý hoặc schema sai.
  Chỉ hiển thị tiêu đề, trạng thái, hồ, lịch và số lượng nếu được công khai.
  Không dùng share_token, dữ liệu chủ hồ, thông tin cần thủ hay nhật ký.
- Nếu hồ ẩn danh tính, link dùng /giai-dau?id=ID để không lộ slug.
- Loại giải kết thúc, hủy, chờ trao giải; lịch quá hạn bị loại nếu lịch công khai.
  Nếu lịch bị ẩn, sử dụng trạng thái công khai của máy chủ, không suy đoán thời gian.
- Tối đa 2 trang cho mỗi trạng thái; giữ thứ tự giải đang diễn ra trước.
  Với các giải sắp diễn ra, sắp gần nhất trong các trang đã lấy, không quét cả lịch sử.
- Nếu diễn đàn yêu cầu đăng nhập toàn site và chặn API công khai cho khách,
  phần giải sẽ tự ẩn. Không dùng API xác thực để vượt cơ chế này.
- Nếu quyền công khai thay đổi, thẻ cập nhật ở lần tải tiếp theo (khoảng 2 phút
  khi trang đang hoạt động). Truy cập trang chi tiết vẫn do plugin kiểm tra quyền.
- Không tải thư viện bên thứ ba hoặc ảnh từ nguồn bên ngoài.

Dùng Discourse hiện đại có Glimmer .gjs và api.renderInOutlet; mặc định
outlet welcome-banner-below-input (đã có trong mã Discourse đời hiện đại).
Nếu bản/theme đang chạy không có outlet này, chọn discovery_top.

## Kiểm thử

Chạy `node --test tests/sorae-home.test.mjs` ở thư mục component (Node 22+).
14/14 bài kiểm thử logic đạt trên Node 24: lọc quyền, cờ hiển thị, thời gian,
định tuyến nội bộ, thứ tự, phân trang, giới hạn, response lỗi và request ẩn danh.

Bản này **chưa chạy trên Discourse thật** và chưa render trên browser thật
trong môi trường tạo file. Cần kiểm thử khi cài (khuyến nghị theme thử/preview):
- Trang chủ desktop, iPhone/Android 320–430px, sáng/tối.
- Hai nút đúng đích; người chưa có quyền đi đến trang giới thiệu/nhóm,
  người có quyền mở thẳng Manager.
- Có/không có giải công khai; có nhiều hơn 2 giải; có giải riêng tư để chắc chắn
  không xuất hiện; ẩn các cờ lịch/danh tính/số lượng; đổi setting và tải lại.
- Mở bài viết và hai plugin: không xuất hiện SORAE HOME tại các trang đó.
- Nếu API lỗi hoặc plugin tắt: phần còn lại của diễn đàn hoạt động bình thường.
- Fallback outlet khi theme không có search banner hiện đại.

Gỡ bỏ: tắt enabled hoặc bỏ component khỏi theme; tải lại trang. Không làm mất
dữ liệu của hai plugin.

Tài liệu Discourse:
- https://meta.discourse.org/t/installing-a-theme-or-theme-component/63682
- https://meta.discourse.org/t/theme-developer-tutorial-4-using-outlets-to-insert-and-replace-content/357799
- https://meta.discourse.org/t/add-settings-to-your-discourse-theme/82557
