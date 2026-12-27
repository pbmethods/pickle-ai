// Orthographic Earth projection. Texture from the three.js planet examples:
// https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg
function flightRenderer(canvas) {
 const c=canvas.getContext('2d'), lime='#bcff38', pi=Math.PI, tau=2*pi
 const {sin,cos,sqrt}=Math
 const ease=x=>(x=Math.min(1,Math.max(0,x)),x*x*(3-2*x))
 const grad=(x,y,w,h,...colors)=>{
   const g=c.createLinearGradient(x,y,x+w,y+h)
   colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
   return g
 }
 function box(x,y,w,h,color,r=0){
   c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
 }
 function dot(x,y,r,color){
   c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
 }
 function line(x,y,a,b,color,w=2){
   c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=color;c.lineWidth=w;c.stroke()
 }
 function metal(x,w){return grad(x,0,w,0,'#212630','#818990','#fff','#858e97','#313843','#161d24','#9ca7af')}
 function pod(x,y,scale,angle,fill=1,cap=1){
   c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale)
   box(-64,-100,128,222,metal(-64,128),50)
   box(-56,-94,112,187,'#060d13',32)
   c.save();c.beginPath();c.roundRect(-51,-93,102,179,27);c.clip()
   box(-51,-94,102,185,'#243531')
   c.rotate(.16)
   box(-29,-78,58,155,grad(-28,0,56,0,'#27340c','#a2bd2c','#60731b','#2a3607'),28)
   for(let i=0;i<56;i++)dot(19*sin(i*12),i*2.35-65,1+i%4,'#cad84166')
   c.rotate(-.16)
   box(-52,87-181*fill,104,182,grad(-52,0,104,0,'#87ba0455','#eef36966','#94c90077'))
   box(-41,-83,10,156,'#fff5',6)
   box(34,-77,3,142,'#fff7')
   c.restore()
   for(const side of [-1,1]){
     box(side*55-6,-66,12,138,'#303439',4)
     for(let j=-50;j<70;j+=24)dot(side*55,j,3,'#999')
   }
   box(-66,70,132,30,'#15191c',7)
   c.font='bold 17px Arial';c.fillStyle='white';c.fillText('pickle.ai',-40,90)
   dot(43,85,4,lime)
   box(-57,100,114,10,metal(-57,114),4)
   box(-65,-107,130,19,metal(-65,130),4)
   if(cap){
     c.translate(0,-95*(1-cap))
     box(-54,-131,108,26,'#161b23',10)
     box(-52,-116,104,5,lime)
     box(-32,-140,64,12,metal(-32,64),6)
   }
   c.restore()
 }
 const image=new Image(), globe=document.createElement('canvas')
 globe.width=480;globe.height=324
 const g=globe.getContext('2d'), pixels=g.createImageData(480,324)
 let map
 image.onload=()=>{
   const source=document.createElement('canvas')
   source.width=2048;source.height=1024
   const s=source.getContext('2d')
   if(location.protocol==='file:')return
   s.drawImage(image,0,0,2048,1024)
   map=s.getImageData(0,0,2048,1024).data
 }
 image.src='earth.jpg'
 function earth(t,loc){
   const a=ease(t*1.48),lon=loc.lon*pi/180-2.25*(1-a), lat=loc.lat*pi/180*a
   const r=122+45*a+475*ease((t-.49)/.37), u=cos(lat),v=sin(lat)
   const d=pixels.data
   d.fill(0)
   if(map)for(let j=0,k=0;j<324;j++){
     const y=(162-j)/r
     for(let i=0;i<480;i++,k+=4){
       const x=(i-240)/r,z2=1-x*x-y*y
       if(z2<=0)continue
       const z=sqrt(z2),l=lon+Math.atan2(x,z*u-y*v),p=Math.asin(Math.max(-1,Math.min(1,y*u+z*v)))
       const m=4*((Math.floor(1024+l*1024/pi)&2047)+2048*Math.min(1023,Math.floor(512-p*1024/pi)))
       const light=Math.max(.24,1.1*z-.48*x+.24*y),air=(1-z)**3
       d[k]=map[m]*light+air*62
       d[k+1]=map[m+1]*light+air*166
       d[k+2]=map[m+2]*light+air*255+16
       d[k+3]=255
     }
   }
   c.shadowColor='#368aff';c.shadowBlur=36;dot(400,270,r/.6,'#16375c');c.shadowBlur=0
   g.putImageData(pixels,0,0);c.drawImage(globe,0,0,800,540)
   if(t>.61){
     c.strokeStyle=lime;c.lineWidth=3;c.beginPath();c.arc(400,270,15+65*(1-ease((t-.61)*4)),0,tau);c.stroke()
     dot(400,270,5,lime)
     for(let i=0;i<4;i++){
       const f=cos(i*pi/2),h=sin(i*pi/2)
       line(400+24*f,270+24*h,400+43*f,270+43*h,lime)
     }
   }
 }
 function lab(step,t){
   box(0,0,800,540,grad(0,0,0,540,'#111b22','#36454a','#090d11'))
   for(let i=0;i<8;i++){
     box(i*107,0,46,540,metal(i*107,46))
     for(let j=0;j<20;j++)box(i*107+55,j*30,35,15,'#0b0e11',4)
   }
   box(0,0,800,540,'#01050ac7')
   if(!step){
     box(185,36,430,467,metal(185,430),52)
     box(205,50,390,412,'#101913',26)
     box(210,115,380,351,grad(210,0,380,0,'#38450c','#bdcd2d','#798719','#283b02'))
     for(let i=0;i<145;i++){
       const h=(i*63.61+t*(400+17*(i%12)))%348
       const x=224+(i*139.4)%351+7*sin(t*19+i),y=463-h,r=2+h/51+i%5
       dot(x,y,r,'#f4ffc144');dot(x-r*.35,y-r*.47,r*.25,'#fff9')
     }
     for(let x=211;x<590;x+=3)box(x,109+6*sin(x*.07+t*23)+4*sin(x*.19-t*36),3,12,'#deff77aa')
     box(230,65,24,385,'#fff3',10)
     for(let i=0;i<12;i++)box(535,130+i*27,i%3?20:40,3,'white')
     for(const y of [22,455]){
       box(155,y,490,65,metal(155,490),12)
       box(275,y+8,250,48,'#101615',5)
       c.fillStyle=lime;c.font='bold 24px monospace'
       c.fillText(y===22?'GPU LOOP   /   A':'BRINE   '+(96+4*ease(t*2)).toFixed(1)+' °C',291,y+33)
     }
   }else{
     const seal=ease((t-.68)*6)
     box(338,-130*seal,124,92,metal(338,124),12)
     box(370,80-130*seal,60,38,'#181d21',5)
     pod(400,340,1.44,0,ease(t*1.52),t>.74?ease((t-.74)*5):0)
     if(t<.72){
       const end=128+Math.min(1,t*11)*Math.max(85,307-260*ease(t*1.52))
       for(let y=116;y<end;y+=3)box(384+3*sin(y*.09-t*39),y,32+4*sin(y*.12-t*34),4,'#cbec41e8')
       for(let i=0;i<24;i++)dot(400+30*sin(i*55),end-22*Math.abs(sin(i+t*27)),3,'#edff9e')
     }
   }
 }
 function landing(t){
   box(0,0,800,540,grad(0,0,0,540,'#367bb2','#a1d6ea','#ffefbc'))
   for(let i=0;i<7;i++)for(let j=0;j<9;j++)
     dot((i*327+60*t)%1000-100+j*19,64+i*41+12*sin(j*1.3+i),13+26*sin(j*.38),'#ffffff80')
   for(let i=0;i<3;i++)for(let x=0;x<800;x+=2)
     box(x,380+i*42+26*sin(i*4+x*.009)+12*sin(1+x*.024+i),2,250,['#669694','#427969','#255644'][i])
   box(0,477,800,70,grad(0,477,0,60,'#97b958','#375728'))
   const h=1-(1-Math.min(1,t/.91))**1.32, x=400+47*sin(t*8)*(1-h), y=146+272*h
   c.save();c.translate(x,477);c.scale(1,.15);dot(0,0,32+80*(1-h),'#071f2566');c.restore()
   c.save();c.translate(x,y);c.rotate(.1*sin(9*t)*(1-h))
   const spread=.4+.6*ease(t*7)
   const height=181-42*ease((t-.91)*11)
   c.save();c.translate(0,-height);c.scale(spread,spread)
   for(let i=-4;i<=4;i++)line(i*47,16+i*i*2,i*5/spread,(height-42)/spread,'#273532',1.6)
   for(let i=-4;i<4;i++){
     const l=i*47,r=l+47
     c.fillStyle=grad(l,0,47,0,...(i===-3||i===2?['#141d22','#43515d','#202628']:['#65971a','#d6ff50','#9cd225']))
     c.beginPath();c.moveTo(l,16+i*i*2);c.lineTo(l,-90+i*i*5)
     c.quadraticCurveTo(l+22,-109+i*(i+1)*5,r,-90+(i+1)**2*5)
     c.lineTo(r,16+(i+1)**2*2);c.quadraticCurveTo(l+24,3+i*i*2,l,16+i*i*2);c.fill()
   }
   c.restore();pod(0,0,.49,0);c.restore()
 }
 return (step,t,loc)=>{
   box(0,0,800,540,'#02060e')
   if(step<2)return lab(step,t)
   if(step===4)return landing(t)
   for(let i=0;i<230;i++)dot((i*151.41)%800,(i*i*37.66)%540,i%3*.55,'#fff9')
   if(step===3)return earth(t,loc)
   const x=112+587*t*t,y=70+380*t*t
   c.shadowColor='#389cff';c.shadowBlur=45;dot(830,1370,1020,'#528ec9');c.shadowBlur=0
   dot(830,1390,1026,'#104374')
   for(let i=0;i<46;i++){
     const l=30+((i*53+t*600)%360), offset=sin(i*35)*26
     line(x-l,y-l*.65+offset,x-l-65,y-l*.65-42+offset,'#ffad565e',i%5+1)
   }
   c.shadowColor='#ff8619';c.shadowBlur=32;dot(x,y,48,'#ffdd91');c.shadowBlur=0
   pod(x,y,.62,-1)
 }
}
