const assert=require('node:assert/strict')
const js=require('esbuild').buildSync({entryPoints:['hoian/answer.js'],bundle:true,write:false,format:'cjs'}).outputFiles[0].text
const {answer}=Function('module',js+';return module.exports')({exports:{}})
const tests=[
 ['Chụp ảnh áo dài',24],['Đây là đâu',25,25],['Giếng sân trời',25],['Đây là đâu',24,24],
 ['Làm đèn lồng',21],['May áo dài',22],['Pha cà phê phin',23],['Bật mưa rơi',13],
 ['Tiệm may',22],['Cửa hàng đèn lồng',21],['Quán cà phê',23],
 ['Đây là đâu?',21,21],['Ở đây có gì?',22,22],['Chỗ này',23,23],
 ['Đây là đâu?',19,19],['Kiệt Trần Phú',19],['Đây là đâu?',18,20],
 ['Đây là đâu?',18,18],['Áo dài bên hiên',18],['Cô gái mặc áo dài',18],
 ['Cách bật Sau mưa?',13],['Biểu tượng giọt nước là gì?',13],['Cách tắt sau mưa?',13],
 ['Chợ đêm Nguyễn Hoàng',24],['Tuyến đi bộ có mấy chặng?',1],
 ['Cách dạo bến?',17],['Đây là đâu?',17,17],['Bến Bạch Đằng ở đâu?',17],['so anh mau',17],
 ['Đường đến chợ?',1],['ăn gì ở Hội An',16],['Hội An ở đâu',3],['Từ Chùa Cầu tới Phúc Kiến bao xa?',15],['Chợ',16],['Cầu thờ ai?',0],['Tôi muốn tham quan bằng xích lô',1],
 ['Ai đã xây dựng Chùa Cầu?',0],['Lai Viễn Kiều là tên của đâu?',0],
 ['nhà cổ tấn ký ở đường nào?',8],['tan ky o dau',8],['mắt cửa có ý nghĩa gì?',8],
 ['Hoi quan Phuoc Kien tho vi than nao?',15],['chợ Hội An nằm ở đâu',16],
 ['sông Hoài là nhánh của sông nào',2],['Vì sao nhà ở Hội An hẹp ngang?',14],
 ['Vì sao nhà ở đây sơn màu vàng?',7],['Hội An được UNESCO công nhận khi nào?',3],
 ['làm cách nào để lên tầng 2?',6],['Cách thả đèn hoa đăng?',2],
 ['Tôi có thể chụp ảnh ở đâu',7],['đi bộ tự do thế nào',1],
 ['Ở đây thờ ai?',15,15],['ở đây thờ ai',0,0],['đây là đâu?',16,16],
 ['Một vé vào chợ giá bao nhiêu',undefined],['Thời tiết hôm nay ở Hội An',undefined],
 ['trái đất cách mặt trời bao xa',undefined],['tỉ số bóng đá',undefined],
 ['hội quán mở cửa lúc mấy giờ?',undefined],['<img src=x>',undefined]
]
let bad=0
for(const [q,expected,view] of tests){
 const a=answer(q,view??7)
 if(a.view!==expected){console.log(q,a.title,'expected',expected);bad++}
}
assert.equal(bad,0)
const hall=answer('Phúc Kiến ở đâu?',7)
const follow=answer('Ở đây thờ ai?',hall.view)
assert.match(hall.text,/Trần Phú/)
assert.match(follow.text,/Thiên Hậu/)
assert.notEqual(hall.text,follow.text)
console.log(tests.length,'questions passed')
