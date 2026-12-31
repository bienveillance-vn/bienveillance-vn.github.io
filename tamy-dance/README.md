# Tamy Dance • Zero to Hero

Game nhảy 3D kết hợp đố vui cho điện thoại. Bản 4 có nhạc nền màn hình chính, một bài nhảy không lời, 24 câu hỏi và hai chế độ chơi. Mã nguồn, đồ họa, nhạc, phông chữ, Three.js và 8th Wall đều nằm trong thư mục này. Game không cần máy chủ ứng dụng, cơ sở dữ liệu, khóa API hay bước build.

## Đưa lên GitHub Pages

1. Giải nén. Mở thư mục chứa index.html. Chép toàn bộ nội dung vào gốc nhánh main của kho dùng cho Pages, hoặc vào một thư mục con như tamy/ trên trang đã có. Giữ nguyên tên, chữ hoa thường và các thư mục con. Đừng chỉ tải tệp ZIP lên.
2. Với kho mới, mở Settings → Pages → Build and deployment → Deploy from a branch. Chọn main và /(root), sau đó Save. Nếu kho dùng nguồn /docs, đặt nội dung trong docs/ và chọn /docs.
3. Khi Pages xuất bản xong, mở địa chỉ HTTPS hiển thị trong Pages. Nếu đặt trong thư mục con, thêm /tamy/ vào đường dẫn. Ví dụ https://TEN-TAI-KHOAN.github.io/TEN-KHO/tamy/.
4. Dùng Chrome trên Android hoặc Safari trên iPhone có camera sau và cảm biến chuyển động. Mở bằng trình duyệt chính, nhất là khi quét mã từ ứng dụng khác. Dùng màn hình dọc. Không mở trực tiếp index.html qua file:// để thử AR.

