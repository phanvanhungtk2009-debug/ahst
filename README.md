# Đà Nẵng 3D · Cầu Rồng 0.9

[Tham quan trực tuyến](https://danang-dragon-3d.vercel.app)
## Phiên bản 0.9
Bản 0.9 mở ở cảnh đêm. Bấm mũi tên trái để xem đèn đầu cầu. Hai đèn hoạt động theo chu kỳ mô phỏng 26 giây, gồm 10 giây đỏ, 13 giây xanh và 3 giây vàng. Ô tô và xe máy giảm tốc, chờ theo làn rồi tăng tốc. Vị trí và thời gian đèn không lấy từ thiết bị thực địa. Kiểm tra bằng node traffic-test.cjs.

Mô hình cầu bổ sung viền mắt, râu, vảy nổi, neo cáp và đèn dầm biên. Mặt sông dùng phản chiếu phẳng với gợn sóng theo tọa độ thế giới. Mặt dựng dùng phản chiếu giả lập, rèm, khung cửa và mái hiên. Các hiệu ứng này và tín hiệu động chỉ có trên web.


Dùng mũi tên hai bên tên góc để xem 14 phối cảnh. Các góc mới tập trung vào Trung tâm Hành chính và Novotel, cụm khách sạn hai bờ, đài truyền hình VTV8 và bờ đông. Hình khối, tỷ lệ mặt đứng, mái, tầng đế, số dải cửa sổ và vật liệu là phục dựng theo ảnh tham chiếu. Đây không phải bản vẽ hoàn công. Không dùng ảnh gốc làm vật liệu và không phân phối ảnh tham chiếu.

60 ô tô và 84 xe máy có người lái chạy trên ba tuyến vòng. Từ Cầu Rồng, hai tuyến qua cầu Sông Hàn theo hai hướng và một tuyến qua cầu Trần Thị Lý. Mỗi đoạn được nối qua định danh nút OSM. Xe tuân theo chiều của các đoạn gắn thẻ một chiều. Vị trí ngang và cao độ được điều chỉnh theo mặt cầu, bề rộng đường và làn mô phỏng. Chưa mô phỏng nhường đường, tránh va chạm hay xử lý quan hệ cấm rẽ. Không dùng các tuyến này để chỉ đường.

[Tuyến đã chuyển đổi từ OpenStreetMap](routes.json) thuộc ODbL 1.0. Tạo lại bằng `python routes.py map.osm n.osm s.osm` với cùng ba ảnh chụp XML đã dùng cho extract.py. Mỗi điểm trong tuyến gồm x, z, mã way và cờ một chiều của đoạn kế tiếp. Chạy `node traffic-test.cjs` để kiểm tra tính liên tục và phạm vi ba cầu. Chạy `node architecture-test.cjs http://localhost:8097` sau khi dựng để lưu ảnh kiểm tra vào /tmp.

Chọn Flycam. Kéo trên cảnh để đổi hướng nhìn. Dùng W A S D hoặc phím mũi tên để di chuyển, E để nâng, Q để hạ, giữ Shift để bay nhanh. Trên điện thoại giữ các nút mũi tên hoặc − / +. Bản đồ nhỏ giữ hướng bắc gần phía trên, mũi tên vàng chỉ hướng camera. Nút đặt lại đưa về điểm xuất phát. Chế độ bay tự do không tránh vật cản. Chọn Toàn cảnh để thoát.

Kéo thanh ánh sáng sang phải để chuyển từ ngày sang đêm. Chọn loa để bật âm thanh. Chế độ Điện ảnh kéo dài 24 giây. Trên cầu và Bờ sông có chế độ tự đi. Du thuyền tự chạy.

## Nguồn và phạm vi

- © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). [Tải cơ sở dữ liệu đã chuyển đổi](han.json) theo [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). 3.220 đoạn đường bao gồm lối đi, 4.345 đường bao công trình, 232 vùng xanh hoặc khu hoạt động ngoài trời. Dữ liệu sông dựa trên quan hệ 1891359. Hình dạng cầu Rồng dựng riêng, đặt theo trục hai chiều đường OSM. Cầu Sông Hàn và cầu Trần Thị Lý có kết cấu minh họa theo vị trí tuyến.
- [Microsoft Global ML Building Footprints](https://github.com/microsoft/GlobalMLBuildingFootprints), Vietnam 132213001, [CDLA Permissive 2.0](CDLA-Permissive-2.0.txt). 16.640 đường bao nhận dạng tự động đã đơn giản hóa, lọc giao với lớp OSM. [Dữ liệu bổ sung](supplement.json). Dữ liệu dẫn xuất từ OSM được chia sẻ theo ODbL 1.0. Không suy diễn số nhà thực từ tổng số đường bao.
- Tọa độ phẳng x,z tính từ 108.227897°Đ, 16.06117°B. Trục x dọc cầu về phía đông, trục z hướng nam lệch khoảng 1,9°. 1 m tương ứng khoảng 0,2026 đơn vị. Chỉ 50 đường bao OSM có chiều cao hoặc số tầng được đọc, số tầng nhân với 3,3 m. Các chiều cao khác, bề rộng mặt đường thiếu dữ liệu, cây, mặt đứng, cao độ bờ, cầu và núi xa được ước lượng. Không dùng để đo đạc hay dẫn đường.
- Bản đồ được đóng gói sẵn, không gọi dịch vụ tile OSM. Bản đồ nhỏ chỉ hiển thị đường, bờ và khu xanh. Cảnh dùng các way đóng cho nhà, có thể thiếu quan hệ đa giác và sân trong. Xe và người chỉ là hoạt cảnh minh họa. Âm thanh mô phỏng tạo bằng Sound.

## Dựng và kiểm tra

Chạy npm ci rồi node build.cjs. Vercel phục vụ public/index.html. Có thể mở index.html độc lập. Máy chủ cục bộ dùng python -m http.server 8097 -d public. Chạy node fly-test.cjs và node osm-test.cjs với Chromium tại /usr/bin/chromium để kiểm tra hình ảnh ở /tmp.

Không cần tải dữ liệu lại để dựng website. Để cập nhật dữ liệu đã lưu, dùng Python 3 với Shapely 2. Chạy python extract.py với ba tệp XML OSM theo thứ tự vùng trung tâm, bắc, nam trong mã nguồn. Không có đối số sẽ tải trực tiếp ba vùng từ OSM API. Chạy python supplement.py với tệp gzip từ [chỉ mục Microsoft](https://minedbuildings.z5.web.core.windows.net/global-buildings/dataset-links.csv) cho Vietnam 132213001. Chạy lại node build.cjs sau khi thay đổi.

CauRong.blend chứa mô hình cầu. Để tạo cảnh tĩnh có tám camera, chạy node export-city.cjs rồi blender -b -P export-city.py. Thao tác này ghi đè DaNang-0.9.blend. Cửa sổ trên mặt đứng, hiệu ứng nước, phương tiện và điều khiển flycam được xử lý riêng trên web.
