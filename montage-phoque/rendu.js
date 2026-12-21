'use strict'
// Montage Monibulle. Source locale V3, sans appel réseau.
const {execFileSync,spawn}=require('node:child_process')
const fs=require('node:fs')
const {once}=require('node:events')
const input='videos/phoque.mp4', w=1080, count=3*w*w
function command(bin,args){return execFileSync(bin,args,{maxBuffer:24*1024*1024})}
function still(time){const img=command('ffmpeg',['-v','error','-ss',String(time),'-i',input,'-frames:v','1','-pix_fmt','rgb24','-f','rawvideo','-']);if(img.length!==count)throw Error('Image de référence incomplète');return img}
async function render(){
 const info=JSON.parse(command('ffprobe',['-v','error','-select_streams','v:0','-show_entries','stream=nb_frames,width,height,r_frame_rate','-of','json',input])).streams[0]
 if(info.width!==w||info.height!==w||info.nb_frames!=='1290'||info.r_frame_rate!=='30/1')throw Error('Format source inattendu')
 const paint=animator(w,still(10.5),still(20.2),still(19.5))
 const read=spawn('ffmpeg',['-v','error','-threads','2','-i',input,'-an','-pix_fmt','rgb24','-f','rawvideo','-'],{stdio:['ignore','pipe','inherit']})
 const encode=spawn('ffmpeg',['-v','error','-y','-f','rawvideo','-s','1080x1080','-pixel_format','rgb24','-framerate','30','-i','-','-i',input,'-map','0:v','-map','1:a','-c:a','copy','-c:v','libx264','-preset','medium','-crf','19','-threads','3','-g','90','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-vf','scale=out_color_matrix=bt709,format=yuv420p','-movflags','+faststart','-metadata','title=Le phoque en scaphandre','-metadata','artist=Monibulle','sortie.mp4'],{stdio:['pipe','ignore','inherit']})
 const doneA=once(read,'close'),doneB=once(encode,'close')
 let bin=Buffer.allocUnsafe(count),offset=0,j=0
 for await(const part of read.stdout){
  let b=0
  while(b<part.length){
   const take=Math.min(part.length-b,count-offset)
   part.copy(bin,offset,b,b+take);b+=take;offset+=take
   if(offset===count){
    const frame=paint(bin,j/30)
    if(!encode.stdin.write(frame))await once(encode.stdin,'drain')
    offset=0;bin=Buffer.allocUnsafe(count);j++
    if(j%150===0)console.log(j,'images montées')
   }
  }
 }
 encode.stdin.end()
 if((await doneA)[0]!==0||(await doneB)[0]!==0||j!==1290||offset)throw Error('Rendu incomplet')
 console.log('Film terminé',fs.statSync('sortie.mp4').size)
}
render().catch(e=>{console.error(e);process.exit(1)})

function animator(n,sea,head,body){
const {abs,min,max,sin,cos,sqrt,exp,PI,floor,hypot}=Math,q=n/540,
 sat=x=>max(0,min(1,x)),sm=x=>(x=sat(x),x*x*(3-2*x)),step=(x,a,b)=>sm((x-a)/(b-a)),lerp=(a,b,k)=>a+(b-a)*k,
 frac=x=>x-floor(x),rand=i=>frac(7468.21*sin(i*849.241+3.46)),cl=x=>max(0,min(255,x))|0,
 add=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,k)=>a.map(v=>v*k),sub=(a,b)=>a.map((v,i)=>v-b[i]),mix=(a,b,f)=>add(a,mul(sub(b,a),f)),
 dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit=a=>mul(a,1/max(1e-8,hypot(...a))),
 cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a],
 zbuf=new Float32Array(n*n),out=new Uint8ClampedArray(n*n*3),
 depth=new Float32Array(n*n),water=new Float32Array(n),wave=(x,s)=>1.54*sin(.040*x+s*1.9)+.85*sin(x*.097-s*3.2)+2.35*sin(.015*x-s*1.51)
