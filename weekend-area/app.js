import {COURSE_ID,STAGES,QUESTIONS} from './course.mjs';
import {ordered,summarize,stagesState,displayAnswer,statusText} from './model.mjs';
const app=document.getElementById('app');
const escapeText=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const params=new URLSearchParams(location.search);
const apiBase=window.FAMILY_API_BASE||'';
const localOnly=(location.hostname.endsWith('github.io')&&!apiBase)||params.get('local')==='1';
const role=params.get('role')==='child'||location.pathname==='/child'||(localOnly&&params.get('role')!=='parent')?'child':'parent';
const isDemo=new URLSearchParams(location.search).get('demo')==='1';
let storageOk=true;
const read=key=>{try{return JSON.parse(localStorage.getItem(key));}catch{storageOk=false;return null;}};
const write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true;}catch{storageOk=false;return false;}};
let credential=read('family-learning-auth-'+role)||'';
const fragment=new URLSearchParams(location.hash.slice(1));
const supplied=fragment.get('pair');
if(supplied&&/^[a-f0-9]{32}\.[a-f0-9]{64}$/.test(supplied)){credential=supplied;write('family-learning-auth-'+role,credential);history.replaceState(null,'',location.pathname);}
const familyId=localOnly?'offline':credential.split('.')[0];
const stateKey='family-learning-data-'+familyId;
let local=read(stateKey)||{events:[],queue:[],sessionId:null,questionId:null};
if(!Array.isArray(local.events)||!Array.isArray(local.queue))local={events:[],queue:[],sessionId:null,questionId:null};
let page='home',activeQuestion=null,draft='',selected=null,message='',busy=false,lastRefresh='',pollError='',serverEvents=[],selectedSession=null;
let childLink=read('family-learning-child-link-'+familyId)||'';
let expanded=new Set();
const formatTime=value=>new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(new Date(value));
const persist=()=>write(stateKey,local);
function attach(actions){app.querySelectorAll('[data-action]').forEach(button=>button.onclick=()=>actions[button.dataset.action]?.(button));}
function nav(){if(location.hostname.endsWith('github.io')){const brand=document.querySelector('.brand');brand.href='../';brand.setAttribute('aria-label','返回学习首页');}document.getElementById('nav').innerHTML=`<span class="nav-label">${location.hostname.endsWith('github.io')?'<a href="../math/">数学练习馆</a> · ':''}${role==='child'?'孩子练习端'+(isDemo?' · 同步演示':''):'家长查看端'} · ${localOnly?'本机记录':'周末小练2'}${localOnly?` <a href="./?local=1&role=${role==='child'?'parent':'child'}">${role==='child'?'查看练习记录':'返回练习'}</a>`:''}</span>`;}
async function api(path,options={}){
  const response=await fetch(apiBase?apiBase.replace(/\/$/,'')+'/'+path:'/api/'+path,{...options,headers:{'Content-Type':'application/json',...(credential?{Authorization:'Bearer '+credential}:{}),...options.headers}});
  const result=await response.json();
  if(!response.ok){const error=new Error(result.error||'连接未完成，请重试。');error.signIn=result.signIn;throw error;}
  return result;
}
function pairUrl(target,key){return location.origin+'/'+target+'#pair='+key;}
function welcome(error=''){
  page='welcome';nav();
  app.innerHTML=`<section class="hero"><div><div class="eyebrow">数学 · 面积探索之旅</div><h1>一站一站学，<br>让每一步都看得见。</h1><p class="muted">把老师的两页练习分成4站。孩子自己思考，家长在另一部手机看到过程和结果。</p></div><div class="hero-visual"><div class="shape-row">△ ▱ ◧</div><strong>4个入口</strong><p>公式 → 关系 → 读图 → 挑战</p></div></section><section class="panel"><h2>${role==='child'?'请用家长发来的配对链接打开':'先建立你的家庭学习空间'}</h2><p class="muted">${role==='child'?'家长在自己的手机创建空间，生成孩子专用链接。配对后，作答记录会自动同步。孩子无需登录ChatGPT。':'由家长登录后创建空间，再把孩子链接发到练习设备。记录通过配对保护，不公开展示。'}</p>${error?`<p class="notice error">${escapeText(error)}</p>`:''}${role==='parent'?'<div class="actions"><button class="primary" data-action="create">创建或恢复家庭空间</button><a class="outline" href="/signin-with-chatgpt?return_to=%2Fparent">家长登录</a></div><p class="small muted">恢复同一账户的空间会更新家长访问凭证，原练习记录保留；其他家长设备需重新登录恢复。</p>':'<p class="notice">此页面不会要求孩子填写姓名、手机号或邮箱。</p>'}</section>`;
  attach({create:async button=>{
    button.disabled=true;button.textContent='正在建立连接…';
    try{
      const result=await api('family',{method:'POST',body:'{}'});
      write('family-learning-auth-parent',result.parentCredential);
      if(result.childCredential)write('family-learning-child-link-'+result.familyId,pairUrl('child',result.childCredential));
      location.assign('/parent');
    }catch(error){welcome(error.message);}
  }});
}
function mergeEvents(events){const map=new Map(local.events.map(event=>[event.id,event]));for(const event of events)map.set(event.id,event);local.events=[...map.values()];persist();}
function addEvent(type,data={}){
  if(!local.sessionId)return;
  const current=local.events.filter(event=>event.sessionId===local.sessionId);
  const event={id:crypto.randomUUID(),sessionId:local.sessionId,sequence:current.reduce((max,item)=>Math.max(max,item.sequence),-1)+1,course:COURSE_ID,type,clientAt:new Date().toISOString(),...data};
  if(type==='answer'){
    const question=QUESTIONS.find(item=>item.id===data.questionId);
    event.correct=question.type==='choice'?data.answer===question.answer:Math.abs(Number(String(data.answer).replace(/[０-９]/g,char=>String(char.charCodeAt(0)-65296)).replace(/[。．]/g,'.'))-question.answer)<1e-8;
  }
  local.events.push(event);local.queue.push(event);persist();syncBadge();flush();return event;
}
function syncBadge(){if(localOnly)app.querySelectorAll('p,.notice').forEach(element=>{const text=element.textContent;if(text.includes('都会如实同步给家长')||text.includes('都会同步到家长端')||text.includes('提示和解析使用情况也会同步'))element.textContent=text.replace('都会如实同步给家长','会保存在本机记录页，跨手机同步尚未连接').replace('结果和每次尝试都会同步到家长端','结果和每次尝试已保存在本机记录页').replace('提示和解析使用情况也会同步','提示和解析使用情况也会保留');});const badge=document.getElementById('sync-status');if(badge){badge.textContent=localOnly?'仅保存在本机 · 跨手机自动同步尚未连接':!storageOk?'当前设备无法保存待同步记录，请保持联网':local.queue.length?`有${local.queue.length}条待同步${pollError?' · 正在等待网络恢复':''}`:'已同步到家长端';badge.className='sync '+(localOnly||local.queue.length||!storageOk?'waiting':'');}}
async function flush(){
  if(localOnly||role!=='child'||busy||!credential)return;
  busy=true;
  try{while(local.queue.length){
    const event=local.queue[0];const result=await api('events',{method:'POST',body:JSON.stringify(event)});
    local.queue=local.queue.filter(item=>item.id!==event.id);mergeEvents([result.event]);pollError='';syncBadge();
  }}catch(error){pollError=error.message;syncBadge();}finally{busy=false;}
}
async function fetchEvents(){let cursor=null,events=[];do{const result=await api('events'+(cursor?'?cursor='+encodeURIComponent(cursor):''));events.push(...result.events);cursor=result.cursor;}while(cursor);return events;}
function startRound(){local.sessionId=crypto.randomUUID();local.questionId=null;addEvent('start',{demo:isDemo});page='home';renderChildHome();}
function childRecords(){return summarize(local.events,local.sessionId);}
function renderChildHome(){
  page='home';nav();
  const records=childRecords();const stages=stagesState(records);const done=Object.values(records).filter(record=>record.outcome).length;
  app.innerHTML=`<div class="hero"><div><div class="eyebrow">孩子练习端 · 周末小练2</div><h1>今天，去探索面积吧！</h1><p class="muted">${local.sessionId?'已走过 '+done+'/23 小问。上一站练完并订正或标记后，下一站就会开放。':'先从第一站开始，原练习的公式、填空、计算和思维题都在这里。'}</p><span id="sync-status" class="sync"></span></div><div class="hero-visual"><strong>${done}/23</strong><p>走完一关，下一关见</p><div class="shape-row">△ ▱ ◧ ✦</div></div></div>${!storageOk?'<p class="notice error">当前设备不能保存离线记录，请先解决浏览器存储问题，避免断网时丢失未同步的记录。</p>':''}<div class="stages">${stages.map((stage,index)=>{
    const unlocked=index===0||stages[index-1].finished;
    return `<section class="stage-card ${unlocked?'':'locked'}" style="--accent:${stage.color}"><div class="stage-icon">${stage.icon}</div><p class="eyebrow">入口 ${index+1}</p><h2>${stage.title}</h2><p>${stage.subtitle}</p><div class="stage-meta">${stage.done}/${stage.count}小问 · ${stage.finished?'本关已走完':unlocked?'可以开始':'先完成上一站'}</div>${stage.finished?`<span class="tag">首答正确${stage.first}</span><span class="tag warn">需复习${stage.review+stage.helped}</span>`:''}<br><button class="${unlocked?'primary':'outline'}" data-action="stage" data-stage="${index}" ${unlocked?'':'disabled'}>${stage.finished?'查看本关结果':stage.done?'继续这一站':'进入这一站'} →</button></section>`;
  }).join('')}</div><div class="notice">“已走完”包含订正或标记的题，不代表已经掌握。需要提示、看过解析、暂时跳过，都会如实同步给家长。</div>${local.sessionId?'<button class="link-button" data-action="new">开始新一轮（保留以前记录）</button>':''}`;
  syncBadge();attach({stage:button=>{
    if(!local.sessionId)startRound();
    const index=Number(button.dataset.stage);const state=stagesState(childRecords());
    if(index>0&&!state[index-1].finished)return;
    if(state[index].finished)renderStageResult(index);else openQuestion(QUESTIONS.find(question=>question.stage===index&&!childRecords()[question.id].outcome).id);
  },new:button=>{if(button.dataset.confirmed==='yes')startRound();else{button.dataset.confirmed='yes';button.textContent='确认开始新一轮，旧记录仍保留';}}});
}
function openQuestion(id){activeQuestion=QUESTIONS.find(question=>question.id===id);local.questionId=id;selected=null;draft='';message='';addEvent('enter',{questionId:id,stage:activeQuestion.stage});renderQuestion();window.scrollTo({top:0,behavior:'instant'});}
function renderQuestion(){
  page='question';const question=activeQuestion,stage=STAGES[question.stage],record=childRecords()[question.id],group=QUESTIONS.filter(item=>item.stage===stage.id),index=group.indexOf(question),closed=Boolean(record.outcome);
  app.innerHTML=`<section class="quiz" style="--accent:${stage.color}"><div class="toolbar"><button class="outline" data-action="home">← 保存并暂停</button><span id="sync-status" class="sync"></span></div><div class="progress"><span style="width:${index/group.length*100}%"></span></div><div class="panel"><div class="eyebrow">入口${stage.id+1} · ${stage.title} · 第${index+1}/${group.length}问</div><h1>${question.source}</h1><div class="method"><strong>这类题的思路框架</strong><p>${stage.method}</p></div><p class="prompt">${question.prompt}</p>${question.figure?`<div class="diagram">${question.figure}<small>按原题关系重绘，示意图不按比例</small></div>`:''}${question.type==='choice'?`<div class="options">${question.options.map((option,choice)=>`<button class="option ${selected===choice?'selected':''}" data-action="choose" data-choice="${choice}" ${closed?'disabled':''}><span class="letter">${'ABCD'[choice]}</span>${option}</button>`).join('')}</div>`:`<div class="number-row"><label for="answer" class="small">你的答案</label><input id="answer" type="text" inputmode="decimal" placeholder="填一个数" value="${escapeText(draft)}" ${closed?'disabled':''}><span>${question.unit}</span></div>`}${message?`<div class="feedback wrong" aria-live="polite">${escapeText(message)}</div>`:''}${record.hints.length&&!closed?`<div class="hint">${question.hints.slice(0,Math.max(...record.hints.map(event=>event.level))).map((hint,hintIndex)=>`提示${hintIndex+1}：${hint}`).join('<br>')}</div>`:''}${closed?`<div class="feedback"><strong>${record.outcome==='correct'?'这一问完成了':record.outcome==='solution'?'已经记下：看过解析，之后再练':'已记下：本题需要再练'}</strong>${record.outcome!=='defer'?`<p>正确答案：${escapeText(displayAnswer(question,question.answer))}</p><p>${question.explain}</p>`:'<p>没有把这题记为答对，家长可以看到这个标记。</p>'}</div><div class="actions"><button class="primary" data-action="next">${index===group.length-1?'查看本关结果 →':'下一小问 →'}</button></div>`:`<div class="actions"><button class="secondary" data-action="hint" ${record.hints.length>=question.hints.length?'disabled':''}>${record.hints.length?'再看一点提示':'给我一点提示'}</button><button class="primary" data-action="check">检查答案</button></div><div class="actions"><button class="link-button" data-action="defer">先记下，稍后再练</button>${record.answers.length>=2||record.hints.length>=2?'<button class="link-button" data-action="solution">查看完整解析</button>':''}</div>`}<p class="source-note">每次提交的答案都会保留。提示和解析使用情况也会同步，不会只保存最后一次。</p></div></section>`;
  syncBadge();attach({home:()=>{persist();renderChildHome();},choose:button=>{selected=Number(button.dataset.choice);message='';renderQuestion();},hint:()=>{const level=Math.min(record.hints.length+1,question.hints.length);addEvent('hint',{questionId:question.id,level});message='';renderQuestion();},check:()=>{
    const value=question.type==='choice'?selected:draft.trim();
    if(value===null||value===''||(question.type==='number'&&!/^[+-]?(?:[\d０-９]+(?:[.。．][\d０-９]*)?|[.。．][\d０-９]+)$/.test(value))){message='先填一个有效答案再提交，这次不会记成答错。';renderQuestion();return;}
    const event=addEvent('answer',{questionId:question.id,answer:value});message=event.correct?'':'这个答案还需要检查。看看底和高是否对应、三角形是否除以2，或打开一条提示。';renderQuestion();
  },defer:()=>{addEvent('defer',{questionId:question.id});message='';renderQuestion();},solution:()=>{addEvent('solution',{questionId:question.id});message='';renderQuestion();},next:()=>{
    if(index<group.length-1)openQuestion(group[index+1].id);else{addEvent('finish',{stage:stage.id});renderStageResult(stage.id);}
  }});
  const input=document.getElementById('answer');if(input&&!closed){input.oninput=()=>{draft=input.value;};input.onkeydown=event=>{if(event.key==='Enter')app.querySelector('[data-action="check"]').click();};}
}
function renderStageResult(index){
  page='stage-result';const records=childRecords(),stage=stagesState(records)[index],questions=QUESTIONS.filter(question=>question.stage===index);
  app.innerHTML=`<section class="panel"><div class="stage-complete">${stage.finished?'✓':'△'}</div><div class="eyebrow">${stage.title}</div><h1>${stage.finished?'这一站，走完啦！':'看看这一站的进度'}</h1><p class="muted">结果和每次尝试都会同步到家长端。需要帮助的地方，之后再用不同题目检查。</p><div class="stats"><div class="stat"><strong>${stage.first}</strong><span>首答正确</span></div><div class="stat"><strong>${stage.helped}</strong><span>提示或订正后正确</span></div><div class="stat"><strong>${stage.review}</strong><span>需要再练</span></div><div class="stat"><strong>${stage.count-stage.done}</strong><span>还没完成</span></div></div>${questions.map(question=>`<p class="small">${question.source} <span class="tag ${records[question.id].status==='first'?'':'warn'}">${statusText[records[question.id].status]}</span></p>`).join('')}<p id="sync-status" class="sync"></p><div class="actions">${index<3&&stage.finished?'<button class="primary" data-action="next-stage">试试下一个入口 →</button>':''}<button class="outline" data-action="home">返回四个入口</button></div></section>`;
  syncBadge();attach({home:renderChildHome,'next-stage':()=>{const next=QUESTIONS.find(question=>question.stage===index+1&&!childRecords()[question.id].outcome);if(next)openQuestion(next.id);else renderStageResult(index+1);}});
  window.scrollTo({top:0,behavior:'instant'});
}
function sessions(events){return [...new Set(events.filter(event=>event.type==='start').sort((a,b)=>b.clientAt.localeCompare(a.clientAt)).map(event=>event.sessionId))];}
function renderParent(){
  page='parent';nav();const ids=sessions(serverEvents);if(!ids.includes(selectedSession))selectedSession=ids.find(id=>!serverEvents.find(event=>event.sessionId===id&&event.type==='start')?.demo)||ids[0]||null;
  const events=ordered(serverEvents,selectedSession),records=summarize(serverEvents,selectedSession),states=stagesState(records),start=events.find(event=>event.type==='start');
  const counts={first:0,helped:0,review:0,pending:0};Object.values(records).forEach(record=>counts[record.status]++);
  const active=events.filter(event=>event.type==='enter').at(-1);
  app.innerHTML=`<section class="hero"><div><div class="eyebrow">家长查看端 · 自动同步</div><h1>看见孩子每一步的思考。</h1><p class="muted">当前练习：周末小练2。记录按家庭配对保护；联网时约每10秒检查更新。</p><p id="parent-sync" class="sync">${escapeText(pollError||('最近检查：'+lastRefresh))}</p></div><div class="hero-visual"><strong>${counts.first+counts.helped}/23</strong><p>已做对的小问 · 首答与订正分别记录</p><div class="shape-row">△ ▱ ◧</div></div></section><section class="panel"><div class="session-head"><h2>练习概况</h2><button class="outline" data-action="refresh">立即刷新</button></div><div class="session-picker"><label for="session">查看哪一轮：</label><select id="session">${ids.length?ids.map((id,index)=>{const entry=serverEvents.find(event=>event.sessionId===id&&event.type==='start');return `<option value="${id}" ${id===selectedSession?'selected':''}>${formatTime(entry.clientAt)} 开始的练习</option>`;}).join(''):'<option>还没有练习记录</option>'}</select></div>${active?`<p class="small muted">最近进入：${QUESTIONS.find(question=>question.id===active.questionId)?.source||'练习'} · ${formatTime(active.receivedAt||active.clientAt)}</p>`:''}<div class="stats"><div class="stat"><strong>${counts.first}</strong><span>首答正确</span></div><div class="stat"><strong>${counts.helped}</strong><span>提示或订正后正确</span></div><div class="stat"><strong>${counts.review}</strong><span>需要再练</span></div><div class="stat"><strong>${counts.pending}</strong><span>尚未完成</span></div></div><p class="small muted">“首答正确”表示提交表现，不等于稳定掌握。没有提交、只停留在题目页面，不会算作做对。</p></section>
  ${ids.length?states.map(stage=>`<section class="panel"><h2 class="history-title">入口${stage.id+1} · ${stage.title}</h2><p class="small muted">走过${stage.done}/${stage.count}问 · ${stage.finished?'本关已走完':'本关仍有未完成题目'}</p><div class="records">${QUESTIONS.filter(question=>question.stage===stage.id).map(question=>{
    const record=records[question.id];const history=events.filter(event=>event.questionId===question.id);
    return `<details class="record" data-record="${question.id}" ${expanded.has(question.id)?'open':''}><summary><strong>${question.source}</strong><span class="tag ${record.status==='first'?'':'warn'}">${statusText[record.status]}</span></summary><p class="prompt">${question.prompt}</p>${question.figure?`<div class="diagram">${question.figure}</div>`:''}<p class="small">正确答案：${escapeText(displayAnswer(question,question.answer))}</p>${history.length?`<ol class="event-list">${history.map(event=>`<li><time>${formatTime(event.receivedAt||event.clientAt)} · ${event.receivedAt?'服务器收到':'待同步'}</time>${event.type==='answer'?`提交：<strong>${escapeText(displayAnswer(question,event.answer))}</strong> <span class="${event.correct?'':'failed'}">${event.correct?'✓ 正确':'需要订正'}</span>`:event.type==='hint'?`打开第${event.level}条提示：${question.hints[event.level-1]}`:event.type==='solution'?'查看完整解析（不计为独立答对）':event.type==='defer'?'标记为稍后再练':'进入这道题'}</li>`).join('')}</ol>`:'<p class="muted small">还没有这道题的练习记录。</p>'}<p class="small muted">解析：${question.explain}</p></details>`;
  }).join('')}</div></section>`).join(''):'<section class="panel empty">孩子配对后开始练习，这里会自动出现过程记录。</section>'}
  <section class="panel"><h2>孩子设备配对</h2><p class="muted">把孩子专用链接发到练习设备。配对链接相当于访问钥匙，请只发给家人。</p>${childLink?`<input class="pair-link" id="child-link" readonly value="${escapeText(childLink)}" aria-label="孩子配对链接"><button class="primary" data-action="copy-child">复制孩子链接</button>`:'<p class="small muted">本设备没有保存孩子链接，可重新配对生成。</p>'}<div class="actions"><button class="outline" data-action="pair">重新配对（原孩子链接失效）</button><button class="link-button" data-action="parent-link">复制本家庭家长链接</button></div><p id="pair-message" class="small muted"></p></section>`;
  if(start?.demo)app.insertAdjacentHTML('afterbegin','<p class="notice">当前查看的是同步演示轮次，用于验证功能，不是孩子的实际成绩。</p>');
  if(localOnly){
    app.querySelector('.hero .eyebrow').textContent='家长查看端 · 本机记录';
    app.querySelector('.hero .muted').textContent='当前只显示本设备、本浏览器的练习记录。另一部手机暂时看不到；自动同步服务仍待连接。';
    const pairing=app.querySelectorAll('.panel');pairing[pairing.length-1].remove();
    app.insertAdjacentHTML('beforeend','<p class="notice">GitHub练习页不需要GPT账号。跨手机同步还未连接，当前数据不会自动出现在另一部手机。</p>');
  }
  const sessionPicker=document.getElementById('session');
  for(const option of sessionPicker.options){const entry=serverEvents.find(event=>event.sessionId===option.value&&event.type==='start');if(entry?.demo)option.textContent='演示验证（非孩子成绩） · '+formatTime(entry.clientAt);}
  attach({refresh:()=>refreshParent(true),'copy-child':()=>copyText(childLink),'parent-link':()=>copyText(pairUrl('parent',credential)),pair:async button=>{
    if(button.dataset.confirmed!=='yes'){button.dataset.confirmed='yes';button.textContent='确认重新配对，原孩子设备将不能同步';return;}
    button.disabled=true;try{const result=await api('pair',{method:'POST',body:'{}'});childLink=pairUrl('child',result.childCredential);write('family-learning-child-link-'+familyId,childLink);renderParent();}catch(error){document.getElementById('pair-message').textContent=error.message;button.disabled=false;}
  }});
  document.getElementById('session').onchange=event=>{selectedSession=event.target.value;expanded.clear();renderParent();};
  app.querySelectorAll('[data-record]').forEach(details=>{const question=QUESTIONS.find(item=>item.id===details.dataset.record);details.querySelector('summary strong').textContent='第'+(QUESTIONS.indexOf(question)+1)+'问 · '+question.source;details.ontoggle=()=>details.open?expanded.add(details.dataset.record):expanded.delete(details.dataset.record);});
}
async function copyText(text){try{await navigator.clipboard.writeText(text);document.getElementById('pair-message').textContent='已复制，只发给家人即可。';}catch{document.getElementById('pair-message').textContent='请长按链接框，全选后复制。';}}
async function refreshParent(force=false){
  if(localOnly){local=read(stateKey)||local;serverEvents=local.events;lastRefresh=formatTime(new Date().toISOString());pollError='';renderParent();return;}
  if(busy)return;busy=true;
  try{const events=await fetchEvents();const changed=JSON.stringify(events)!==JSON.stringify(serverEvents);serverEvents=events;lastRefresh=formatTime(new Date().toISOString());pollError='';if(changed||force||page!=='parent'){const scroll=window.scrollY;renderParent();window.scrollTo({top:scroll,behavior:'instant'});}else{const status=document.getElementById('parent-sync');if(status)status.textContent='最近检查：'+lastRefresh;}}
  catch(error){pollError=error.message;const status=document.getElementById('parent-sync');if(status)status.textContent='暂时未更新：'+pollError+'；页面保留上次收到的记录。';else welcome(pollError);}
  finally{busy=false;}
}
async function boot(){
  nav();if(localOnly){if(role==='parent')refreshParent(true);else renderChildHome();return;}if(!credential){welcome();return;}
  try{const me=await api('me');if(me.role!==role)throw new Error('这个链接与当前入口不匹配，请使用对应的家长或孩子链接。');
    if(role==='parent')await refreshParent(true);
    else{try{mergeEvents(await fetchEvents());}catch(error){pollError=error.message;}const previous=local.events.find(event=>event.sessionId===local.sessionId&&event.type==='start');if(previous&&Boolean(previous.demo)!==isDemo){local.sessionId=null;local.questionId=null;persist();}renderChildHome();flush();}
  }catch(error){welcome(error.message);}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(role==='parent'&&credential)refreshParent();else flush();}});
window.addEventListener('online',()=>role==='child'?flush():refreshParent());
window.addEventListener('storage',event=>{if(localOnly&&role==='parent'&&event.key===stateKey)refreshParent(true);});
setInterval(()=>{if(document.hidden)return;if(role==='child')flush();else if((credential||localOnly)&&page==='parent')refreshParent();},10000);
boot();
