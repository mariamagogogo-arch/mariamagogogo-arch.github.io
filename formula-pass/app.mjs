import {SHAPES,QUESTIONS,diagram} from './course.mjs';
import {grade,dayKey,knowledge} from './engine.mjs';
const app=document.getElementById('app'),KEY='math-formula-pass-v1';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let data={rounds:[],learned:[]},storageError=false;
try{const saved=JSON.parse(localStorage.getItem(KEY)||'null');if(saved&&Array.isArray(saved.rounds)&&Array.isArray(saved.learned))data=saved;}catch{storageError=true;}
let page='home',shapeIndex=0,round=null,item=null,feedback='',draft='';
const now=()=>new Date().toISOString();
const time=value=>new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(new Date(value));
function save(){try{localStorage.setItem(KEY,JSON.stringify(data));storageError=false;}catch{storageError=true;}}
function warning(){return storageError?'<p class="storage-alert" role="alert">当前浏览器无法保存记录，请检查存储空间或设置；请勿清理原有数据。</p>':'';}
const pretty=value=>value.replaceAll('*','×').replaceAll('/','÷').replaceAll('^2','²');
const shapeOf=q=>SHAPES.find(s=>s.id===q.shape);
const statusText=status=>({independent:'首次独立写对',assisted:'提示或订正后写对',skipped:'待复习',pending:'尚未完成'}[status]||'尚未完成');
function buttons(){app.querySelectorAll('[data-action]').forEach(button=>button.addEventListener('click',()=>act(button.dataset.action,button.dataset.value)));}
function display(html){app.innerHTML=warning()+html;buttons();window.scrollTo(0,0);}
function log(kind,extra={}){if(!item)return;item.events.push({kind,at:now(),...extra});round.lastAt=now();save();}
function pause(){if(page==='quiz'&&item){const field=document.getElementById('answer');if(field)item.draft=field.value;log('pause');}round=null;item=null;home();}
function home(){
 page='home';const state=knowledge(data.rounds),pending=state.filter(s=>s.pending),due=state.filter(s=>s.reviewDue),stable=state.filter(s=>s.stable).length;
 const open=[...data.rounds].reverse().find(r=>!r.completedAt),clear=data.rounds.filter(r=>r.mode==='test'&&r.completedAt&&r.items.every(i=>i.status==='independent')).length;
 display(`<section class="hero"><span class="eyebrow">老师必记 · 多边形周长与面积</span><h1>会推出来，<br>也能自己写出来。</h1><p class="muted">5种图形、20条公式。先理解基本关系，再练倒求，最后遮住答案混合过关。</p></section><div class="cards"><section class="card"><span class="pill">先理解</span><h2>看图记关系</h2><p>用剪拼和数量关系，把同一图形的公式连起来。不是每条都重新死记。</p><button class="primary" data-action="learn">看图开始</button></section><section class="card"><span class="pill">再检验</span><h2>20条默写过关</h2><p>顺序打乱，自己输入公式。每一条首次无提示写对，才算本轮完整过关。</p><button class="primary" data-action="start" data-value="test">开始完整过关</button></section><section class="card"><span class="pill">再巩固</span><h2>错题与隔天复测</h2><p>待巩固 ${pending.length} 条 · 到期 ${due.length} 条。只练待巩固和到期内容，减少重复。</p><button class="primary" data-action="start" data-value="review" ${!pending.length&&!due.length?'disabled':''}>开始针对复测</button></section></div>${open?`<section class="panel" style="margin-top:20px"><h2>还有一次练习没做完</h2><p>${time(open.startedAt)} · 已完成 ${open.items.filter(i=>i.status!=='pending').length}/${open.items.length} 条，输入和提示过程已经保留。</p><button class="secondary" data-action="resume" data-value="${esc(open.id)}">继续这次练习</button></section>`:''}<div class="stats"><div class="stat"><b>${data.learned.length}/5</b><span>已看过图形关系</span></div><div class="stat"><b>${clear}</b><span>完整独立过关次数</span></div><div class="stat"><b>${stable}/20</b><span>不同日期独立写对3次</span></div><div class="stat"><b>${pending.length}</b><span>还需巩固的公式</span></div></div><p class="note">本站复习规则：独立写对后，按1、3、7、14天安排复测。看过提示后写对会单独记录，今天过关也不等于以后一定记得。</p><div class="actions"><button class="secondary" data-action="history">查看每次练习记录</button><a class="secondary" href="../math/">返回数学日期列表</a></div>`);
}
function learn(){
 page='learn';const s=SHAPES[shapeIndex],qs=QUESTIONS.filter(q=>q.shape===s.id);
 display(`<button class="secondary" data-action="home">返回练习入口</button><h1>先记一组关系，再推其他公式。</h1><nav class="shape-nav" aria-label="选择图形">${SHAPES.map((shape,i)=>`<button data-action="shape" data-value="${i}" aria-pressed="${i===shapeIndex}">${shape.name}</button>`).join('')}</nav><section class="panel"><div class="learn-grid"><div><div class="diagram">${diagram(s.id)}</div><p class="symbols">${s.symbols}</p></div><div><span class="pill">${shapeIndex+1}/5 · ${s.name}</span><h2>${s.memory}</h2><p class="formula">${s.base}</p><p>${s.derive}</p><p class="note">容易混淆：${s.trap}</p></div></div><table class="learn-table"><caption>与老师两张表对应的全部公式</caption><tbody>${qs.map(q=>`<tr><td>${q.title}</td><td>${q.lhs} = ${pretty(q.answer)}</td></tr>`).join('')}</tbody></table><p class="muted">记忆动作：先看图说一遍“为什么”，再遮住公式自己写。遇到倒求，先说出完整的数量关系。</p><div class="actions"><button class="primary" data-action="understood">我能说清关系了</button><button class="secondary" data-action="shape-test" data-value="${s.id}">遮住，试写这组公式</button></div></section>`);
}
function shuffle(list){const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function start(mode,shape){
 let qs=QUESTIONS;
 if(mode==='review'){const states=knowledge(data.rounds);qs=QUESTIONS.filter(q=>states.some(s=>s.id===q.id&&(s.pending||s.reviewDue)));}
 if(shape)qs=QUESTIONS.filter(q=>q.shape===shape);
 if(!qs.length){home();return;}
 round={id:crypto.randomUUID(),startedAt:now(),lastAt:now(),mode:shape?'shape':mode,items:shuffle(qs).map(q=>({id:q.id,status:'pending',draft:'',events:[]}))};data.rounds.push(round);save();next();
}
function next(){item=round.items.find(i=>i.status==='pending');if(!item){if(!round.completedAt){round.completedAt=now();save();}summary();return;}feedback='';draft=item.draft||'';quiz();}
function quiz(){
 page='quiz';const q=QUESTIONS.find(q=>q.id===item.id),s=shapeOf(q),done=round.items.filter(i=>i.status!=='pending').length,helped=item.events.some(e=>e.kind==='hint'||e.kind==='solution');
 display(`<div class="actions"><button class="secondary" data-action="pause">暂停，回入口</button><span class="pill">${round.items.indexOf(item)+1}/${round.items.length} · ${s.name}</span></div><div class="step-bar" aria-label="已完成 ${done}/${round.items.length}"><span style="width:${done/round.items.length*100}%"></span></div><section class="panel"><div class="quiz-grid"><div><div class="diagram">${diagram(s.id)}</div><p class="symbols">${s.symbols}</p></div><div><h1>${q.title}</h1><p>请用 <strong>${q.vars.join('、')}</strong> 表示右边，字母与老师表格一致。</p><form id="answer-form"><label for="answer">自己写出公式</label><div class="input-row"><span class="lhs">${q.lhs} =</span><input id="answer" aria-label="公式右边" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(draft)}" placeholder="在这里写公式" ${item.status!=='pending'?'disabled':''}></div><div class="keys" aria-label="输入公式符号">${[...q.vars,'2','4','×','÷','＋','－','(',')','²'].map(key=>`<button type="button" class="key" data-action="key" data-value="${esc(key)}" ${item.status!=='pending'?'disabled':''}>${esc(key)}</button>`).join('')}<button type="button" class="key" data-action="backspace" ${item.status!=='pending'?'disabled':''}>退一格</button></div><small>可写 a×a、a² 或 a^2；乘号可省略，例如 2S。也可以输入中文名称，如“面积×2÷底”。</small><div class="actions">${item.status==='pending'?'<button class="primary" type="submit">检查公式</button>':'<button class="primary" type="button" data-action="next">继续下一条</button>'}</div></form>${feedback?`<div class="feedback ${item.status==='pending'?'error':''}" role="status">${feedback}</div>`:''}${item.events.some(e=>e.kind==='hint')?`<div class="hint"><strong>思路提示</strong><p>${q.hint}</p><small>本条已使用提示，这次写对会记为“提示或订正后写对”。</small></div>`:''}${item.solutionVisible?`<div class="hint"><strong>${q.lhs} = ${pretty(q.answer)}</strong><p>${q.words}</p><p>先说清为什么，再遮住答案写一次；这次保留为待巩固。</p><button class="secondary" data-action="hide-solution">遮住公式，自己写一次</button></div>`:''}${item.status==='pending'?`<div class="actions"><button class="secondary" data-action="hint">给我一点思路</button><button class="secondary" data-action="solution">还不会，看看关系</button><button class="secondary" data-action="skip">这条先记为待复习</button></div>`:''}${helped?'<p class="muted">提示使用过程已保留。</p>':''}</div></div></section>`);
 const field=document.getElementById('answer');field.addEventListener('input',()=>{draft=field.value;item.draft=draft;save();});
 document.getElementById('answer-form').addEventListener('submit',e=>{e.preventDefault();submit(field.value);});
}
function submit(value){
 if(!item||item.status!=='pending'||!value.trim())return;
 draft=value;item.draft=value;const q=QUESTIONS.find(q=>q.id===item.id),result=grade(q,value),previous=item.events.some(e=>['hint','solution','answer'].includes(e.kind));
 log('answer',{answer:value,correct:result.correct});
 if(result.correct){item.status=previous?'assisted':'independent';save();feedback=`<strong>${statusText(item.status)}</strong><p>${q.words}</p><p>${q.hint}</p>`;}else feedback=esc(result.message)+' 你的这次输入已保留，可以再试或打开提示。';
 quiz();
}
function summary(){page='summary';const counts={independent:0,assisted:0,skipped:0};round.items.forEach(i=>counts[i.status]++);const passed=round.mode==='test'&&counts.independent===20;
 display(`<span class="eyebrow">本次练习结果</span><h1>${passed?'20条，全部独立过关！':'这次练习已经走完。'}</h1><p>${passed?'这些公式本轮都能无提示写出，隔天再来看看是否还记得。':'走完与独立掌握分开记录；提示过、订正过和跳过的公式会进入针对复测。'}</p><div class="stats"><div class="stat"><b>${counts.independent}</b><span>首次独立写对</span></div><div class="stat"><b>${counts.assisted}</b><span>提示或订正后写对</span></div><div class="stat"><b>${counts.skipped}</b><span>待复习</span></div><div class="stat"><b>${round.items.length}</b><span>本轮公式数</span></div></div><section class="panel">${round.items.map(i=>{const q=QUESTIONS.find(q=>q.id===i.id);return `<div class="event">${shapeOf(q).name} · ${q.title}<br><strong>${q.lhs} = ${pretty(q.answer)}</strong> · ${statusText(i.status)}</div>`;}).join('')}</section><div class="actions"><button class="primary" data-action="home">返回练习入口</button><button class="secondary" data-action="start" data-value="review">再练待巩固内容</button><button class="secondary" data-action="history">查看详细过程</button></div>`);
}
function history(){
 if(page==='quiz'&&item)log('pause');page='history';const rounds=[...data.rounds].reverse();
 const groups=[...new Set(rounds.map(r=>dayKey(new Date(r.startedAt))))].sort().reverse();
 display(`<button class="secondary" data-action="home">返回练习入口</button><h1>公式练习记录</h1><p class="muted">每次输入、思路提示、查看关系和订正结果都会保留。本机记录，可给家长在这台设备上查看。</p>${groups.map(day=>`<section><h2>${day}</h2>${rounds.filter(r=>dayKey(new Date(r.startedAt))===day).map(r=>`<article class="panel"><span class="pill">${r.mode==='test'?'20条完整过关':r.mode==='review'?'错题与隔天复测':'按图形试写'}</span><h3>${time(r.startedAt)} · ${r.completedAt?'已完成':'未完成'}</h3><p>首次独立 ${r.items.filter(i=>i.status==='independent').length} · 提示或订正后写对 ${r.items.filter(i=>i.status==='assisted').length} · 待复习 ${r.items.filter(i=>i.status==='skipped').length} · 尚未完成 ${r.items.filter(i=>i.status==='pending').length}</p><details><summary>展开每条公式的练习过程</summary>${r.items.map(i=>{const q=QUESTIONS.find(q=>q.id===i.id);return `<section class="record-item"><strong>${shapeOf(q).name} · ${q.title}（${q.lhs}）</strong><p>${statusText(i.status)}</p>${i.events.length?`<ol>${i.events.map(e=>`<li><time>${time(e.at)}</time> ${esc(e.kind==='answer'?(e.correct?'写对':'写错')+'：'+e.answer:e.kind==='hint'?'打开思路提示：'+q.hint:e.kind==='solution'?'查看公式与数量关系':e.kind==='skip'?'先记为待复习':'暂停练习')}</li>`).join('')}</ol>`:'<p class="muted">尚未作答</p>'}</section>`;}).join('')}</details>${!r.completedAt?`<button class="secondary" data-action="resume" data-value="${esc(r.id)}">继续这次练习</button>`:''}</article>`).join('')}</section>`).join('')||'<section class="panel empty">还没有练习记录，开始一次试写后就能看到。</section>'}`);
}
function act(action,value){
 if(action==='home'){pause();return;}
 if(action==='learn'){learn();return;}
 if(action==='shape'){shapeIndex=Number(value);learn();return;}
 if(action==='understood'){const id=SHAPES[shapeIndex].id;if(!data.learned.includes(id))data.learned.push(id);save();if(shapeIndex<4){shapeIndex++;learn();}else home();return;}
 if(action==='shape-test'){start('shape',value);return;}
 if(action==='start'){start(value);return;}
 if(action==='resume'){round=data.rounds.find(r=>r.id===value);if(round)next();return;}
 if(action==='history'){history();return;}
 if(action==='pause'){pause();return;}
 if(action==='next'){next();return;}
 if(!item||item.status!=='pending')return;
 const field=document.getElementById('answer');
 if(action==='key'||action==='backspace'){const start=field.selectionStart??field.value.length,end=field.selectionEnd??start;field.value=action==='key'?field.value.slice(0,start)+value+field.value.slice(end):field.value.slice(0,start===end?Math.max(0,start-1):start)+field.value.slice(end);const cursor=action==='key'?start+value.length:start===end?Math.max(0,start-1):start;field.focus();field.setSelectionRange(cursor,cursor);draft=field.value;item.draft=draft;save();return;}
 if(action==='hint'){draft=field.value;log('hint');quiz();return;}
 if(action==='solution'){draft=field.value;item.solutionVisible=true;log('solution');quiz();return;}
 if(action==='hide-solution'){draft='';item.draft='';item.solutionVisible=false;save();quiz();return;}
 if(action==='skip'){log('skip');item.status='skipped';save();next();}
}
document.getElementById('records').addEventListener('click',history);
document.addEventListener('visibilitychange',()=>{if(document.hidden)save();});
if(new URLSearchParams(location.search).get('records')==='1')history();else home();
