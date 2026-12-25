export function makePlan({lessons},{wrong='[]',start=1}={}){
  if(!Number.isInteger(start)||start<1||start>lessons.length)throw Error('起点须为 1 到 '+lessons.length+' 的整数');
  if(typeof wrong!=='string'||wrong.length>100000)throw Error('请只提供 wrong 数组的 JSON 文本');
  let rows;
  try{rows=JSON.parse(wrong)}catch{throw Error('错题索引不是有效的 JSON')}
  if(!Array.isArray(rows)) rows=rows?.wrong;
  if(!Array.isArray(rows))throw Error('缺少 wrong 数组');
  const missed=new Map();
  for(const row of rows){
    const i=lessons.findIndex(l=>l.id===row?.lessonId),j=row?.questionIndex;
    if(i<0||!Number.isInteger(j)||!lessons[i].questions[j])throw Error('有题号和当前题库不匹配，请核对版本');
    if(!missed.has(i))missed.set(i,new Set());
    missed.get(i).add(j+1);
  }
  const order=[...missed.keys()].sort((a,b)=>missed.get(b).size-missed.get(a).size||a-b);
  for(let i=start-1;i<lessons.length;i++)if(!missed.has(i))order.push(i);
  const focus=order.slice(0,2);
  const lines=['今天 60 分钟 · '+(missed.size?'先补错题，按未解决题数排序':'未提供待复练题，从所选起点学习'),
    '0–5 分钟｜合上教材，用自己的话说说今天要解决的问题。'];
  focus.forEach((i,k)=>{
    const l=lessons[i];
    lines.push((focus.length===1?'5–45':k?'25–45':'5–25')+' 分钟｜专题 '+(i+1)+' '+l.title+'。'+l.scene,
      missed.has(i)?'先盲答第 '+[...missed.get(i)].join('、')+' 题，再看例子解释错因。':'先用白话复述概念，再独立做题。');
  });
  lines.push('45–55 分钟｜换一组数字或反过来问，写出理由。','55–60 分钟｜不看提示画出两个概念的关系，记录明天要重做的题。');
  if(missed.size>2)lines.push('下一轮复练：'+order.slice(2,missed.size).map(i=>lessons[i].title).join('、'));
  return lines.join('\n');
}
export function practice({lessons},{lesson,question=1,choice}){
  const l=lessons[lesson-1], q=l?.questions[question-1];
  if(!Number.isInteger(lesson)||!Number.isInteger(question)||!q)throw Error('请检查专题和题号，从 1 开始');
  const letter=i=>String.fromCharCode(65+i);
  if(choice===undefined)return [l.title,q.q,...q.options.map((v,i)=>letter(i)+'  '+v),'请给出选项并说一句理由。'].join('\n');
  const c=String(choice).trim().toUpperCase();
  if(!q.options.some((_,i)=>letter(i)===c))throw Error('请输入本题的选项字母');
  return (c===letter(q.answer)?'答对了。':'再想一步。正确选项是 '+letter(q.answer)+'。')+q.why+'\n合上解析，试着用自己的话讲给同学听。';
}
