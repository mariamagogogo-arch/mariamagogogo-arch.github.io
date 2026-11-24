import {QUESTIONS} from './course.mjs';
export function normalize(input,q){
 let s=String(input).trim().replace(/[Ａ-Ｚａ-ｚ０-９]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248)).replace(/面积/g,'S').replace(/周长/g,'C').replace(/上底/g,'a').replace(/下底/g,'b').replace(/边长/g,'a').replace(/长/g,'a').replace(/宽/g,'b').replace(/底/g,'a').replace(/高/g,'h').replace(/[sｓ]/g,'S').replace(/[cｃ]/g,'C').replace(/[×·＊]/g,'*').replace(/[÷／]/g,'/').replace(/[＋]/g,'+').replace(/[－−]/g,'-').replace(/[（【]/g,'(').replace(/[）】]/g,')').replace(/²/g,'^2').replace(/＝/g,'=').replace(/\s+/g,'');
 if(s.includes('=')){const parts=s.split('=');if(parts.length!==2||parts[0]!==q.lhs)throw Error('等号左边应是 '+q.lhs+'，也可以只填写右边。');s=parts[1];}
 if(!s||s.length>160)throw Error('请写出公式，或用下方的符号按钮输入。');
 return s;
}
export function parse(source){
 const tokens=source.match(/\d+(?:\.\d+)?|[abChS()+*/^\-]/g)||[];
 if(tokens.join('')!==source)throw Error('请使用题目给出的字母、数字和运算符号。');
 let at=0;const vars=new Set();
 function atom(){const t=tokens[at++];if(t==='('){const n=add();if(tokens[at++]!==')')throw Error('请检查括号是否配对。');return n;}if(t==='-')return ['neg',atom()];if(t==='+')return atom();if(/^(?:\d+(?:\.\d+)?)$/.test(t||''))return ['n',+t];if(/^[abChS]$/.test(t||'')){vars.add(t);return ['v',t];}throw Error('公式没有写完整，请检查运算符号。');}
 function power(){let n=atom();if(tokens[at]==='^'){at++;if(tokens[at++]!=='2')throw Error('平方可以写 a²、a^2 或 a×a。');n=['*',n,n];}return n;}
 function product(){let n=power();while(at<tokens.length){const t=tokens[at];if(t==='*'||t==='/'){at++;n=[t,n,power()];}else if(t==='('||/^[abChS]$/.test(t||'')){n=['*',n,power()];}else break;}return n;}
 function add(){let n=product();while(tokens[at]==='+'||tokens[at]==='-'){const t=tokens[at++];n=[t,n,product()];}return n;}
 const ast=add();if(at!==tokens.length)throw Error('请检查公式中的括号和运算符号。');return {ast,vars};
}
export function evaluate(n,values){if(n[0]==='n')return n[1];if(n[0]==='v')return values[n[1]];if(n[0]==='neg')return -evaluate(n[1],values);const a=evaluate(n[1],values),b=evaluate(n[2],values);return n[0]==='+'?a+b:n[0]==='-'?a-b:n[0]==='*'?a*b:a/b;}
export function samples(shape){return [[7,3,5],[11,4,7],[13,6,9],[8,5,6],[16,7,11],[9,2,4],[12.5,3.5,8],[19,8,13]].map(([a,b,h])=>({a,b,h,C:shape==='square'?4*a:2*(a+b),S:shape==='square'?a*a:shape==='rectangle'?a*b:shape==='triangle'?a*h/2:shape==='parallelogram'?a*h:(a+b)*h/2}));}
export function grade(q,input){try{const normalized=normalize(input,q),candidate=parse(normalized),expected=parse(q.answer);if([...candidate.vars].some(v=>!q.vars.includes(v)))return {correct:false,message:'请只用本题给出的 '+q.vars.join('、')+' 表示，不能用正在求的量代替答案。'};const correct=samples(q.shape).every(values=>{const a=evaluate(candidate.ast,values),b=evaluate(expected.ast,values);return Number.isFinite(a)&&Math.abs(a-b)<1e-8*Math.max(1,Math.abs(b));});return {correct,message:correct?'公式关系正确。':'还不符合数量关系，再想一想先求什么、后求什么。'};}catch(error){return {correct:false,message:error.message};}}
export function dayKey(value=new Date()){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(value);}
export function addDays(day,n){const d=new Date(day+'T12:00:00+08:00');d.setUTCDate(d.getUTCDate()+n);return dayKey(d);}
export function knowledge(rounds,today=dayKey()){
 return QUESTIONS.map(q=>{const attempts=rounds.flatMap(round=>(round.items||[]).filter(item=>item.id===q.id).map(item=>({round,item})));const dates=[...new Set(attempts.filter(({item})=>item.status==='independent').map(({round})=>dayKey(new Date(round.startedAt))))].sort();const last=attempts.at(-1),pending=last&&last.item.status!=='independent';const due=dates.length?addDays(dates.at(-1),[1,3,7,14][Math.min(dates.length-1,3)]):null;return {id:q.id,dates,pending:!!pending,due,reviewDue:!!(due&&due<=today),stable:dates.length>=3};});
}
