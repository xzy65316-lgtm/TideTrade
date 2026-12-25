import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync, existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
import {makePlan,practice} from '../lib/coach.js';
const get=(p)=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const data=JSON.parse(get('lib/course.json'));
const window={COURSE:data};
const sandbox={window, console};
const context=vm.createContext(sandbox);
vm.runInContext(get('pages/course.js'),context);
vm.runInContext(get('pages/side-deals.js'),context);
vm.runInContext(get('pages/missions.js'),context);
const publicGame=get('pages/game.js');
const needle='window.HuiluGame = { mount };';
assert.ok(publicGame.includes(needle));
vm.runInContext(publicGame.replace(needle,'window.HuiluGame = { mount, createRun, quote, orderTerms, closeBooks, orders };'),context);
const game=window.HuiluGame;
test('public course completeness, no source photos, and identity between plugin and browser',()=>{
 assert.equal(data.lessons.length,12);
 assert.equal(data.lessons.reduce((n,x)=>n+x.questions.length,0),45);
 assert.equal(data.photos.length,0);
 assert.ok(data.lessons.every(l=>l.sources.length===0));
 assert.deepEqual(JSON.parse(JSON.stringify(window.COURSE)),data);
 for(const l of data.lessons) for(const q of l.questions) assert.ok(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<q.options.length);
 assert.equal(window.HuiluMissions.tasks.length+window.HuiluMissions.supplements.length,27);
});
test('all local page references are present, no network/credential dependencies in page scripts',()=>{
 const html=get('pages/index.html');
 for(const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) if(!m[1].startsWith('#')) assert.ok(existsSync(new URL('../pages/'+m[1],import.meta.url)),m[1]);
 for(const rel of ['app','coach','course','game','side-deals','missions']){
  const code=get('pages/'+rel+'.js');
  assert.ok(!/(fetch\s*\(|XMLHttpRequest|new WebSocket\(|Bearer |sk-proj-|ghp_|github_pat_|\/Users\/|wxid_)/.test(code),rel);
 }
 assert.ok(!html.includes('sound.js'));
 assert.ok(!existsSync(new URL('../pages/audio',import.meta.url)));
});
test('day one ceramic export: loss unhedged, gain full forward, exact difference',()=>{
 const a=game.createRun();
 const b=game.createRun();
 for(const run of [a,b]){
  run.order=game.orderTerms(game.orders[0],run.mid,450,'固定演示');
  run.cash-=run.order.upfront;
  assert.equal(run.order.upfront,466200);
 }
 b.hedge={kind:'forward',amount:720,strike:705,premium:0};
 const u=game.closeBooks(a),h=game.closeBooks(b);
 assert.equal(u.opening.bid,708);assert.equal(u.closing.bid,655);
 assert.equal(u.equity-1020000,-16600);
 assert.equal(h.equity-1020000,19400);
 assert.equal(h.equity-u.equity,36000);
 assert.equal(a.phase,'settled');assert.equal(a.history.length,1);
});
test('hedging option keeps premium as cost; import covered amount and cash remain coherent',()=>{
 const r=game.createRun();
 r.order=game.orderTerms(game.orders[0],r.mid,450,'演示');r.cash-=r.order.upfront;
 r.hedge={kind:'option',amount:720,strike:705,premium:2500};r.cash-=2500;
 const res=game.closeBooks(r);assert.equal(res.equity-1020000,19400-2500);
 const i=game.createRun();i.order=game.orderTerms(game.orders[2],i.mid,550,'演示');i.cash-=i.order.upfront;
 i.hedge={kind:'forward',amount:850,strike:715,premium:0};
 const ir=game.closeBooks(i);assert.ok(Number.isSafeInteger(ir.equity));assert.equal(i.usd,0);
});
test('all seven simulated side-deals resolve to finite integer cents',()=>{
 const run=game.createRun();const open=game.quote(710,4),close=game.quote(662,6);
 for(let d=1;d<=7;d++){
  run.day=d;
  const offer=window.TideDeals.offer(run,open);
  assert.ok(offer&&offer.choices.length>=2);
  for(const choice of offer.choices){
   const result=window.TideDeals.resolve(d,choice.id,open,close,{delay:false});
   assert.ok(Number.isSafeInteger(result.delta),choice.id);
  }
 }
});
test('Harness core: wrong-index priority; question before answer; malformed inputs rejected',()=>{
 const result=makePlan(data,{wrong:'[{"lessonId":"currency-options","questionIndex":1}]',start:10});
 assert.match(result,/专题 9/);assert.match(result,/第 2 题/);
 assert.throws(()=>makePlan(data,{wrong:'not-json'}));
 const prompt=practice(data,{lesson:9,question:2});assert.match(prompt,/请给出选项/);assert.ok(!prompt.includes('答对了'));
 const reply=practice(data,{lesson:9,question:2,choice:String.fromCharCode(65+data.lessons[8].questions[1].answer)});
 assert.match(reply,/答对了/);assert.throws(()=>practice(data,{lesson:999}));
});
