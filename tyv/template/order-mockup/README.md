# Bienveillance · Order QR

Mở **Order-QR-Offline.html** bằng trình duyệt. Tệp này chứa giao diện, hình ảnh, phông chữ và dữ liệu cho cả năm menu. Có thể chép riêng tệp này sang máy khác để dùng khi không có mạng.

Khi chỉnh sửa, mở **index.html** để xem trực tiếp từ thư mục. Giữ các thư mục assets, scripts và styles cạnh tệp này.

## Kế hoạch tích hợp đã thực hiện

1. Đối chiếu bản Order QR ban đầu, giữ thứ tự tab, các ID, bộ lọc, lựa chọn, giá và giỏ hàng riêng của từng menu.
2. Dùng lại nhận diện của năm trang tham chiếu. Mỗi phần đầu trang có logo, tên cơ sở, tên menu và món hoặc dịch vụ nổi bật. Nhấn vào tên hoặc giá nổi bật để xem và thêm vào giỏ.
3. Điều chỉnh bố cục cho desktop, tablet và điện thoại. Màn hình hẹp hiển thị đủ năm tab trên hai hàng.
4. Đóng gói tài nguyên ngoại tuyến. Đối chiếu hai bản và thử các bước từ tìm món đến gọi thanh toán mô phỏng.

Ba tab Đại Nam dùng mẫu thẻ đánh số của Thái Y Đường. La Terrassé và Mộc Sa dùng chung phần giới thiệu, thanh chuyển món nổi bật và lưới ảnh theo nhóm.

## Bảng đối chiếu

| Tab | ID nhóm | Cơ sở | Menu tham chiếu | Mục nổi bật |
| --- | --- | --- | --- | --- |
| 1 | salon | Đại Nam Thái Y Viện | [Salon de Thé](https://salon-de-the-dai-nam.dinhngoc-kmai.chatgpt.site/) | Trà Ngũ Phúc |
| 2 | thuongthien | Đại Nam Thái Y Viện | [Thượng Thiện](https://dai-nam-thuong-thien-menu.dinhngoc-kmai.chatgpt.site/) | Cơm ngũ sắc Thượng Thiện |
| 3 | thaiy | Đại Nam Thái Y Viện | [Thái Y Đường](https://dai-nam-thai-y-duong-menu-tri-lieu.dinhngoc-kmai.chatgpt.site/) | Trị liệu đầu dưỡng sinh |
| 4 | rizdor | Ermitage du Riz d’Or | [La Terrassé](https://rizdor-ermitage-menu.dinhngoc-kmai.chatgpt.site/) | Lẩu Gà H’Mông và thịt lợn nướng mắc khén |
| 5 | mocsa | Mã Pì Lèng Hillstay | [Mộc Sa](https://moc-sa-menu.dinhngoc-kmai.chatgpt.site/) | Gà đen nướng và thịt lợn nướng mắc khén |

Các mục nổi bật là lựa chọn ban đầu từ dữ liệu mẫu. Thay ID trong danh sách featured ở scripts/brands.js để đổi món. Giá lấy trực tiếp từ dữ liệu tương ứng.

Ba menu của Đại Nam dùng chữ ký Bienveillance từ sơ đồ thương hiệu, logo ngang nguyên bản ở trang 5 và hoa văn trang 8 của DNTYV Brand Identity. Tiêu đề dùng Lato Medium, nội dung dùng Lato Light. Màu đỏ #B2292D theo RGB của trang 10. Màu nâu #473627 lấy từ ô mẫu vì mã RGB được in trùng với màu đỏ. Ba hình minh họa nét vàng nằm trong assets/dai-nam. Phông Lato 2.015 kèm giấy phép SIL OFL nằm trong assets/fonts.

La Terrassé thuộc Ermitage du Riz d’Or. Logo tròn gốc nằm ở assets/la-terrasse/ermitage-du-riz-dor.svg. Phần đầu dùng nền vàng, hoa văn bông lúa và ruộng bậc thang Hoàng Su Phì. La Terrassé dùng ảnh Mộc Sa cho lạp xưởng hấp, ba chỉ rang cháy cạnh, thịt lợn nướng mắc khén, cá chép ruộng chiên giòn và bò nướng tảng. Hai ảnh cuối là minh họa từ cá sông chiên và bò nướng cuốn lá cải. Danh sách đối chiếu TERRASSE_MOCSA_PHOTOS ở scripts/brands.js chỉ thay đổi nguồn ảnh.

 Mộc Sa thuộc Mã Pì Lèng Hillstay. Biểu trưng hình thoi nguyên bản nằm trong assets/moc-sa/logo.svg. Giao diện dùng màu đỏ #B21E21 và vàng #DB9F46 lấy từ biểu trưng, chữ ký Bienveillance và nét vẽ núi Mèo Vạc. Hai bộ ảnh ghép được định vị bằng CSS theo từng món. Không cần tải từ các trang tham chiếu khi mở menu.

## Cấu trúc và cập nhật

| Vị trí | Nội dung |
| --- | --- |
| assets | Logo, ảnh đồ uống, món ăn, mộc bản và phông chữ kèm giấy phép |
| scripts/menu-data.js | 81 món và dịch vụ, 4 set, giá, biến thể và nội dung tiếng Việt, Anh, Pháp, Nhật, Trung |
| scripts/brands.js | Tên, cơ sở, ID mục nổi bật, nhãn bổ sung và vị trí ảnh Mộc Sa |
| scripts/order.js | Tab, tìm kiếm, bộ lọc, hộp chi tiết, giỏ và đơn |
| scripts/assets.js | Đường dẫn dùng trong bản thư mục |
| styles/common.css và styles/responsive.css | Bố cục chung và các cỡ màn hình |
| styles/dai-nam.css | Nhận diện, phần đầu và thẻ chung cho Trà Viện, nhà hàng Thượng Thiện và Thái Y Đường |
| styles/salon-de-the.css, thuong-thien.css, thai-y-duong.css, la-terrasse.css, moc-sa.css | Giao diện từng menu |
| tools/build-offline.py | Đóng gói lại bản độc lập với Python 3 |

Thay đổi mã nguồn trong thư mục rồi chạy lệnh sau từ thư mục chứa index.html để cập nhật bản một tệp. Lệnh ghi lại Order-QR-Offline.html nên mọi điều chỉnh cần được lưu ở mã nguồn trước.

```sh
python3 tools/build-offline.py
```

## Tương thích với Order QR

Giữ nguyên lang-flags, topbar-brand, table-chip, mock-badge, main-tabs, panels, panel-{id}, item-dialog, dialog-title và toast. Ba tab con có thứ tự menu, cart, order. Các trường và nút dùng data-group, data-lang, data-sub, data-view, data-search, data-filter, data-detail, data-add, data-add-size, data-add-opt, data-id và name="mock-variant" như bản gốc.

Đây là bản mô phỏng tại bàn 05. Thuế VAT 8% và phí phục vụ 5% theo công thức mẫu ban đầu. Mọi thao tác đặt món, xác nhận và thanh toán chỉ diễn ra trong trình duyệt. Tải lại sẽ xóa giỏ và đơn. Trình duyệt có thể ghi nhớ tab cơ sở đã mở. Trang không gửi dữ liệu tới bếp, quầy hay cổng thanh toán.
