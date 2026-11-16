const app = document.getElementById('app');
const STORAGE_KEY = 'math-thinking-preview-v1';
let storageAvailable = true;
let saved = null;
try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY)); } catch { storageAvailable = false; }
let session = saved && saved.version === 1 && Array.isArray(saved.ids) && saved.ids.length > 0 && saved.ids.every(id => QUESTIONS.some(question => question.id === id)) && Number.isInteger(saved.index) && saved.index >= 0 && saved.index < saved.ids.length && [0, 1].includes(saved.step) && saved.records && ['guided','solo'].includes(saved.mode) ? saved : null;
let mode = 'guided';
let selected = null;
let message = '';
let resetPending = false;
if (session && session.reverseRevision !== 2) {
  delete session.records['reverse:0'];
  session.reverseRevision = 2;
  persist();
}
const escapeText = value => String(value).replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
function persist() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(session)); } catch { storageAvailable = false; }
}
function questionNow() { return QUESTIONS.find(question => question.id === session.ids[session.index]); }
function recordNow() {
  const key = questionNow().id + ':' + session.step;
  return session.records[key] ||= {attempts:0, mistakes:0, hint:false, revealed:false, done:false};
}
function startSession(selectedMode, ids = QUESTIONS.map(question => question.id)) {
  session = {version:1, reverseRevision:2, mode:selectedMode, ids, index:0, step:selectedMode === 'guided' ? 0 : 1, records:{}, complete:false};
  persist(); selected = null; message = ''; renderPractice();
}
function renderHome() {
  app.innerHTML = `<section class="hero"><div><div class="eyebrow">THINK FIRST, SOLVE NEXT</div><h1>做题之前，<br>先让<span>思路</span><em> 有条路。</em></h1><p class="intro">从“用字母表示数”出发，练习看懂关系、写出式子，再检查答案。每次想清楚一小步。</p><div class="pills"><span class="pill">8 个练习主题</span><span class="pill">引导模式共 16 小步</span><span class="pill">约 15–20 分钟，可暂停</span></div></div><div class="notebook"><div class="note-label">今天的方法笔记 / 01</div><div class="note-title">题目变了，思路可以带走。</div><div class="note-row"><span class="circle">1</span><div>先找关系<small>已知什么？要找什么？它们怎样联系？</small></div></div><div class="note-row"><span class="circle">2</span><div>再动手算<small>把想法写成式子，一步一步求解。</small></div></div><div class="note-row"><span class="circle">3</span><div>回头验一验<small>代入一个数，看看是否说得通。</small></div></div></div></section>
  <section class="session"><div class="panel"><h2>选一种方式开始</h2><p class="sub">第一次建议跟着思路走，之后再试试独立完成。</p><div class="mode-grid"><button class="mode ${mode === 'guided' ? 'selected' : ''}" data-mode="guided" aria-pressed="${mode === 'guided'}"><strong>跟着思路走 ↗</strong><span>先想关系，再完成求解</span></button><button class="mode ${mode === 'solo' ? 'selected' : ''}" data-mode="solo" aria-pressed="${mode === 'solo'}"><strong>独立挑战</strong><span>隐藏方法卡，直接解决问题</span></button></div><button class="primary start" id="start"><span>开始${mode === 'guided' ? '思路练习' : '独立挑战'}</span><span>→</span></button>${session ? `<button class="text-btn" id="resume">${session.complete ? '查看上次练习回顾' : '继续上次练习 · 第' + (session.index + 1) + '个主题'}</button>` : ''}</div><div class="panel"><div class="eyebrow">这一轮，怎么练？</div><ul class="session-list"><li>每个主题都有一个解题框架</li><li>卡住时，可以打开一条提示</li><li>做完看具体哪里需要再练</li></ul><p class="empty">这是主要知识点的体验版。一次答对不代表已经稳定掌握。</p></div></section>
  <section class="coverage"><div class="section-heading"><h2>这一轮的思路地图</h2><span>同一单元，8种思考角度</span></div><div class="topics">${QUESTIONS.map((question,index) => `<article class="topic"><small>0${index+1} / ${question.tag}</small><strong>${question.title}</strong><p>${question.desc}</p></article>`).join('')}</div></section>`;
  app.querySelectorAll('[data-mode]').forEach(button => button.onclick = () => { mode = button.dataset.mode; renderHome(); });
  document.getElementById('start').onclick = () => {
    if (session && !session.complete && !resetPending) {
      resetPending = true;
      document.getElementById('start').innerHTML = '<span>重新开始（替换当前进度）</span><span>→</span>';
      return;
    }
    resetPending = false; startSession(mode);
  };
  const resume = document.getElementById('resume');
  if (resume) resume.onclick = () => { selected = null; message = ''; session.complete ? renderSummary() : renderPractice(); };
}
function renderPractice() {
  const question = {...questionNow()};
  const step = question.steps[session.step];
  question.question = step.context || question.question;
  question.frame = step.frame || question.frame;
  const record = recordNow();
  if (record.done) selected = record.choice ?? null;
  const completedCount = session.index;
  app.innerHTML = `<div class="practice-head"><button class="outline" id="home">← 保存并返回</button><span>${session.mode === 'guided' ? '思路练习 · 每题2步' : '独立挑战 · 每题1步'} · ${session.index+1} / ${session.ids.length}</span></div><div class="practice-grid"><aside class="sidebar"><div class="eyebrow">本轮思路地图</div><div class="progress"><div style="width:${completedCount/session.ids.length*100}%"></div></div>${session.ids.map((id,index) => `<div class="side-item ${index === session.index ? 'active' : ''} ${index < session.index ? 'done' : ''}" ${index === session.index ? 'aria-current="step"' : ''}><span class="circle">${index < session.index ? '✓' : index+1}</span>${QUESTIONS.find(item => item.id === id).title}</div>`).join('')}<p class="saved-note">${storageAvailable ? '可以随时返回，下次接着练。' : '此浏览器无法保存进度，请在本页继续。'}</p></aside><section class="work-card"><div class="eyebrow">${question.tag} / 0${session.index+1}</div><h1 tabindex="-1">${question.title}</h1><p class="question">${question.question}</p>${question.diagram || ''}${session.mode === 'guided' ? `<div class="strategy"><strong>这类题，可以这样想</strong><p>${question.frame}</p></div><div class="steps-label"><span class="${session.step === 0 ? 'active' : ''}">1 · 先想关系</span><span class="${session.step === 1 ? 'active' : ''}">2 · 动手解决</span></div>` : '<div class="steps-label"><span class="active">自己想一想，再作答</span></div>'}<p class="prompt">${step.prompt}</p>${step.type === 'number' ? `<div class="numeric"><label class="sr-only" for="answer">你的答案：</label><input id="answer" type="text" inputmode="decimal" autocomplete="off" placeholder="填一个数" value="${escapeText(record.value ?? '')}" ${record.done ? 'disabled' : ''}><span>${step.unit}</span></div>` : `<div class="options">${step.options.map((option,index) => `<button class="option ${selected === index ? 'chosen' : ''} ${record.done && index === step.answer ? 'correct' : ''}" data-choice="${index}" aria-pressed="${selected === index}" ${record.done ? 'disabled' : ''}><span class="letter">${'ABCD'[index]}</span><span>${option}</span></button>`).join('')}</div>`}<div id="feedback" aria-live="polite">${record.done ? `<div class="feedback"><strong>${record.revealed ? '读懂方法，再往下走' : record.hint || record.mistakes ? '这一小步完成了' : '思路对了，继续！'}</strong><p>${step.explain}</p></div>` : message ? `<div class="feedback retry"><strong>${message}</strong><p>先检查关系，也可以打开提示。你的尝试会保留在练习回顾里。</p></div>` : ''}</div>${record.hint && !record.done ? `<div class="hint">思路提示：${step.hint}</div>` : ''}<div class="actions">${record.done ? `<span class="sub" style="margin:0">${record.revealed ? '已记录为“看过解析”' : record.hint || record.mistakes ? '已记录本步的练习过程' : '记住方法，比记住答案更有用'}</span><button class="primary" id="next">${session.mode === 'guided' && session.step === 0 ? '进入下一步 →' : session.index === session.ids.length-1 ? '查看练习回顾 →' : '下一个主题 →'}</button>` : `<div><button class="text-btn" id="hint">${record.hint ? '提示已展开' : '给我一点提示'}</button>${record.mistakes >= 2 ? ' <button class="text-btn" id="reveal">看看完整思路</button>' : ''}</div><button class="primary" id="check">检查这一步</button>`}</div></section></div>`;
  if (session.mode === 'guided' && question.visualGuide) {
    app.querySelector('.strategy').insertAdjacentHTML('beforebegin', question.visualGuide);
  }
  document.getElementById('home').onclick = () => { persist(); resetPending = false; renderHome(); };
  app.querySelectorAll('[data-choice]').forEach(button => button.onclick = () => {
    selected = Number(button.dataset.choice); message = ''; renderPractice();
    app.querySelector(`[data-choice="${selected}"]`).focus();
  });
  const input = document.getElementById('answer');
  if (input) {
    input.oninput = () => { record.value = input.value; persist(); };
    input.onkeydown = event => { if (event.key === 'Enter' && !record.done) checkAnswer(); };
  }
  const check = document.getElementById('check'); if (check) check.onclick = checkAnswer;
  const hint = document.getElementById('hint'); if (hint) hint.onclick = () => { record.hint = true; persist(); renderPractice(); };
  const reveal = document.getElementById('reveal'); if (reveal) reveal.onclick = () => { record.revealed = true; record.done = true; persist(); renderPractice(); };
  const next = document.getElementById('next'); if (next) next.onclick = nextStep;
}
function checkAnswer() {
  const step = questionNow().steps[session.step];
  const record = recordNow();
  if (record.done) return;
  let correct;
  if (step.type === 'number') {
    const value = String(record.value ?? '').trim();
    if (!value || !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value)) { message = '先填一个有效的数，再检查。'; renderPractice(); return; }
    correct = Number(value) === step.answer;
  } else {
    if (selected === null) { message = '先选一个你认为正确的答案。'; renderPractice(); return; }
    record.choice = selected; correct = selected === step.answer;
  }
  record.attempts++;
  if (correct) { record.done = true; message = ''; }
  else { record.mistakes++; message = step.wrongFeedback?.[selected] || '再想一想，这一步还需要调整。'; }
  persist(); renderPractice();
}
function nextStep() {
  if (!recordNow().done) return;
  if (session.mode === 'guided' && session.step === 0) session.step = 1;
  else if (session.index < session.ids.length-1) { session.index++; session.step = session.mode === 'guided' ? 0 : 1; }
  else session.complete = true;
  selected = null; message = ''; persist();
  if (session.complete) renderSummary(); else { renderPractice(); app.querySelector('h1').focus(); }
  window.scrollTo({top:0,behavior:'instant'});
}
function statusFor(id) {
  const entries = [0,1].map(index => session.records[id+':'+index]).filter(Boolean);
  const helped = entries.some(record => record.hint || record.mistakes || record.revealed);
  const revealed = entries.some(record => record.revealed);
  return {helped, revealed, entries};
}
function renderSummary() {
  const results = session.ids.map(id => ({id,...statusFor(id)}));
  const reviewIds = results.filter(result => result.helped).map(result => result.id);
  const steady = results.filter(result => !result.helped).length;
  app.innerHTML = `<section class="summary-title"><div class="eyebrow">每一步思考，都有收获</div><h1>这一轮，思路走到了这里。</h1><p class="sub">${session.mode === 'guided' ? '本轮使用了分步引导，下一次独立完成，才能进一步检验掌握情况。' : '本轮隐藏了方法卡；未作答的中间关系步骤，还需要后续练习检验。'}</p></section><div class="stats"><div class="stat"><strong>${results.length}</strong><span>完成主题</span></div><div class="stat"><strong>${steady}</strong><span>${session.mode === 'guided' ? '引导下首答通过' : '独立首答通过'}</span></div><div class="stat"><strong>${reviewIds.length}</strong><span>值得再练的主题</span></div></div><section class="panel"><div class="section-heading"><h2>看看具体的思路</h2><span>提示、重试和看解析，都会如实记录</span></div>${results.map(result => { const question = QUESTIONS.find(item => item.id === result.id); const issues = [0,1].filter(index => { const record = session.records[result.id+':'+index]; return record && (record.mistakes || record.hint || record.revealed); }).map(index => question.steps[index].error); return `<div class="report-row"><div><strong>${question.title}</strong><br><span class="status ${result.helped ? 'review' : ''}">${result.revealed ? '看过解析 · 建议再练' : result.helped ? '重试或提示后完成' : session.mode === 'guided' ? '引导下顺利完成' : '本题独立首答通过'}</span></div><div><p>${issues.length ? issues.join('；') : question.frame}</p><p>${result.helped ? '建议：稍后换一道同类题，试着自己说出关系。' : '建议：隔几天换个情境，再检验一次。'}</p></div></div>`; }).join('')}</section><div class="complete-actions">${reviewIds.length ? '<button class="primary" id="review">回看需要帮助的主题</button>' : ''}<button class="${reviewIds.length ? 'secondary' : 'primary'}" id="solo">用本组题独立练一次</button><button class="outline" id="home">返回首页</button></div><p class="empty" style="text-align:center">体验版复练使用相同题目，用于熟悉流程；本轮尚不能代替不同情境的迁移检验。</p>`;
  const review = document.getElementById('review'); if (review) review.onclick = () => startSession('guided',reviewIds);
  document.getElementById('solo').onclick = () => startSession('solo');
  document.getElementById('home').onclick = renderHome;
}
document.querySelector('.brand').onclick = event => { event.preventDefault(); resetPending = false; renderHome(); };
renderHome();
