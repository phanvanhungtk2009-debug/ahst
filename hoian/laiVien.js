import {tileRun} from './ceramics'

// Local X follows the surveyed crossing. Rise is highest over the fairway.
export function laiVien({put,beam,ball,pole,H,lantern}){
 const ink=0x342222,oak=0x623827,carved=0x854935,stone=0x857663,ash=0xb4a28b,pearl=0xd4c4a6
 const earth=[0xa45938,0xb27047,0xa46140,0x904a2f,0x904e36,0xb36a43]
 const caps=[0x9e886c,0xbaab92,0x8c7f6c,0x99876d,0x938068]
 const bays=[-9.1,-7,-5.54,-3.63,-1.89,1.89,3.63,5.54,7,9.1]
 const fall=x=>Math.max(0,Math.abs(x)-1.89)*.196
 const roof=x=>5.68-fall(x)+Math.max(0,(Math.abs(x)-8)*.33)
 const trim=(a,b,h,z,w,c)=>beam([a,roof(a)+h,z],[b,roof(b)+h,z],w,c)
 function scroll(fn,count,width,c){
  for(let k=0;k<count;k++)beam(fn(k/count),fn((k+1)/count),width,c)
 }
 function curl(x,y,z,dir,s,c){
  const point=t=>[x+dir*s*t*Math.cos(8*t),y+s*t*Math.sin(8*t),z]
  scroll(point,18,.068,c)
  put(x,y,z,.106,.106,.114,c,0,0,ball)
 }
 // Split ashlar courses, projecting capitals and arch rings
 for(const f of [-1,1]){
  for(const j of [-1,1]){
   for(const x of [1.89,3.63,5.54]){
    const top=H(x)-.411
    for(let k=0;k<13;k++){
     const w=1.017-.011*k,h=top/13,y=(k+.5)*h
     const pieces=k%3===1?2:1
     for(let u=0;u<pieces;u++){
      put(j*x+((u+.5)/pieces-.5)*w,y,1.945*f,w/pieces-.008,h-.008,1.16-.008*k,caps[(k*3+u+Math.round(10*x))%5])
     }
    }
    put(j*x,top-.165,1.945*f,1.06,.21,1.15,stone)
    put(j*x,top-.062,1.945*f,1.18,.135,1.21,ash)
   }
   for(const [m,r] of [[2.76,.56],[4.585,.65]]){
    for(let k=0;k<17;k++){
     const a=(k+.5)*Math.PI/17,x=m+r*Math.cos(a)
     const y=H(x)-.54-.46*(1-Math.sin(a))
     put(j*x,y,1.96*f,.154,.295,1.031,caps[k%5],0,j*(a-Math.PI/2))
     const h=H(x)-.355-y
     put(j*x,y+h*.5,1.96*f,.132,h,.97,stone)
    }
   }
   const c=0xbe6146
   put(j*7.33,2.97,2.285*f,3.58,3.37,.64,c)
   put(j*7.33,1.32,2.28*f,3.64,.47,.82,stone)
   for(const y of [1.535,1.606,4.46,4.59])put(j*7.33,y,2.29*f,3.69,.069,.758,y<2?0xb78866:0x753e2f)
   put(j*7.33,1.885,2.278*f,3.582,.471,.671,0xc06a4a)
   for(let k=0;k<16;k++){
    const x=5.54+(k+.5)*3.59/16,h=roof(x)-4.57
    put(j*x,4.57+h/2,f*2.29,.227,h,.619,c)
   }
  }
  for(let i=1;i<bays.length;i++){
   const a=bays[i-1],b=bays[i],m=(a+b)*.5
   trim(a,b,-.138,f*2.78,.157,ink)
   trim(a,b,-.284,f*2.13,.207,oak)
   trim(a,b,-.438,f*2.14,.068,carved)
   if(Math.abs(m)>5.54)continue
   for(const [h,t,c] of [[-.41,.174,stone],[-.287,.138,ash],[-.122,.224,0xa79475],[.035,.117,pearl],[.115,.074,0x81705c]]){
    beam([a,H(a)+h,f*2.383],[b,H(b)+h,f*2.383],t,c)
   }
   for(const h of [.23,.834])beam([a,H(a)+h,f*2.093],[b,H(b)+h,f*2.093],.094,0x845037)
   const n=Math.round((b-a)/.204)
   for(let q=0;q<n;q++){
    const t=(q+.5)/n,x=a+(b-a)*t,h=H(a)+(H(b)-H(a))*t
    put(x,h+.576,2.09*f,.074,.81,.097,oak)
    put(x,h+1.006,2.09*f,.083,.132,.087,0x935e3d,0,0,ball)
    put(x,h+1.064,2.09*f,.061,.061,.074,carved,0,.785)
    if(q%2===1)put(x,roof(x)-.21,f*2.198,.098,.146,.107,0xc0905a,0,.785)
   }
  }
  for(const x of bays){
   const h=H(x),e=roof(x)
   put(x,(h+e)*.5- .053,f*1.998,.189,e-h+.07,.199,oak)
   put(x,h+.166,f*1.998,.231,.24,.225,ash)
   for(let n=0;n<3;n++)put(x,e-.486+n*.137,f*2.029,.32+.174*n,.127,.32+.128*n,n===1?carved:ink)
   put(x,e-.518,f*2.143,.169,.168,.07,0xa47049,0,.785)
   for(const j of [-1,1])beam([x,e-.7,f*2.04],[x+j*.49,e-.28,f*2.04],.103,oak)
   beam([x,e-.728,f*2.045],[x,e-.123,f*2.937],.126,carved)
  }
  for(const j of [-1,1]){
   for(const x of [1.89,3.63]){
    const h=roof(x)
    put(x*j,h-.547,f*2.52,.021,.8,.021,ink)
    lantern(j*x,h-.92,f*2.52,x>3?0xffdd96:0xdc3d23)
   }
  }
  put(0,2.908,2.504*f,2.38,.209,.071,0x5c301b)
  for(let i=-8;i<=8;i++)put(i*.131,2.91,f*2.546,.102,.102,.035,0xd2834d,0,.785)
  put(0,5.06,f*1.852,2.67,.415,.122,ink)
 }
 for(let i=0;i<102;i++){
  const x=(i-50.5)*.1785
  put(x,H(x)-.104,0,.181,.218,4.83,i%3?oak:carved,0,-.04396*x)
 }
 for(const x of bays){
  put(x,H(x)-.254,0,.27,.36,4.67,ink)
  put(x,roof(x)-.172,0,.204,.192,5.93,ink)
 }
 // Tiled, shallow concave slopes. Every run has a row of exposed circular ends.
 for(const [a,b] of [[-9.49,-5.54],[-5.54,-1.89],[-1.89,1.89],[1.89,5.54],[5.54,9.49]]){
  const n=Math.round((b-a)/.294),pitch=(b-a)/n
  const end=Math.abs((a+b)/2)>6
  const depth=end?2.98:3.14
  const rise=t=>1.471*(1-t)**1.46
  for(const f of [-1,1]){
   for(let k=0;k<n;k++){
    const x=a+(k+.5)*pitch,h=roof(x)
    for(let q=0;q<4;q++){
     const p=q/4,t=(q+1)/4,step=rise(p)-rise(t)
     const tilt=Math.atan2(step,depth/4),width=Math.hypot(step,depth/4)
     const y=h+(rise(p)+rise(t))/2,z=f*depth*(p+t)/2
     put(x,y-.092,z,pitch*1.025,.162,width+.035,0x4b2e24,f*tilt)
     put(x,y,z,pitch*1.008,1,width+.012,earth[(k*5+q)%6],tilt,0,tileRun(4),f<0?Math.PI:0)
    }
    const sx=x+pitch*.5,sy=h+.046
    for(const [r,c,z] of [[.165,ash,.015],[.124,0x64594f,.053],[.091,pearl,.063],[.044,stone,.078]])
     put(sx,sy,f*(depth+z),r,.038,r,c,Math.PI/2,0,pole)
   }
   for(const x of [a,b]){
    const line=t=>[x,roof(x)+.127+rise(t)+.244*t**11,depth*f*t]
    scroll(line,17,.204,stone)
    scroll(t=>{const p=line(t);p[1]+=.118;return p},17,.059,ash)
    curl(x,roof(x)+.43,f*(depth+.06),Math.sign(x),.158,ash)
   }
   const band=t=>[a+(b-a)*t,roof(a+(b-a)*t)+1.72+.23*(2*t-1)**8,.151*f]
   for(let k=0;k<20;k++){
    const [x,y,z]=band((k+.5)/20)
    put(x,y-.079,z,(b-a)/19.93,.414,.184,0x73614e)
    put(x,y-.026,z*1.655,.126,.116,.056,k%3?0xc97a49:0xcfac77,0,.785)
    put(x,y-.026,z*1.86,.055,.055,.022,ink,0,.785)
   }
   for(const d of [-.167,.118])scroll(t=>{const p=band(t);p[1]+=d;p[2]*=1.57;return p},26,.082,ash)
  }
 }
 // Paired curling tails, leaf-like flames and a round pearl over the central ridge.
 for(const j of [-1,1])for(const xx of [1.89,5.54,9.49]){
  const y=roof(xx)+1.86
  for(const f of [-1,1]){
   const z=.182*f
   for(const s of xx>9?[-1]:[-1,1]){
    curl(j*xx+s*.35,y+.323,z,s,.293,stone)
    scroll(t=>[j*xx+s*(.89*t),y+.38*(1-t)**3,z],15,.111,stone)
    for(let i=0;i<5;i++){
     const x=j*xx+s*(.15+i*.124)
     scroll(t=>[x+s*(.16*t+.04*Math.sin(6*t)),y+.21+.35*t-.047*i,z],7,.065-i*.005,ash)
    }
   }
   for(const d of [-1,1])scroll(t=>[j*xx+d*(.09+.18*t+.061*Math.sin(7*t)),y+.14+.654*t,z],14,.082,stone)
  }
 }
 for(const f of [-1,1]){
  put(0,7.939,.18*f,.519,.519,.118,ash,0,0,ball)
  for(let i=0;i<19;i++){
   const a=i*Math.PI*2/19
   const p=t=>[Math.sin(a+.38*t)*(.269+.163*t),7.939+Math.cos(a+.38*t)*(.269+.224*t),f*.22]
   scroll(p,6,.051,stone)
  }
  for(const j of [-1,1])curl(j*.5,7.7,.177*f,j,.265,ash)
 }
}
