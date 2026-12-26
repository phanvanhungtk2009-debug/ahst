# Hội An 3D 2.1

[Tham quan trên web](https://danang-dragon-3d.vercel.app/hoian/)

## Chùa Cầu và áo dài · 2.1

- [Nắng trên mái ngói](https://danang-dragon-3d.vercel.app/hoian/#chua-cau) mở góc cao bên bờ kênh. Kéo để xoay, cuộn để xem gần vòm đá, hai tầng diềm gốm và các hàng ngói âm dương. Chọn **Hoàng hôn** để bật đèn, hoặc mở [góc thấp ban đêm](https://danang-dragon-3d.vercel.app/hoian/#chua-cau-dem).
- [Áo dài bên Chùa Cầu](https://danang-dragon-3d.vercel.app/hoian/#ao-dai-chua-cau) mở cảnh nhóm ba người trên đường ven kênh. Kéo ngang để xoay nhân vật chính. **Cận cảnh** tập trung vào khuôn mặt, tóc tết và cổ áo. **Toàn thân** đưa hai người bạn trở lại khung hình. **Chụp ảnh** lưu JPEG theo hướng màn hình. Có thể chọn cảnh này qua **Mặc áo dài · Chụp ảnh** rồi chọn điểm chụp.
- Bản 2.1 có 5 điểm chụp và 6 màu áo, gồm hồng đào. Tiệm may và tiệm đèn lồng vẫn chuyển lựa chọn đã hoàn thành sang màn hình chụp ảnh trong phiên hiện tại.
- Mô hình dựa trên hai ảnh phối cảnh. Vị trí cầu và đường dựa theo OpenStreetMap. Kích thước chi tiết, màu sơn, nhà ven kênh, thuyền và bố trí đèn là ước lệ. Các nhân vật là mô hình cách điệu có khớp. Blender lưu một tư thế tĩnh của nhóm với vật liệu cơ bản, mắt và môi giản lược. Hiệu ứng ánh sáng, hoa thêu và cử động được dựng trên web.

### Kiểm tra bản 2.1

Chạy các bài thử của bản 2.0 bên dưới. Bài thử chụp ảnh kiểm tra thêm đường dẫn đến Chùa Cầu, ảnh nhóm, nút cận cảnh và màu áo mới. Chạy `node hoian/free-test.cjs` để kiểm tra trục đi bộ Bạch Đằng và lối qua cầu.

## Dáng phố Hội · 2.0

- [Dạo chợ đêm Nguyễn Hoàng](https://danang-dragon-3d.vercel.app/hoian/#cho-dem-nguyen-hoang). Nhấn **Tự do** để đi qua cổng đèn và hai dãy quầy. Dùng phím mũi tên, WASD hoặc cần điều khiển trên màn hình. Có 16 sạp với đèn lụa, gốm, bánh mì, quạt giấy, chè bắp và lụa. Hai đoạn đường bám theo trục OpenStreetMap. Cổng, sạp và người trong chợ là phối cảnh minh họa.
- [Mặc áo dài · Chụp ảnh](https://danang-dragon-3d.vercel.app/hoian/#mac-ao-dai). Chọn một trong bốn điểm chụp ở chợ đêm, phố Trần Phú, bến Bạch Đằng hoặc sân trời. Thử 5 màu áo, 4 màu đèn, nón lá và 3 dáng đứng. Kéo ngang để xoay nhân vật hoặc chọn vùng xoay rồi dùng phím trái và phải. Nút **Chụp ảnh** lưu ảnh JPEG trên thiết bị, có ghi nguồn bản đồ. Nhấn **Trở về** hoặc Esc để quay lại cảnh trước.
- Để dùng mẫu tự làm, chọn **Ghé tiệm**, may xong áo rồi nhấn **Mặc thử**. Quay ra phố và làm đèn, chọn **Cầm đèn** để kết hợp với áo vừa may. Có thể làm theo thứ tự ngược lại. Lựa chọn được giữ đến khi tải lại trang. Chế độ này dùng nhân vật 3D với 29 khớp, chuyển động mắt và tay cầm quai đèn. Trang không dùng camera cá nhân hay tải ảnh lên máy chủ.
- [Giếng sân trời](https://danang-dragon-3d.vercel.app/hoian/#gieng-co) nằm trong phối cảnh nhà cổ dựng riêng ngoài bản đồ. Quan sát thành giếng xây gạch, tời kéo, mái che và bể sen. Ngoài phố, xem kỹ vệt vôi trên tường vàng, phào cửa, gân lá, mảng địa y trên thân cây và giàn hoa giấy chuyển động theo gió.

### Kiểm tra bản 2.0

Từ thư mục gốc, chạy `npm ci`, `node build.cjs` và `node hoian/portrait-test.cjs`. Phục vụ thư mục `public` ở cổng 8711 rồi chạy `node hoian/studio-test.cjs http://localhost:8711/hoian/` với Chromium có WebGL 2. Đặt biến CHROMIUM nếu cần chỉ định đường dẫn trình duyệt. Bài thử kiểm tra lối đi, ranh giới quầy, bộ xương nhân vật, đổi dáng, chuyển mẫu từ hai tiệm, tải ảnh, trở về và bố cục ở 7 kích thước màn hình.

## Tự tay làm một món quà của phố Hội · 1.9

Chọn **Ghé tiệm** rồi vào gian hàng và nhấn nút màu vàng. Có thể mở thẳng bàn thực hành bằng ba liên kết sau.

| Bàn thực hành | Bốn bước trong cảnh 3D |
| --- | --- |
| [Làm đèn lồng](https://danang-dragon-3d.vercel.app/hoian/#lam-den-long) | Uốn nan theo dáng tròn hoặc quả trám, bọc lụa, buộc tua rồi chọn ánh đèn. |
| [May áo dài](https://danang-dragon-3d.vercel.app/hoian/#may-ao-dai) | Chọn vải và ráp thân áo, may hai tà, tra tay và dựng cổ, thêu hoa. |
| [Pha cà phê phin](https://danang-dragon-3d.vercel.app/hoian/#pha-ca-phe) | Chọn cà phê đen hoặc sữa, đong bột, đặt nắp gài, rót nước và đợi cà phê nhỏ xuống ly. |

- Chọn kiểu hoặc màu rồi kéo thanh tới cuối để tự thực hiện. Nút bên phải thanh kéo chạy nốt bước hiện tại. Kéo ngang trên vật mẫu để xoay. Khi dùng bàn phím, di chuyển tiêu điểm tới vật mẫu và nhấn phím trái hoặc phải.
- Sau bước cuối, chọn **Lưu ảnh** để tải ảnh JPEG theo góc nhìn hiện tại, **Làm lại** để thử mẫu khác hoặc **Trở lại tiệm** để tiếp tục đi bộ. Phím Esc cũng đưa bạn trở về. Màu của đèn và áo đã hoàn thành được áp dụng cho mẫu trưng bày trong tiệm trong phiên hiện tại.
- Các bước thực hành được rút gọn và thời gian pha được tăng tốc. Vật mẫu ở bàn thực hành là mô hình dựng riêng bằng Three.js trên web. Vị trí và bài trí của ba cửa tiệm là giả định.
- Tại [góc quạt lụa](https://danang-dragon-3d.vercel.app/hoian/#quat-lua), quan sát mí mắt, gò má và cử động của nhân vật. Tay áo người làm việc trong các tiệm biến dạng theo khớp vai và khuỷu. Trên [ban công](https://danang-dragon-3d.vercel.app/hoian/#ban-cong-trang) có đầu ngói rỗng, bản lề, tay nắm, gỗ bạc màu và vữa bong trên tường vàng.
- [Mưa phố cổ](https://danang-dragon-3d.vercel.app/hoian/#mua-pho-co) mở cảnh mưa hoàng hôn. Tắt biểu tượng đám mây để trời tạnh và giữ lại mặt phố ướt, tắt giọt nước để làm khô đường.

### Kiểm tra bản 1.9

Từ thư mục gốc, chạy `npm ci`, `node build.cjs` rồi phục vụ thư mục `public` ở cổng 8711. Trong cửa sổ dòng lệnh khác, chạy `node hoian/craft-test.cjs http://localhost:8711/hoian/` với Chromium và WebGL 2. Đặt biến môi trường CHROMIUM nếu trình duyệt nằm ngoài /usr/bin/chromium. Bài kiểm tra thực hiện cả ba quy trình, tải ảnh, làm lại, quay về, chuyển chế độ dọc và ngang. Các tệp thử nghiệm khác được liệt kê ở từng phiên bản bên dưới.

## Dạo ba cửa tiệm trên phố Trần Phú · 1.8

Chọn **Ghé tiệm** ở màn hình chính hoặc mở một trong ba đường dẫn dưới đây. Kéo để nhìn quanh, chọn **Tự do** để đi bằng WASD, phím mũi tên hoặc cần điều khiển cảm ứng. Chọn **Ra phố** để đứng trước cửa. Khi đang đi bộ, bạn có thể đi thẳng qua ngưỡng cửa từng tiệm. Nút **Tiệm khác** mở lại danh sách.

| Điểm đến | Trải nghiệm |
| --- | --- |
| [Tiệm đèn lồng](https://danang-dragon-3d.vercel.app/hoian/#den-long) | Đổi màu đôi đèn lớn giữa son, lam, hổ phách và ngọc. Thử chuyển sang Đêm để xem quầng sáng trên lụa. |
| [Tiệm may](https://danang-dragon-3d.vercel.app/hoian/#tiem-may) | Chọn màu ngọc, mận, vàng hoặc lam cho hai chiếc áo dài. Đi dọc kệ vải đến gần máy may tay quay. |
| [Quán cà phê](https://danang-dragon-3d.vercel.app/hoian/#ca-phe) | Chọn **Ngồi ngắm phố**, kéo để nhìn qua cửa rồi chọn **Đứng dậy**. Thử bật Hoàng hôn và Sau mưa. |

Trên **Bản đồ**, **Dãy cửa tiệm** đưa bạn ra phố đối diện tiệm may. Tiệm đèn lồng ở bên trái và quán cà phê ở bên phải khi nhìn vào tiệm may. **Hỏi An** hỗ trợ câu hỏi bằng chữ về từng tiệm. Màu đã chọn được giữ khi chuyển tiệm trong cùng lần mở trang.

### Dựng hình và giới hạn

- Phần đường dựa trên OpenStreetMap. Ba gian nhà là phối cảnh minh họa dựa vào ảnh phố cổ, với vị trí, nghề kinh doanh và nội thất giả định. Hai khối nhà dài được cắt phần mặt phố để tránh xuyên qua gian mới. Hình dạng đất gốc trong dữ liệu OSM được giữ nguyên.
- Mỗi gian có trần rui gỗ, cột, con sơn, cửa gấp, nền gạch hoa, đồ trưng bày và người làm việc sau quầy. Mắt, cổ tay, vai và đầu có chuyển động riêng. Khi người xem đến gần, người bán ngẩng lên và xoay về phía khách.
- Ánh sáng thay đổi theo giờ, màu đèn và vị trí máy ảnh. Cảnh có bóng tiếp xúc mô phỏng dưới bàn ghế, quầy hàng và chân đèn. Khi nhìn sâu vào gian nhà, cảnh xa được lược bớt để giảm số vật thể phải vẽ.
- Các nhân vật, mặt tiền và màu vật liệu là đồ họa dựng theo ảnh tham khảo. Cửa tiệm không phải địa chỉ để tìm đường hoặc đặt dịch vụ. Bản Blender chứa 24 camera và hình học tĩnh. Camera 15–17 nằm trong ba gian hàng. Mở bản web để đi bộ, chọn màu, ngồi ngắm phố và xem hiệu ứng ánh sáng theo thời gian thực.

### Kiểm tra bản 1.8

Từ thư mục gốc, chạy `npm ci`, `node build.cjs`, sau đó `node hoian/shop-test.cjs` để kiểm tra lối đi, mặt sàn, vật cản, tầm nhìn và vật liệu đổi màu. Chạy `node hoian/ask-test.cjs` để kiểm tra 52 câu hỏi. Phục vụ bản web bằng `python -m http.server 8711 -d public`. Từ một cửa sổ lệnh khác chạy `node hoian/visit-test.cjs`, `node hoian/palette-test.cjs` và `node hoian/weather-test.cjs` với Chromium. Đặt biến môi trường CHROMIUM nếu trình duyệt nằm ngoài /usr/bin/chromium.

## Kiệt nhỏ Trần Phú và quạt lụa · 1.7

[Đi vào kiệt](https://danang-dragon-3d.vercel.app/hoian/#kiet-tran-phu) · [Ngắm quạt lụa](https://danang-dragon-3d.vercel.app/hoian/#quat-lua) · [Nhà cổ Tấn Ký](https://danang-dragon-3d.vercel.app/hoian/#tan-ky) · [Bóng cây bên sông](https://danang-dragon-3d.vercel.app/hoian/#pho-ven-song)

Tại **Kiệt nhỏ Trần Phú**, bấm **Tự do**, đi qua hai dây đèn và rẽ phải vào sân. Kéo để nhìn quanh, dùng WASD hoặc cần điều khiển để di chuyển. Nhấn **Esc** để trở lại góc máy ban đầu. Thử chuyển từ **Ngày** sang **Đêm** để xem ánh đèn trên giàn hoa giấy và cửa gỗ. Khi mở trực tiếp các liên kết ban ngày, mặt đường mặc định khô. Nút **Sau mưa** bật phản chiếu.

### Những thay đổi khi quan sát gần

- **Nhân vật** có thêm chuyển động mắt, môi, đầu và nếp áo. Ở góc Quạt lụa, tay áo của cô gái dùng sáu xương điều khiển. Vai và cổ tay định vị cánh tay, khuỷu dịch chuyển quanh trục nối hai điểm để giữ tay trên cán quạt. Những nhân vật khác dùng các khớp riêng theo dáng đi bộ, chèo thuyền hoặc đạp xe.
- **Cây** ở gần có nhiều nhánh lá nhỏ, gân lá, màu biến đổi theo độ cao và hiệu ứng nắng xuyên tán. Tán xa giảm số nhánh hiển thị theo khoảng cách.
- **Nhà cổ** có thêm ô gốm thông gió, gờ cửa, đinh và khung gỗ, vết vữa lộ, mảng rêu và đường nứt mảnh. Mặt tiền Tấn Ký dựa trên ảnh người dùng cung cấp.
- **Ánh sáng** dùng bản đồ bóng nắng di chuyển theo góc nhìn, bóng tiếp xúc ở chân tường và chậu cây. Vị trí và màu đèn lồng được lấy mẫu ở bốn độ cao để tính ánh sáng hắt lên người và kiến trúc.

Trục kiệt dài khoảng 22,3 m theo [đường 1577637551 trên OpenStreetMap](https://www.openstreetmap.org/way/1577637551). Tên góc máy dùng để nhận biết lối nhỏ thông ra Trần Phú. Vị trí sân trong, tường bao và các đồ vật là phối cảnh minh họa. Nhà, cây xanh và người được dựng theo ảnh tham khảo trong không gian 3D thời gian thực. Hình dạng và màu sắc có thể khác ngoài thực địa.

### Kiểm tra bản 1.7

Từ thư mục gốc, sau khi cài các gói và dựng web, chạy `node hoian/life-test.cjs` để kiểm tra biến dạng tay áo và chuyển động của thuyền, `node hoian/detail-test.cjs` để kiểm tra trục kiệt, lối vào sân và bốn tuyến di chuyển. Chạy `node hoian/ask-test.cjs` để kiểm tra hỏi đáp. Dùng `node hoian/weather-test.cjs` với máy chủ ở cổng 8711 để kiểm tra màn hình cảm ứng, chín liên kết vào cảnh và hiệu ứng sau mưa.

## Từ hiên nhà đến những mái ngói phía xa · 1.6

- [Áo dài bên hiên](https://danang-dragon-3d.vercel.app/hoian/#ao-dai) mở góc nhìn gần trên đường Trần Phú. Cô gái đội nón lá cầm quạt tròn, tà áo có đường thêu hoa. Nhân vật trong phố có thêm kiểu tóc, nét mặt, trang phục và dáng đứng khác nhau.
- [Ban công trắng](https://danang-dragon-3d.vercel.app/hoian/#ban-cong-trang) có hai khách tham quan, hàng con tiện, đèn lồng trắng và chậu hoa. Các cửa hiệu bên dưới có cửa lá sách gấp, ngưỡng cửa và quầy trưng bày lùi vào trong.
- [Bóng nước sông Hoài](https://danang-dragon-3d.vercel.app/hoian/#pho-ven-song) hướng vào giàn hoa giấy và một cây lá ngả cam. Một người đạp xe chở hàng chạy dọc bờ sông theo vòng riêng. Từ cả ba góc trên, chọn **Tự do** để xuống phố và nhấn **Esc** để quay lại.
- [Trên mái ngói](https://danang-dragon-3d.vercel.app/hoian/#mai-ngoi) và [Toàn cảnh](https://danang-dragon-3d.vercel.app/hoian/#toan-canh) cho thấy mái ngói, sống mái, tường hồi và cửa sổ phía xa. Thử đổi từ **Ngày** sang **Đêm** để xem đèn sau cửa chớp.

Giữ nguyên mạng đường OpenStreetMap của bản 1.5. Hình dáng nhân vật, biển trang trí, mặt tiền và vị trí cây dựa trên ảnh tham khảo và lựa chọn mỹ thuật. Trong vùng bản đồ, 424 vị trí trồng cây mới được tính từ khoảng trống giữa nhà, đường và đường bờ. Phần nền xa phía bắc ngoài vùng dữ liệu được dựng minh họa, không dùng để xác định địa chỉ hoặc tuyến đường.

### Kiểm tra bản 1.6

- Sau khi làm mới dữ liệu phố, chạy `node hoian/gardens.cjs` để tính lại vị trí cây. Dùng `node hoian/gardens.cjs --check` để so với bản lưu.
- Chạy `node hoian/detail-test.cjs` để kiểm tra thân cây, độ thông thoáng của bốn tuyến, chuyển động xe đạp chở hàng và hình học công trình.
- Sau khi dựng web, chạy `python -m http.server 8711 -d public` và `node hoian/weather-test.cjs` để kiểm tra sáu kích thước màn hình, chuyển cảnh và đường sau mưa.

## Hội An sau mưa · 1.5

[Phố Trần Phú sau mưa](https://danang-dragon-3d.vercel.app/hoian/#sau-mua) · [Dưới giàn hoa giấy](https://danang-dragon-3d.vercel.app/hoian/#hoa-giay) · [Trên mái ngói](https://danang-dragon-3d.vercel.app/hoian/#mai-ngoi)

Tại ba góc trên, nhấn **Tự do** để đi bộ ngay trên đoạn phố đang ngắm. Từ góc mái ngói, bạn sẽ xuống đường Trần Phú bên dưới. Nhấn **Tự do** lần nữa hoặc phím Esc để trở lại góc ban đầu.

Chọn **Sau mưa** cạnh nút **Đêm** để so sánh mặt đường khô và ướt tại cùng góc máy. Trên màn hình nhỏ, nhấn biểu tượng giọt nước. Nền xanh cho biết đang bật. Đổi giữa **Ngày**, **Hoàng hôn** và **Đêm** để xem bóng cây, nắng và đèn lồng thay đổi trên phố. Có thể tắt phản chiếu trên đường để giảm tải đồ họa. Cảnh mô phỏng thời điểm sau cơn mưa, không sử dụng dữ liệu thời tiết trực tiếp.

- Trên các mái nhà được dựng chi tiết ở Trần Phú và Bạch Đằng, ngói lòng xen với ngói úp, có mép chồng và sắc đất nung khác nhau. Từ xa, trình duyệt giản lược các hàng ngói và tán lá.
- Vôi cũ, rêu sát chân tường, vệt nước dưới diềm mái và thớ gỗ thay đổi theo bề mặt. Dây hoa giấy phân nhánh, từng cụm có ba lá bắc chuyển động theo gió.
- Nhịp chân của 76 người đi bộ phụ thuộc vào quãng đường và chiều cao từng người. Tay, vai và tà áo chuyển động theo bước chân. Người đi dọc bến quay đầu theo đường cong.
- Hình phản chiếu được dựng trên mặt phẳng theo mạng đường trong mô hình và hai khoảng sân ở chợ, bến. Độ đọng nước và gợn nước do giọt rơi được mô phỏng. Hiệu ứng này và chuyển động nhân vật chạy trên bản web và HTML ngoại tuyến. Tệp Blender lưu cảnh tĩnh.

Chạy `node hoian/motion-test.cjs` để kiểm tra bước chân. Sau khi dựng web và phục vụ thư mục `public`, chạy `node hoian/weather-test.cjs http://localhost:8711/hoian/` để kiểm tra các liên kết, điều khiển cảm ứng và độ thay đổi giữa mặt đường ướt và khô.

## Đi bộ trong phố cổ 1.4

[Mở tuyến tự động](https://danang-dragon-3d.vercel.app/hoian/#tuyen-pho-co) · [Ngắm chợ đêm](https://danang-dragon-3d.vercel.app/hoian/#cho-dem) · [Dữ liệu tuyến GeoJSON](walk-route.json)

Chọn **Đi theo tuyến** hoặc chọn một chặng trong **Bản đồ** và bấm **Đi từ đây**. Tên đường, quãng đường đã đi và vị trí trên bản đồ nhỏ sẽ thay đổi khi bạn di chuyển. Tuyến dài khoảng 1,51 km. Ở tốc độ 1×, hành trình mất khoảng 17 phút nếu máy chạy mượt. Có thể tăng đến 8×, kéo thanh quãng đường, chuyển chặng hoặc chọn **Dạo tự do** rồi **Về tuyến**. Tám chặng đi bộ và tám điểm thuyết minh là hai cách tham quan riêng.

| Chặng | Đường đi | Cự ly gần đúng |
|---|---|---:|
| [1](https://danang-dragon-3d.vercel.app/hoian/#chang-1) | Nguyễn Thị Minh Khai qua Chùa Cầu | 45 m |
| [2](https://danang-dragon-3d.vercel.app/hoian/#chang-2) | Trần Phú phía tây | 269 m |
| [3](https://danang-dragon-3d.vercel.app/hoian/#chang-3) | Trần Phú qua Hội quán Phúc Kiến đến chợ Hội An | 303 m |
| [4](https://danang-dragon-3d.vercel.app/hoian/#chang-4) | Tiểu La về phía sông | 139 m |
| [5](https://danang-dragon-3d.vercel.app/hoian/#chang-5) | Bạch Đằng dọc sông Hoài | 317 m |
| [6](https://danang-dragon-3d.vercel.app/hoian/#chang-6) | Lê Lợi rẽ sang Nguyễn Thái Học, qua nhà cổ Tấn Ký | 247 m |
| [7](https://danang-dragon-3d.vercel.app/hoian/#chang-7) | Bạch Đằng, Châu Thượng Văn và cầu An Hội | 105 m |
| [8](https://danang-dragon-3d.vercel.app/hoian/#chang-8) | Nguyễn Phúc Chu đến chợ đêm Nguyễn Hoàng | 85 m |

Tuyến ghép từ 17 đoạn OpenStreetMap, giữ các đỉnh đường và nút giao trong hệ mét của dự án. [Đường bao và mặt đường](streets.json) cùng [tuyến đi bộ](walk-route.json) sử dụng dữ liệu © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) theo [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Trong 120 đường và lối đi cùng trục riêng của Chùa Cầu, chỉ 7 có thông tin chiều rộng. Những đoạn thiếu dữ liệu dùng chiều rộng ước tính và chất liệu theo loại đường. Các chi tiết kiến trúc, sạp hàng, rêu và cây xanh được dựng theo ảnh tham khảo.

Vòng xích lô khoảng 560 m đi qua Bạch Đằng, Lê Lợi, Trần Phú và Hoàng Văn Thụ. Vòng phía tây khoảng 570 m qua Trần Phú, Lê Lợi, Nguyễn Thái Học và Châu Thượng Văn. Đây là chuyển động mô phỏng. Cảnh không phản ánh quy định lưu thông hoặc thời gian mở cửa thực tế.

Sau khi dựng, dùng `node hoian/route-test.cjs` để kiểm tra lối đi và chạy `node hoian/walk-test.cjs http://localhost:8711/hoian/ ../kiem-tra` với máy chủ cục bộ để kiểm tra bản đồ, điều khiển và khung hình dọc.

## Ba góc phố trong bản 1.3

Các liên kết mở thẳng [Chùa Cầu về đêm](https://danang-dragon-3d.vercel.app/hoian/#chua-cau), [phố Trần Phú](https://danang-dragon-3d.vercel.app/hoian/#tran-phu) và [chợ Hội An](https://danang-dragon-3d.vercel.app/hoian/#cho-hoi-an) trong cùng cảnh 3D.

- **Chùa Cầu** có hàng cau, đầu ngói tráng men, các lớp rêu bám và đèn hắt dọc trụ đá. Chọn **Đêm** để nhìn bóng đèn và hoa đăng trên kênh.
- **Trần Phú** có hiệu sách, giàn hoa giấy và lồng đèn lụa. Mặt đường nhựa ẩm phản chiếu hàng hiên. Người đi bộ mặc áo dài có họa tiết, tà áo chuyển động và nón lá đan.
- **Chợ Hội An** có hai dãy sạp, mái vải, sọt quả, người bán và khách. Chọn **Tự do** ở chợ hoặc phố Trần Phú để bắt đầu ngay tại khu vực đó. Nhấn Esc hoặc chạm **Tự do** lần nữa để quay lại góc vừa xem.
- Trình duyệt tái sử dụng một mặt phẳng phản chiếu cho các đoạn đường và giảm số lượng lá, chi tiết nhỏ ở xa. Bản Blender có 18 góc máy và lưu cảnh tĩnh. Hình dáng các sạp, vị trí hoa và nguồn sáng là lựa chọn mỹ thuật dựa trên ảnh tham khảo.

## Bến Bạch Đằng lúc hoàng hôn

Trang mở ở bờ bắc sông Hoài. Dãy chín nhà, đèn lồng, hoa giấy và chiếc thuyền gỗ là các vật thể trong cảnh WebGL. Hai mặt phẳng phản chiếu riêng mô phỏng sóng nước và đá ướt. Đổi giữa **Ngày**, **Hoàng hôn** và **Đêm** để giữ nguyên góc nhìn. Nhấp đúp vào cảnh để ẩn hoặc hiện điều khiển.

- Chọn **Dạo bến** và di chuyển bằng WASD hoặc cần điều khiển trên điện thoại. Kéo trên cảnh để nhìn quanh.
- Chọn **Ngồi thuyền** khi ở Bạch Đằng để đi dọc dãy nhà. Dùng **Tạm dừng** hoặc **Thả hoa đăng**. Nút **Trở về** đưa bạn lại bến. Ở các góc khác, thuyền vẫn đi theo hành trình gần cầu An Hội.
- **So ảnh mẫu** mở thanh trượt giữa ảnh tham khảo Adobe Firefly (bên trái) và cảnh 3D (bên phải). Kéo thanh hoặc dùng phím mũi tên. Nút này đưa góc máy và ánh sáng về phối cảnh ban đầu. Bản web chỉ tải ảnh bach-dang.png khi mở chức năng này. Bản HTML độc lập nhúng sẵn ảnh.
- Để quay lại, chọn **Bạch Đằng** trên thanh địa điểm, trong danh sách góc máy hoặc trên bản đồ. Hỏi An “Cách dạo bến?” để nhận chỉ dẫn.

Cảnh dựa vào hướng đoạn kè từ (280,14 m, 108,99 m) đến (368,27 m, 116,48 m) trong hệ tọa độ của dự án. Bố cục, kích thước nhà, phông phố xa và vị trí mặt trời được chọn theo ảnh Firefly. Đây là phối cảnh nghệ thuật. Vị trí mặt trời không dự đoán hướng hoàng hôn tại địa điểm thật. Không dùng ảnh chụp cá nhân làm phông nền.

Chạy `node hoian/waterfront-test.cjs http://localhost:8711/hoian/ ../kiem-tra` khi đã có máy chủ để kiểm tra khung hình ngang, dọc, ảnh mẫu, lên thuyền, dạo bến và bản đồ.

## Hỏi An và khám phá phố cổ

Chọn **Hỏi An** rồi gõ “Phúc Kiến ở đâu?” và hỏi tiếp “Ở đây thờ ai?”. Bấm **Đến Phúc Kiến** để xem cổng hội quán. Chọn **Bản đồ** để đến chợ hoặc **Đi theo tuyến** để đi dọc phố Trần Phú. Bản đồ có tám điểm ghé thăm.

An dùng mô hình phân loại tuyến tính học từ các mẫu câu tiếng Việt để chọn câu trả lời biên soạn sẵn trong 27 chủ đề. Các quy tắc bổ sung xử lý câu hỏi nối tiếp và một số câu cần thông tin mới. Phần hỏi đáp chạy trong trình duyệt, trả lời bằng chữ, có thể hiểu sai câu hỏi và không cung cấp dữ liệu trực tiếp. Câu hỏi không được gửi lên máy chủ. Các liên kết tài liệu tham khảo cần mạng. Tám đoạn thuyết minh tiếng Việt được giữ từ bản 1.0.

Bản web 1.1 dùng ảnh vật liệu cho tường vôi, gỗ, gạch và ngói. Chùa Cầu có trang trí gốm và bờ nóc mới. Tấn Ký có biển gỗ và đèn ở mặt tiền. Nhân vật có thêm chuyển động chớp mắt, khớp gối và cổ chân. Màu sắc, trang phục, hoa văn và hình khối là diễn giải từ ảnh tham khảo.

## Dạo phố cùng An

Nhấn **Thuyết minh** để nghe An giới thiệu tám điểm. Chọn tên điểm để nhảy đến một cảnh, dùng **Tiếp** và **←** để đổi điểm, **−** để thu gọn hoặc **×** để rời hành trình. Bạn quyết định thời gian dừng ngắm cảnh sau mỗi lời dẫn. Nút **Bật tiếng** dành cho âm thanh môi trường.

An là nhân vật hư cấu. Giọng đọc tổng hợp tiếng Việt từ Sound có thể phát âm chưa chuẩn một số thanh điệu và tên riêng. Bản 1.0 thêm năm lời dẫn và dùng lại ba bản ghi ở Chùa Cầu, Trần Phú và sông Hoài. Nhân vật áo dài xuất hiện ở năm góc mới. Lời dẫn được soạn sẵn, có bản chữ để theo dõi. Không cần cấp quyền dùng micrô.

Mỗi điểm có một thử thách tìm chi tiết và chụp ảnh. Dùng biểu tượng máy ảnh để tải JPEG, rồi mở **Ảnh** trong bảng thuyết minh để quay lại điểm yêu thích. Trình duyệt lưu một ảnh thu nhỏ gần nhất cho từng điểm trong localStorage. Khi bộ nhớ bị chặn, album chỉ giữ ảnh trong phiên hiện tại. Không tải ảnh lên máy chủ. Bộ đếm ghi nhận ảnh đã chụp ở từng điểm, không nhận dạng nội dung.

## Phạm vi minh họa

Hành trình đi qua phố hoa giấy, Chùa Cầu, Trần Phú, mặt tiền Tấn Ký, sân trời, cổng Hội quán Phúc Kiến, chợ Hội An và sông Hoài. Góc sân trời là mô hình độc lập. Cổng hội quán và khu chợ nối với tuyến Trần Phú. Mặt tiền Tấn Ký nằm trên phố Nguyễn Thái Học. Căn nhà hai tầng có thể vào thăm là mô hình riêng, không phải nội thất Tấn Ký. Có thể mở các cảnh riêng từ danh sách góc máy. Chọn **Nhà cổ** để đi lại trong căn nhà buôn hai tầng của bản 0.9.

Bản 1.0 bổ sung bản đồ độ cao và độ nhám tạo tại chỗ cho vật liệu, chi tiết cột, phào, mắt cửa, cây chậu, chùm hoa giấy, chuyển động theo khớp của đầu, vai, tay và dáng người. Mô hình tĩnh trong Blender giữ hình học và màu vật liệu. Các hiệu ứng thời gian thực, hướng dẫn viên tương tác, album và âm thanh chạy trên trang web.

Sau khi dựng, chạy `python -m http.server 8711 -d public` từ thư mục gốc. Dùng `node hoian/chat-test.cjs` để kiểm tra hỏi đáp, chuyển cảnh và bản đồ. Dùng `node hoian/tour-test.cjs` với Chromium tại /usr/bin/chromium để thử tám điểm, âm thanh, điều khiển, album và khung hình dọc.

## Bảy phối cảnh theo ảnh

Mở index.html trong trình duyệt hỗ trợ WebGL. Dùng danh sách ngay trên thanh điều khiển để chọn Nắng xuyên tán lá, Mặt tiền Tấn Ký, Ban công trắng, Bóng nước sông Hoài, Trên mái ngói, Chiều trên phố hoặc Hoa giấy đầu ngõ. Bấm đúp vào nền 3D để ẩn hoặc hiện giao diện. Nút Đà Nẵng cần kết nối mạng.

Đây là phối cảnh minh họa. Vị trí, chiều cao từng căn nhà và tên mặt tiền dùng để đối chiếu ảnh, không dùng cho dẫn đường hay khảo sát di sản. Mặt tiền có chữ Tấn Ký mô phỏng hai ảnh chụp từ phố. Nút Nhà cổ dẫn vào căn nhà buôn riêng của bản 0.8. Không đưa tệp ảnh gốc vào gói. Trục phố và bờ sông dùng dữ liệu OSM. Những khối nhà nền trùng với các dãy mới được ẩn trong cảnh.

Bản Blender 2.1 có 28 camera đánh số 01–28. Camera 20 ngắm Chùa Cầu từ trên cao. Camera 21 hướng về ba nhân vật, 22 nhìn cầu từ thấp và 23 nhìn dọc phố Trần Phú. Chế độ mặc áo dài và chụp ảnh chỉ có trên web. Camera 04 có bố cục dọc trên web. Để xem màu trong Solid Mode chọn Color → Material. Phần mặt nước, ánh sáng chuyển động, vân bề mặt và hoạt cảnh được tính trên web. Chạy node hoian/frames-test.cjs 0 1 2 3 4 5 6 7 khi phục vụ thư mục public ở cổng 8497. Xuất Blender sử dụng phông DejaVu Serif Bold có sẵn trên Debian, giấy phép nằm trong DejaVu-LICENSE.txt.

## Tham quan

Chọn một trong chín góc máy mặc định rồi kéo để xoay và cuộn để thay đổi khoảng cách. Trang chính Đà Nẵng dẫn đến Hội An qua nút thông tin.
Bản 2.1 mở ở góc Bến Bạch Đằng lúc hoàng hôn. Ba nút Ngày, Hoàng hôn và Đêm thay đổi bầu trời, ánh sáng, cửa sổ, đèn lồng và phản chiếu mà vẫn giữ góc máy. Có thể xoay góc Sông Hoài về phía bờ An Hội để xem dãy đèn ven bờ.

Chùa Cầu có chi tiết con sơn, lan can, bờ nóc, biển Lai Viễn Kiều và tượng linh vật cách điệu. Phố Trần Phú có cửa chớp, hoa, xe đạp và bàn ghế. Thuyền, hoa đăng, cửa hiệu và vị trí trang trí là minh họa. Mô hình không thay thế hồ sơ đo đạc di sản. Tệp Blender lưu hình học tĩnh. Chữ trên biển, ánh sáng đèn và vật liệu thời gian thực được tạo riêng trên web.


## Dữ liệu

[osm.json](osm.json) © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), phân phối theo [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Các tọa độ tính theo mét từ 108.326°Đ, 15.877°B, trục x hướng đông, z hướng nam. Khu vực dựng rộng 870 m và sâu 358 m. Đường bờ theo way 428995001 và 689733437. Cầu theo trục 39268284 và tham khảo mặt bằng 631074476. Mạng đường gồm 122 đoạn sau khi cắt theo ranh giới. Bộ dữ liệu có 2.225 đường bao công trình. Cảnh 1.7 dùng 2.176 đường bao để dựng khối nhà và dành các vị trí còn lại cho mô hình chi tiết. Số tầng khi thiếu dữ liệu, mặt tiền, cây, thuyền, cao độ và kết cấu cầu được mô phỏng. Không dùng làm tài liệu đo đạc, phục dựng di tích hay chỉ đường.

Cổng Phúc Kiến dựa trên nút 11259291337, chợ dựa trên way 35952504 và Tấn Ký dựa trên way 595299310. Vị trí trong cảnh được điều chỉnh để nối với vỉa hè.

Các bộ ảnh vật liệu 1K từ [Poly Haven](https://polyhaven.com/license) được phát hành theo CC0. Mỗi bộ có ảnh màu, pháp tuyến OpenGL và các kênh che khuất, độ nhám, độ kim loại.

- [Plastered Wall](https://polyhaven.com/a/plastered_wall) và [Clay Roof Tiles](https://polyhaven.com/a/clay_roof_tiles) của Amal Kumar.
- [Dark Wood](https://polyhaven.com/a/dark_wood) của Dimitrios Savva, Dario Barresi và Rico Cilliers.
- [Brick Wall 001](https://polyhaven.com/a/brick_wall_001) của Dimitrios Savva và Rob Tuytel.

## Tạo lại từ thư mục gốc

- Kiểm tra ba cảnh và di chuyển bằng `node hoian/districts-test.cjs http://localhost:8711/hoian/ ../kiem-tra` sau khi chạy máy chủ tại cổng 8711.
- Sau khi dựng bản web, chạy `node hoian/offline.cjs` để đóng gói HoiAn-2.1.html có sẵn bản đồ, hình ảnh vật liệu và âm thanh. Trang Đà Nẵng nằm ngoài gói ngoại tuyến.
- Chạy `node hoian/ask-test.cjs` để kiểm tra hỏi đáp. Các bài kiểm tra `free-test.cjs`, `life-test.cjs`, `route-test.cjs` và `fly-test.cjs` nằm trong thư mục hoian.

- Chạy npm ci và node build.cjs để tạo public/hoian/index.html. Dùng python -m http.server 8098 -d public rồi node hoian/test.cjs với Playwright và Chromium để chụp sáu cảnh ở các mức sáng khác nhau.
- Dữ liệu đã đi kèm. Khi cần cập nhật, tải XML từ https://api.openstreetmap.org/api/0.6/map?bbox=108.320,15.872,108.333,15.882 rồi dùng Python với Shapely 2.1 trở lên. Chạy lần lượt `python hoian/map.py map.osm`, `python hoian/streets.py map.osm` và `python hoian/walk-route.py map.osm`. Kiểm tra lại các mã way nếu OSM thay đổi.
- Chạy node hoian/export.cjs rồi blender -b -P hoian/blend.py để tạo HoiAn-2.1.blend. Bản Blender 2.1 có 28 góc máy và hình học tĩnh với màu vật liệu cơ bản. Hiệu ứng vật liệu WebGL, phản chiếu động, chuyển động nhân vật và giao diện chỉ có trên web.

## Đi bộ, ngồi thuyền và thả hoa đăng

Tuyến đi bộ khởi hành từ Nguyễn Thị Minh Khai, qua Chùa Cầu và Trần Phú. Ngồi thuyền đi dọc đoạn sông Hoài về phía cầu An Hội. Hai hành trình tự chạy theo tuyến định sẵn. Kéo trên cảnh để nhìn xung quanh. Giữ W/S, phím lên/xuống hoặc nút +/− để tự điều khiển. Chọn Trở về hoặc Escape để thoát.

Thả hoa đăng chuyển sang thuyền nếu cần, tạm dừng hành trình và thả một đèn cạnh mạn trái. Cảnh giữ tối đa 18 đèn tương tác gần nhất trong phiên. Bấm Đi thuyền để tiếp tục.

Chi tiết mái và gốm trang trí, tường gạch, trụ đá, hàng cau, khối nhà vòm và ánh sáng tham khảo các ảnh Hội An 2024 được cung cấp. Không phân phối ảnh gốc. Sông dùng một mực nước mô phỏng cố định. Hành trình và tương tác chạy trên web, tệp Blender là cảnh tĩnh.

Chạy node hoian/route-test.cjs để kiểm tra chuyển động và node hoian/test3.cjs khi có máy chủ ở cổng 8098 để kiểm tra giao diện.

## Phố cổ và sông Hoài 0.4

Phố Trần Phú có hiệu sách tường vàng và cửa xanh, giá sách, đèn và một mặt tiền nhà hàng lấy cảm hứng từ ảnh tham khảo. Ven sông có bốn quầy hàng với người bán. Tên và vị trí cửa hiệu mang tính minh họa. Có 30 người đi bộ và 7 thuyền chuyển động, mỗi thuyền có một người chèo và hai hành khách. Người đi bộ lặp lại tuyến. Chưa có mô phỏng va chạm giữa khách tham quan. Bản Blender ghi lại cảnh ở giây đầu.

Bật tiếng để nghe hai lớp âm thanh do Sound tạo cho mô hình, gồm không khí phố chợ và tiếng nước, mái chèo. Mức âm lượng thay đổi theo vị trí camera. Trình duyệt tạm dừng tiếng khi trang bị ẩn. Đây là âm thanh mô phỏng. Flycam đi theo vòng khoảng 70 giây trên thiết bị đủ nhanh. Bấm Flycam lần nữa hoặc chọn góc máy khác để dừng.

Khi thả hoa đăng có thể nhập tối đa 80 ký tự. Trình duyệt chỉ hiện lời ước tạm thời trên máy của người xem. Ứng dụng không gửi nội dung này lên máy chủ.

Chạy node hoian/life-test.cjs để kiểm tra tuyến thuyền, khoảng cách tới đường bờ và chuyển động. Chạy node hoian/test3.cjs với Chromium để thử giao diện, âm thanh, thả đèn và màn hình dọc.

## Tự do và bản đồ 0.5

Chọn Dạo tự do để rời tuyến tự động. Dùng WASD, các phím mũi tên hoặc cần điều khiển. Kéo để nhìn quanh. Nhấn Esc để trở về góc xuất phát hoặc Chùa Cầu. Chọn Về tuyến để tiếp tục từ vị trí đã rời tuyến. Giới hạn di chuyển áp dụng cho khối nhà chính, quầy hàng, một số thân cây, mép nước và cầu. Đồ trang trí, người, xe và các vật nhỏ không có va chạm đầy đủ.

Bản đồ nhỏ hướng bắc lên trên. Mũi tên xanh chỉ vị trí camera và hướng nhìn trong mô hình, không đọc GPS. Mở Bản đồ để xem toàn khu, chọn điểm đỏ hoặc tên điểm, đọc thông tin, nghe thử hoặc chuyển đến điểm đó trong chế độ tự do. Ba đoạn tiếng Việt do Sound tạo với cùng một giọng tổng hợp là bản thử, có chỗ phát âm chưa chuẩn.

Hình ảnh tham chiếu bổ sung gồm Trần Phú, Nguyễn Thị Minh Khai, Nguyễn Thái Học và người bán hàng ở chợ. Các hiên, gian hàng quần áo, cửa chớp, trang phục, tán cây và hoa giấy được dựng cách điệu theo ảnh. Vật liệu và vệt sóng sau thuyền được tính trên web. Không dùng ảnh gốc làm tài nguyên công khai.

Chạy node hoian/free-test.cjs để kiểm tra di chuyển, và node hoian/test5.cjs với máy chủ cổng 8098 để kiểm tra bản đồ, thuyết minh, chuyển điểm và màn hình dọc.

Trong bảy góc nhìn, Bờ phố cho góc nhìn từ mặt sông. Sáu căn nhà tường vàng, ban công, mái ngói, hoa giấy và cụm hoa đăng được dựng theo năm ảnh tham khảo mới. Chọn Mái ngói và Hoàng hôn để ngắm phố từ trên cao. Cảnh có 42 người đi bộ và 9 thuyền, trong đó có hai thuyền gần dãy nhà mới. Chạy node hoian/quay-test.cjs với máy chủ cổng 8098 để kiểm tra các góc mới.

## Ven sông 0.6

Chọn Gánh hàng để quan sát hai gánh trái cây, sáu xe đạp và ba xích lô đỗ dọc bờ phố. Nhấp đúp vào cảnh khi đang xoay góc nhìn để ẩn hoặc hiện bảng điều khiển. Phím Escape cũng hiện lại bảng. Chọn Hoàng hôn rồi Flycam để xem phố lên đèn trong 33 giây đầu chuyến bay. Chọn thời điểm khác để ngừng chuyển sáng tự động.

Bóng phản chiếu được dựng bằng camera đối xứng. Độ gợn thay đổi theo tọa độ trên sông và góc nhìn. Hiệu ứng nước, ánh sáng chuyển tiếp và chuyển động có trên web. Tệp Blender lưu mô hình tĩnh. Kiểm tra bằng node hoian/test6.cjs khi đã phục vụ public ở cổng 8197.

## Xích lô ven sông 0.7

Chọn Xích lô để ngồi ở ghế trước. Kéo để nhìn quanh, dùng Tạm dừng hoặc Đi tiếp, giữ − hay + để lùi hoặc tiến. Xuống xe đưa bạn về góc Bờ phố. Ba xích lô và sáu xe đạp di chuyển trên hai vòng đường trong khu phố. Các xe dừng cùng nhau khi hành khách tạm dừng để giữ khoảng cách. Tuyến mô phỏng này không phải tuyến xe công cộng.

Bản web có chuyển động, độ nhám và bề mặt nổi được tính trong shader. Blender lưu tư thế tĩnh. Dùng node hoian/route-test.cjs để thử một vòng, tạm dừng và xuống xe. Dùng node hoian/test7.cjs khi phục vụ public ở cổng 8297 để kiểm tra bằng Chromium.

## Chùa Cầu và nhà buôn 0.8

Năm ảnh tham khảo mới được dùng để chỉnh vòm đá, trụ cầu, gờ gốm xanh trắng, tường đỏ cam, lan can, mặt tiền nhà vàng, cửa vòm và màu áo người lái xe. Mô hình là diễn giải theo ảnh, không có số đo khảo sát. Các tài nguyên công khai không chứa ảnh tham khảo gốc.

Chọn Nhà cổ để tới ngưỡng cửa một căn nhà ven sông. Kéo để nhìn, dùng WASD, phím mũi tên hoặc cần điều khiển để đi. Đi lùi từ điểm vào để qua cửa ra phố hoặc chọn Ra phố để quay về góc Bờ phố. Có thể đi bộ vào lại qua cùng cửa. Tầng trệt mô phỏng một nhà buôn có bàn trà, kệ gốm, bình hoa và hệ cột gỗ. Nội thất được thiết kế minh họa vì ảnh chỉ cho thấy mặt ngoài. Tầng trên được mở trong bản 0.9. Khối nhà tổng quát OSM 632362940 được bỏ qua khi vẽ để tránh chồng lấn với phòng mô phỏng.

Chạy node hoian/free-test.cjs để kiểm tra di chuyển qua cửa, giới hạn cuối phòng và lối ra. Sau khi chạy node build.cjs và phục vụ public tại cổng 8397, dùng node hoian/test8.cjs để kiểm tra Chùa Cầu ban ngày, ban đêm, nội thất và màn hình dọc.

## Nhà hai tầng ven sông 0.9

Chọn **Nhà cổ → Cầu thang**. Giữ W, phím ↑ hoặc đẩy cần lên để bước qua 18 bậc. Khi lên tới nơi, xoay nhìn về phía sông, đi qua cửa giữa hai khung gỗ để ra ban công. Có thể dùng các nút **Tầng 1**, **Tầng 2** và **Ban công** để đi nhanh. Chọn **Ra phố** để kết thúc. Bố trí cầu thang, phòng trà và ban công là thiết kế minh họa riêng cho trải nghiệm này.

Chọn biểu tượng máy ảnh để lưu ảnh JPEG từ góc hiện tại, không kèm bảng điều khiển. Thử chuyển sang hoàng hôn để xem đèn bên bờ đối diện. Bản này bổ sung tán lá chuyển động, chi tiết cây và trang phục, điều chỉnh dáng đi và bóng của người đi bộ.

Kiểm tra bằng Node từ thư mục gốc với `node hoian/free-test.cjs`. Sau khi dựng web, chạy `python -m http.server 8597 -d public` và dùng Chromium với Playwright để thử `node hoian/test9.cjs start portrait stairs upper balcony dusk mobile exit` và `node hoian/souvenir-test.cjs`.
