import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const[E0,E1,E2,E3,E4,E5,E6]=['#DIV/0!','#VALUE!','#REF!','#NAME?','#N/A','#NUM!','#CIRC!'].map(e=>({e}));
const isE=v=>v?.e;
const fin=x=>isFinite(x)?x:E5;
const ser=(y,m,d)=>Date.UTC(y,m-1,d)/864e5+25569;
const dc=s=>new Date((s-25569)*864e5).toISOString().slice(0,10).split('-').map(Number);
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const NR=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const N=v=>typeof v==='number'?v:v===null?0:isE(v)?v:typeof v==='boolean'?+v:(m=>m?(m[2]?+m[1]/100:+m[1]):E1)(NR.exec(v));
const T=v=>typeof v==='string'?v:v===null?'':isE(v)?v:typeof v==='boolean'?(v?'TRUE':'FALSE'):''+ +v.toPrecision(15);
const L=v=>typeof v==='boolean'?v:isE(v)?v:v===null?false:typeof v==='number'?v!==0:(u=>u==='TRUE'?true:u==='FALSE'?false:E1)(v.toUpperCase());
const R=v=>typeof v==='number'?0:typeof v==='string'?1:2;
const C=(a,b)=>{a=a===null?[0,'',false][R(b)]:a;b=b===null?[0,'',false][R(a)]:b;const x=R(a),y=R(b);if(x!==y)return x<y?-1:1;if(x===1)a=a.toLowerCase(),b=b.toLowerCase();return a<b?-1:a>b?1:0};
function parse(src){const ts=[];let m,i=0;TOK.lastIndex=0;while(TOK.lastIndex<src.length&&(m=TOK.exec(src)))ts.push([...m]);const op=v=>ts[i]?.[5]===v;const bin=(n,o)=>()=>{let a=n();while(ts[i]&&o.includes(ts[i][5]))a=['b',ts[i++][5],a,n()];return a};const prim=()=>{const t=ts[i++];if(t[1])return['l',+t[1]];if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];if(t[3]){const[p,q=p]=t[3].replaceAll('$','').split(':').map(at);return['g',[Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1])],p===q]}if(t[4]){const w=t[4].toUpperCase(),a=[];if(!op('('))return['l',w==='TRUE'?true:w==='FALSE'?false:E3];for(i++;!op(')');op(',')&&i++)a.push(cmp());i++;return['f',w,a]}const e=cmp();i++;return e};const un=()=>op('-')||op('+')?['n',ts[i++][5],un()]:prim();const pct=()=>{let a=un();for(;op('%');i++)a=['p',a];return a};const cmp=bin(bin(bin(bin(bin(pct,['^']),['*','/']),['+','-']),['&']),['=','<>','<','>','<=','>=']);return cmp()}
function workbook(text){const cells=new Map(),order=[],busy=[],cyc=new Set();for(const line of text.split('\n')){if(!line)continue;const[ref,s]=line.split('\t'),[c,r]=at(ref),x={};if(s[0]==='=')(x.ast=parse(s.slice(1))),order.push(ref);else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;cells.set(r*32+c,x)}
const get=(c,r)=>{const x=cells.get(r*32+c);if(!x)return null;if(cyc.has(x))return E6;if('v'in x)return x.v;const i=busy.indexOf(x);if(i>=0){for(let j=i;j<busy.length;)cyc.add(busy[j++]);return E6}busy.push(x);const v=ev(x.ast);busy.pop();x.v=cyc.has(x)?E6:v===null?0:v;return x.v};
const rect=n=>n&&n[0]==='g'?n[1]:null;
const all=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(get(c,r));return o};
const nums=a=>{const o=[];for(const n of a){const q=rect(n);if(q){for(const v of all(q)){if(isE(v))return v;if(typeof v==='number')o.push(v)}}else{const v=N(ev(n));if(isE(v))return v;o.push(v)}}return o};
const look=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x===null||isE(x)||R(x)!==R(v))continue;const o=C(x,v);if(t===0){if(o===0)return k}else if(t===1?o<=0:o>=0)f=k;else break}return f};
const pick=(q,r,c)=>r<1||c<1?E1:r>q[3]-q[1]+1||c>q[2]-q[0]+1?E2:get(q[0]+c-1,q[1]+r-1);
const sum=x=>x.reduce((s,y)=>s+y,0);
const ext=(x,hi)=>x.reduce((m,y)=>hi?y>m?y:m:y<m?y:m,x.length?x[0]:0);
const agg=(a,f)=>{const x=nums(a);return isE(x)?x:f(x)};
const Z=n=>{const v=N(ev(n));return isE(v)?v:Math.trunc(v)};
const side=(a,left)=>{const t=T(ev(a[0]));if(isE(t))return t;const n=a.length===2?Z(a[1]):1;if(isE(n))return n;if(n<0)return E1;return left?t.slice(0,n):n===0?'':t.slice(-n)};
const part=(a,k)=>{const n=Z(a[0]);if(isE(n))return n;return n<61||n>2958465?E5:dc(n)[k]};
const F={
SUM:a=>agg(a,x=>fin(sum(x))),
AVERAGE:a=>agg(a,x=>x.length?fin(sum(x)/x.length):E0),
MIN:a=>agg(a,x=>ext(x,0)),
MAX:a=>agg(a,x=>ext(x,1)),
COUNT:a=>{let n=0;for(const x of a){const q=rect(x);if(q){for(const v of all(q))if(typeof v==='number')n++;continue}const v=ev(x);if(typeof v==='number'||typeof v==='boolean'||(typeof v==='string'&&!isE(N(v))))n++}return n},
IF:a=>{const c=L(ev(a[0]));if(isE(c))return c;const x=ev(a[1]),y=a.length===3?ev(a[2]):false;return c?x:y},
VLOOKUP:a=>{const v=ev(a[0]);if(isE(v))return v;if(v===null)return E4;const q=rect(a[1]);if(!q)return E1;const c=Z(a[2]);if(isE(c))return c;const p=a.length===4?L(ev(a[3])):true;if(isE(p))return p;const k=look(v,all([q[0],q[1],q[0],q[3]]),p?1:0);return k<0?E4:pick(q,k+1,c)},
INDEX:a=>{const q=rect(a[0]);if(!q)return E1;let r=Z(a[1]);if(isE(r))return r;let c=1;if(a.length===3){c=Z(a[2]);if(isE(c))return c}else if(q[1]===q[3]&&q[2]>q[0]){c=r;r=1}return pick(q,r,c)},
MATCH:a=>{const v=ev(a[0]);if(isE(v))return v;if(v===null)return E4;const q=rect(a[1]);if(!q)return E1;let t=1;if(a.length===3){t=Z(a[2]);if(isE(t))return t;t=Math.sign(t)}if(q[1]!==q[3]&&q[0]!==q[2])return E4;const k=look(v,all(q),t);return k<0?E4:k+1},
CONCAT:a=>{let s='';for(const n of a)for(const v of rect(n)?all(rect(n)):[ev(n)]){const t=T(v);if(isE(t))return t;s+=t}return s},
LEFT:a=>side(a,1),
RIGHT:a=>side(a,0),
LEN:a=>{const t=T(ev(a[0]));return isE(t)?t:t.length},
DATE:a=>{const p=[];for(const n of a){const v=Z(n);if(isE(v))return v;p.push(v)}if(p.length!==3)return E1;if(p[0]<1900||p[0]>9999)return E5;const s=ser(p[0],p[1],p[2]);return s<61||s>2958465?E5:s},
YEAR:a=>part(a,0),
MONTH:a=>part(a,1),
DAY:a=>part(a,2)};
const num2=(a,b,f)=>{const x=N(a);if(isE(x))return x;const y=N(b);if(isE(y))return y;return f(x,y)};
const B={'+':(a,b)=>num2(a,b,(x,y)=>fin(x+y)),'-':(a,b)=>num2(a,b,(x,y)=>fin(x-y)),'*':(a,b)=>num2(a,b,(x,y)=>fin(x*y)),'/':(a,b)=>num2(a,b,(x,y)=>y===0?E0:fin(x/y)),'^':(a,b)=>num2(a,b,(x,y)=>{if(x===0&&y===0)return E5;if(x===0&&y<0)return E0;const p=x**y;return p!==p?E5:fin(p)}),'&':(a,b)=>T(a)+T(b),'=':(a,b)=>C(a,b)===0,'<>':(a,b)=>C(a,b)!==0,'<':(a,b)=>C(a,b)<0,'>':(a,b)=>C(a,b)>0,'<=':(a,b)=>C(a,b)<=0,'>=':(a,b)=>C(a,b)>=0};
function ev(n){if(!n)return E1;const[k,a,b,c]=n;if(k==='l')return a;if(k==='g')return b?get(a[0],a[1]):E1;if(k==='n'){const v=ev(b);if(isE(v))return v;if(a==='+')return v;const x=N(v);return isE(x)?x:-x}if(k==='p'){const x=N(ev(a));return isE(x)?x:x/100}if(k==='f')return Object.hasOwn(F,a)?F[a](b):E3;const x=ev(b),y=ev(c);if(isE(x))return x;if(isE(y))return y;return B[a](x,y)}
const fmt=v=>isE(v)?v.e:typeof v==='boolean'?(v?'TRUE':'FALSE'):typeof v==='string'?JSON.stringify(v):''+(v||0);
return order.map(ref=>`${ref}\t${fmt(get(at(ref)[0],at(ref)[1]))}\n`).join('')}
for(const id of readdirSync(I).sort()){mkdirSync(O+'/'+id,{recursive:true});writeFileSync(O+'/'+id+'/values.txt',workbook(readFileSync(I+'/'+id+'/workbook.txt','utf8')))}