[Hướng dẫn GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Đặt Tamy trên sàn

Chọn Chơi AR rồi cấp quyền camera và cảm biến nếu được hỏi. Quét chậm mặt sàn có chi tiết và đủ sáng. Khi vòng ngắm ổn định và chuyển xanh, chạm vào vòng hoặc nút Đặt Tamy trên sàn. Nút khung ngắm cho phép quét và đặt lại trong cùng lượt. Câu hỏi tạm dừng khi đặt lại.

8th Wall World Tracking cập nhật một mặt sàn ngang Y = 0. Điểm đặt ở giao của tia qua tâm vòng ngắm và sàn đang theo dõi. Khi có kết quả bề mặt tương ứng từ hitTest, game dùng tọa độ ngang của kết quả đó. Điểm đơn lẻ trên vật thể không quyết định độ cao. Đây là ước tính từ camera, có thể trôi trên sàn phản chiếu hoặc trơn ít chi tiết. Không cần GPS hoặc mốc ngoài. Tamy giữ vị trí trong thế giới AR nên hãy hướng điện thoại về vị trí đã đặt.

## Camera và khung câu hỏi

- Chạm nút máy ảnh để chụp JPEG. Giữ khoảng 0,42 giây để bắt đầu quay và thả tay để dừng. Tối đa 30 giây, có đồng hồ đếm ngược. Chỉ quay khi trình duyệt hỗ trợ MediaRecorder và captureStream. Tệp MP4 hoặc WebM tùy thiết bị. Có thể không có tiếng khi trình duyệt không hỗ trợ lấy nhạc từ trình phát.
- Ảnh và video gồm khung hình AR hoặc sân khấu 3D với Tamy, không kèm giao diện trò chơi. Không yêu cầu micro. Tệp nằm tạm trong bộ nhớ và không được tải lên máy chủ. Trong phần xem lại, chọn Tải xuống hoặc Chia sẻ nếu được hỗ trợ trước khi bấm Tiếp tục. Đóng phần xem lại sẽ bỏ bản tạm.
- AR mở ở dạng thu gọn. Chạm mũi tên cạnh số câu để đổi giữa danh sách lựa chọn và bốn nút đáp án. Thứ tự A–D và đồng hồ được giữ nguyên. Mở rộng để xem thêm lời giải.

## Một lượt chơi

- Tamy tự chuyển từ nhảy sang chà và xoay hai bàn tay với bọt xà phòng, đá chân rồi xoay người theo nhịp. Động tác rửa tay không cần bấm nút.
- Khung đố vui dành sẵn chỗ cho câu hỏi, bốn đáp án và lời giải, kể cả khi đang đọc đề.
- Vòng gồm 8 câu, luân phiên 4 câu Tân Mỹ và 4 câu đố vui. Câu hỏi hiện trước 2,15 giây. Bốn phương án được xáo trộn, sau đó mới bắt đầu đếm 12 giây. Chọn một phương án hoặc chờ hết giờ để thấy đáp án và giải thích.
- Từ 0 đến 1 câu đúng là Zero, 2 đến 3 là Rookie, 4 đến 5 là Star, 6 đến 8 là Hero. Mỗi câu đúng thêm một giọt và gọi khiên neon Bienveillance, kể cả hai giọt thưởng sau Hero. Mỗi câu đúng được 100 điểm cộng 4 điểm mỗi giây còn lại, làm tròn lên, và 10 điểm cho mỗi câu đúng liên tiếp trước đó trong chuỗi. Điểm thưởng vật phẩm không thay thế số câu đúng.
- Năng lượng bắt đầu ở 82%, hao 4,55 điểm mỗi giây. Dưới 31%, Tamy nhảy chậm. Khi cạn năng lượng, Tamy đứng thở. Hộp SuSu đưa năng lượng về 100% và gọi một bạn SuSu bay ra từ phía sau Tamy, tiến về phía màn hình rồi biến mất. Có thể bấm liên tục. Mỗi 6 giây chỉ cộng 25 điểm một lần.
- Tặng Sách Thái Y cộng 1 trí tuệ và 35 điểm, chờ 10 giây. Áo dài Đại Nam Thái Y Viện cộng 2 trí tuệ và 50 điểm, chờ 15 giây. Cả hai vật phẩm làm mắt sáng, Tamy bay lên cùng các biểu tượng vàng. Sách tạo bong bóng mang dấu vàng Bienveillance. Áo dài đỏ cổ đứng tự ẩn sau 12 giây. Mỗi 2 trí tuệ thêm 1 giây từ câu tiếp theo, tối đa 3 giây.
- Tạm dừng để nghỉ. Kỷ lục lưu trên trình duyệt. Không có bảng xếp hạng trực tuyến. Mã trò chơi không tải ảnh camera hay câu trả lời lên máy chủ.

## Cập nhật nội dung

### Bài hát

Nhạc màn hình chính nằm ở assets/intro.mp3 và lặp cho đến khi vào chơi. Nếu trình duyệt chặn tự phát, nhấn Bật nhạc.

Chép MP3 do bạn sở hữu hoặc được phép sử dụng vào assets/. Thêm một dòng trong data/music.js, cách dòng trước bằng dấu phẩy. Khi có từ hai bài, tên bài trên màn hình đầu trở thành danh sách chọn. Nhạc lặp lại cho đến hết lượt. BPM điều khiển nhịp nhảy cơ bản.

~~~js
window.TRACKS = [
  { title: 'Nhịp mầm xanh', file: 'assets/mam-xanh.mp3', bpm: 120 },
  { title: 'Bài của tôi', file: 'assets/bai-cua-toi.mp3', bpm: 110 }
];
~~~

### Câu hỏi

Sửa data/quiz.js bằng trình soạn thảo UTF-8. Mỗi dòng gồm chủ đề, câu hỏi, đáp án đúng, ba phương án nhiễu và lời giải. Giữ ít nhất 4 câu của mỗi nhóm Tân Mỹ và Đố vui để tránh lặp trong một lượt. Ưu tiên đáp án ngắn cho màn hình điện thoại. Tải lại trang sau khi xuất bản thay đổi.

### Tệp chính

- index.html và ui.css quản lý bố cục, nút và màn hình chơi.
- character.js dựng hình học Tamy bằng Three.js, điều khiển nhảy, thở, uống, mặc áo dài, bay và ánh mắt.
- effects.js tạo nhân vật SuSu, bong bóng và khiên neon bằng Three.js.
- capture.js quản lý chụp, quay, xem lại và lưu tệp.
- ar.js nạp 8th Wall theo yêu cầu, xử lý camera và vị trí đặt.
- game.js xử lý luật chơi, thời gian, nhạc, xếp hạng và điểm.
- assets/ gồm ảnh sản phẩm, huy hiệu, tựa game, nền sân khấu, nhạc và chữ. vendor/ gồm các thư viện và giấy phép.

## Nguồn biên soạn

- [Cổng TTĐT Chính phủ TP.HCM, mục 19 và 20 về phường mới](https://tphcm.chinhphu.vn/danh-sach-chinh-thuc-168-phuong-xa-cua-tphcm-sau-sap-xep-101250617000144317.htm). Phường Tân Mỹ hình thành từ toàn bộ phường Tân Phú và phần còn lại của phường Phú Mỹ thuộc Quận 7 cũ.
- [Tuổi Trẻ, lễ hội Tân Mỹ diệu kỳ](https://tuoitre.vn/phuong-tan-my-to-chuc-le-hoi-suot-2-thang-doanh-thu-trai-nghiem-danh-cham-lo-nguoi-dan-kho-khan-dip-tet-100261205204812562.htm).
- [VnExpress, linh vật ở Quảng trường Tân Mỹ](https://vnexpress.net/de-vang-keo-xe-qua-giang-sinh-o-tp-hcm-5153050.html).
- [Câu chuyện về tạo hình Tamy](https://thuonghieuphattrien.com/tamy-tu-linh-vat-do-thi-den-tai-san-so-huu-tri-tue-van-hoa.html).
- [AVAKids, câu đố vui cho trẻ em](https://www.avakids.com/me-va-be/cau-do-hack-nao-1580960). Các câu đố được biên soạn lại hoặc viết mới cho trò chơi.
- Nhân vật và hộp SuSu được dựng theo ảnh do người dùng cung cấp. Dấu vàng và dấu đỏ lấy từ bộ hình nhận diện Bienveillance. Áo dài đỏ viền vàng là thiết kế minh họa. Nhịp mầm xanh là nhạc không lời tạo riêng cho bản thử nghiệm này.

## Công nghệ và giấy phép

- Three.js 0.160.1, MIT, xem vendor/THREE-LICENSE.txt. Nunito, SIL Open Font License, xem vendor/OFL.txt.
- 8th Wall Engine by Niantic Spatial. Copyright © 2026 Niantic Spatial, Inc. All rights reserved. The engine is distributed under the XR Engine License Agreement, including its disclaimer of warranties. See [license and disclaimer](vendor/xr/LICENSE) or [online agreement](https://github.com/8thwall/engine/blob/main/LICENSE). Retain these notices and the original engine files.
- [8th Wall](https://github.com/8thwall) · [Bản phân phối có World Tracking](https://github.com/8thwall/engine) · [Hit test](https://8thwall.org/docs/api/engine/xrcontroller/hittest). Bản này đóng gói @8thwall/engine-binary 1.0.0, tải phần SLAM khi bấm AR.
- Đây là bản thử nghiệm độc lập. Trước khi công bố dưới tên các thương hiệu, hãy xác nhận quyền sử dụng linh vật, bao bì và nhận diện với các bên liên quan.

## Kiểm tra tại địa điểm

Thử ở vị trí thật bằng ít nhất một máy Android và một iPhone. Kiểm tra cho phép và từ chối camera, đặt trên mặt sàn, nhích máy ngang để quan sát độ trôi, đặt lại, bật nhạc, hết năng lượng, cả ba vật phẩm, đồng hồ, chơi lại và thoát AR. Ưu tiên bề mặt khô, đủ sáng, ít phản chiếu. Nếu theo dõi kém, trở về màn hình đầu và chọn Chơi 3D.
