export const SHAPES=[
 {id:'square',name:'正方形',symbols:'a：边长；C：周长；S：面积',memory:'绕一圈，4条边相加；铺满里面，边长乘边长。',base:'C = 4a　　S = a²',derive:'由 C = 4a，求一条边就把周长平均分成4份：a = C÷4。',trap:'a² 是 a×a，不是 a×2。周长和面积计算的是不同的量。'},
 {id:'rectangle',name:'长方形',symbols:'a：长；b：宽；C：周长；S：面积',memory:'周长先找一组“长＋宽”，一共有两组；面积是长乘宽。',base:'C = 2(a＋b)　　S = ab',derive:'由周长求边：先 C÷2，得到长＋宽，再减另一条边。由面积求边：S 除以另一条边。',trap:'C÷2－b 才是长；不能写 C÷(2－b)。'},
 {id:'triangle',name:'三角形',symbols:'a：底；h：这条底对应的高；S：面积',memory:'两个完全相同的三角形能拼成平行四边形。一个只占一半。',base:'S = ah÷2',derive:'先还原整个：2S = ah。再求高：h = 2S÷a；求底：a = 2S÷h。',trap:'高必须与选定的底垂直。倒求底或高要先把面积乘2。'},
 {id:'parallelogram',name:'平行四边形',symbols:'a：底；h：这条底对应的高；S：面积',memory:'沿高剪开，把一边移到另一边，就能拼成长方形，面积不变。',base:'S = ah',derive:'面积就是底×高。少哪一个因数，就用面积除以另一个：a = S÷h，h = S÷a。',trap:'用的是垂直的高，不是斜边；这里不用除以2。'},
 {id:'trapezoid',name:'梯形',symbols:'a：上底；b：下底；h：高；S：面积',memory:'两个完全相同的梯形拼成平行四边形，底变成上底＋下底。',base:'S = (a＋b)h÷2',derive:'先还原整个：2S = (a＋b)h。求高：除以底的和；求一条底：先求 2S÷h，再减另一条底。',trap:'上底与下底要先相加再乘高。“底的和”不是某一条底。'}
];
const raw=[
 ['sq-c','square','周长公式','C','4a',['a'],'四条相等的边相加。','周长 = 边长×4'],
 ['sq-s','square','面积公式','S','a*a',['a'],'想一行有多少格，再看有多少行。','面积 = 边长×边长'],
 ['sq-a','square','由周长求边长','a','C/4',['C'],'周长由4条相等的边组成，平均分成4份。','边长 = 周长÷4'],
 ['rect-c','rectangle','周长公式','C','2*(a+b)',['a','b'],'先求一组长＋宽，再乘2。','周长 = (长＋宽)×2'],
 ['rect-s','rectangle','面积公式','S','a*b',['a','b'],'每行的格数乘行数。','面积 = 长×宽'],
 ['rect-a-c','rectangle','由周长求长','a','C/2-b',['C','b'],'先把周长除以2，得到长＋宽，再减去宽。','长 = 周长÷2－宽'],
 ['rect-b-c','rectangle','由周长求宽','b','C/2-a',['C','a'],'先把周长除以2，得到长＋宽，再减去长。','宽 = 周长÷2－长'],
 ['rect-a-s','rectangle','由面积求长','a','S/b',['S','b'],'长×宽 = 面积，除以已知的宽。','长 = 面积÷宽'],
 ['rect-b-s','rectangle','由面积求宽','b','S/a',['S','a'],'长×宽 = 面积，除以已知的长。','宽 = 面积÷长'],
 ['tri-s','triangle','面积公式','S','a*h/2',['a','h'],'先想两个三角形拼成的图形，再取一半。','面积 = 底×高÷2'],
 ['tri-h','triangle','由面积求高','h','2*S/a',['S','a'],'先面积×2，得到底×高，再除以底。','高 = 面积×2÷底'],
 ['tri-a','triangle','由面积求底','a','2*S/h',['S','h'],'先面积×2，再除以高。','底 = 面积×2÷高'],
 ['para-s','parallelogram','面积公式','S','a*h',['a','h'],'剪拼成长方形后，底和对应的高相乘。','面积 = 底×高'],
 ['para-a','parallelogram','由面积求底','a','S/h',['S','h'],'底×高 = 面积，用面积除以高。','底 = 面积÷高'],
 ['para-h','parallelogram','由面积求高','h','S/a',['S','a'],'底×高 = 面积，用面积除以底。','高 = 面积÷底'],
 ['trap-s','trapezoid','面积公式','S','(a+b)*h/2',['a','b','h'],'两个梯形拼成的底是上底＋下底；一个只占一半。','面积 = (上底＋下底)×高÷2'],
 ['trap-h','trapezoid','由面积求高','h','2*S/(a+b)',['S','a','b'],'先面积×2，再除以两条底的和，分母要有括号。','高 = 面积×2÷(上底＋下底)'],
 ['trap-sum','trapezoid','由面积求上底与下底的和','a+b','2*S/h',['S','h'],'先面积×2，再除以高，得到的是两条底的和。','上底＋下底 = 面积×2÷高'],
 ['trap-a','trapezoid','由面积求上底','a','2*S/h-b',['S','h','b'],'先求两条底的和，再减下底。','上底 = 面积×2÷高－下底'],
 ['trap-b','trapezoid','由面积求下底','b','2*S/h-a',['S','h','a'],'先求两条底的和，再减上底。','下底 = 面积×2÷高－上底']
];
export const QUESTIONS=raw.map(([id,shape,title,lhs,answer,vars,hint,words])=>({id,shape,title,lhs,answer,vars,hint,words}));
export function diagram(id){
 const shapes={square:'<rect x="90" y="30" width="140" height="140"/><text x="160" y="196">a</text><text x="69" y="106">a</text>',rectangle:'<rect x="48" y="50" width="220" height="110"/><text x="158" y="190">a</text><text x="29" y="112">b</text>',triangle:'<path d="M45 170 260 170 120 30Z"/><path class="height" d="M120 30V170"/><path d="M120 155h15v15" class="right"/><text x="156" y="198">a</text><text x="105" y="110">h</text>',parallelogram:'<path d="M38 170 230 170 280 45 88 45Z"/><path class="height" d="M88 45V170"/><path d="M88 155h15v15" class="right"/><text x="150" y="199">a</text><text x="72" y="112">h</text>',trapezoid:'<path d="M40 170 280 170 220 50 100 50Z"/><path class="height" d="M100 50V170"/><path d="M100 155h15v15" class="right"/><text x="160" y="35">a</text><text x="160" y="198">b</text><text x="85" y="115">h</text>'};
 return `<svg viewBox="0 0 320 220" role="img" aria-label="${SHAPES.find(s=>s.id===id).name}示意图，字母标注与老师原表一致"><g class="shape">${shapes[id]}</g></svg>`;
}
