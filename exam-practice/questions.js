const TOPICS = [
  {
    id:'patterns', title:'顺序与规律', desc:'看清前后，再找数量关系。', source:'填空4、选择5；找规律中的通项作为复核', certainty:'错题训练与基础复核',
    frame:'先举一个具体例子，看看谁在前、谁在后；再用同样的关系表示字母。',
    tasks:[
      {id:'odd-neighbors', label:'前后的方向', context:'三个连续奇数，像3、5、7这样排列。现在把中间的奇数记作a（a≥3）。', prompt:'前一个数和后一个数，分别是什么？', options:['a＋2，a－2','a－2，a＋2','a－1，a＋1','a－3，a＋3'], answer:1, hints:['相邻两个奇数相差2。前面的数更小，后面的数更大。','把a换成5：前一个是3，后一个是7。'], wrong:['这组把前后顺序颠倒了。前面的数应该比a小。',null,'相邻自然数相差1，相邻奇数相差2。','试一试3、5、7，相邻的差不是3。'], explain:'前一个是a－2，后一个是a＋2。检查a＝5：得到3、7，顺序正确。', skill:'分清连续奇数的间隔与前后方向'},
      {id:'table-product', label:'表格中的联系', context:'观察下面四张表格，按前三张表格的排列规律，求第四张表格中的Q。', frame:'先找每张表格里面各个位置的联系；用前三张表格逐个检查，再把数字换成m。', diagram:'<div class="pattern-tables" role="group" aria-label="原题四张表格"><table aria-label="第1组"><tbody><tr><td>1</td><td>2</td></tr><tr><td>3</td><td>6</td></tr></tbody></table><table aria-label="第2组"><tbody><tr><td>2</td><td>3</td></tr><tr><td>4</td><td>12</td></tr></tbody></table><table aria-label="第3组"><tbody><tr><td>3</td><td>4</td></tr><tr><td>5</td><td>20</td></tr></tbody></table><table aria-label="第4组"><tbody><tr><td>m</td><td>m＋1</td></tr><tr><td>P</td><td>Q</td></tr></tbody></table></div>', prompt:'根据上面表格的规律，用含字母m的式子表示Q，应该选哪一项？', options:['m＋2','m(m＋2)','m(m＋1)','(m＋1)(m＋2)'], answer:3, hints:['先看左上、右上、左下三个位置：1、2、3；2、3、4；3、4、5。第四张表的P比m大几？再看看右下角6、12、20是怎么得到的。','P＝m＋2。检查前三张：2×3＝6、3×4＝12、4×5＝20。因此Q是右上角的数乘左下角的数。'], explain:'先找P：左下角比左上角大2，所以P＝m＋2。再找Q：前三张表中，右下角分别为2×3、3×4、4×5，所以Q＝(m＋1)×P＝(m＋1)(m＋2)。把m＝1、2、3分别代入，得到6、12、20，与前三张表都相符。', skill:'先从原表推出P，再找到Q的乘法关系'}]
  },
  {
    id:'total', title:'每份与总量', desc:'几层“每份”，就逐层数清。', source:'填空6：一本书的总字数', certainty:'错题训练', frame:'先算一个小单位里面有多少，再乘这样的小单位有几份。',
    tasks:[
      {id:'rooms-seats', label:'把每一层乘起来', context:'一所学校有4层教室，每层有a间教室，每间教室有b个座位。', prompt:'学校一共有多少个座位？', options:['4(a＋b)','4a＋b','4ab','a＋4b'], answer:2, hints:['先算一层：a间教室，每间b个座位，一层共有多少座位？','先用数字试：每层2间、每间3个座位，一层6个，4层24个。再把2、3换成a、b。'], wrong:['a是教室间数，b是每间的座位数，把它们相加不能得到座位总数。','4a是教室总间数，每间有b个座位，还需要乘b。',null,'先算4层共有多少间教室，再算每间的座位。'], explain:'一层座位数＝a×b；4层座位数＝4×a×b＝4ab。回到原卷：100页、每页a行、每行b个字，共100ab个字。', skill:'用乘法连接每份数量与份数'}]
  },
  {
    id:'unit', title:'求“每一份”', desc:'求谁的一份，就按谁来平均分。', source:'填空10：花生榨油，原字母式及批改重叠，安排复核', certainty:'复核练习', frame:'说清楚要分成多少份，再把总量平均分。最后读一遍答案的单位。',
    tasks:[
      {id:'oil-per-nut', label:'每千克花生出多少油', context:'n千克花生能榨出m千克油（m、n都大于0）。', prompt:'每1千克花生能榨出多少千克油？', options:['n÷m','m÷n','m×n','n－m'], answer:1, hints:['把m千克油，按n千克花生平均分成n份。','12千克花生榨3千克油，每千克花生出油3÷12千克。'], wrong:['n÷m求的是榨1千克油需要多少花生，和现在问的方向相反。',null,'这里求每千克的出油量，需要平均分。','花生质量减油的质量，不是每千克花生的出油量。'], explain:'总油量÷花生质量＝m÷n。答案的含义是“每千克花生能榨出的油量”。', skill:'确定单位量问题中除法的方向'},
      {id:'nut-per-oil', label:'换一个方向问', context:'12千克花生能榨出3千克油。现在反过来问。', prompt:'要榨出1千克油，需要多少千克花生？', type:'number', answer:4, unit:'千克花生', hints:['把12千克花生，按能榨出的3千克油平均分成3份。','比较：出油量用3÷12；所需花生量用12÷3。'], explain:'12÷3＝4（千克花生）。回到字母题，求每千克油需要的花生量，应当是n÷m。', skill:'能区分“出油量”和“所需花生量”'}]
  },
  {
    id:'brackets', title:'括号里的整体', desc:'看清每一个数要和谁运算。', source:'填空9；计算1中的括号运算作为复核', certainty:'错题训练与运算复核', frame:'把括号内的每一项都读出来，检查括号外的乘数或减号怎样作用于每一项。',
    tasks:[
      {id:'missed-factor', label:'少乘了一次', context:'正确的式子是2.5(b＋4)，小明错写成了2.5b＋4。', prompt:'错写后的结果，比正确结果少多少？', type:'number', answer:6, unit:'', hints:['先展开正确式子：2.5×b＋2.5×4。两种写法中的2.5b是一样的。','只比较剩下的部分：正确的是10，错写的是4。'], explain:'正确式子＝2.5b＋10；错写式子＝2.5b＋4，相差10－4＝6。原卷的1.8(b＋2)与1.8b＋2应相差3.6－2＝1.6。', skill:'比较去括号前后，哪些项被乘到了'},
      {id:'subtract-whole', label:'减去的是一整份', context:'小明原有3a元，买书花了（a＋5）元，剩下的钱是3a－(a＋5)元。（a≥3）', prompt:'剩下的钱可以化简成哪个式子？', options:['2a＋5','4a－5','2a－5','2a'], answer:2, hints:['买书的钱包含a元和5元，两部分都要从3a中减去。','先减a，再减5：3a－a－5。'], wrong:['括号前是减号，5元也是花出去的钱，不能变成加5。','花掉a元应减a，不是加a。',null,'除了a元，还花了5元，不能漏掉。'], explain:'3a－(a＋5)＝3a－a－5＝2a－5。用a＝10检查：30－15＝15，2×10－5＝15。', skill:'减去一个和时，不漏减其中的项'},
      {id:'sum-product', label:'加法与乘法不同', context:'只看括号里的运算：20×(5＋b)和20×(5×b)。', prompt:'它们分别可以写成什么？', options:['100＋b；100b','100＋20b；100b','100b；100＋20b','100＋20b；100＋b'], answer:1, hints:['第一个括号内是加法，20要分别乘5和b。第二个括号内都是乘法。','把b换成2：第一个是20×7＝140，第二个是20×10＝200。'], explain:'20×(5＋b)＝100＋20b；20×(5×b)＝100b。不能把括号中的乘法当成加法来分配。', skill:'区分乘法分配律与乘法连乘'}]
  },
  {
    id:'values', title:'字母式与代入', desc:'保留运算，再换成具体数字。', source:'填空5、7；计算1中的平方和字母式作为复核', certainty:'错题训练与基础复核', frame:'先看清乘方、乘法与加减，再代入。小数减法把小数点对齐。',
    tasks:[
      {id:'decimal-square', label:'小数的平方', context:'a＝0.4。a²表示两个a相乘。', prompt:'a²等于多少？', type:'number', answer:0.16, unit:'', hints:['把两个a都换成0.4：0.4×0.4。','先算4×4＝16，再检查两个因数一共有几位小数。'], explain:'a²＝0.4×0.4＝0.16。它不是2×0.4。用大小检查：0.4乘小于1的数，结果应小于0.4。', skill:'理解平方，并确定积的小数位数'},
      {id:'substitution', label:'先算平方再相减', context:'当m＝0.6，n＝1.5时，求4n－m²的值。', prompt:'4n－m²等于多少？', type:'number', answer:5.64, unit:'', hints:['分别算4×1.5和0.6×0.6，再相减。','4n＝6，m²＝0.36。把6写成6.00，按小数点对齐相减。'], explain:'4×1.5－0.6²＝6－0.36＝5.64。回到原卷：m＝0.8、n＝2.2时，应为8.8－0.64＝8.16。', skill:'按顺序代入，并正确进行小数减法'},
      {id:'letter-products', label:'字母之间是什么运算', context:'把2×m×n简写；把y－0.3y化简。', prompt:'哪一组写法都正确？', options:['2m＋n；0.7y','2mn；0.7y','2mn；0.3y','2m²；0.7y'], answer:1, hints:['乘号可以省略，但不能把相乘变成相加。y可以看成1y。','y－0.3y，就是1份y减去0.3份y，还剩0.7份y。'], explain:'2×m×n＝2mn；y－0.3y＝(1－0.3)y＝0.7y。m和n是不同字母，不能写成m²。', skill:'区分字母连乘与同类项相加减'}]
  },
  {
    id:'representations', title:'读图与读文字', desc:'每个量都要找到自己的位置。', source:'选择4：与y＝2x＋2相符的情境', certainty:'错题训练', frame:'分别说清x、y代表什么；写出数量关系后，再核对式子。',
    tasks:[
      {id:'rope-whole', label:'原长还是用去的长度', context:'一根绳子原长y米，每次剪去x米，剪了2次以后，还剩2米。', prompt:'哪一个式子能表示原长y？', options:['y＝2x－2','y＝x＋4','y＝2x＋2','y＝2(x＋2)'], answer:2, hints:['绳子原长＝已经剪去的长度＋剩下的长度。','剪了两次，每次x米，一共剪去2x米；还要把剩下的2米算进去。'], explain:'y＝x＋x＋2＝2x＋2。这里的y是原长，不能把剩下的2米再减掉。', skill:'根据字母的含义区分整体与部分'},
      {id:'triangle-perimeter', label:'同一个式子，换一种图形', context:'一个等腰三角形，两条相等的腰各长x厘米，底边长2厘米（x＞1）。周长记作y厘米。', diagram:'<svg class="diagram worksheet" viewBox="0 0 440 180" role="img" aria-label="等腰三角形，两腰各x厘米，底边2厘米"><path d="M220 22L135 145H305Z" fill="#e9f0e8" stroke="#286650" stroke-width="2"/><g font-size="17" fill="#233d38" text-anchor="middle"><text x="155" y="78">x</text><text x="285" y="78">x</text><text x="220" y="172">2厘米</text></g></svg>', prompt:'周长y应该怎样表示？', options:['y＝3x','y＝x＋2','y＝2x－2','y＝2x＋2'], answer:3, hints:['周长要把三条边都加起来。','两条腰是x＋x，底边还要加2。'], explain:'y＝x＋x＋2＝2x＋2。这个式子也能表示上一题的绳子原长，同一个数量关系可以出现在不同情境中。', skill:'把图形中的每一部分对应到式子'}]
  },
  {
    id:'geometry', title:'边长与面积', desc:'先找到边，再使用面积公式。', source:'填空12：四个长方形围出的空白面积', certainty:'错题训练', frame:'先找到正方形的边长，再用“边长×边长”。用一个具体数检查。',
    tasks:[
      {id:'hole-side', label:'空白边长有多长', context:'四张长3厘米、宽x厘米的纸条围成下图（0＜x＜3）。观察中间的空白正方形。', diagram:'<svg class="diagram worksheet" viewBox="0 0 440 260" role="img" aria-label="四张3厘米乘x厘米的纸条首尾相接，外正方形边长3加x，中间空白边长3减x"><g stroke="#286650" stroke-width="1.5"><rect x="105" y="22" width="168" height="42" fill="#dee9d8"/><rect x="273" y="22" width="42" height="168" fill="#c3d9bf"/><rect x="147" y="190" width="168" height="42" fill="#dee9d8"/><rect x="105" y="64" width="42" height="168" fill="#c3d9bf"/><rect x="147" y="64" width="126" height="126" fill="#fffefa" stroke-dasharray="5 3"/></g><g font-size="16" fill="#233d38" text-anchor="middle"><text x="190" y="15">3厘米</text><text x="338" y="48">x厘米</text><text x="209" y="131">空白</text><text x="210" y="254">纸条位置示意，不按比例</text></g></svg>', prompt:'中间空白正方形的边长是多少厘米？', options:['3＋x','3－x','x','3'], answer:1, hints:['顺着一张长3厘米的纸条看，其中有一段x厘米被旁边纸条的宽占据了。','假设纸条宽1厘米，3厘米扣掉1厘米，中间还剩2厘米。'], explain:'空白边长是3－x厘米。外边长是3＋x厘米；外面的边和中间的边要分别看。', skill:'区分外边长与空白部分的边长'},
      {id:'hole-area', label:'边长找对，再算面积', context:'上一题中，空白正方形的边长为（3－x）厘米。', prompt:'空白部分的面积应该怎样表示？', options:['9＋x²','9－x²','(3－x)×(3－x)','4(3－x)'], answer:2, hints:['正方形面积＝边长×边长。把整个3－x当成一个边长。','取x＝1，空白边长2厘米，面积应为4平方厘米。逐个检查选项。'], wrong:['试试x＝1：这个式子得到10，但边长2的正方形面积只有4。','3²－x²表示两个正方形面积之差，不是边长3－x的正方形面积。',null,'边长乘4求的是周长，不是面积。'], explain:'面积＝(3－x)×(3－x)，也可写成(3－x)²。先不用展开公式。取x＝1检验：2×2＝4，与图意一致。', skill:'用完整的边长表达式求面积'}]
  },
  {
    id:'unknowns', title:'求未知数与检验', desc:'倒着找回来，再代回去看看。', source:'计算3两题；解决问题4的超载反求', certainty:'错题训练与规范复核', frame:'先写相等关系，再用相反的运算还原。求出的数必须代回原关系检验。',
    tasks:[
      {id:'unknown-add', label:'先减，再除', context:'已知b＝2a＋37，且b＝53。', prompt:'a等于多少？', type:'number', answer:8, unit:'', hints:['代入b＝53，得到2a＋37＝53。先去掉加上的37。','2a＝53－37＝16，再把16平均分成2份。'], explain:'2a＝16，所以a＝8。检验：2×8＋37＝53。最后要明确写出所求字母a的值。', skill:'解出未知数，并把最终结论写完整'},
      {id:'unknown-divide', label:'除法关系怎样还原', context:'已知y＝x÷15，且y＝2.4。', prompt:'x等于多少？', type:'number', answer:36, unit:'', hints:['x被平均分成15份，每份2.4。还原x需要什么运算？','x＝2.4×15。可以先算2.4×10，再加2.4×5。'], explain:'x＝2.4×15＝36。检验：36÷15＝2.4，符合原等式。不能再把2.4除以15。', skill:'用乘法还原被除数'},
      {id:'truck', label:'卸下以后才能装下', context:'8箱货物，每箱重y千克。货车最多装500千克，现在需要卸下100千克，剩下的恰好是500千克。', prompt:'每箱货物重多少千克？', type:'number', answer:75, unit:'千克', hints:['原来总重＝车上留下的500千克＋卸下的100千克。','先算8箱一共600千克，再除以8。'], explain:'8y－100＝500，也就是8y＝600，y＝75。检验：8×75－100＝500。原卷也可以写成8y－500＝100。', skill:'分清原总量、卸下量与剩余量'}]
  },
  {
    id:'applications', title:'把应用题答完整', desc:'式子、数值、单位，一起检查。', source:'解决问题1的式子意义、2的相遇、3的购票计算', certainty:'错题训练与作答复核', frame:'先说式子求的是什么量，再代入计算，最后检查单位和答语。',
    tasks:[
      {id:'expression-meaning', label:'算出来的是什么量', context:'一条1500米长的水渠，两队共同维修。甲队每天修a米，乙队每天修b米，均保持每天的维修量不变。', prompt:'1500÷(a＋b)表示什么？', options:['两队每天共修多少米','两队合修完成这条水渠需要多少天','甲队单独完成需要多少天','两队已经修了多少米'], answer:1, hints:['a＋b的单位是米/天。用全部长度除以每天修的长度，得到什么？','例如每天共修100米，1500÷100＝15，得到的是天数。'], explain:'它表示两队合修完成整条水渠需要的天数。不能只写“需要多少”，要说清是完成什么、多少天。', skill:'用完整语言解释式子的实际意义'},
      {id:'meeting-equation', label:'两船一起走过的路', context:'两船从相距s千米的两个港口同时相向出发，一船每小时行a千米，另一船每小时行38千米，t小时后相遇。', prompt:'两港口的距离s怎样表示？', options:['s＝(a－38)t','s＝a＋38t','s＝(a＋38)t','s＝(a＋38)÷t'], answer:2, hints:['每小时两船一共走过a＋38千米。','一小时走过的总路程，再乘一起行驶的小时数t。'], explain:'s＝at＋38t＝(a＋38)t。两船相向而行，路程相加；乘t时，两船的速度都需要乘上时间。', skill:'用速度和与时间表示相遇路程'},
      {id:'meeting-value', label:'列式以后，稳稳计算', context:'沿用两船相遇的关系s＝(a＋38)t。当a＝46、t＝1.5时。', prompt:'两港口相距多少千米？', type:'number', answer:126, unit:'千米', hints:['先算括号：46＋38。','84×1.5可以算成84＋84的一半。'], explain:'s＝(46＋38)×1.5＝84×1.5＝126（千米）。检验：两船分别行69千米、57千米，合起来126千米。', skill:'把列式正确与代入计算正确分别检查'},
      {id:'tickets', label:'算式和答语要一致', context:'A区门票每张280元，B区每张180元。买6张A区票、12张B区票，总价是280×6＋180×12。', prompt:'一共需要多少元？', type:'number', answer:3840, unit:'元', hints:['先分别算两种票的钱：280×6，以及180×12。','1680＋2160。可以估一估：约1700＋2200，总价应接近3900元。'], explain:'280×6＋180×12＝1680＋2160＝3840（元）。最后答语也应写3840元，不能与算式结果不一致。', skill:'计算总价，并核对最后答语'}]
  },
  {
    id:'rates', title:'变化与分段收费', desc:'按哪一份变化，就先分清哪一份。', source:'解决问题5海拔温度、6阶梯电费', certainty:'错题训练；有修订的原答案需复核', frame:'先划分单位或区间，再分别计算；最后把需要合计的部分加起来。',
    tasks:[
      {id:'temperature', label:'每100米，不是每1米', context:'海平面气温24℃，海拔每升高100米，气温下降0.6℃。现在爬到海拔700米处。', prompt:'此时气温是多少摄氏度？', type:'number', answer:19.8, unit:'℃', hints:['700米里面有几个100米？每一个100米下降0.6℃。','一共下降7×0.6＝4.2℃，再从原来的24℃中减去。'], explain:'24－(700÷100)×0.6＝24－4.2＝19.8（℃）。用m表示海拔时，关系是f＝24－(m÷100)×0.6。', skill:'先换算变化单位，再根据升降确定加减'},
      {id:'electric-formula', label:'只有超出的部分涨价', context:'阶梯电价：前210千瓦时每千瓦时0.55元；超过210的部分，每千瓦时0.6元。本月用了n千瓦时，且n＞210。', prompt:'哪一个式子表示整月电费？', options:['0.6n','210×0.55＋n×0.6','210×0.55＋(n－210)×0.6','210×0.6＋(n－210)×0.55'], answer:2, hints:['先把n分成两部分：前210，以及超出的n－210。','前210单独按0.55元算；只让超过210的部分按0.6元算。'], wrong:['超过210以后，前210的单价仍然是0.55元，不能全部改成0.6元。','前210已经单独收费了，第二部分必须去掉它们，否则会重复计费。',null,'两个区间的单价放反了：前210用0.55，超出部分用0.6。'], explain:'总电费＝前210的电费＋超出部分的电费＝210×0.55＋(n－210)×0.6。若n≤210，则全部按0.55元收费，电费为0.55n。', skill:'分段计费时避免全量涨价或重复计算'},
      {id:'electric-value', label:'两部分都要付费', context:'沿用刚才的电价，本月用电400千瓦时。前210按0.55元，剩下190按0.6元。', prompt:'整月电费一共多少元？', type:'number', answer:229.5, unit:'元', hints:['分别算210×0.55和190×0.6，再相加。','两部分分别是115.5元和114元。'], explain:'210×0.55＋190×0.6＝115.5＋114＝229.5（元）。验算：全部按0.55元是220元；只让多出的190每千瓦时加0.05元，多9.5元，总计229.5元。', skill:'分别计算各段费用后再合计'}]
  }
];
const visualTasks = {
  'rope-whole':DIAGRAMS.rope,
  'hole-side':DIAGRAMS.paper,
  'hole-area':DIAGRAMS.paper,
  'electric-formula':DIAGRAMS.electric,
  'electric-value':DIAGRAMS.electric
};
for (const topic of TOPICS) {
  for (const task of topic.tasks) {
    if (visualTasks[task.id]) task.diagram = visualTasks[task.id];
    if (task.id === 'triangle-perimeter') Object.assign(task,{
      revision:2,
      label:'原卷四幅图：同一个数量关系',
      context:'下面是原卷选择题中的四个情境。分别观察：x和y在每个情境里表示什么？',
      frame:'每个情境分别列式，再核对是否都能写成y＝2x＋2。相同的式子可以表示不同情境。',
      diagram:ORIGINAL_SCENARIOS,
      prompt:'哪些情境中，x和y的关系可以用y＝2x＋2表示？',
      options:['①③④','①②③','①②④','①②③④'],
      answer:3,
      hints:['逐个看：①周长要加哪些边？②一共用去多少？③下面线段相当于几段x再加2？④原绳长包括绕桶用去的长度和剩下的长度。','①x＋x＋2；②2x＋2；③下面包含两段与上面x一样长的线段，再加2；④原长是2x＋2。'],
      wrong:['②也符合：用了两次x米，又用了2米，一共短了2x＋2米。','④也符合：原绳长＝绕两圈用去的2x米＋剩下的2米。','③也符合：下面线段包含两段x和最后的2，总长y＝2x＋2。'],
      explain:'①周长：y＝x＋x＋2。②共用去：y＝2x＋2。③下面总长：y＝x＋x＋2。④原绳长：y＝2x＋2。因此四个情境都符合，选D。分别代入一个合适的x，都可以检查各部分是否与总量相符。',
      skill:'分别读懂四种图文中的数量关系，不漏掉符合条件的情境'
    });
  }
}
const TASKS = TOPICS.flatMap(topic => topic.tasks.map(task => ({...task,topicId:topic.id})));
const BANK_VERSION = 'exam-2026-11-18-v1';
