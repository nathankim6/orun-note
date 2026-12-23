// 옳은보카 얼티밋 in orunhomework: paths, allowed hosts, who sees the card, the shared homework login script,
// and push routing / re-register policy.
const fs=require('fs'),path=require('path'),vm=require('vm'),ts=require('typescript'),assert=require('node:assert/strict');
const ROOT=path.join(__dirname,'..');
function load(file,mods={}){const exports={};const req=(m)=>{if(mods[m])return mods[m];return require(m);};
  vm.runInNewContext(ts.transpileModule(fs.readFileSync(path.join(ROOT,file),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports,require:req});return exports;}
const login=load('src/features/homework/login.ts');
const cfg=load('src/features/ultimate/config.ts',{'@/features/homework/login':login});
const route=load('src/lib/pushRoute.ts');

// paths on orunhomework.com
assert.equal(cfg.ULTIMATE_BASE_URL,'https://orunhomework.com');
assert.equal(cfg.ultimatePath('practice',3),'/student/ultimate');assert.equal(cfg.ultimatePath('test',null),'/student/ultimate/test');
assert.equal(cfg.ultimatePath('book',4),'/student/ultimate/book/4');assert.equal(cfg.ultimatePath('book',null),'/student/ultimate');assert.equal(cfg.ultimatePath('book',9),'/student/ultimate');
assert.equal(cfg.ultimateUrl('/student/ultimate/test'),'https://orunhomework.com/student/ultimate/test');
assert(cfg.ULTIMATE_ALLOWED.test(cfg.ultimateUrl('/student/ultimate')));assert(cfg.ULTIMATE_ALLOWED.test('https://www.orunhomework.com/student'));
assert(cfg.ULTIMATE_ALLOWED.test('https://jpanpwbdlhsxnyaldddm.supabase.co/rest/v1/'));
assert(!cfg.ULTIMATE_ALLOWED.test('https://orunhomework.com.evil.test/'));assert(!cfg.ULTIMATE_ALLOWED.test('https://evil.test/?orunhomework.com'));
assert(!cfg.ULTIMATE_ALLOWED.test('https://orunvoca.co.kr/ultimate'));

// card: students only, hidden once the server says not enrolled, shown when unknown (offline/no cache)
assert(cfg.showsUltimate('student',true));assert(cfg.showsUltimate('student',null));assert(!cfg.showsUltimate('student',false));
assert(!cfg.showsUltimate('admin',true));assert(!cfg.showsUltimate(null,true));

// login script = the one the 홈워크 tab injects: writes the entry for this student, keeps it if already this student
const session={code:'AB12C',name:'김학생',isAdmin:false,role:'student',accessCodeId:'x'};
function run(script,store){const ls={m:new Map(Object.entries(store)),getItem(k){return this.m.has(k)?this.m.get(k):null},setItem(k,v){this.m.set(k,String(v))}};vm.runInNewContext(script,{localStorage:ls,JSON});return ls;}
let ls=run(login.homeworkLoginScript(session),{});assert.deepEqual(JSON.parse(ls.getItem('homework_auth_session')),session);
ls=run(login.homeworkLoginScript(session),{homework_auth_session:JSON.stringify({...session,name:'keep'})});assert.equal(JSON.parse(ls.getItem('homework_auth_session')).name,'keep');
ls=run(login.homeworkLoginScript(session),{homework_auth_session:JSON.stringify({code:'OTHER'})});assert.equal(JSON.parse(ls.getItem('homework_auth_session')).code,'AB12C');
assert.equal(login.homeworkLoginScript(null),'true;');
const hv=fs.readFileSync(path.join(ROOT,'src/features/homework/HomeworkView.tsx'),'utf8');assert(hv.includes('homeworkLoginScript(session)'));
const uv=fs.readFileSync(path.join(ROOT,'src/features/ultimate/UltimateView.tsx'),'utf8');assert(uv.includes('homeworkLoginScript(session)'));
assert(!fs.existsSync(path.join(ROOT,'src/features/ultimate/bridge.ts')));

// push: tap routing + re-register policy
assert.equal(route.routeForPushData({screen:'ultimate'}),'/ultimate');assert.equal(route.routeForPushData({screen:'ultimate',tab:'test'}),'/ultimate?tab=test');
assert.equal(route.routeForPushData({screen:'ultimate',tab:'x'}),'/ultimate');assert.equal(route.routeForPushData({screen:'other'}),null);assert.equal(route.routeForPushData(null),null);
const now=Date.now();assert(route.needsRegister(null,'a|t',now));assert(!route.needsRegister({key:'a|t',at:now-1000},'a|t',now));
assert(route.needsRegister({key:'b|t',at:now},'a|t',now));assert(route.needsRegister({key:'a|t',at:now-8*864e5},'a|t',now));

// native config: plugin present, EAS project id present (getExpoPushTokenAsync needs it)
const app=JSON.parse(fs.readFileSync(path.join(ROOT,'app.json'),'utf8')).expo;
assert(app.plugins.some((p)=>(Array.isArray(p)?p[0]:p)==='expo-notifications'));assert(/^[0-9a-f-]{36}$/.test(app.extra.eas.projectId));
assert(fs.existsSync(path.join(ROOT,'assets/notification-icon.png')));
console.log('ultimate ok');
