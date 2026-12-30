let timeoutSeek=0,yt=null,localVideo=null,baseTime=0,generation=0,model,anchor=[.5,.65],cache=[],ytLoading=false
const pad=x=>String(Math.floor(x)).padStart(2,'0'),stamp=s=>pad(s/3600)+':'+pad(s/60%60)+':'+pad(s%60)
function elapsed(p){
 let [a,b,c]=match.t
 return p<.19?(b-a)*p/.19:p<.75?b-a+(c-b)*(p-.19)/.56:c-a+.65*(p-.75)/.25
}
function inverse(t){
 let [a,b,c]=match.t
 return t<b-a?.19*t/(b-a):t<c-a?.19+.56*(t-b+a)/(c-b):.75+.25*(t-c+a)/.65
}
function clearVideo(){
 generation++;timeoutSeek=0;if(yt?.destroy)yt.destroy();yt=null
 if(localVideo){localVideo.pause();URL.revokeObjectURL(localVideo.src);localVideo=null}
 cache=[];pose=null;document.body.classList.remove('sync')
}
function loadMatch(){
 const m=match
 $('media').innerHTML='<img alt="" referrerpolicy="no-referrer" src="https://i.ytimg.com/vi/'+m.id+'/hqdefault.jpg"><button class="watch" aria-label="同步播放比赛">'+icon('play')+'</button>'
 $('media').querySelector('.watch').onclick=connect
 $('players').innerHTML=m.who+'<span>VS</span>'+m.opp
 $('event').textContent=m.match+' · 第'+m.g+'局 · 第'+m.r+'回合'
 $('rally').textContent=m.shots
 $('stamp').textContent=stamp(m.t[0])+' – '+stamp(m.t[2]+.65)
 $('notice').textContent='观察'+m.side+'端的'+m.who+'。按逐拍标注匹配，未逐帧核验。点击视频与教学骨骼同步播放。'
 $('youtube').href='https://www.youtube.com/watch?v='+m.id+'&t='+Math.floor(m.t[0])+'s'
 $('bili').href='https://search.bilibili.com/all?keyword='+encodeURIComponent(m.match+' '+m.who+' '+m.opp)
 $('local').textContent='提取骨骼'
}
function disconnect(msg){
 clearVideo();playing=false;loadMatch();paint();if(msg)$('notice').textContent=msg
}
function connect(){
 clearVideo();const gen=generation
 progress=0;playing=false;paint();baseTime=match.t[0]
 $('local').textContent='退出同步';$('notice').textContent='正在连接 BWF TV…'
 function fail(){if(gen===generation)disconnect('当前网络或地区无法嵌入此录像。可打开原片、在 B 站搜索或使用本地录像。')}
 const timer=setTimeout(()=>{if(gen===generation&&!yt?.getCurrentTime)fail()},12000)
 function init(){
  if(gen!==generation)return
  document.body.classList.add('sync');if(innerWidth<=760)document.querySelector('.viewer').scrollIntoView({block:'start'})
  $('media').innerHTML='<div id="player"></div>'
  let firstPlay=true
  yt=new YT.Player('player',{videoId:match.id,playerVars:{playsinline:1,start:Math.floor(baseTime),rel:0,autoplay:1,mute:1},events:{
   onReady:()=>{if(gen!==generation)return;clearTimeout(timer);setTimeout(()=>{if(gen===generation&&yt?.getPlayerState()===-1)$('notice').textContent='若出现广告，请等正片开始。若仍未播放，请点播放器或使用原片链接。'},8000);yt.mute();yt.playVideo();$('notice').textContent='若未自动开始，请点视频播放。观察'+match.side+'端的'+match.who+'，按触球时刻同步。'},
   onError:fail,onStateChange:e=>{if(gen!==generation)return;if(e.data===1){if(firstPlay){firstPlay=false;yt.setPlaybackRate(+$('rate').value);yt.seekTo(baseTime,true)}$('notice').textContent='按三拍时间联动 · 观察'+match.side+'端的'+match.who+'。视频由 BWF TV 提供。';playing=true;paint()}else if(e.data===2||e.data===0){playing=false;paint()}}
  }})
 }
 if(window.YT?.Player)init()
 else{
  window.onYouTubeIframeAPIReady=init
  if(!ytLoading){ytLoading=true;let s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.onerror=()=>{ytLoading=false;fail()};document.head.append(s)}
 }
}
function videoTime(){
 if(yt?.getCurrentTime){const delta=yt.getCurrentTime()-baseTime;if(performance.now()<timeoutSeek&&Math.abs(delta-elapsed(progress))>.4)return elapsed(progress);return delta}
 if(localVideo){const t=localVideo.currentTime-baseTime;pose=cache[Math.round(t*15)]||null;return t}
}
function toggleVideo(){
 if(yt?.playVideo)playing?yt.playVideo():yt.pauseVideo()
 if(localVideo)playing?localVideo.play().catch(()=>{playing=false;paint()}):localVideo.pause()
}
function seekVideo(){
 if(!playing)toggleVideo()
 let v=baseTime+elapsed(progress)
 if(yt?.seekTo){timeoutSeek=performance.now()+900;yt.seekTo(v,true)}
 if(localVideo){localVideo.currentTime=v;pose=cache[Math.round(elapsed(progress)*15)]||null}
}
$('rate').onchange=()=>{if(yt?.setPlaybackRate)yt.setPlaybackRate(+$('rate').value);if(localVideo)localVideo.playbackRate=+$('rate').value}
$('local').onclick=()=>{
 if($('local').textContent==='退出同步'){disconnect();return}
 modal('本地录像 · 单人骨骼',`<p>选择有权使用的同场视频，输入第一拍在文件中的秒数。若已裁到第一拍，保留 0。截取分析时长为 ${duration.toFixed(2)} 秒。视频留在设备上，首次需联网加载 MediaPipe。</p>
 <input id="file" type="file" accept="video/*"><label>起始秒数<input id="offset" type="number" min="0" step="0.01" value="0"></label>
 <p>点击预览中目标球员的腰部，再开始提取。近景、全身清晰时效果较好。</p><div style="position:relative"><video id="sample" muted playsinline></video><span id="pin" style="position:absolute;width:14px;height:14px;border:2px solid #59ffbf;border-radius:50%;transform:translate(-50%,-50%);pointer-events:none" hidden></span></div><button id="extract" disabled>开始提取</button> <button id="attach">仅同步录像</button><p id="status"></p>`)
 const v=$('sample'),input=$('offset'),status=$('status'),btn=$('extract')
 let url,marked=false
 const reset=()=>{marked=false;$('pin').hidden=true;btn.disabled=true;if(v.readyState>=1)v.currentTime=Math.min(v.duration,Math.max(0,+input.value))}
 $('file').onchange=e=>{let f=e.target.files[0];if(!f)return;if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(f);v.src=url;reset()}
 v.onloadedmetadata=reset;input.onchange=reset
 v.onerror=()=>status.textContent='无法读取，请使用当前浏览器支持的 MP4。'
 v.onclick=e=>{if(!v.videoWidth)return;anchor=[e.offsetX/v.clientWidth,e.offsetY/v.clientHeight];marked=true;btn.disabled=false;$('pin').hidden=false;$('pin').style.left=anchor[0]*100+'%';$('pin').style.top=anchor[1]*100+'%'}
 $('dialog').onclose=()=>{if(url&&v!==localVideo)URL.revokeObjectURL(url);$('dialog').onclose=null}
 $('attach').onclick=()=>{
  const offset=+input.value
  if(!v.videoWidth||offset<0||offset+duration>v.duration){status.textContent='请选择视频并检查起点，确保剩余视频足够长。';return}
  clearVideo();baseTime=offset;localVideo=v;v.onclick=null;v.currentTime=offset;v.playbackRate=+$('rate').value
  $('media').replaceChildren(v);$('dialog').close();$('local').textContent='退出同步'
  $('notice').textContent='本地视频与教学骨骼同步。第一拍应与所选起始时间一致。'
  document.body.classList.add('sync');if(innerWidth<=760)document.querySelector('.viewer').scrollIntoView({block:'start'})
  progress=0;playing=true;toggleVideo();paint()
 }
 btn.onclick=async()=>{
  const offset=+input.value
  if(!marked||offset<0||offset+duration>v.duration){status.textContent='请检查起点，确保剩余视频足够长。';return}
  $('attach').disabled=true;btn.disabled=true;input.disabled=true;$('file').disabled=true;v.style.pointerEvents='none'
  try{
   status.textContent='加载姿态模型…'
   if(!model){
    const {PoseLandmarker,FilesetResolver}=await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304/+esm')
    const fs=await FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304/wasm')
    model=await PoseLandmarker.createFromOptions(fs,{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task'},runningMode:'IMAGE',numPoses:4,minPoseDetectionConfidence:.32})
   }
   const frames=[],total=Math.round(duration*15),aspect=v.videoWidth/v.videoHeight
   let found=0
   for(let i=0;i<=total;i++){
    if(!v.isConnected||!$('dialog').open)return
    status.textContent='正在分析 '+i+' / '+total
    await new Promise((resolve,reject)=>{const to=setTimeout(()=>reject(Error()),4500);v.onseeked=()=>{clearTimeout(to);resolve()};v.currentTime=Math.min(v.duration-.001,offset+i/15)})
    const r=model.detect(v)
    let best=.37,index=-1,center
    r.landmarks.forEach((p,j)=>{const x=(p[23].x+p[24].x)/2,y=(p[23].y+p[24].y)/2,d=Math.hypot((x-anchor[0])*aspect,y-anchor[1]);if(d<best){index=j;best=d;center=[x,y]}})
    if(index>=0){
     anchor=center
     const arr=r.worldLandmarks[index].map(p=>[p.x,p.z,-p.y])
     const floor=Math.min(arr[27][2],arr[28][2],arr[31][2],arr[32][2])
     frames[i]=arr.map(p=>[p[0],p[1],p[2]-floor+.04]);found++
    }
   }
   if(!found){status.textContent='未识别到球员。请换用更清晰的近景。';return}
   clearVideo();baseTime=offset;localVideo=v;cache=frames;v.controls=false;v.onclick=null;v.currentTime=offset;v.playbackRate=+$('rate').value
   $('media').replaceChildren(v);$('dialog').close();$('local').textContent='退出同步'
   $('notice').textContent='识别到 '+found+' / '+(total+1)+' 帧。橙色提示表示缺失帧。场上位移仍为示意，模型可能误认球员。'
   document.body.classList.add('sync');if(innerWidth<=760)document.querySelector('.viewer').scrollIntoView({block:'start'});progress=0;playing=true;toggleVideo();paint()
  }catch(e){status.textContent='模型加载或视频解码失败。请检查网络或更换录像。'}
  finally{if($('attach'))$('attach').disabled=false;btn.disabled=false;input.disabled=false;if($('file'))$('file').disabled=false;v.style.pointerEvents='auto'}
 }
}
if(matches[location.hash.slice(1)]&&/^#[1-9][1-9][01]$/.test(location.hash)){start=+location.hash[1];end=+location.hash[2];late=location.hash[3]==='1'}
camera(3);update();requestAnimationFrame(frame)
