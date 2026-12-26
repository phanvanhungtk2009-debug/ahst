import {at} from './sites'

// The three interiors are imagined businesses on the same reconstructed row.
// u follows Trần Phú eastwards, v is negative beyond the threshold.
export const axisZ=x=>-10.78-.0496*(x-129.38)
export const shops=[
 {x:137,width:9,view:21,key:'den-long',name:'Tiệm đèn lồng',sign:'ĐÈN LỒNG',legend:'Đèn lụa',light:2,
  variants:[['Son',0xea3022],['Lam',0x218bd1],['Hổ phách',0xffb727],['Ngọc',0x14b99b]]},
 {x:145,width:7,view:22,key:'tiem-may',name:'Tiệm may',sign:'TIỆM MAY',legend:'Áo dài',light:0,
  variants:[['Ngọc',0x078c80],['Mận',0x981947],['Vàng',0xf7b333],['Lam',0x3954ba]]},
 {x:152,width:7,view:23,key:'ca-phe',name:'Quán cà phê',sign:'CÀ PHÊ',legend:'Cà phê phin',light:1}
].map(s=>({...s,site:[s.x,axisZ(s.x)-4.42,-.04956]}))
export function local(shop,x,z){
 const [cx,cz,a]=shop.site
 return [(x-cx)*Math.cos(a)+(z-cz)*Math.sin(a),(z-cz)*Math.cos(a)-(x-cx)*Math.sin(a)]
}
export function insideShop({x,y,z},porch=false){
 if(x<132||x>156||y>4.08||y<1.4)return
 return shops.find(s=>{
  const [u,v]=local(s,x,z)
  return Math.abs(u)<s.width/2&&v>=-7&&v<=(porch?1.3:0)
 })
}
export const teaTables=[[-1.71,-1.37],[1.84,-1.84],[-1.87,-4.21],[1.94,-4.14]]
export const display=[[-1.5,-2.75],[1.56,-2.9]]
export const seat=at(shops[2].site,-1.84,-2.17)
export function shopFloor(x,z){
 if(x<132||x>156||z> -14||z< -24)return
 for(const s of shops){
  const [u,v]=local(s,x,z),d=Math.abs(u)
  if(d>s.width/2||v< -7.11||v>.88)continue
  if(v>.68)return 1.29
  if(v>-.5)return d<.59?(v>.53?1.31:1.41):v>.46&&d<1.27?1.32:null
  if(d>s.width/2-.87||v< -5.97||v< -4.24&&d<1.56)return null
  if(s.view===23&&teaTables.some(([a,b])=>Math.abs(u-a)<.73&&Math.abs(v-b)<1.24))return null
  if(s.view!==23&&display.some(([a,b])=>Math.hypot(u-a,v-b)<.69))return null
  return 1.41
 }
}
