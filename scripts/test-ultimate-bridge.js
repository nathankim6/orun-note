// 옳은보카 얼티밋: the script injected into orunvoca keeps the student login across app launches,
// drops it for another app account, jumps to the asked page after login, and reports the level.
const fs=require('fs'),vm=require('vm'),ts=require('typescript'),assert=require('node:assert/strict');
function load(file){const exports={};vm.runInNewContext(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports,require});return exports;}
const {buildBridgeScript,parseBridgeMessage,MIRROR_KEY,WANT_KEY}=load('src/features/ultimate/bridge.ts');
const cfg=load('src/features/ultimate/config.ts');

class Store{constructor(o={}){this.m=new Map(Object.entries(o))}getItem(k){return this.m.has(k)?this.m.get(k):null}setItem(k,v){this.m.set(k,String(v))}removeItem(k){this.m.delete(k)}}
function page({path,ss=new Store(),ls=new Store(),target='/ultimate',account='s:1',img=null}){
  const posts=[],timers=[],replaced=[];
  const location={pathname:path,replace:(u)=>replaced.push(u)};
  const ctx={window:null,location,document:{querySelector:(q)=>img&&q.includes('/ultimate/p')?{getAttribute:()=>img}:null},setInterval:(fn)=>timers.push(fn),JSON};
  ctx.window={sessionStorage:ss,localStorage:ls,ReactNativeWebView:{postMessage:(s)=>posts.push(JSON.parse(s))}};
  vm.runInNewContext(buildBridgeScript(target,account),ctx);
  return {ss,ls,posts,replaced,location,tick:()=>timers.forEach((f)=>f())};
}
const student=JSON.stringify({student_id:'v1',student_name:'김학생',class_name:'A'});
const session=JSON.stringify({token:'t'});

// 1) Logged in → mirrored to localStorage, tagged with the app account; reports name.
let p=page({path:'/ultimate',ss:new Store({orunAccessSession:session,vocaStudent:student}),img:'/ultimate/p3.webp'});
const mirror=JSON.parse(p.ls.getItem(MIRROR_KEY));assert.equal(mirror.user,'s:1');assert.equal(mirror.session,session);assert.equal(mirror.student,student);
assert.deepEqual(p.posts.at(-1),{t:'ult',path:'/ultimate',loggedIn:true,name:'김학생',level:3});

// 2) Next launch: sessionStorage empty → restored before the site runs.
p=page({path:'/ultimate/test',target:'/ultimate/test',ls:p.ls});
assert.equal(p.ss.getItem('orunAccessSession'),session);assert.equal(p.ss.getItem('vocaStudent'),student);assert.equal(p.ss.getItem(WANT_KEY),null);

// 3) Another app account on the same tablet: mirror dropped, not restored; target remembered.
p=page({path:'/ultimate/test',target:'/ultimate/test',account:'s:2',ls:p.ls});
assert.equal(p.ls.getItem(MIRROR_KEY),null);assert.equal(p.ss.getItem('vocaStudent'),null);assert.equal(p.ss.getItem(WANT_KEY),'/ultimate/test');

// 4) Student logs in inside the page → site goes to /home → script jumps once to the target.
p.ss.setItem('orunAccessSession',session);p.ss.setItem('vocaStudent',student);p.location.pathname='/home';p.tick();
assert.deepEqual(p.replaced,['/ultimate/test']);assert.equal(p.ss.getItem(WANT_KEY),null);
p.tick();assert.equal(p.replaced.length,1);
assert.equal(JSON.parse(p.ls.getItem(MIRROR_KEY)).user,'s:2');

// 5) Logout (site clears sessionStorage) → mirror removed.
p.ss.removeItem('orunAccessSession');p.ss.removeItem('vocaStudent');p.tick();assert.equal(p.ls.getItem(MIRROR_KEY),null);
assert.equal(p.posts.at(-1).loggedIn,false);

// 6) Level from the e-book path.
p=page({path:'/ultimate/book/5',ss:new Store({orunAccessSession:session,vocaStudent:student})});assert.equal(p.posts.at(-1).level,5);

// parse guards
assert.equal(parseBridgeMessage('nope'),null);assert.equal(parseBridgeMessage('{"t":"x"}'),null);
assert.equal(parseBridgeMessage(JSON.stringify({t:'ult',path:'/',loggedIn:1,level:9})).level,null);

// config
assert.equal(cfg.ultimatePath('practice',3),'/ultimate');assert.equal(cfg.ultimatePath('test',null),'/ultimate/test');
assert.equal(cfg.ultimatePath('book',4),'/ultimate/book/4');assert.equal(cfg.ultimatePath('book',null),'/ultimate');
assert(cfg.ULTIMATE_ALLOWED.test(cfg.ULTIMATE_BASE_URL+'/ultimate'));assert(cfg.ULTIMATE_ALLOWED.test('https://orunvoca.co.kr/ultimate/test'));
assert(cfg.ULTIMATE_ALLOWED.test('https://jpanpwbdlhsxnyaldddm.supabase.co/rest/v1/'));
assert(!cfg.ULTIMATE_ALLOWED.test('https://orunvoca.co.kr.evil.test/'));assert(!cfg.ULTIMATE_ALLOWED.test('https://evil.test/?orunvoca.co.kr'));
assert(!cfg.showsUltimate(null));assert(cfg.showsUltimate('student'));assert(cfg.showsUltimate('admin'));
console.log('ultimate bridge ok');
