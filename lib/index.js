import {defineTool} from '@deepseek-ai/dsh-tools';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';
import {makePlan, practice} from './coach.js';
export const name='huilu';
export const inject=['tools'];
export function apply(ctx) {
  const data=JSON.parse(readFileSync(new URL('./course.json',import.meta.url),'utf8'));
  function add(name,description,parameters,execute){
    ctx.tools.register(defineTool({name,description,parameters,execute,
      output:{schema:{type:'string'},render:(_,text)=>[{type:'text',text}]}}));
  }
  add('huilu_plan','根据汇路错题索引安排国际金融一小时学习计划。只传 wrong 数组的 JSON 字符串，无需提供姓名或反馈。没有记录时从入门开始。',{
    wrong:{type:'string',description:'导出记录中 wrong 的 JSON 数组字符串，可选'},
    start:{type:'integer',description:'先安排错题专题，之后从指定专题开始挑选新课。专题序号从 1 开始，默认专题 1。'}
  },async a=>makePlan(data,a));
  add('huilu_quiz','按专题和题号进行国际金融口头复习。第一次不要传选项，等学生回答再传 choice 核对，针对错因引导复述。',{
    lesson:{type:'integer',required:true,description:'专题序号，从 1 开始'},
    question:{type:'integer',description:'题号，从 1 开始'},
    choice:{type:'string',description:'学员作答后才传，A、B、C 等'}
  },async a=>practice(data,a));
  add('huilu_open','显示《潮汐商会》七天外贸生存游戏和汇路复习台地址。仅用户明确要求打开时才传 launch=true。',{
    launch:{type:'boolean',description:'是否在本机打开随包附带的离线网页，默认否'}
  },async ({launch})=>{
    const url=new URL('../pages/index.html',import.meta.url);
    if(launch){
      const bin=process.platform==='darwin'?'open':process.platform==='win32'?'explorer.exe':'xdg-open';
      await new Promise((ok,fail)=>{
        const p=spawn(bin,[fileURLToPath(url)],{stdio:'ignore',shell:false});
        p.once('error',fail);p.once('close',code=>code===0?ok():fail(new Error('请手动打开 '+url.href)));
      });
    }
    return (launch?'已请求系统打开':'请在浏览器打开')+'「潮汐商会」 '+url.href+'。记录仅保存在当前浏览器。';
  });
}
