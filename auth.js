const $a=id=>document.getElementById(id);
// Pure-JS SHA-256 fallback (used when crypto.subtle is unavailable, e.g. page opened over http)
function sha256js(s){const m=unescape(encodeURIComponent(s));const K=[];const H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
 for(let n=2,c=0;c<64;n++){let p=1;for(let d=2;d*d<=n;d++)if(n%d===0){p=0;break}if(p){K[c++]=(Math.pow(n,1/3)%1)*4294967296|0}}
 const w=[],l=m.length*8;let a=[];for(let i=0;i<m.length;i++)a[i>>2]|=m.charCodeAt(i)<<(24-(i%4)*8);
 a[l>>5]|=0x80<<(24-l%32);a[(((l+64)>>9)<<4)+15]=l;
 const R=(x,n)=>(x>>>n)|(x<<(32-n));
 for(let i=0;i<a.length;i+=16){const h=H.slice();let [A,B,C,D,E,F,G,Hh]=h;
  for(let j=0;j<64;j++){if(j<16)w[j]=a[i+j]|0;else{const s0=R(w[j-15],7)^R(w[j-15],18)^(w[j-15]>>>3),s1=R(w[j-2],17)^R(w[j-2],19)^(w[j-2]>>>10);w[j]=(w[j-16]+s0+w[j-7]+s1)|0}
   const S1=R(E,6)^R(E,11)^R(E,25),ch=(E&F)^(~E&G),t1=(Hh+S1+ch+K[j]+w[j])|0,S0=R(A,2)^R(A,13)^R(A,22),mj=(A&B)^(A&C)^(B&C),t2=(S0+mj)|0;
   Hh=G;G=F;F=E;E=(D+t1)|0;D=C;C=B;B=A;A=(t1+t2)|0}
  H[0]=(H[0]+A)|0;H[1]=(H[1]+B)|0;H[2]=(H[2]+C)|0;H[3]=(H[3]+D)|0;H[4]=(H[4]+E)|0;H[5]=(H[5]+F)|0;H[6]=(H[6]+G)|0;H[7]=(H[7]+Hh)|0}
 return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("")}
async function sha(t){if(globalThis.crypto&&crypto.subtle){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(t));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}return sha256js(t)}
const SK="qc_session";
const store={get(){try{return sessionStorage.getItem(SK)}catch(e){return null}},set(v){try{sessionStorage.setItem(SK,v)}catch(e){}},del(){try{sessionStorage.removeItem(SK)}catch(e){}}};
let fails=0,lockUntil=0;
const cfgOk=typeof AUTH_CONFIG!=="undefined";
function show(on){$a("login").classList.toggle("hid",on);$a("app").classList.toggle("hid",!on);$a("who").textContent=on&&cfgOk?AUTH_CONFIG.id:""}
async function tryLogin(){
 const msg=$a("lmsg");const now=Date.now();
 if(!cfgOk){msg.textContent="auth-config.js was not loaded. Make sure it is in the same folder as index.html.";return}
 if(now<lockUntil){msg.textContent="Too many attempts. Wait "+Math.ceil((lockUntil-now)/1000)+"s.";return}
 const id=$a("uid").value.trim().toLowerCase(),pw=$a("pwd").value.trim();
 let ok=false;try{ok=id===AUTH_CONFIG.id&&(await sha(AUTH_CONFIG.salt+":"+id+":"+pw))===AUTH_CONFIG.hash}catch(e){msg.textContent="Sign-in error: "+e.message;return}
 if(ok){fails=0;store.set(AUTH_CONFIG.hash.slice(0,16));$a("pwd").value="";msg.textContent="";show(true)}
 else{fails++;msg.textContent=id!==AUTH_CONFIG.id?"Unknown user ID.":"Incorrect password.";if(fails>=5){lockUntil=Date.now()+60000;fails=0}}
}
$a("lbtn").onclick=tryLogin;$a("pwd").onkeydown=e=>{if(e.key==="Enter")tryLogin()};$a("uid").onkeydown=e=>{if(e.key==="Enter")$a("pwd").focus()};
$a("showpw").onchange=e=>{$a("pwd").type=e.target.checked?"text":"password"};
$a("logout").onclick=()=>{store.del();show(false)};
if(!cfgOk)$a("lmsg").textContent="auth-config.js was not loaded. Make sure it is in the same folder as index.html.";
show(cfgOk&&store.get()===AUTH_CONFIG.hash.slice(0,16));
