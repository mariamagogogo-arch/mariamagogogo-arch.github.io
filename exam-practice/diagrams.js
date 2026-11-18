const svgDiagram = (label, viewBox, content) => `<svg class="diagram worksheet" viewBox="${viewBox}" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg"><g fill="#233d38" font-family="Microsoft YaHei, sans-serif" font-size="16">${content}</g></svg>`;
const DIAGRAMS = {
  rope:svgDiagram('原长y米的绳子，剪去两段各x米后，还剩2米','0 0 480 170','<g stroke="#286650" stroke-width="1.6"><rect x="35" y="45" width="160" height="35" fill="#e5eddf"/><rect x="195" y="45" width="160" height="35" fill="#e5eddf"/><rect x="355" y="45" width="85" height="35" fill="#fff0d7"/><path d="M35 107v9h405v-9" fill="none"/></g><g text-anchor="middle"><text x="115" y="69">x米</text><text x="275" y="69">x米</text><text x="398" y="69">2米</text><text x="235" y="143">原长 y 米</text><text x="235" y="26">剪去的两段＋剩下的一段</text></g>'),
  triangle:svgDiagram('等腰三角形的两腰各x厘米，底边2厘米，周长y厘米','0 0 360 190','<path d="M180 20L95 145H265Z" fill="#e9f0e8" stroke="#286650" stroke-width="2"/><g text-anchor="middle"><text x="110" y="78">x厘米</text><text x="250" y="78">x厘米</text><text x="180" y="172">2厘米</text></g>'),
  segment:svgDiagram('上面的参照线段长x，下面线段由两个与参照相等的部分和长2的部分组成，总长y','0 0 410 170','<g stroke="#286650" stroke-width="2" fill="none"><path d="M40 35v8h120v-8M40 95v8h120v-8m0 8h120v-8m0 8h65v-8M40 126v8h305v-8"/></g><g text-anchor="middle"><text x="100" y="25">x</text><text x="312" y="86">2</text><text x="192" y="159">y</text></g>'),
  ribbon:svgDiagram('丝带用去两段各x米，之后又用去2米，一共比原来短y米','0 0 410 160','<g stroke="#286650" stroke-width="1.6"><rect x="28" y="45" width="132" height="34" fill="#e5eddf"/><rect x="160" y="45" width="132" height="34" fill="#e5eddf"/><rect x="292" y="45" width="88" height="34" fill="#fff0d7"/><path d="M28 105v8h352v-8" fill="none"/></g><g text-anchor="middle"><text x="94" y="68">x米</text><text x="226" y="68">x米</text><text x="336" y="68">2米</text><text x="204" y="144">共短了 y 米</text></g>'),
  barrel:svgDiagram('绕桶一圈需要x米绳子，原长y米的绳子绕两圈后还剩2米','0 0 410 180','<g stroke="#286650" stroke-width="1.6"><path d="M50 42v85c0 25 120 25 120 0V42" fill="#e5eddf"/><ellipse cx="110" cy="42" rx="60" ry="18" fill="#f7f5ef"/><path d="M50 85c25 20 95 20 120 0M50 104c25 20 95 20 120 0" fill="none" stroke="#b97431" stroke-width="4"/><path d="M170 104h40" stroke="#b97431"/></g><text x="225" y="64">一圈用 x 米</text><text x="225" y="98">原绳长 y 米</text><text x="225" y="132">绕2圈，剩2米</text>'),
  paper:svgDiagram('一张纸条长3厘米宽x厘米，四张纸条首尾相接，中间留下正方形空白','0 0 470 320','<g stroke="#286650" stroke-width="1.6"><rect x="45" y="28" width="168" height="42" fill="#dce8d5"/><rect x="100" y="100" width="168" height="42" fill="#dce8d5"/><rect x="268" y="100" width="42" height="168" fill="#bed4b8"/><rect x="142" y="268" width="168" height="42" fill="#dce8d5"/><rect x="100" y="142" width="42" height="168" fill="#bed4b8"/><rect x="142" y="142" width="126" height="126" fill="#fffefa" stroke-dasharray="5 3"/></g><g text-anchor="middle"><text x="130" y="20">3厘米</text><text x="246" y="56">x厘米</text><text x="184" y="93">3厘米</text><text x="334" y="186">3厘米</text><text x="66" y="221">3厘米</text><text x="205" y="214">空白</text><text x="121" y="85">x</text><text x="290" y="93">x</text><text x="205" y="239" font-size="12">不按比例绘制</text></g>'),
  electric:'<div class="fee-table-wrap"><table class="fee-table"><caption>原卷电费标准</caption><thead><tr><th scope="col">类别</th><th scope="col">月用电量（千瓦时）</th><th scope="col">电价<br>（元/千瓦时）</th></tr></thead><tbody><tr><th scope="row">第一档</th><td>不超过210<br>（含210）</td><td>0.55</td></tr><tr><th scope="row">第二档</th><td>超过210的部分</td><td>0.60</td></tr></tbody></table></div>',
  balance:svgDiagram('天平左盘4个相同木块，与右盘24.8克药品平衡','0 0 470 200','<g stroke="#286650" stroke-width="2" fill="#e5eddf"><path d="M225 65L200 172H270L245 65Z"/><path d="M60 62H410M110 62V105M360 62V105M50 105Q110 140 170 105ZM300 105Q360 140 420 105Z" fill="none"/><rect x="71" y="74" width="18" height="30"/><rect x="91" y="74" width="18" height="30"/><rect x="111" y="74" width="18" height="30"/><rect x="131" y="74" width="18" height="30"/><circle cx="340" cy="96" r="6"/><circle cx="354" cy="96" r="6"/><circle cx="368" cy="96" r="6"/><circle cx="382" cy="96" r="6"/><circle cx="347" cy="84" r="6"/><circle cx="361" cy="84" r="6"/><circle cx="375" cy="84" r="6"/></g><g text-anchor="middle"><text x="110" y="40">4个相同木块</text><text x="360" y="40">药品24.8克</text><text x="235" y="196">天平平衡</text></g>'),
  books:svgDiagram('童话书m本，故事书n本，故事书比童话书少15本','0 0 470 190','<g fill="none" stroke="#286650" stroke-width="1.8"><rect x="125" y="35" width="270" height="25" fill="#e5eddf"/><rect x="125" y="103" width="195" height="25" fill="#e5eddf"/><path d="M320 103h75v25h-75Z" stroke-dasharray="5 4"/></g><g text-anchor="middle"><text x="65" y="54">童话书</text><text x="65" y="122">故事书</text><text x="260" y="25">m本</text><text x="220" y="95">n本</text><text x="360" y="154">少15本</text></g>'),
  flowers:svgDiagram('红花m朵为1份，黄花为相同的3份，两种花一共n朵','0 0 470 190','<g fill="none" stroke="#286650" stroke-width="1.8"><rect x="110" y="33" width="90" height="29" fill="#f7e1d4"/><rect x="110" y="107" width="270" height="29" fill="#f8edc8"/><path d="M200 107v29M290 107v29M405 33h10v103h-10"/></g><g text-anchor="middle"><text x="56" y="54">红花</text><text x="56" y="128">黄花</text><text x="155" y="25">m朵</text><text x="435" y="92">共n朵</text></g>'),
  squareDifference:svgDiagram('边长8厘米正方形剪去边长5厘米小正方形，剩余L形可拼成长8加5宽8减5的长方形','0 0 620 250','<g stroke="#286650" stroke-width="1.8"><path d="M60 40H120V140H220V200H60Z" fill="#dce8d5"/><path d="M120 40H220V140H120Z" fill="none" stroke-dasharray="5 4"/><rect x="365" y="152" width="208" height="48" fill="#dce8d5"/><path d="M445 152v48M365 152V72H445V152" fill="none" stroke-dasharray="5 4"/></g><g text-anchor="middle"><text x="30" y="125">8</text><text x="142" y="223">8</text><text x="172" y="30">5</text><text x="172" y="95">5</text><text x="405" y="62">5</text><text x="405" y="222">5</text><text x="510" y="222">8</text><text x="595" y="182">8−5</text><text x="140" y="248" font-size="14">方法一：大面积减小面积</text><text x="470" y="248" font-size="14">方法二：拼成长方形</text></g>')
};
const ORIGINAL_SCENARIOS = `<div class="original-scenarios"><figure><figcaption>① 等腰三角形的周长是y厘米</figcaption>${DIAGRAMS.triangle}</figure><figure><figcaption>② 丝带每次用去x米，用了2次，又用去2米，比之前短了y米</figcaption>${DIAGRAMS.ribbon}</figure><figure><figcaption>③ 根据下面线段图，找x与y的关系</figcaption>${DIAGRAMS.segment}</figure><figure><figcaption>④ x米的绳子正好绕桶1圈；y米的绳子绕2圈，还剩2米</figcaption>${DIAGRAMS.barrel}</figure></div><p class="picture-caption">根据原卷的数量关系重绘，示意图不按比例。</p>`;
function matchstickDiagram() {
  let drawing='';
  for (const [offset,count] of [[25,1],[180,2],[390,3]]) {
    for(let index=0;index<count;index++) {
      const left=offset+index*58;
      drawing+=`<path d="M${left} 130V78L${left+29} 48L${left+58} 78V130ZM${left} 130H${left+58}"/>`;
    }
  }
  return svgDiagram('用小棒摆出1个、2个、3个首尾相连的五边形，相邻五边形共用一条边','0 0 620 175',`<g fill="#eff4eb" stroke="#286650" stroke-width="2.2">${drawing}</g><g text-anchor="middle"><text x="54" y="162">第1个图</text><text x="238" y="162">第2个图</text><text x="477" y="162">第3个图</text></g>`);
}
function calendarDiagram() {
  const rows=Array.from({length:6},(_,row) => Array.from({length:7},(_,col) => {
    const index=row*7+col;
    const number=index>=6 && index<=35 ? index-5 : '';
    return `<td${[8,9,15,16].includes(index) ? ' class="calendar-focus"' : ''}>${number}</td>`;
  }).join(''));
  return `<table class="calendar-table"><caption>原卷月历中的2×2方框</caption><thead><tr>${['日','一','二','三','四','五','六'].map(day=>`<th scope="col">${day}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row}</tr>`).join('')}</tbody></table><p class="picture-caption">着色方框仅用于观察相邻位置，不改变日期排列。</p>`;
}
const ORIGINAL_FIGURE_GALLERY = [
  {title:'月历中的位置',source:'填空11',body:calendarDiagram()},
  {title:'天平与相同木块',source:'选择2',body:DIAGRAMS.balance},
  {title:'童话书与故事书',source:'计算5（1）',body:DIAGRAMS.books},
  {title:'红花、黄花与总数',source:'计算5（2）',body:DIAGRAMS.flowers},
  {title:'小棒摆五边形',source:'找规律（4）',body:matchstickDiagram()},
  {title:'剪去小正方形，再拼一拼',source:'附加题',body:DIAGRAMS.squareDifference}
];
