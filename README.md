# SORAE HOME v0.1.1 Beta

Theme Component độc lập cho diễn đàn Sorae.vn. Không phải plugin Ruby; không sửa
SORAE TRỰC TIẾP hoặc SORAE QUẢN LÝ HỒ CÂU, không migration, không ghi cơ sở dữ liệu,
không gọi API tạo/sửa/xóa.

## Thay đổi v0.1.1 Beta (mobile)
- Desktop giữ nguyên vị trí đã chọn trong bản 0.1.0.
- Mobile dùng outlet độc lập `above-main-container` phía trên nội dung diễn đàn,
  không phụ thuộc welcome banner; đọc `site.mobileView` lúc render để chỉ một
  component hiện ở một thời điểm, kể cả đổi kích thước cửa sổ.
- Nút xanh dương Giải đấu dành cho khách và người đã đăng nhập khi Live được bật.
  Nút xanh lá Quản lý hồ câu chỉ hiện trong chế độ mobile nếu Manager được bật
  và plugin xác nhận người dùng có quyền (`sorae_manager_allowed`).
  Chủ hồ, admin và nhân viên đã được cấp quyền tiếp tục được truy cập trực tiếp.
- Hai nút cùng hàng; nếu chỉ có một nút thì chiếm toàn chiều rộng. Giải công khai
  vẫn hiện một cột. Desktop giữ tên, màu sắc và link giới thiệu cho người chưa có quyền.
- Không thay đổi API, dữ liệu, phân quyền máy chủ hay hai plugin.

## Nội dung

- Hai lối tắt Sorae Trực Tiếp và Quản lý hồ câu trên trang chủ (/, /categories, /latest).
- Desktop màu xanh dương nhạt và xanh lá nhạt; mobile dùng hai nút màu xanh dương/xanh lá rõ ràng, có icon.
- Giải/sự kiện công khai đang diễn ra trước, sau đó sắp diễn ra; tối đa 2 mặc định.
- Một cột giải trên điện thoại; giao diện tự lấy màu sáng/tối từ palette Discourse.
- Không có giải phù hợp hoặc API không dùng được: ẩn phần giải, giữ các nút của
  plugin đang bật. Mặc định không hiển thị trên trang bài viết, trang quản lý hoặc trang giải đấu.
- Nút quản lý: tài khoản có `sorae_manager_allowed` được mở thẳng
  `/quan-ly-ho-cau`, kể cả nhân viên được mời. Người khác trên desktop mở
  `manager_intro_path` (mặc định `/g/chu-ho-cau`); trên mobile không hiện nút này.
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
5. Nếu desktop không thấy dưới ô tìm kiếm, đổi setting `position` từ
   `welcome_banner` sang `discovery_top`, lưu và tải lại. Mobile không phụ thuộc
   setting này. Vị trí chính xác có thể khác nhẹ theo phiên bản/theme.
   Nếu mobile vẫn không thấy, kiểm tra component đã gắn vào theme mobile, Live
   đang bật và `show_live_shortcut` đang bật. Chỉ một vị trí render nội dung
   tại một thời điểm.
6. Không cần chạy SSH hoặc `./launcher rebuild app` để cài theme component.

Cách cài từ GitHub (tùy chọn): giải nén ZIP sao cho about.json nằm ở gốc repo,
tạo repository dành riêng cho SORAE HOME, sau đó chọn Install from a Git
repository. Không ghi đè hai repo plugin. Chưa tạo repo/publish tự động từ bản này.

### Nâng cấp từ v0.1.0

- Nếu cài từ GitHub: cập nhật các file của repository SORAE HOME từ ZIP này,
  sau đó vào Admin → Appearance → Themes & components → SORAE HOME để cập nhật
  component (Update/Check for updates). Không đụng repo của Live hoặc Manager.
- Nếu cài ZIP trực tiếp: ghi lại settings của bản cũ; cài ZIP v0.1.1 và kiểm tra
  tên/version, ngắt bản cũ khỏi mọi theme đang dùng rồi gắn bản mới (không bật
  hai phiên bản cùng lúc). Chuyển lại các settings đã tùy chỉnh.
- Tải lại trang trên desktop và iPhone/Android. Giữ bản cũ chưa gắn vào theme
  để có thể quay lại nếu cần. Không cần rebuild Discourse qua SSH.

## Settings

| Setting | Mặc định | Ý nghĩa |
| --- | --- | --- |
| enabled | true | Bật toàn bộ SORAE HOME |
| position | welcome_banner | Chỉ desktop: dưới ô tìm kiếm; dự phòng discovery_top |
| show_live_shortcut | true | Nút Trực Tiếp |
| show_manager_shortcut | true | Nút Quản lý hồ câu; mobile chỉ hiện cho người có quyền |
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

Dùng Discourse hiện đại có Glimmer .gjs và api.renderInOutlet; mặc định desktop
dùng outlet welcome-banner-below-input (nếu không có, chọn discovery_top).
Mobile dùng above-main-container độc lập; phân biệt thiết bị qua site.mobileView
trong component để tương thích cơ chế viewport của Discourse hiện đại.

## Kiểm thử

Chạy `node --test tests/*.test.mjs` ở thư mục component (Node 22+).
20/20 bài kiểm thử logic đạt trên Node 24: giữ nguyên 14 bài cũ và thêm 6 bài
về vị trí desktop/mobile, chuyển viewport, trang chủ, hiển thị đúng quyền,
plugin/setting bị tắt và đăng ký outlet độc lập.

Bản này **chưa được biên dịch và chạy trên Discourse thật**; trình duyệt cục bộ
không khởi động được nên chưa xác nhận bố cục thực tế. Cần kiểm thử khi
cài (khuyến nghị theme thử/preview):
- Trang chủ desktop, iPhone/Android 320–430px, sáng/tối.
- Hai nút đúng đích; trên desktop người chưa có quyền đi đến trang giới
  thiệu/nhóm, mobile ẩn nút Manager; người có quyền mở thẳng Manager.
- Mobile không có welcome banner vẫn thấy thành phần; bật lại banner không
  làm trùng thành phần. Chuyển viewport không trùng hoặc mất nội dung.
- Kiểm tra theme mobile riêng đã include component.
- Có/không có giải công khai; có nhiều hơn 2 giải; có giải riêng tư để chắc chắn
  không xuất hiện; ẩn các cờ lịch/danh tính/số lượng; đổi setting và tải lại.
- Mở bài viết và hai plugin: không xuất hiện SORAE HOME tại các trang đó.
- Nếu API lỗi hoặc plugin tắt: phần còn lại của diễn đàn hoạt động bình thường.
- Desktop fallback outlet khi theme không có search banner hiện đại.

Gỡ bỏ: tắt enabled hoặc bỏ component khỏi theme; tải lại trang. Không làm mất
dữ liệu của hai plugin.

Tài liệu Discourse:
- https://meta.discourse.org/t/installing-a-theme-or-theme-component/63682
- https://meta.discourse.org/t/theme-developer-tutorial-4-using-outlets-to-insert-and-replace-content/357799
- https://meta.discourse.org/t/add-settings-to-your-discourse-theme/82557
- https://meta.discourse.org/t/designing-for-different-devices-touch-hover/367810