const C=[14,31,56],navy=[7,17,31],trim=[55,103,133],skin=[220,178,150],bright=[152,237,255]
let s,ang,A,B,X,Y,D,M,lev=172,phase,am,ink
function sample(buf,x,y){
 x=max(0,min(n-1.01,x*q));y=max(0,min(n-1.01,y*q))
 const i=3*((y|0)*n+(x|0)),j=i+n*3,u=x%1,v=y%1;
 return [0,1,2].map(k=>lerp(lerp(buf[i+k],buf[i+k+3],u),lerp(buf[j+k],buf[j+k+3],u),v))
}
function put(x,y,c,alpha){
 if(x<0||y<0||x>=n||y>=n||alpha<=0)return;let i=((y|0)*n+(x|0))*3
 for(let k=0;k<3;k++)out[i+k]=lerp(out[i+k],c[k],sat(alpha))
}
function dot2(cx,cy,rx,ry,c,op,edge=0){
 cx*=q;cy*=q;rx*=q;ry*=q
 for(let y=max(0,floor(cy-ry-1));y<min(n,cy+ry+1);y++)for(let x=max(0,floor(cx-rx-1));x<min(n,cx+rx+1);x++){
 let l=hypot((x-cx)/rx,(y-cy)/ry),a=edge?sat(.5+(edge*q-abs(l-1)*min(rx,ry))):sat(.5+(1-l)*min(rx,ry))
 put(x,y,c,a*op)}
}
function project([x,y,z]){
 let h=B*z-A*x,k=M*9100/(9100-h)
 return [(X+(x*B+z*A)*k)*q,(Y+y*k)*q,h]
}
function tri(a,b,c,uv){
 let dx=b[0]-a[0],dy=b[1]-a[1],ex=c[0]-a[0],ey=c[1]-a[1],den=dx*ey-dy*ex
 if(abs(den)<.002)return
 let x1=max(0,floor(min(a[0],b[0],c[0]))),x2=min(n-1,max(a[0],b[0],c[0])),y1=max(0,floor(min(a[1],b[1],c[1]))),y2=min(n-1,max(a[1],b[1],c[1]))
 for(let j=y1;j<=y2;j++)for(let i=x1;i<=x2;i++){
 let u=((i-a[0])*ey-(j-a[1])*ex)/den,v=((j-a[1])*dx-(i-a[0])*dy)/den,w=1-u-v
 if(min(u,v,w)<-.00001)continue
 let t=j*n+i,z=w*a[2]+u*b[2]+v*c[2];if(zbuf[t]>z)continue
 let x=w*a[3]+u*b[3]+v*c[3],y=w*a[4]+u*b[4]+v*c[4],r=w*a[5]+u*b[5]+v*c[5]
 if(uv){
 let h=abs(x),bnd=y<-143?155*sqrt(sat(1-((y+356)/219)**2)):y<-65?156+(y+143)*1.6:y<440?255:278
 if(y< -136&&y> -260)bnd=max(bnd,132)
 if(h>bnd||y>740-h*.29)continue
 let tx=264.6+x*.1826,ty=263.0+y*.1826
 if(y< -137&&h>112&&y< -298&&h>bnd-3)continue
 let pixel=sample(head,tx,ty)
 if(y>66){
 let below=sample(body,269.7+x*.177,254.5+y*.174)
 pixel=mix(pixel,below,step(y,66,167))}
 if(y< 5&&pixel[0]>97&&pixel[1]>147&&pixel[2]>171&&h>114)continue
 x=pixel[0];y=pixel[1];r=pixel[2]
 }
 zbuf[t]=z;out[3*t]=x;out[3*t+1]=y;out[3*t+2]=r
 }
}
function grid(N,L,vertex,uv=false){
 let prev
 for(let i=0;i<=N;i++){
 let row=[]
 for(let j=0;j<=L;j++){
 row.push(vertex(i/N,j/L,i,j))
 if(i&&j){tri(prev[j-1],prev[j],row[j],uv);tri(prev[j-1],row[j-1],row[j],uv)}
 }
 prev=row}
}
function chest(){
 grid(66,39,(v,u)=>{
 let x=574*(u-.5),y=v*1311-570,h=abs(x),z=110+135*sqrt(sat(1-x*x/83521))+76*(1-step(y,-181,-74))-106*step(y,500,740)-135*step(h,170,290)
 return [...project([x,y,z]),x,y,1]
 },true)
}
const pts=27,theta=Array.from({length:pts+1},(_,j)=>[sin(2*PI*j/pts),cos(2*PI*j/pts)])
function tube(rows,axis=[0,0,1],kind=0){
 let directions=rows.map(([p,r],i)=>{
 let [p0,r0]=rows[max(i-1,0)],[p1,r1]=rows[min(i+1,rows.length-1)]
 let delta=sub(p1,p0),dir=unit(delta),right=unit(cross(dir,axis)),front=unit(cross(right,dir))
 return [dir,right,front,max(-2,min(2,(r1-r0)/max(1,hypot(...delta))))]})
 grid(rows.length-1,pts,(v,u,i,j)=>{
 let [p,r,d,c]=rows[i],[dir,right,front,slope]=directions[i],[sn,cs]=theta[j],pos=add(p,add(mul(right,r*sn),mul(front,d*cs)))
 let [nx,ny,nz]=unit(sub(unit(add(mul(right,d*sn),mul(front,r*cs))),mul(dir,slope)))
 let a=nx*B+nz*A,b=nz*B-nx*A,dif=sat(-a*.57-ny*.62+b*.47),rim=(1-abs(b))**2.5
 let spec=sat(-a*.42-ny*.57+b*.706)**17,back=sat(a*.65-ny*.61-b*.3)**4
 let k=.54+.75*dif,gloss=rim*(.42+.37*dif)+spec*.13+back*.56
 if(kind===1){k=.63+.42*dif;gloss*=.24}
 let line=kind===2&&(j===5||j===22)?.15:kind===3&&abs(sn)>.84?.25:0
 return [...project(pos),k*c[0]+gloss*84+line*53,k*c[1]+gloss*179+line*177,k*c[2]+gloss*222+line*212]
 })
}
function limb(a,b,r,c=C,kind=2,th=1){
 tube(r.map(([t,h])=>[mix(a,b,t),h,h*th,c]),[0,0,1],kind)
}
function ball(p,r,c){tube(Array.from({length:11},(_,i)=>{let a=PI*(i/10-.5);return [add(p,[0,sin(a)*r,0]),cos(a)*r,cos(a)*r,c]}))}
function hand(side,w,dir,up,fold){
 let a=unit(cross(dir,[0,0,1])),b=unit(cross(a,dir)),tw=side*(.27+.91*up*(1-fold)+.13*fold),
 width=add(mul(a,cos(tw)),mul(b,sin(tw))),normal=unit(cross(width,dir))
 function h(x,y,z){return add(w,mul(add(add(mul(width,x),mul(dir,y)),mul(normal,z)),1-.13*fold))}
 tube([[-25,37],[12,48],[52,62],[108,68],[145,61],[157,32]].map(([y,r])=>[h(0,y,0),r,r*.53,skin]),normal,1)
 for(let i=0;i<4;i++){let x=(i-1.5)*30,L=120-abs(i-1.45)*17-i*3-52*fold
 tube([[h(x,118,0),16,16,skin],[h(x,142+L*.48,2-fold*12),15,14,skin],[h(x,145+L,-4-fold*48),12,12,skin],[h(x,156+L,-4-fold*48),2,2,skin]],normal,1)}
 tube([[h(-side*40,53,4),29,25,skin],[h(-side*72,97,19),20,19,skin],[h(-side*69,179-32*fold,18),13,14,skin]],normal,1)
}
function arm(side){
 let rise=step(s,5.22,6.54),fall=step(s,7.06,8.48),up=rise*(1-fall),pinch=side<0?fall:0
 let a=.21+up*2.912+.026*sin(3*s)*(1-rise),b=-.07+up*3.805,
 dir=(x,z)=>unit([side*sin(x),cos(x),z]),
 shoulder=[side*(304-32*up),-51*up,7],
 elbow=add(shoulder,mul(dir(a,.04+.15*up),501)),wrist=add(elbow,mul(dir(b,.09+.11*up),445)),hd=dir(b+.06-.549*up,.07)
 if(pinch>0){
 elbow=add(mix([-282,-546,96],[-551,105,334],fall),mul([-168,-30,180],sin(PI*fall)))
 wrist=add(mix([-37,-878,184],[-112,-195,440],fall),mul([-371,27,177],sin(PI*fall)))
 hd=unit(mix([.105,-1,.07],[.71,-.594,-.408],fall))}
 ball(shoulder,104,C);limb(shoulder,elbow,[[-.045,99],[.06,110],[.27,96],[.58,86],[.93,69],[1.025,68]])
 ball(elbow,71,C);limb(elbow,wrist,[[-.03,68],[.12,78],[.24,81],[.65,60],[1.01,49]])
 let vec=unit(sub(wrist,elbow));function band(j,L,r,c){let a=sub(wrist,mul(vec,j));limb(a,add(a,mul(vec,L)),[[0,r-4],[.08,r],[.92,r],[1,r-4]],c,0)}
 band(60,66,55,navy);band(56,9,57,trim)
 if(side>0){band(133,61,73,navy);band(126,9,76,trim);band(82,8,75,trim)}
 hand(side,wrist,hd,up+pinch,pinch)
}

