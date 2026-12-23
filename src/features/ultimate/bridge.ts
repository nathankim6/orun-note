/**
 * Script injected into the orunvoca page before its own scripts on every document load.
 *
 * orunvoca keeps the student login in sessionStorage (`orunAccessSession` token + `vocaStudent` profile),
 * which a web view loses when the app closes. This script:
 *  1. mirrors those two keys into localStorage under one key tagged with this app's account, and restores
 *     them into sessionStorage on the next launch (orunvoca's AuthProvider re-validates the token with
 *     `restore_student`; an invalid token is cleared by the site and the mirror follows);
 *  2. drops the mirror when another account of this app opens it (shared tablet);
 *  3. after a fresh login (orunvoca sends students to /home) jumps once to the page that was asked for;
 *  4. posts { path, loggedIn, name, level } to the app so it can open the e-book at the right level.
 *
 * Nothing is sent anywhere else; the token never leaves the orunvoca origin's storage.
 */
export const MIRROR_KEY = 'orunNote.vocaSession';
export const WANT_KEY = 'orunNote.want';

export type BridgeMessage = { t: 'ult'; path: string; loggedIn: boolean; name: string | null; level: number | null };

export function buildBridgeScript(target: string, account: string): string {
  const targetPath = target.split('?')[0];
  return `(function(){try{
var T=${JSON.stringify(target)},TP=${JSON.stringify(targetPath)},U=${JSON.stringify(account)},M=${JSON.stringify(MIRROR_KEY)},W=${JSON.stringify(WANT_KEY)};
var ss=window.sessionStorage,ls=window.localStorage;
var saved=null;try{saved=JSON.parse(ls.getItem(M)||'null')}catch(e){}
if(saved&&saved.user!==U){ls.removeItem(M);saved=null;}
if(!ss.getItem('orunAccessSession')&&saved&&saved.session&&saved.student){ss.setItem('orunAccessSession',saved.session);ss.setItem('vocaStudent',saved.student);}
if(!ss.getItem('vocaStudent')&&location.pathname===TP){ss.setItem(W,T);}
var last='';
function post(o){try{if(window.ReactNativeWebView)window.ReactNativeWebView.postMessage(JSON.stringify(o));}catch(e){}}
function tick(){try{
var s=ss.getItem('orunAccessSession'),st=ss.getItem('vocaStudent');
if(s&&st){ls.setItem(M,JSON.stringify({user:U,session:s,student:st}));}else if(!s&&ls.getItem(M)){ls.removeItem(M);}
var want=ss.getItem(W),p=location.pathname;
if(st&&want&&(p==='/home'||p==='/')){ss.removeItem(W);location.replace(want);return;}
var lv=null,m=p.match(/^\\/ultimate\\/book\\/(\\d+)/);
if(m){lv=+m[1];}else if(p.indexOf('/ultimate')===0||p==='/home'){var im=document.querySelector('img[src*="/ultimate/p"]');var mm=im&&(im.getAttribute('src')||'').match(/\\/ultimate\\/p(\\d)\\.webp/);if(mm)lv=+mm[1];}
var name=null;try{name=st?(JSON.parse(st).student_name||null):null}catch(e){}
var msg={t:'ult',path:p,loggedIn:!!st,name:name,level:lv};var k=JSON.stringify(msg);
if(k!==last){last=k;post(msg);}
}catch(e){}}
tick();setInterval(tick,700);
}catch(e){}})();true;`;
}

export function parseBridgeMessage(raw: string): BridgeMessage | null {
  try {
    const m = JSON.parse(raw);
    if (!m || m.t !== 'ult' || typeof m.path !== 'string') return null;
    const level = typeof m.level === 'number' && m.level >= 1 && m.level <= 7 ? m.level : null;
    return { t: 'ult', path: m.path, loggedIn: !!m.loggedIn, name: typeof m.name === 'string' ? m.name.slice(0, 40) : null, level };
  } catch { return null; }
}
