const app = document.getElementById('app');
const STORE_KEY = 'math-exam-relearn-20261118';
const escapeText = value => String(value).replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
let storageAvailable = true;
let archive = {active:null,history:[]};
try {
  const restored = JSON.parse(localStorage.getItem(STORE_KEY));
  if (restored && Array.isArray(restored.history)) archive = restored;
} catch { storageAvailable = false; }
function validSession(value) {
  return value && value.version === BANK_VERSION && ['guided','solo'].includes(value.mode) && Array.isArray(value.ids) && value.ids.length > 0 && value.ids.every(id => TASKS.some(task => task.id === id)) && new Set(value.ids).size === value.ids.length && Number.isInteger(value.index) && value.index >= 0 && value.index < value.ids.length && value.records && typeof value.records === 'object' && !Array.isArray(value.records);
}
let session = validSession(archive.active) ? archive.active : null;
let mode = 'guided';
let restartPending = false;
function save() {
  archive.active = session;
  try { localStorage.setItem(STORE_KEY,JSON.stringify(archive)); } catch { storageAvailable = false; }
}
function currentTask() { return TASKS.find(task => task.id === session.ids[session.index]); }
function topicOf(task) { return TOPICS.find(topic => topic.id === task.topicId); }
function currentRecord() {
  const task = currentTask();
  const existing = session.records[task.id];
  if (!existing || (existing.revision || 1) !== (task.revision || 1)) {
    session.records[task.id] = {revision:task.revision || 1,attempts:0,mistakes:0,hints:0,choice:null,value:'',outcome:null,feedback:''};
  }
  return session.records[task.id];
}
function rememberPrevious() {
  if (session && Object.values(session.records).some(record => record.attempts || record.outcome || record.hints)) {
    archive.history = [...archive.history,JSON.parse(JSON.stringify(session))].slice(-3);
  }
}
function begin(selectedMode, ids = TASKS.map(task => task.id)) {
  rememberPrevious();
  session = {version:BANK_VERSION,mode:selectedMode,ids,index:0,records:{},complete:false,startedAt:Date.now()};
  restartPending = false;
  save(); renderTask(); topOfPage();
}
function topOfPage() { window.scrollTo({top:0,behavior:'instant'}); }
function home() {
  const used = session ? session.ids.filter(id => session.records[id]?.outcome).length : 0;
  app.innerHTML = `<section class="hero"><div><div class="eyebrow">错题再学 / 一轮完整练习</div><h1>把做错的地方，<br><em>一步步想明白。</em></h1><p class="intro">这次从单元卷里的${TOPICS.length}类问题出发，先找关系，再解决问题。整轮共${TASKS.length}个小问，每次只看当前这一问。</p><div class="pills"><span class="pill">10关 · 25小问</span><span class="pill">预计30–45分钟，按实际速度调整</span><span class="pill">随时暂停，下次继续</span></div></div><div class="notebook"><div class="note-label">这一轮的练习约定</div><div class="note-title">不着急，每一步都算数。</div><div class="note-row"><span class="circle">1</span><div>先说清关系<small>可以用小数字、图形帮自己想。</small></div></div><div class="note-row"><span class="circle">2</span><div>需要时再看提示<small>提示、重试、看解析都会分别记录。</small></div></div><div class="note-row"><span class="circle">3</span><div>不会的先记下来<small>可以先跳过，做完后集中回顾。</small></div></div></div></section>
  <section class="session"><div class="panel"><h2>选择这一次的练习方式</h2><p class="sub">两种方式都覆盖全部25个小问，区别在于是否显示方法框架。</p><div class="mode-grid"><button class="mode ${mode === 'guided' ? 'selected' : ''}" data-mode="guided" aria-pressed="${mode === 'guided'}"><strong>带着方法练</strong><span>先读简短框架，再自己作答</span></button><button class="mode ${mode === 'solo' ? 'selected' : ''}" data-mode="solo" aria-pressed="${mode === 'solo'}"><strong>自己试一试</strong><span>隐藏框架，仍可主动求助</span></button></div><button class="primary start" id="start"><span>${restartPending ? '确认重新开始（保留上一轮快照）' : '开始这一轮训练'}</span><span>→</span></button>${session ? `<button class="text-btn" id="resume">${session.complete ? '查看上次回顾' : `继续上次练习 · 已走过${used}/${session.ids.length}小问`}</button>` : ''}<p class="mode-description">首次建议“带着方法练”。引导下完成和独立完成，会在回顾中区分。</p></div><div class="panel"><div class="eyebrow">给家长看的说明</div><p class="notice">这是按知识点合并的错题变式，不是逐题抄回原卷。思路和标准答案根据题意独立推导；照片中的作答、批改仅用于定位练习点。</p><p class="empty">原字迹有遮挡或改写的内容，列入“复核练习”，不直接判为孩子不会。一次练完不等于稳定掌握，之后只复查需要帮助的地方。</p>${!storageAvailable ? '<p class="review-prompt">当前浏览器无法保存记录，请尽量在本页完成。</p>' : ''}</div></section>
  <section class="coverage"><div class="section-heading"><h2>本轮10关</h2><span>重复错误合并练，关键关系都要过一遍</span></div><div class="topics">${TOPICS.map((topic,index) => `<article class="topic"><small>第${index+1}关 · ${topic.tasks.length}小问</small><strong>${topic.title}</strong><p>${topic.desc}</p><span class="source">${topic.certainty}</span></article>`).join('')}</div></section>
  <details class="parent-map panel"><summary>家长查看：每一关对应原卷哪里？</summary>${TOPICS.map(topic => `<div class="map-row"><strong>${topic.title}</strong> · ${topic.source}<small>${topic.certainty}。原答案不清楚的项目，仅用于复核。</small></div>`).join('')}<p class="empty">原卷个别算式的符号与涂改无法可靠辨认，未强行编入判错清单；本轮覆盖照片能确认及需要复核的主要知识点，不声称逐个还原全部失分。</p></details>`;
  app.insertAdjacentHTML('beforeend',`<details class="parent-map panel original-gallery"><summary>原卷其他图形对照（不计入25问）</summary><p class="empty">这些图不一定对应错题，保留是为了核对原卷；按题意重绘，不包含孩子姓名和批改痕迹。几何示意图不按比例。</p>${ORIGINAL_FIGURE_GALLERY.map(figure => `<section class="gallery-item"><h3>${figure.title}<small>${figure.source}</small></h3>${figure.body}</section>`).join('')}</details>`);
  app.querySelectorAll('[data-mode]').forEach(button => button.onclick = () => { mode = button.dataset.mode; restartPending = false; home(); });
  document.getElementById('start').onclick = () => {
    if (session && !session.complete && !restartPending) { restartPending = true; home(); return; }
    begin(mode);
  };
  const resume = document.getElementById('resume');
  if (resume) resume.onclick = () => session.complete ? renderSummary() : renderTask();
}
function renderTask() {
  const task = currentTask();
  const topic = topicOf(task);
  const record = currentRecord();
  const locked = Boolean(record.outcome);
  const inTopic = topic.tasks.findIndex(item => item.id === task.id);
  const touchedCount = session.ids.filter(id => session.records[id]?.outcome).length;
  const answerText = task.type === 'number' ? `${task.answer}${task.unit ? ' '+task.unit : ''}` : task.options[task.answer];
  app.innerHTML = `<div class="practice-head"><button class="outline" id="pause">← 保存并暂停</button><span>${session.mode === 'guided' ? '带着方法练' : '自己试一试'} · 本轮第${session.index+1}/${session.ids.length}小问</span></div><div class="practice-grid"><aside class="sidebar"><div class="eyebrow">本轮路线</div><div class="progress"><div style="width:${100*touchedCount/session.ids.length}%"></div></div>${TOPICS.filter(item => session.ids.some(id => item.tasks.some(question => question.id === id))).map(item => { const ids = item.tasks.filter(question => session.ids.includes(question.id)).map(question => question.id); const done = ids.every(id => session.records[id]?.outcome); return `<div class="side-item ${item.id === topic.id ? 'active' : ''} ${done ? 'done' : ''}" ${item.id === topic.id ? 'aria-current="step"' : ''}><span class="circle">${done ? '✓' : TOPICS.indexOf(item)+1}</span>${item.title}</div>`; }).join('')}<p class="saved-note">${storageAvailable ? '进度保存在本浏览器。暂停后可以继续。' : '当前无法保存记录，请在本页继续。'}</p></aside>
  <section class="work-card"><div class="eyebrow">第${TOPICS.indexOf(topic)+1}关 / ${topic.title}</div><h1 tabindex="-1">${task.label}</h1><div class="task-count">本关第${inTopic+1}/${topic.tasks.length}小问 · <span class="tag">${topic.certainty}</span></div><p class="question">${task.context}</p>${task.diagram || ''}${session.mode === 'guided' ? `<div class="strategy"><strong>先想一想，可以这样走</strong><p>${task.frame || topic.frame}</p></div>` : ''}<p class="prompt" id="task-prompt">${task.prompt}</p>
  ${task.type === 'number' ? `<div class="input-area"><label class="screen-reader" for="answer">${task.prompt}</label><div class="numeric"><input id="answer" inputmode="decimal" type="text" autocomplete="off" placeholder="填一个数" value="${escapeText(record.value)}" ${locked ? 'disabled' : ''}><span>${task.unit || ''}</span></div></div>` : `<div class="options" role="group" aria-labelledby="task-prompt">${task.options.map((option,index) => `<button class="option ${record.choice === index ? 'chosen' : ''} ${locked && index === task.answer && record.outcome !== 'skipped' ? 'correct' : ''}" data-choice="${index}" aria-pressed="${record.choice === index}" ${locked ? 'disabled' : ''}><span class="letter">${'ABCD'[index]}</span><span>${option}</span></button>`).join('')}</div>`}
  <div aria-live="polite">${locked ? record.outcome === 'skipped' ? `<div class="feedback retry"><strong>已经记下这道题</strong><p>本题列入“仍需再练”，不会记为答对。整轮结束后可以回来练。</p></div>` : `<div class="feedback"><strong>${record.outcome === 'solution' ? '先理解方法，再换题练' : record.hints || record.mistakes ? '这一步完成了' : '这一问，思路正确'}</strong><p>答案：${answerText}</p><p>${task.explain}</p>${record.outcome === 'solution' ? '<p>本题记为“看过解析”，不会记为独立答对。</p>' : ''}</div>` : record.feedback ? `<div class="feedback retry"><strong>检查一下这一处</strong><p>${record.feedback}</p></div>` : ''}</div>
  ${!locked && record.hints ? `<div class="hint"><strong>提示 ${record.hints}/${task.hints.length}</strong><br>${task.hints.slice(0,record.hints).map((hint,index) => `${index+1}. ${hint}`).join('<br>')}</div>` : ''}
  <div class="actions">${locked ? `<span class="small-label">${record.outcome === 'skipped' ? '已列入复习清单' : '每一步都可以检查和解释'}</span><button class="primary" id="next">${session.index === session.ids.length-1 ? '查看本轮回顾 →' : '下一小问 →'}</button>` : `<button class="text-btn" id="hint" ${record.hints >= task.hints.length ? 'disabled' : ''}>${record.hints >= task.hints.length ? '提示已全部展开' : record.hints ? '再给我一点提示' : '给我一点提示'}</button><button class="primary" id="check">检查这一问</button>`}</div>
  <div class="actions">${session.index > 0 ? '<button class="outline" id="previous">← 回看上一问</button>' : '<span></span>'}${!locked ? `<div><button class="soft-btn" id="skip">先记下，稍后再练</button>${record.mistakes >= 2 || record.hints >= task.hints.length ? '<button class="soft-btn" id="solution">查看完整解析</button>' : ''}</div>` : ''}</div><details class="source-note"><summary>家长查看原卷对应</summary><p>${topic.source}</p><p>${topic.certainty}。本题为独立核对过的变式；练习过程不能直接推断为原卷某一题的首次作答表现。</p></details></section></div>`;
  document.getElementById('pause').onclick = () => { save(); restartPending = false; home(); topOfPage(); };
  app.querySelectorAll('[data-choice]').forEach(button => button.onclick = () => { record.choice = Number(button.dataset.choice); record.feedback = ''; save(); renderTask(); app.querySelector(`[data-choice="${record.choice}"]`).focus(); });
  const input = document.getElementById('answer');
  if (input && !locked) {
    input.oninput = () => { record.value = input.value; save(); };
    input.onkeydown = event => { if (event.key === 'Enter') checkAnswer(); };
  }
  const check = document.getElementById('check'); if (check) check.onclick = checkAnswer;
  const hint = document.getElementById('hint'); if (hint) hint.onclick = () => { record.hints = Math.min(record.hints+1,task.hints.length); record.feedback = ''; save(); renderTask(); };
  const skip = document.getElementById('skip'); if (skip) skip.onclick = () => { record.outcome = 'skipped'; save(); renderTask(); };
  const solution = document.getElementById('solution'); if (solution) solution.onclick = () => { record.outcome = 'solution'; save(); renderTask(); };
  const next = document.getElementById('next'); if (next) next.onclick = nextTask;
  const previous = document.getElementById('previous'); if (previous) previous.onclick = () => { session.index--; save(); renderTask(); topOfPage(); };
}
function checkAnswer() {
  const task = currentTask();
  const record = currentRecord();
  if (record.outcome) return;
  let correct;
  if (task.type === 'number') {
    const value = record.value.trim().replace(/[０-９]/g,character => String(character.charCodeAt(0)-65296)).replace(/[。．]/g,'.').replace(/−/g,'-');
    if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value)) { record.feedback = '请填一个有效的数，例如0.16。单位已经写在输入框旁边。'; renderTask(); return; }
    correct = Math.abs(Number(value)-task.answer) <= 1e-9;
  } else {
    if (record.choice === null) { record.feedback = '先选择一个答案，再检查。没有作答不会计入错误次数。'; renderTask(); return; }
    correct = record.choice === task.answer;
  }
  record.attempts++;
  if (correct) { record.outcome = 'correct'; record.feedback = ''; }
  else {
    record.mistakes++;
    record.feedback = task.wrong?.[record.choice] || '结果还不符合题意。先读清楚当前问的量，再用一个具体数字或逆运算检查；需要时可以展开提示。';
  }
  save(); renderTask();
}
function nextTask() {
  if (!currentRecord().outcome) return;
  if (session.index < session.ids.length-1) { session.index++; save(); renderTask(); app.querySelector('h1').focus(); }
  else { session.complete = true; session.finishedAt = Date.now(); save(); renderSummary(); }
  topOfPage();
}
function resultFor(id) {
  const record = session.records[id];
  const task = TASKS.find(item => item.id === id);
  if (record && (record.revision || 1) !== (task.revision || 1)) return {kind:'review',label:'题目已补全 · 需要再练'};
  if (!record || record.outcome !== 'correct') return {kind:'review',label:record?.outcome === 'solution' ? '看过解析 · 仍需再练' : '暂未完成 · 仍需再练'};
  if (record.hints || record.mistakes) return {kind:'helped',label:'提示或重试后完成'};
  return {kind:'first',label:session.mode === 'solo' ? '独立首答通过' : '按框架首答完成'};
}
function renderSummary() {
  const ids = session.ids;
  const first = ids.filter(id => resultFor(id).kind === 'first');
  const helped = ids.filter(id => resultFor(id).kind === 'helped');
  const review = ids.filter(id => resultFor(id).kind === 'review');
  const revisit = ids.filter(id => resultFor(id).kind !== 'first');
  app.innerHTML = `<section class="summary-title"><div class="eyebrow">本轮回顾 / ${ids.length}小问</div><h1>知道卡在哪里，就有下一步。</h1><p class="sub">${session.mode === 'guided' ? '本轮显示了方法框架，首答完成也不直接记为独立掌握。' : '本轮隐藏了方法框架，主动打开提示或看解析的题目会另作记录。'}</p></section><div class="stats"><div class="stat"><strong>${first.length}</strong><span>${session.mode === 'solo' ? '独立首答通过' : '按框架首答完成'}</span></div><div class="stat"><strong>${helped.length}</strong><span>提示或重试后完成</span></div><div class="stat"><strong>${review.length}</strong><span>仍需再练</span></div></div><section class="panel"><div class="section-heading"><h2>按知识点看具体表现</h2><span>跳过或看解析的题目不会记为答对</span></div>${TOPICS.filter(topic => topic.tasks.some(task => ids.includes(task.id))).map(topic => `<article class="summary-topic"><h3>${topic.title}</h3><p class="report-context">原卷对应：${topic.source}</p><ul>${topic.tasks.filter(task => ids.includes(task.id)).map(task => { const result = resultFor(task.id); return `<li><strong>${task.label}</strong><span class="status ${result.kind !== 'first' ? 'review' : ''}">${result.label}</span><br>${task.skill}</li>`; }).join('')}</ul></article>`).join('')}</section><div class="result-actions">${revisit.length ? `<button class="primary" id="review">回看需要帮助的${revisit.length}小问</button>` : ''}<button class="secondary" id="solo">完整一轮自己试一试</button><button class="outline" id="home">返回首页</button></div><p class="footnote">复练目前使用本组题，适合熟悉思路。记住原答案不等于会迁移；稳定掌握仍需要隔几天用不同情境的题目检查。完成新一轮后，最近3轮的快照会保留在本浏览器。</p>`;
  const button = document.getElementById('review'); if (button) button.onclick = () => begin('guided',revisit);
  document.getElementById('solo').onclick = () => begin('solo');
  document.getElementById('home').onclick = () => { restartPending = false; home(); topOfPage(); };
}
document.querySelector('.brand').onclick = event => { event.preventDefault(); save(); restartPending = false; home(); topOfPage(); };
home();