function leg(side){
 const h=phase+side*PI/2,a=am*.41*sin(h),b=a-.315*am*(.51+.49*cos(h)),c=b+.27*am*sin(h-1.26)
 const dir=(k,l)=>unit([side*l,cos(k),sin(k)]),hip=[143*side,601,1],
 knee=add(hip,mul(dir(a,.041),721)),ankle=add(knee,mul(dir(b,.008),690))
 limb(hip,knee,[[-.04,121],[0,133],[.07,146],[.18,153],[.47,133],[.84,93],[1,89]],C,2,1.14)
 ball(knee,89,C);limb(knee,ankle,[[-.02,85],[.08,92],[.23,100],[.38,101],[.61,80],[.83,58],[1.03,56]],C,2,1.12)
 limb(sub(knee,mul(dir(a,0),98)),add(knee,mul(dir(b,0),84)),[[0,91],[.07,95],[.42,97],[.94,95],[1,90]],navy,2,1.12)
 let foot=add(ankle,mul(dir(c+.24,.03),251))
 limb(sub(ankle,mul(dir(b,0),56)),foot,[[0,60],[.08,68],[.24,73],[.65,87],[.91,81],[1,57]],navy,2,1.24)
 let fins=[]
 for(let k=0;k<=18;k++){
 let t=k/18,flex=.41*am*sin(h-1.85-.92*t)
 let pt=add(add(mix(ankle,foot,.5),mul(dir(c+.1,.036),t*655)),[0,0,flex*t*t*700-42])
 let w=78+64*step(t,0,.47)+10*t
 fins.push([pt,w,14+25*(1-t),[15,42,66]])}
 tube(fins,[0,0,1],3)
 for(let m of [-.89,-.42,.42,.89]){
 tube(fins.map(([p,r,d])=>[add(p,[r*m,0,d*sqrt(1-m*m)]),7,8,abs(m)>.8?[45,104,121]:[25,58,87]]))}
 return project(fins[15][0])
}
const displacement=t=>{
 // Progressively stronger alternating kicks, then momentum decays as the fins stop.
 let r=step(t,.86,5.32)
 let pulse=.5-.5*cos(2*(5.65*t+.064*t*t))
 let d=99-128*step(t,1.16,3.8)-523*step(t,3.62,5.42)+18*sin(t*3.1)*(1-r)+45*pulse*r*(1-step(t,4.76,5.31))
 return d+1535*step(t,5.43,8.74)
}
function bubble(px,py,r,op){
 dot2(px,py,r,r*.9,[160,235,255],.76*op,.4)
 if(r>1.3)dot2(px-r*.3,py-r*.48,r*.36,r*.19,[244,255,255],op)
}
function lungs(){
 let m=step(s,4.89,5.42)*(1-step(s,8.05,9.3)),air=1-.78*step(s,5.26,9.1)
 if(m<=0)return
 let cx=X+M*A*200,cy=Y+M*148
 for(let side of [-1,1]){
 for(let yy=-12;yy<=12;yy+=1/q)for(let xx=0;xx<=14;xx+=1/q){
 let w=.54+.46*air,h=.50+.5*air,sy=(yy+8)/h-8,k=hypot((xx/w-5.8-sy*.12)/4.85,sy/9.3)
 if(k<=1)put((cx+side*xx)*q,(cy+yy)*q,[130,254,232],m*(.61+.28*k))
 }
 }
 for(let j=0;j<3;j++)dot2(cx,cy-7-10*frac(s*1.35+j/3),.65,.71,bright,m)
}
let clean=new Uint8ClampedArray(n*n*3)
for(let j=0;j<n;j++)for(let i=0;i<n;i++){
 let x=i/q,y=j/q,yy=y*.846+8*(1-step(y,50,123)),dx=x-270
 let remote=x<270?x-98:x+100
 let t=1-step(abs(dx),50,97)
 if(y>40&&y<430&&t>0){
 let a=sample(sea,remote,yy),b=sample(sea,540-remote,yy),k=step(dx,-44,44)
 let c=mix(sample(sea,x,yy),x<270?mix(a,b,k):mix(b,a,k),t)
 clean.set(c,3*(j*n+i))
 }else clean.set(sample(sea,x,yy),3*(j*n+i))
}
function frame(src,t){
 s=t-9
 if(s<0||s>=8.07)return src
 const V=step(s,0,.18)*(1-step(s,7.99,8.07))
 X=270+1.6*sin(s*1.53)
 phase=s*5.65+.064*s*s
 am=(.06+.94*step(s,.6,1.67))*(1-step(s,4.92,5.32))
 ang=1.03*(1-step(s,3.95,5.29))+.016*cos(s*3)
 A=sin(ang);B=cos(ang)
 M=.0648+.0085*step(s,2.1,5.31)
 D=displacement(s); Y=lev+D*M
 zbuf.fill(-8000)
 for(let i=0;i<n;i++)water[i]=lev+wave(i/q,s)
 for(let j=0;j<n;j++){
 let y=j/q,dy=y-lev,h=exp(-abs(dy)*.053)
 let turb=sin(y*.35+s*4.2)+.55*sin(.15*y+s*2.7),d=dy>0?1:0
 for(let i=0;i<n;i++){
 let j2=max(0,min(n-1,j-(((water[i]-lev)*q*h)|0)))
 let i2=min(n-1,max(0,i+((turb*q*(h*1.3+.28)*d)|0)))
 let idx=(j*n+i)*3,f=(j2*n+i2)*3
 out[idx]=clean[f];out[idx+1]=clean[f+1];out[idx+2]=clean[f+2]
 }}
 let a1=leg(-1),a2=leg(1)
 let A0=A,B0=B
 // Shoulders remain closer to camera-facing than the rotating pelvis.
 A=sin(ang*.45);B=cos(ang*.45)
 arm(-1);arm(1);chest()
 for(let j=0;j<min(400*q,n);j++)for(let i=0;i<n;i++){
 let ix=j*n+i,dy=j/q-water[i],b=3*ix
 if(zbuf[ix]>-7000&&dy>0){
 let line=sat((sin(.076*i/q+.029*j/q+3*t)+sin(.141*j/q+.064*i/q-s*2.2)-1.12)*.78)
 out[b]=out[b]*.69+line*21;out[b+1]=out[b+1]*.96+5+line*40;out[b+2]=out[b+2]+13+line*49
 }
 if(abs(dy)<5)put(i,j,dy>.75?[25,146,170]:[222,253,254],.87*exp(-abs(dy)*1.6))
 }
 for(let k=0;k<88;k++){
 let part=frac(rand(k+8)+s*.95),pt=k%2?a1:a2,xx=pt[0]/q+(rand(k+108)-.5)*(12+part*48),yy=pt[1]/q+9+part*23
 bubble(xx,yy,.35+1.14*rand(k+64),.8*am*sin(PI*part))
 }
 for(let k=0;k<104;k++){
 let side=k%2?1:-1,start=3.68+rand(k+521)*1.25,u=s-start,h=45+115*rand(k+74)
 if(u>0&&u<.72){
 let xx=X+side*(20+rand(k+65)*28+u*44),yy=lev-h*u+320*u*u
 if(yy<=water[clampX(xx)]+2)bubble(xx,yy,.45+1.23*rand(k+182),.82*step(u,0,.07))
 }}
 if(s>5.33){
 let o=step(s,6.42,6.57)*(1-step(s,6.99,7.23))
 if(o>0)dot2(X,Y-M*1097,14+5*step(s,6.42,7.28),14+5*step(s,6.42,7.28),[255,211,136],o,.77)
 lungs()
 for(let k=0;k<77;k++){
 let q0=6.9+1.17*rand(k+118),u=s-q0
 if(u<0)continue
 let yy=lev+M*(displacement(q0)-168-u*(400+410*rand(k+51)))
 let xx=X+(k%2?1:-1)*M*(95+115*(1-exp(-u*6))+48*sin(k+u*5)+92*u)
 if(yy>water[clampX(xx)])bubble(xx,yy,M*(10+25*rand(k+2)),.94*step(u,0,.075))
 }}
 for(let j=0;j<n;j++){
 let y=j/q,lo=step(y,370,392),hi=1-step(y,48,62)
 for(let i=0;i<n;i++){
 if(y>515||y<48)continue
 let x=i/q,z=(j*n+i)*3
 let k=V*(1-hi)*(1-lo)
 if(y>370){let mask=(1-step(abs(x-270),64,141))*(1-step(y,436,512))*(1-step(src[z+1],53,91)); k=V*max(1-lo,mask)}
 let fade=step(y,337,390)
 for(let ch=0;ch<3;ch++)src[z+ch]=lerp(src[z+ch],lerp(out[z+ch],[3,18,40][ch],fade),k)
 }}
 return src
}
function clampX(x){return min(n-1,max(0,x*q|0))}
return frame
}
