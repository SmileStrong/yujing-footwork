const $=id=>document.getElementById(id)
const icons={book:'M12 6Q6 3 2 5V19Q6 17 12 20Q18 17 22 19V5Q18 3 12 6V20',info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 16v-5m0-4v.5',route:'M7 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M7 6h11a3 3 0 0 1 0 6H6a3 3 0 1 0 0 6h11m0 0a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0',swap:'M3 8h17l-4-4m5 12H4l4 4',expand:'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',film:'M3 4h18v16H3zM3 9h18M8 4 5 9m10-5-3 5m9-5-3 5',loop:'M3 11V9q0-3 3-3h14l-4-4m5 11v2q0 3-3 3H4l4 4',play:'M6 3v18l14-9z',pause:'M5 4h4v16H5zM15 4h4v16h-4z',prev:'M5 5v14m14-14L8 12l11 7z',next:'M19 5v14M5 5l11 7-11 7z',close:'M5 5l14 14M5 19 19 5'}
function icon(k){return '<svg width="19" height="19" viewBox="0 0 24 24" fill="'+(['play','pause'].includes(k)?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'}
document.querySelectorAll('[data-i]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.i)))
let start=5,end=3,late=false,editing=0,progress=.665,playing=false,repeat=true,duration=2.4,tab=0,match,idx,clock=0
const names=['','左前场','正前场','右前场','左中场','中心区','右中场','左后场','正后场','右后场']
const phases=['调整','启动','移动','击球','回动'],ticks=[0,.19,.41,.75,.91]
const key=()=>''+start+end+Number(late)
const points=Array.from({length:9},(_,i)=>{
 let n=i+1,b=document.createElement('button');b.textContent=n;b.title=names[n];b.setAttribute('aria-label',names[n])
 b.style.left=(16+i%3*34)+'%';b.style.top=(16+Math.floor(i/3)*34)+'%';$('map').append(b)
 b.onclick=()=>{
 if(editing===0){if(n===end)end=start;start=n;editing=1}
 else{if(n===start)return;end=n;editing=0;document.querySelector('.picker').classList.remove('open')}
 update()};return b
})
function pick(i){
 const p=document.querySelector('.picker')
 if(editing===i&&p.classList.contains('open'))p.classList.remove('open')
 else p.classList.add('open')
 editing=i;selection()
}
function selection(){
 $('from').textContent=names[start];$('to').textContent=names[end]
 $('from').classList.toggle('edit',!editing);$('to').classList.toggle('edit',!!editing)
 points.forEach((b,i)=>b.className=i+1===start?'start':i+1===end?'end':'')
 const xy=n=>[parseFloat(points[n-1].style.left),parseFloat(points[n-1].style.top)]
 $('path').setAttribute('d','M'+xy(start)+'L'+xy(end))
 document.querySelector('.hint').textContent=editing?'请选择终点':'请选择起点'
}
$('from').onclick=()=>pick(0);$('to').onclick=()=>pick(1)
$('swap').onclick=()=>{[start,end]=[end,start];update()}
$('active').onclick=()=>{late=false;update()};$('late').onclick=()=>{late=true;update()}
function update(){
 clearVideo();playing=false;progress=.665;idx=-1
 selection()
 match=matches[key()]
 history.replaceState(null,'','#'+key())
 duration=match.t[2]-match.t[0]+.65
 $('active').classList.toggle('selected',!late);$('late').classList.toggle('selected',late)
 $('label').textContent=(late?'被动':'主动')+'　/　'+start+' '+names[start]+' → '+end+' '+names[end]
 $('label').style.color=late?'#ffae74':'#6de9d2'
 $('title').textContent=['',['反手跨步上网','反手低位救网'],['中路抢网','中路低位接网'],['正手跨步上网','正手低位救网'],['反手侧向截击','反手侧跨接杀'],['中路调整衔接','中路让身防守'],['正手侧向截击','正手侧跨接杀'],['头顶侧身后退','反手转身过渡'],['中路侧身后退','中路后撤过渡'],['正手后场起跳','正手被动后撤']][end][Number(late)]
 renderNotes();loadMatch();paint()
}
function renderNotes(){
 const a=locationOf(start),b=locationOf(end),dx=b[0]-a[0],dy=b[1]-a[1],dist=len(sub(b,a)),far=dist>3.6,front=end<4,back=end>6
 const dir=(dx>0?'右':dx<0?'左':'')+(dy>0?'后':dy<0?'前':'')
 const first=start===5?'双脚略宽于肩，拍头抬到身前。不要预先压向一侧，观察对手触球。':start<4?'前脚蹬地离开网前，收回球拍。'+(dy>0?'髋部先向后移，给转身留出空间。':'先收短前一步，再沿网横移。'):start>6?'上一拍落地后用小步找回平衡。'+(dy<0?'借落地的向前动量接第一步。':'先稳住外侧脚，再沿底线换向。'):'由外侧脚蹬回，肩膀放松，拍子回到胸前。'
 const approach=far?'交叉跑步衔接':'并步与小步调整'
 const travel='从'+names[start]+'向'+dir+'移动。'+(far?'先用交叉跑步覆盖距离，接近来球时缩小调整步，给末步留空间。':'距离较短，先用并步靠近，再用小步校准击球距离。')+(late?'来球已经越过身体时，省去多余垫步。':'提前到位后仍要留出微调余地。')
 const action=front?(end===1?'右脚向左前方跨出，反手握拍，左臂向后展开。':'右脚向来球方向跨出，脚尖与跨出方向一致，左臂向后展开。')+(late?'拍头伸到球下方，以挑高球或放网争取时间。':'拍头尽早抵达网前，球高于网带时可选择扑球。'):back?(end===7?(late?'转身让右肩靠近左后场，右脚向落点跨出，反手过渡后转回面向球网。':'左肩朝网，右脚后撤蓄力，在身体左上方完成头顶击球。'):'右脚后撤，身体侧对球网。'+(late?'球已到身后时缩短引拍，优先打出足够高度。':'右腿蹬伸，转髋带动肩部，在身体前上方击球。')):end===5?'小步让出挥拍空间，把拍面留在身体前方。'+(late?'用短促挡球化解追身来球。':'迎前拦截后准备连续出拍。'):(end===4?'左脚向左侧打开，反手拍面迎球。':'右脚向右侧跨出，正手拍面迎球。')+(late?'降低重心，拍面在身前挡住来球。':'短引拍截击，击球后立刻收拍。')
 const recovery=front?'前脚蹬地，后脚跟进，先把髋部带回双脚之间。':back?'落地后先稳住身体朝向，再用小步向前衔接。':'外侧脚蹬地收回，避免双脚交叉停住。'
 const cross=a[0]*b[0]<0,deep=Math.abs(dy)>3.5
 const fork=deep&&cross?'跨场对角线':deep?'前后场纵向衔接':cross?'左右换向':dy===0?'同排横移':dx===0?'直线移动':'斜向衔接'
 const cue=deep&&cross?(front?'后场落地先把身体送向场内，再观察对手拍面。越过中心后让步幅逐渐展开，最后右腿跨出，避免在中途过早伸拍。':'离开网前时先收回右腿，向场内蹬起。来球已越过肩线时，转身跑比一直仰头倒退更容易追上球。'):deep?(front?'注意第一步是否用上后场落地的余势。直线路径较短，对手出球也可能很快，拍头要先回到胸前。':'前脚蹬回后让髋部先转向后场。沿同侧退时保留与边线的间距，避免被球挤住挥拍空间。'):cross?'先卸掉原方向的惯性，再从外侧脚蹬出。穿过中路时根据来球速度改用跑步或并步，无需在⑤停下。':dy===0?'先用外侧脚制动，再把重心送向目标一侧。肩膀跟髋部一起移动，避免只靠上身伸出去够球。':dx===0?'注意第一步的前后方向。击球前把长步改成调整步，给拍头留出完整的向前行程。':'脚下沿斜线靠近来球，胸口和持拍手仍要能照顾球网。最后两步依据实际落点调整方向。'
 const delta=(match.t[2]-match.t[1]).toFixed(2)
 const notes=[
 [['上一拍后的调整',first],[approach,travel],[$('title').textContent,action]],
 [['分腿垫步','观察对手的拍头，在对手触球前后让双脚轻落。落地时膝髋微屈，随后向'+dir+'蹬出。'],['抢点与救球',late?'时间紧时，先保证球拍能到球下。减小引拍幅度，利用回球高度换取恢复时间。':'时间充足时，抢到身体前方的击球点。保持相似的准备动作，延迟暴露出球方向。'],[fork,cue],['动态回动',recovery+'依据自己的回球线路与对手位置确定下一次启动点，无需每拍返回⑤。']],
 [['观察第一步','看录像里对手触球的一帧。若人还在空中，可能起跳过高。若已经向错误方向移动，尝试推迟重心偏移。'],['检查末步',front?'若上网后需要用手撑地，观察末步前是否留了调整空间，降低速度练习跨步后稳定停顿。':back?'若一直面向球网倒退，尝试先转髋再移动。检查击球时是否被球挤到身后。':'若接球时肘部贴紧躯干，试着让身体侧移半步，把击球点留在胸前。'],['检查衔接',recovery+'回看击球后的第一步，判断是否需要额外一步才能重新启动。']],
 [['路线判定','根据同一球员连续两次击球时的站位映射到九区。两次击球之间包含对方的一拍。分区边界附近的归类有误差。'],['三拍顺序',match.who+'、'+match.opp+'、'+match.who+' 依次击球。标注为「'+match.shots+'」。结合第三拍的类型、高度和对方来球推断主动或被动。'],['触球间隔 '+delta+' 秒','从对手触球到下一次己方触球约 '+delta+' 秒。前一段从己方到对手用时 '+(match.t[1]-match.t[0]).toFixed(2)+' 秒。两段都含球的飞行时间，不能直接当作球员的反应时。'],['怎样对照','观察'+match.side+'端的'+match.who+'。对照第二拍的落脚时机，再看第三拍的身体平衡。示范仅展示一种可能的组合，影片脚序、节奏及技术选择可能不同。']]
 ]
 $('article').innerHTML=notes[tab].map(([h,p],i)=>'<article><b><span>0'+(i+1)+'</span>'+h+'</b><p>'+p+'</p></article>').join('')
 Array.from($('tabs').children).forEach((b,i)=>b.classList.toggle('current',i===tab))
}
;['动作分解','技术原理','常见错误','案例解读'].forEach((v,i)=>{let b=document.createElement('button');b.textContent=v;b.onclick=()=>{tab=i;renderNotes()};$('tabs').append(b)})
phases.forEach((v,i)=>{let b=document.createElement('button');b.textContent=v;b.onclick=()=>go(ticks[i]);$('steps').append(b)})
function paint(){
 let j=[.115,.29,.62,.82].filter(x=>progress>=x).length
 if(j!==idx){idx=j;$('phase').textContent='0'+(j+1)+' · '+phases[j];Array.from($('steps').children).forEach((b,i)=>b.classList.toggle('now',j===i))}
 $('seek').value=progress*1000
 $('time').textContent=elapsed(progress).toFixed(2)+' / '+duration.toFixed(2)+'s'
 if($('play').dataset.state!==String(playing)){$('play').innerHTML=icon(playing?'pause':'play');$('play').dataset.state=playing}
 draw()
}
function go(p){playing=false;progress=clamp(p);seekVideo();paint()}
$('seek').oninput=e=>go(e.target.value/1000)
$('prev').onclick=()=>go(inverse(elapsed(progress)-1/30));$('next').onclick=()=>go(inverse(elapsed(progress)+1/30))
$('play').onclick=()=>{if(progress>=.999||(!playing&&progress===.665)){progress=0;seekVideo()}playing=!playing;toggleVideo();paint()}
$('loop').onclick=()=>{repeat=!repeat;$('loop').classList.toggle('lit',repeat)}
$('expand').onclick=()=>document.querySelector('.viewer').classList.toggle('big')
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelector('.viewer').classList.remove('big')})
function frame(now){
 let dt=Math.min(.09,(now-clock)*.001);clock=now
 if(playing){
 let time=videoTime()??elapsed(progress)+dt*Number($('rate').value)
 progress=clamp(inverse(time))
 if(progress>=1){if(repeat){progress=0;seekVideo();toggleVideo()}else{playing=false;toggleVideo()}}
 paint()
 }
 requestAnimationFrame(frame)
}
function modal(title,html){$('head').textContent=title;$('body').innerHTML=html;$('dialog').showModal();$('dialog').scrollTop=0}
$('close').onclick=()=>$('dialog').close()
$('library').onclick=()=>modal('步法词典',[
 ['分腿垫步 · Split step','对手击球前后的小幅预备跳或卸重动作。重点是落地后能迅速向任一方向蹬出。'],
 ['并步 · Chassé','靠近目标的脚先移，另一脚跟进，两脚不交叉。适合中短距离调整。'],
 ['交叉跑步 · Crossover','一只脚从另一只脚前方或后方越过，便于覆盖长距离。到位前重新打开支撑。'],
 ['跨步 · Lunge','前脚跨向球，髋膝屈曲承接重心。右手持拍者上网常用右脚做最后一步。'],
 ['蹬跳换腿 · Scissor kick','后场侧身起跳时髋部转动，两腿在空中交换前后位置，为落地后向前衔接创造条件。'],
 ['侧向起跳 · China jump','向持拍侧蹬跳截击高球，可缩短等待来球的时间。注意与换腿跳的落地脚序区分。'],
 ['头顶区 · Round the head','右手球员在左后场使用正手从头顶上方击球。来不及绕到球后时可改用反手。'],
 ['回动 · Recovery','击球后的重新选位。观察己方回球质量、对方可用角度和到球时间，选择下一次启动位置。']
 ].map(([a,b])=>'<h3>'+a+'</h3><p>'+b+'</p>').join(''))
$('info').onclick=$('sources').onclick=()=>modal('关于羽径',`<p>以 175 cm、右手持拍为教学模型。点选两个区域切换路线，拖动球场可旋转视角。主动、被动分别表示时间较充足与受压的教学情境。</p>
<h3>模型与限制</h3><p>九区和组合名称为本站教学分类。三维示范由程序生成，四个摄影角度共用同一套动作。脚序、步幅、时长与关节角度均为示意。比赛标注提供三个触球时间，分段映射到示范动画。未逐帧核验。视频由第三方平台提供，部分地区可能无法播放。</p>
<h3>资料来源</h3>
<a href="https://www.badminton-israel.co.il/newsNdata/General/CoachEducationBWF/BWF_Coach_Manual_Level_2.pdf#page=96" target="_blank">BWF 二级教练教材 · 移动周期 ↗</a>
<a href="https://www.cuhk.edu.hk/peu/Intranet/subjectmaterials/handouts/2018/NBD.pdf#page=6" target="_blank">香港中文大学 · 羽毛球课程讲义 ↗</a>
<a href="https://github.com/wywyWang/CoachAI-Projects/tree/main/ShuttleSet" target="_blank">Wang 等 · ShuttleSet 逐拍标注，KDD 2023 ↗</a>
<a href="https://www.youtube.com/@bwftv" target="_blank">BWF TV · 比赛原片 ↗</a>
<a href="https://github.com/SmileStrong/yujing-footwork" target="_blank">GitHub · 网站源代码 ↗</a>`)
