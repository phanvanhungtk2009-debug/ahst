import * as T from 'three'

// Hollow end tile at the eaves. The dark gap below the clay roll remains
// visible from the pavement. Width, rise and exposed thickness in metres.
const rim=new T.CylinderGeometry(.077,.084,.137,12,1,true,0,Math.PI)
rim.rotateX(Math.PI/2).rotateZ(Math.PI/2)
rim.userData.finish='fired'
const hoop=new T.TorusGeometry(.039,.008,6,16)
export function coping({put,pole},w,depth,front,n){
 for(let k=1;k<n;k++){
  const u=w*k/n-w*.5
  const fired=[0x553524,0x795542,0x8d5b42,0x573e34,0x644431][(k*7+n)%5]
  put(u,depth+.086,front+.012,1,1,1,fired,0,0,rim)
  put(u,depth+.119,front-.04,.132,.082,.069,0x301d14,Math.PI/2,0,pole)
 }
 for(let j of [-1,1]){
  const x=j*(w/2-.032)
  for(let i=0;i<4;i++)put(x,depth+.062+i*.073,front+.069-.054*i,.22-.022*i,.089,.18,0xa39885)
 }
}
export function louvre({put,ball},u,y,h,side){
 const iron=0x2c251f
 for(const f of [-1,1]){
  const v=y+f*h*.354
  put(u,v,.28,.372,.045,.035,iron,0,0,undefined,.13*side)
  for(const j of [-1,1])put(u+j*.12,v,.305,.024,.024,.018,0xb78e50,0,0,ball)
  put(u-side*.193,v,.272,.048,.162,.054,0x403124)
 }
 put(u+side*.114,y,.284,.067,.118,.033,iron)
 put(u+side*.114,y-.032,.313,1,1,1,0xab7f36,0,0,hoop)
}
export function streetCornice({put,beam,ball,pole},w,h,type){
 if(type==='timber'||type==='old'||type==='lime')return
 const withPorch=type==='veranda'||type==='white'
 const oak=0x4e3024,gold=0xba803c,glaze=0x26665f
 for(const j of [-1,1]){
  const x=j*(w/2-.382)
  const reach=withPorch?1.42:.65
  // A stepped bracket with two shouldered tenons under each return.
  for(let k=0;k<4;k++)put(x,h-.53+.119*k,reach*(.28+.076*k),.204,.126,reach*(.49+.166*k),k===2?gold:oak)
  beam([x,h-.857,.092],[x,h-.186,reach],.105,oak)
  for(let k=0;k<3;k++)put(x+j*.094,h-.439+k*.122,.287+.156*k,.036,.041,.041,gold,0,0,ball)
 }
 if(type!=='terrace')return
 // Recessed ceramic lattice between two courses of lime plaster.
 const y=h-.55
 for(const j of [-1,1]){
  const x=j*w*.196
  put(x,y,.066,.601,.412,.119,0x281e18)
  for(const f of [-1,1])put(x,y+.218*f,.127,.71,.061,.099,0xe6dbbc)
  for(let n=-1;n<=1;n++)for(const sign of [-1,1]){
   const u=x+n*.187,Y=y+sign*.096
   put(u,Y,.149,.132,.132,.064,glaze,0,.785)
   put(u,Y,.178,.082,.082,.048,0x242d2a,0,.785)
  }
 }
}

// Shallow segmental arches with staggered clay voussoirs and a lime ledge.
export function architraves({put,beam},w){
 for(const j of [-1,1]){
  const x=j*w*.317
  for(const f of [-1,1]){
   put(x+f*.724,2.726,.089,.085,2.063,.146,0xe6c38b)
   put(x+f*.725,3.726,.112,.197,.106,.199,0xf3dfbc)
  }
  put(x,1.751,.15,1.84,.125,.33,0xded0b2)
  const edge=a=>[x+.79*Math.sin(a),2.792+1.29*Math.cos(a),.133]
  for(let i=-9;i<=9;i++){
   const a=i*.066
   put(x+.779*Math.sin(a),2.77+1.209*Math.cos(a),.119,.056,.163,.121,i%2?0xac5636:0xc58048,0,-a)
   beam(edge(a-.033),edge(a+.033),.055,0xf4d8a2)
  }
  put(x,3.989,.187,.119,.203,.119,0xe6cc95)
 }
}
