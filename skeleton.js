const stage=document.querySelector('canvas'),ctx=stage.getContext('2d')
let yaw=.38,pitch=.46,zoom=1,drag,pose=null
const clamp=(x,l=0,h=1)=>Math.max(l,Math.min(x,h)),mix=(a,b,t)=>a+(b-a)*t,
 smooth=x=>clamp(x)**2*(3-2*clamp(x)),add=(a,b,k=1)=>a.map((v,i)=>v+k*b[i]),sub=(a,b)=>add(a,b,-1),len=a=>Math.hypot(...a),unit=a=>a.map(v=>v/(len(a)||1)),blend=(a,b,t)=>add(a,sub(b,a),t)
const locationOf=n=>[((n-1)%3-1)*1.72,[1.45,3.35,5.36][Math.floor((n-1)/3)],0]
function draw(){
 const w=stage.clientWidth,h=stage.clientHeight,dpr=Math.min(2,devicePixelRatio)
 if(stage.width!==Math.round(w*dpr)||stage.height!==Math.round(h*dpr)){stage.width=Math.round(w*dpr);stage.height=Math.round(h*dpr)}
 let c=ctx;c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h)
 const A=locationOf(start),B=locationOf(end),D=unit(sub(B,A)),dist=len(sub(B,A)),back=end>=7,front=end<=3,side=Math.sign(B[0])||Math.sign(D[0])||1
 const lead=back?[.3*side,-.95,0]:unit([B[0]*.6+D[0]*.3,-(front?1:.38),0])
 const t=progress,hit=smooth((t-.52)/.23)*(1-smooth((t-.77)/.23)),load=Math.sin(Math.PI*clamp(t/.21)),run=smooth((t-.19)/.545),recover=smooth((t-.78)/.32)
 const split=blend(A,[0,3.35,0],start===5?0:Math.min(.32,.65/dist))
 const base=blend(blend(A,split,smooth(t/.21)),B,run),pos=blend(base,[0,3.35,0],recover*(late?.18:.3))
 const focus=blend([0,3.35,0],pos,w<540?.85:.68)
 const cs=Math.cos(yaw),sn=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch)
 const scale=Math.min(w/4.36,h/((back?4:3.22)+sp*1.45))*zoom
 function P([x,y,z=0]){
  x-=focus[0];y-=focus[1];z-=.65
  let depth=x*sn+y*cs,k=scale*10/(10-clamp(depth*cp+z*sp,-12,7))
  return [w*.5+(x*cs-y*sn)*k,h*(back?.605:.558)+(depth*sp-z*cp)*k,k]
 }
 function line(points,col,sz=1,dash=[],fill=null){
  c.beginPath();points.forEach((p,i)=>{let [x,y]=P(p);i?c.lineTo(x,y):c.moveTo(x,y)});c.strokeStyle=col;c.lineWidth=sz;c.setLineDash(dash);c.lineJoin='round';c.lineCap='round';if(fill){c.fillStyle=fill;c.fill()}c.stroke();c.setLineDash([])
 }
 function ring(o,r,color,fill,sz=1,v=[1,0,0],u=[0,1,0]){
  line(Array.from({length:49},(_,i)=>add(add(o,v,r*Math.cos(i*Math.PI/24)),u,r*Math.sin(i*Math.PI/24))),color,sz,[],fill)
 }
 for(let i=-14;i<=14;i++){
  line([[i*.5,-4],[i*.5,10]],'#527aaa21');line([[-8,3+i*.5],[8,3+i*.5]],'#527aaa21')
 }
 line([[-2.59,0],[2.59,0],[2.59,6.7],[-2.59,6.7],[-2.59,0]],'#679bd9',1.6,[],'#154c873f')
 for(let y of [1.98,5.94])line([[-2.59,y],[2.59,y]],'#639ad688',1.4)
 line([[0,1.98],[0,6.7]],'#639ad698',1.4)
 for(let x of [-3.05,3.05])line([[x,6.7],[x,0],[x,0,1.55]],'#4777ab85',1.5)
 for(let i=0;i<17;i++)line([[-3.05,0,.76+i*.048],[3.05,0,.76+i*.048]],'#90c7ff22',.65)
 for(let i=-60;i<=60;i++)line([[i*.05,0,.76],[i*.05,0,1.55]],'#90c7ff22',.65)
 line([[-3.05,0,1.55],[3.05,0,1.55]],'#93caff98',2.2)
 line([A,split,B],'#78eaffbc',2,[6,7])
 for(let i=1;i<=9;i++){
  let l=locationOf(i),col=i===start?'#58b4ff':i===end?'#5dfcdb':null
  if(!col){ring(l,.055,'#6395ca70','#6395ca50');continue}
  ring(l,.29,col,col+'15',1.6);ring(l,.21,col,col+'33')
  const [x,y]=P(l);c.fillStyle=col;c.font='bold 13px system-ui';c.textAlign='center';c.fillText(i,x,y+4)
 }
 const size=P(pos)[2]
 ring(pos,.46,'transparent','#030e214f',1,[1,0,0],[0,.65,0])
 function bone(a,b,col='#c6ebff',width=.054){
  let [x,y]=P(a),[u,v]=P(b),s=size*width
  let grad=c.createLinearGradient(x,y,u||x+1,v||y+1);grad.addColorStop(0,col);grad.addColorStop(1,'#518dd4')
  line([a,b],'#0c315f',s+2);line([a,b],grad,s);line([a,b],'#eefaffcc',s*.29)
 }
 function joint(a,r=.044,col='#87ebff'){
  let [x,y,k]=P(a);c.beginPath();c.arc(x,y,k*r,0,7);c.fillStyle=col;c.shadowBlur=8;c.shadowColor='#00adff';c.fill();c.shadowBlur=0;c.strokeStyle='#e4fdff';c.lineWidth=1.2;c.stroke()
 }
 if(localVideo&&cache.length&&!pose){c.fillStyle='#ffa968';c.fillText('当前帧未识别到球员',w/2,h/2);return}
 if(pose){
  let pt=i=>add(pos,pose[i])
  for(let [a,b] of [[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24],[23,25],[25,27],[24,26],[26,28],[27,31],[28,32]]){bone(pt(a),pt(b));joint(pt(a));joint(pt(b))}
  bone(blend(pt(11),pt(12),.5),pt(0));joint(pt(0),.105);return
 }
 const turn=(back?(late&&end===7?2.4:(end===7?-.68:1.03)):(front?.53:1.02))*side*hit+Math.atan2(D[0],Math.max(.32,-D[1]))*(back?.45:.78)*Math.sin(Math.PI*run)
 const F=[Math.sin(turn),-Math.cos(turn),0],R=[Math.cos(turn),Math.sin(turn),0],Z=[0,0,1]
 const strides=Math.max(2,Math.round(len(sub(B,split))/.83)),cycle=strides*run
 const down=back?(late?.07:-.035):end===5?.1:late?.26:.18
 let hip=add(pos,Z,.86-.063*load-down*hit+.032*Math.sin(Math.PI*cycle)**2+(back&&!late?.138*hit:0))
 const lean=add(hip,F,.07+(back?-.11:late?.24:.16)*hit),neck=add(lean,Z,.535-(back?0:.06)*hit)
 const shoulder=add(neck,Z,-.048),head=add(add(neck,Z,.163),F,.046)
 
 for(let s of [-1,1]){
  const origin=add(hip,R,s*.107)
  // Alternate planted feet on the approach. Each swing connects two fixed contacts.
  const lastSide=end===4?-1:1
  const halfSteps=Math.max(2,Math.round(len(sub(B,split))/.57))
  const u=clamp((t-.19)/.54)*halfSteps
  const parity=s===lastSide?halfSteps%2:1-halfSteps%2
  const n=Math.floor((u-parity)/2)*2+parity
  function contact(i){
   if(i<=0)return add(add(split,[1,0,0],s*.223),Z,.078)
   const q=i/halfSteps
   const pt=blend(split,B,smooth(q))
   const lateral=[-D[1],D[0],0]
   return add(add(pt,lateral,s*(D[1]>0?-.105:.105)),Z,.078)
  }
  let sw=smooth(u-n-1)
  let foot=blend(contact(n),contact(n+2),sw)
  foot[2]+=.16*Math.sin(sw*Math.PI)
  if(t<.19){
   foot=add(add(blend(A,split,smooth(t/.19)),[1,0,0],s*(.21+.03*load)),Z,.078+.055*Math.sin(Math.PI*clamp(t/.17)))
  }
  const reachDir=end===5?R:back?F:lead
  const reach=end===5?.205:back?-.245:late?.63:.55
  let last=add(add(pos,reachDir,reach*s*lastSide),R,s*(back?.15:.084))
  last[2]=.078+(back&&!late?.15*hit:0)
  foot=blend(foot,last,smooth((t-(s===lastSide?.59:.52))/(s===lastSide?.14:.17)))
  foot=blend(foot,add(add(pos,R,s*.21),Z,.08),smooth((t-.78)/.22))
  const axis=unit(sub(foot,origin)),bend=unit(sub(F,axis.map(x=>x*(F[0]*axis[0]+F[1]*axis[1]))))
  if(len(sub(foot,origin))>.885)foot=add(origin,axis,.885)
  let knee=add(blend(origin,foot,.51),bend,Math.sqrt(Math.max(.006,.445**2-(len(sub(foot,origin))*.5)**2)))
  const toe=add(add(foot,unit(blend(add(F,R,.23*s),lead,!back&&s===lastSide?hit:0)),.18),Z,-.045)
  bone(origin,knee,'#e5f3ff',.078);bone(knee,foot,'#87caff',.058);bone(add(foot,F,-.06),toe,s>0?'#49ffdb':'#8fcdff',.073)
  joint(knee,.054);joint(foot);joint(origin)
 }
 bone(add(hip,R,-.12),add(hip,R,.12));bone(hip,neck,'#dbecff',.07)
 bone(add(shoulder,R,-.202),add(shoulder,R,.202))
 for(let s of [-1,1]){
  let sh=add(shoulder,R,.202*s)
  bone(sh,add(hip,R,.11*s),'#73bcfa',.032)
  for(let j=0;j<5;j++){let o=blend(shoulder,hip,.13+j*.119);line([o,add(add(o,R,s*(.175-.012*j)),Z,-.036),add(add(o,R,s*.12),Z,-.086)],'#99d9ffb0',1.45)}
  const wave=Math.sin(cycle*Math.PI)*.26*s
  let reach=back?[.13,late?-.46:-.12,late?.39:.63]:[0,-.58,late?-.33:-.04]
  let target=add(sh,add(F.map(v=>-v*reach[1]),R,reach[0]+(side<0?-.35:.11)),1);target[2]+=reach[2]
  if(s<0)target=add(add(add(sh,F,-.42),R,-.36),Z,-.24)
  let hand=blend(add(add(add(sh,F,.34+wave),R,s*.16),Z,s>0?-.06:-.25),target,hit)
  let elbow=add(add(blend(sh,hand,.5),R,s*(.11-.05*hit)),Z,-.22+.16*hit)
  bone(sh,elbow);bone(elbow,hand,'#87d7ff',.047);joint(sh,.053);joint(elbow);joint(hand,.039,s>0?'#65ffdf':'#87ebff')
  if(s>0){
   const axis=unit(blend(add(add(F,R,.34),Z,1.35),back?add(Z,F,late?1.7:.64):add(lead,Z,late?-.32:.27),hit)),endR=add(hand,axis,.52)
   const across=unit([axis[1],-axis[0],0])
   line([add(hand,axis,-.06),endR],'#73ffdc',2.2)
   ring(endR,.154,'#76ffdc','#2bffd51c',2,axis,across.map(v=>v*.75))
   for(let j=-3;j<=3;j++){let mid=add(endR,across,.028*j),l=Math.sqrt(.154**2-(j*.037)**2);line([add(mid,axis,l),add(mid,axis,-l)],'#6fffdc88',.7)}
  }
 }
 joint(hip);bone(neck,head);joint(head,.114,'#236596')
 ring(head,.111,'#9beaff',null,1.3,R,Z);ring(head,.108,'#8cd9ffb0',null,1,R,F)
}
stage.onpointerdown=e=>{drag=[e.clientX,e.clientY,yaw,pitch];stage.setPointerCapture(e.pointerId)}
stage.onpointermove=e=>{if(drag){yaw=drag[2]+(e.clientX-drag[0])*.012;pitch=clamp(drag[3]+(e.clientY-drag[1])*.008,.06,1.56);camera(3);draw()}}
stage.onlostpointercapture=stage.onpointercancel=stage.onpointerup=()=>drag=null
stage.onwheel=e=>{e.preventDefault();zoom=clamp(zoom-e.deltaY*.001,.6,2);draw()}
function camera(i){
 if(i!==3){[yaw,pitch]=[[0,.23],[1.57,.24],[0,1.56]][i];zoom=1}
 document.querySelectorAll('[data-angle]').forEach((el,j)=>el.classList.toggle('selected',i===j))
}
document.querySelectorAll('[data-angle]').forEach((b,i)=>b.onclick=()=>{if(i===3){yaw=.38;pitch=.46;zoom=1}camera(i);draw()})
window.addEventListener('load',()=>new ResizeObserver(()=>draw()).observe(stage))
