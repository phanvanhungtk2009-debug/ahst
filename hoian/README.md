# Hội An 3D 0.1

[Tham quan](https://danang-dragon-3d.vercel.app/hoian/). Chọn một trong bốn góc máy rồi kéo để xoay và cuộn để thay đổi khoảng cách. Trang chính Đà Nẵng dẫn đến Hội An qua nút thông tin.

## Dữ liệu

[osm.json](osm.json) © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), phân phối theo [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Các tọa độ tính theo mét từ 108.326°Đ, 15.877°B, trục x hướng đông, z hướng nam. Khu vực dựng rộng 515 m và sâu 358 m. Đường bờ theo way 428995001 và 689733437. Cầu theo trục 39268284 và tham khảo mặt bằng 631074476. Mạng đường gồm 92 đoạn sau khi cắt theo ranh giới. 1.380 nhà lấy hình chữ nhật bao nhỏ nhất của mặt bằng OSM. Số tầng khi thiếu dữ liệu, mặt tiền, cây, thuyền, cao độ và kết cấu cầu được mô phỏng. Không dùng làm tài liệu đo đạc, phục dựng di tích hay chỉ đường.

## Tạo lại từ thư mục gốc

- Chạy npm ci và node build.cjs để tạo public/hoian/index.html. Dùng python -m http.server 8098 -d public rồi node hoian/test.cjs với Playwright và Chromium để chụp bốn góc.
- Dữ liệu đã đi kèm. Khi cần cập nhật, tải XML từ https://api.openstreetmap.org/api/0.6/map?bbox=108.320,15.872,108.333,15.882 rồi dùng Python với Shapely 2 và chạy python hoian/map.py map.osm. Kiểm tra lại các mã way nếu OSM thay đổi.
- Chạy node hoian/export.cjs rồi blender -b -P hoian/blend.py để tạo HoiAn-0.1.blend. Cảnh tĩnh sử dụng cùng hình học, mặt nước phản chiếu động và giao diện chỉ có trên web.
