# Đà Nẵng 3D · Cầu Rồng 0.6

Bốn góc ban ngày theo ảnh toàn cảnh gồm Từ bờ đông, Hướng biển, Trần Thị Lý và Cầu Sông Hàn. Dùng mũi tên bên cạnh tên góc để chuyển cảnh. Kéo thanh ánh sáng về bên phải để trở lại ban đêm.

Cảnh thành phố được dựng trong district.js theo hình thái quan sát trên ảnh. Tỷ lệ nén dọc sông, đường bờ, cụm nhà, cây và tháp chỉ là ước lượng. Không sử dụng cho đo đạc hay chỉ đường. Không đóng gói ảnh tham chiếu.

Dùng mũi tên ở dưới màn hình để chọn Đêm sông Hàn, Từ trên cao, Nắng chiều, Hoàng hôn hoặc Đầu rồng. Mô hình 0.5 tham khảo bốn ảnh do người dùng cung cấp. Ảnh gốc không được đưa vào bản phát hành. Nắng chiều và hoàng hôn là các phối cảnh nghệ thuật, không mô phỏng vị trí mặt trời thực tế.
[Tham quan trực tuyến](https://danang-dragon-3d.vercel.app)

Bật biểu tượng loa để nghe âm thanh. Chọn **Điện ảnh** để xem tuyến camera 24 giây, nhấn Escape hoặc Kết thúc để trở về. Phun lửa từ giây 9, phun nước từ giây 16. Có thể chọn Trình diễn ở mọi tuyến tham quan thủ công.

## Tư liệu đối chiếu

- [Kích thước và nhịp cầu](https://vi.wikipedia.org/wiki/Cầu_Rồng). Dùng tỷ lệ 128–200–128 cho ba nhịp vòm. Tọa độ cảnh đã thu gọn và phóng đại chiều cao để dễ quan sát.
- [Ảnh toàn cảnh, đầu rồng, đuôi và cảnh đêm](https://en.wikipedia.org/wiki/Dragon_Bridge_(Da_Nang)#Gallery). Ảnh chỉ dùng để đối chiếu. Hình học dựng lại bằng Blender và Three.js.
- Vòng quay, tháp hành chính, bến đèn trái tim, hàng cây và khách sạn được dựng cách điệu. Vị trí không dùng cho định vị. Tiếng sông, lửa và nước tạo bằng Sound, không phải bản thu tại hiện trường.

## Thay đổi ở phiên bản 0.5

Kéo thanh ánh sáng từ chiều tới đêm ở bất kỳ góc nhìn thủ công nào. Đèn và màu trời thay đổi theo thanh trượt. Cảnh có 52 xe máy, 24 ô tô, 76 người đi bộ trên cầu, 40 người dọc bờ sông và 112 người đứng xem. Đây là mô phỏng minh họa, số lượng và vận tốc không lấy từ dữ liệu giao thông. Bản Blender chứa cầu. Các nhân vật, phương tiện, thành phố, chiếu sáng và mặt nước chạy bằng Three.js.

## Kiểm tra

Có thể chạy node views.cjs http://localhost:8082 và node street-test.cjs http://localhost:8082 để xem các ảnh kiểm tra trong /tmp.

Chạy node cinema-test.cjs http://localhost:8082 sau khi khởi động máy chủ cục bộ. Bài kiểm tra cần Chromium tại /usr/bin/chromium và ghi các khung hình vào /tmp.

Mở index.html bằng Chrome hoặc Edge hỗ trợ WebGL 2. Tệp chứa sẵn mô hình và thư viện. Có thể đưa riêng index.html lên máy chủ web tĩnh qua HTTPS. Chạy thử cục bộ với `python -m http.server 8082` tại thư mục đã giải nén rồi vào http://localhost:8082.

Kéo để xoay, cuộn hoặc chụm hai ngón để thu phóng. Dùng mũi tên cạnh tên góc nhìn. Nút đặt lại khôi phục góc đang chọn. Nút máy ảnh tải PNG. Chọn lại hiệu ứng đang chạy để dừng.

## Chỉnh sửa

- Mở CauRong.blend trong Blender 4.3.2. Các nhóm lưới chia theo vật liệu. Giữ tên vật liệu và hướng trục. Xuất glTF Binary thành bridge.glb với Y Up. Sao lưu trước khi chạy bridge.py vì mã này tạo lại mô hình và ghi vào thư mục chứa bridge.py.
- main.js điều khiển cảnh, ánh sáng và hiệu ứng. template.html chứa giao diện. Cài Node 22 trở lên, chạy `npm ci` rồi `node build.cjs` để đóng gói lại index.html. test.cjs dùng Chromium trên Linux và máy chủ cục bộ ở cổng 8082.
- Mô hình cách điệu, hai bờ và xe cộ minh họa. Cảnh động chạy trong trình duyệt. Không dùng mô hình để đo đạc hay suy ra lịch biểu diễn.

## Kế hoạch thử nghiệm 6 tuần

Giả định một lập trình viên WebGL và một họa sĩ 3D, có người địa phương hỗ trợ kiểm chứng. Các chỉ tiêu dưới đây là mục tiêu đề xuất.

| Tuần | Công việc | Điều kiện chuyển bước |
|---|---|---|
| 1 | Mời 5 khách du lịch và 5 người Đà Nẵng thử trên điện thoại. Yêu cầu tìm góc đẹp, xem lửa rồi lưu ảnh. Quan sát trước khi hướng dẫn. | 8/10 người tự bật được màn diễn trong 15 giây. Ghi 3 điểm gây lúng túng thường gặp nhất. |
| 2 | Chụp tư liệu có quyền sử dụng từ hai bờ và trên cầu. Đối chiếu đầu, vảy, đuôi, trụ, đường dẫn và các tòa nhà dễ nhận biết. | So 3 khung hình cùng góc với ảnh thật và nhờ 2 người địa phương duyệt. |
| 3 | Tạo cảnh mở đầu 20 giây từ mặt nước lên đầu rồng, thêm nút bỏ qua, chế độ giảm chuyển động, thuyết minh Việt và Anh có phụ đề. | Kiểm chứng nội dung với nguồn thành phố, ghi ngày cập nhật. Thử cả khi tắt tiếng. |
| 4 | Nén lưới, giảm độ phân giải phản chiếu khi máy chậm, bổ sung ảnh tĩnh cho thiết bị thiếu WebGL. | Đo trên Android tầm trung và iPhone qua 4G. Mục tiêu tương tác trong 5 giây và đạt 30 khung hình/giây khi phun nước. |
| 5 | Tạo bưu thiếp dọc 9:16, liên kết mở đúng góc đã chụp và nút chia sẻ hệ thống. Thử hai cách mở đầu, tự khám phá và có hướng dẫn. | Mỗi nhóm 20 người. So tỷ lệ xem hết và lưu ảnh. Phỏng vấn nhanh để hiểu lý do. |
| 6 | Thử nghiệm tại một khách sạn hoặc quán ven sông sau khi được phép, đặt QR dẫn tới trang HTTPS. | Mục tiêu 100 lượt thử, 60% xem hết, 15% lưu hoặc chia sẻ. Chỉ thu số liệu tổng hợp có thông báo phù hợp. |

Nếu ít người mở màn diễn, sửa lời mời và vị trí nút trước. Nếu nhiều người xem hết nhưng ít lưu ảnh, thử tự chọn khoảnh khắc lửa đẹp nhất để gợi ý bưu thiếp. Chỉ mở rộng tuyến Bảo tàng Điêu khắc Chăm – Cầu Rồng – bờ đông sau khi kiểm chứng trải nghiệm đầu tiên.

## Điều khiển phiên bản 0.2

Chọn Trên cầu hoặc Bờ sông. Giữ W hoặc S, mũi tên lên xuống hoặc nút + và − để di chuyển dọc lối đi. Tự đi chạy tới cuối tuyến. Kéo trên cảnh để đổi hướng nhìn. Du thuyền tự chạy trên sông, có thể xoay góc nhìn tại ghế. Nút đặt lại đưa bạn về vị trí xuất phát. Tỉ lệ hình học và mật độ giao thông đã được điều chỉnh phục vụ mô phỏng.

Vercel chạy node build.cjs và phục vụ public/index.html. Sử dụng npm ci trước khi dựng thủ công.

## Cảnh đô thị Blender 0.6

Mở DaNang-0.6.blend để xem cảnh tĩnh cùng bốn camera. Cửa sổ trên mặt đứng, sương, phản chiếu, đèn trong nhà và chuyển động được dựng riêng trên web. Trong thư mục dự án, chạy `node export-city.cjs` rồi `blender -b -P export-city.py` để dựng lại từ CauRong.blend. Các lệnh này ghi đè tệp cảnh 0.6.
