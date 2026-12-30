// Cấu trúc: chủ đề, câu hỏi, đáp án đúng, 3 đáp án nhiễu, giải thích.
// Game đảo vị trí các lựa chọn. Nguồn và ghi chú biên soạn trong README.md.
window.QUIZ = [
['Tân Mỹ','Tamy là linh vật của phường nào ở TP.HCM?','Tân Mỹ','Tân Thuận','Phú Thuận','Tân Hưng','Tamy là biểu tượng của phường Tân Mỹ.'],
['Tân Mỹ','Phường Tân Mỹ mới ở TP.HCM được thành lập năm nào?','2025','2020','2015','2023','Tân Mỹ được thành lập trong đợt sắp xếp năm 2025.'],
['Tân Mỹ','Địa bàn phường Tân Mỹ trước đây thuộc quận nào?','Quận 7','Quận 1','Quận 4','Quận 8','Đây là một phần của Quận 7 cũ.'],
['Tân Mỹ','Toàn bộ phường nào của Quận 7 cũ được nhập vào Tân Mỹ?','Tân Phú','Tân Quy','Tân Phong','Tân Kiểng','Toàn bộ Tân Phú và một phần Phú Mỹ tạo thành Tân Mỹ.'],
['Tân Mỹ','Ngoài Tân Phú, phần đất của phường cũ nào tạo nên Tân Mỹ?','Phú Mỹ','Phú Thuận','Tân Hưng','Bình Thuận','Một phần Phú Mỹ được nhập vào Tân Mỹ.'],
['Tân Mỹ','Tamy ra mắt tại quảng trường nào vào tháng 12/2026?','Tân Mỹ','Ba Đình','Lâm Viên','Đông Kinh Nghĩa Thục','Lễ ra mắt diễn ra ở Quảng trường Tân Mỹ.'],
['Tân Mỹ','Tại lễ hội cuối năm 2026, Tamy khoác áo theo dịp nào?','Giáng sinh','Trung thu','Tết Đoan Ngọ','Quốc khánh','Tamy diện áo choàng Giáng sinh từ vật liệu tái chế.'],
['Tân Mỹ','Tên chuỗi lễ hội mở màn tháng 12/2026 ở Tân Mỹ là gì?','Tân Mỹ diệu kỳ','Mùa hè xanh','Trăng rằm','Vui cùng biển','Tân Mỹ diệu kỳ khai mạc ngày 5/12/2026.'],
['Tân Mỹ','Dáng đầu của Tamy gợi hình ảnh nào của dòng sông?','Giọt nước','Thuyền buồm','Sóng lớn','Cây cầu','Dáng giọt nước gợi nhớ những dòng sông.'],
['Tân Mỹ','Trên đầu Tamy, chi tiết nào tượng trưng cho sức sống mới?','Mầm xanh','Ngọn nến','Vương miện','Chong chóng','Mầm xanh vươn lên tượng trưng cho sự phát triển.'],
['Tân Mỹ','Tượng Tamy dịp Giáng sinh 2026 sử dụng loại vật liệu nào?','Vật liệu tái chế','Đá cẩm thạch','Đồng nguyên khối','Băng tuyết','Học sinh và người dân cùng góp vật liệu tái chế.'],
['Tân Mỹ','Linh vật năm Đinh Mùi ở quảng trường Tân Mỹ là con gì?','Dê','Ngựa','Rồng','Mèo','Dê vàng đón năm Đinh Mùi 2027.'],
['Đố vui','Tàu điện chạy về phía biển. Khói động cơ bay về đâu?','Không có khói','Về biển','Về núi','Lên trời','Tàu chạy bằng điện nên không có khói động cơ.'],
['Đố vui','Tamy vượt bạn đang chạy thứ hai. Tamy đứng thứ mấy?','Thứ hai','Thứ nhất','Thứ ba','Cuối cùng','Tamy vừa chiếm vị trí thứ hai của bạn ấy.'],
['Đố vui','Một năm có bao nhiêu tháng có ít nhất 28 ngày?','12 tháng','1 tháng','2 tháng','11 tháng','Tháng nào cũng có ngày 28.'],
['Đố vui','Món gì càng lau khô cho bạn thì chính nó càng ướt?','Khăn tắm','Cái lược','Đôi dép','Viên phấn','Khăn hút nước từ người bạn.'],
['Đố vui','Có nhiều răng, không ăn được, mỗi sáng lại đi qua tóc. Là gì?','Cái lược','Cái kéo','Bàn chải','Cái nơ','Răng lược giúp gỡ tóc rối.'],
['Đố vui','Tamy có 3 quả dâu, ăn 1 rồi hái thêm 2. Còn mấy quả?','4 quả','2 quả','3 quả','5 quả','3 − 1 + 2 = 4 quả dâu.'],
['Đố vui','Hai mẹ con và bà ngoại cùng nhảy. Có mấy người mẹ?','2 người','1 người','3 người','4 người','Bà ngoại cũng là mẹ của mẹ.'],
['Đố vui','Trên bản đồ, thứ nào có tên và uốn lượn nhưng không hề ướt?','Dòng sông','Viên bi','Cái bàn','Quả bóng','Sông trên bản đồ chỉ là hình vẽ.'],
['Đố vui','Cứ hai nhịp Tamy vỗ tay một lần. Tám nhịp vỗ mấy lần?','4 lần','2 lần','6 lần','8 lần','8 chia 2 bằng 4.'],
['Đố vui','Con gì có cánh sặc sỡ, khi bé lại là sâu?','Bươm bướm','Chim sẻ','Gà con','Dơi','Sâu bướm hóa nhộng rồi thành bướm.'],
['Đố vui','Một cân bông và một cân gạo, bên nào nặng hơn?','Bằng nhau','Bông','Gạo','Tùy màu bông','Mỗi bên đều nặng một cân.'],
['Đố vui','Cái gì có kim, có số mà không biết khâu?','Đồng hồ','Quyển sách','Cây bút','Cục tẩy','Kim đồng hồ chỉ giờ và phút.']
];
