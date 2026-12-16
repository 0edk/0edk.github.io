const u=(m,kg,s,A,K,mol,cd)=>[m,kg,s,A,K,mol,cd];
const Z=u(0,0,0,0,0,0,0);
const UNITS={m:u(1,0,0,0,0,0,0),kg:u(0,1,0,0,0,0,0),g:u(0,1,0,0,0,0,0),s:u(0,0,1,0,0,0,0),A:u(0,0,0,1,0,0,0),K:u(0,0,0,0,1,0,0),mol:u(0,0,0,0,0,1,0),cd:u(0,0,0,0,0,0,1),
Hz:u(0,0,-1,0,0,0,0),N:u(1,1,-2,0,0,0,0),Pa:u(-1,1,-2,0,0,0,0),J:u(2,1,-2,0,0,0,0),W:u(2,1,-3,0,0,0,0),C:u(0,0,1,1,0,0,0),
V:u(2,1,-3,-1,0,0,0),F:u(-2,-1,4,2,0,0,0),S:u(-2,-1,3,2,0,0,0),Wb:u(2,1,-2,-1,0,0,0),T:u(0,1,-2,-1,0,0,0),H:u(2,1,-2,-2,0,0,0),rad:Z,sr:Z,"Ω":u(2,1,-3,-2,0,0,0)};
const NAMES=[["metre","m"],["meter","m"],["kelvin","K"],["kilogram","kg"],["gram","g"],["second","s"],["ampere","A"],["mole","mol"],["candela","cd"],
["hertz","Hz"],["newton","N"],["pascal","Pa"],["joule","J"],["watt","W"],["coulomb","C"],["volt","V"],["farad","F"],["siemens","S"],["weber","Wb"],["tesla","T"],["henry","H"],["radian","rad"],["steradian","sr"],["ohm","Ω"]];
function unitDim(n){
  if(UNITS[n])return UNITS[n];
  const l=n.toLowerCase();
  for(const [full,ab] of NAMES)if(full.startsWith(l))return UNITS[ab];
  return null;
}
function parseProduct(str){
  const re=/\s*(\*?)\s*([a-zA-Z]+)\s*(?:(\^)?\s*([2-9]))?/y;
  const d=Z.slice();let pos=0,first=true;
  while(true){
    re.lastIndex=pos;
    const m=re.exec(str);
    if(!m)break;
    if(first&&m[1])return null;
    if(m[3]&&!m[4])return null;
    const ud=unitDim(m[2]);
    if(!ud)return null;
    const p=m[4]?+m[4]:1;
    for(let i=0;i<7;i++)d[i]+=ud[i]*p;
    pos=re.lastIndex;first=false;
  }
  return d;
}
function parseUnits(s){
  const parts=s.split("/");
  if(parts.length>2)return null;
  const n=parseProduct(parts[0]);
  if(!n)return null;
  if(parts.length==1)return n;
  const d=parseProduct(parts[1]);
  if(!d)return null;
  return n.map((x,i)=>x-d[i]);
}
const V=[
["n","n",Z],["t","t",u(0,0,1,0,0,0,0)],["T","T",u(0,0,0,0,1,0,0)],["m","m",u(0,1,0,0,0,0,0)],
["v","v",u(1,0,-1,0,0,0,0)],["F","F",UNITS.N],["U","U",UNITS.J],["V","V",UNITS.V],
["q","q",UNITS.C],["I","I",UNITS.A],["f","f",UNITS.Hz],["ρ","ρ",u(-3,1,0,0,0,0,0)],["ω","ω",u(0,0,-1,0,0,0,0)],
["B⃗","B",UNITS.T],["J","J",u(-2,0,0,1,0,0,0)],["p","p",u(1,1,-1,0,0,0,0)],
["π","π",Z],["ℏ","ℏ",u(2,1,-1,0,0,0,0)],["h","h",u(2,1,-1,0,0,0,0)],["c","c",u(1,0,-1,0,0,0,0)],["k<sub>B</sub>","k_B",u(2,1,-2,0,-1,0,0)],
["N<sub>A</sub>","N_A",u(0,0,0,0,0,-1,0)],["G","G",u(3,-1,-2,0,0,0,0)],["q<sub>e</sub>","q_e",UNITS.C],
["ε<sub>0</sub>","eps0",u(-3,-1,4,2,0,0,0)],["μ<sub>0</sub>","mu0",u(1,1,-2,-2,0,0,0)],["α","alpha",Z]
];
const rnd=n=>Math.floor(Math.random()*n);
function gen(){
  let counts;
  do{counts=[0,0,0,0].map(()=>rnd(3));}while(counts[0]+counts[1]+counts[2]+counts[3]<3);
  const nonEmpty=[0,1,2,3].filter(i=>counts[i]>0);
  const aSlot=nonEmpty[rnd(nonEmpty.length)];
  const pool=V.slice();
  const slots=[[],[],[],[]];
  for(let i=0;i<4;i++){
    for(let j=0;j<counts[i];j++){
      const v=pool.splice(rnd(pool.length),1)[0];
      const r=Math.random();
      slots[i].push({v,p:r<.1?3:r<.3?2:1,A:false});
    }
  }
  const idx=rnd(slots[aSlot].length);
  slots[aSlot][idx]={v:null,p:1,A:true};
  const sign=[1,-1,-1,1];
  let S=Z.slice(),c=0;
  for(let i=0;i<4;i++)for(const f of slots[i]){
    if(f.A)c=sign[i];
    else for(let k=0;k<7;k++)S[k]+=sign[i]*f.p*f.v[2][k];
  }
  return {slots,dim:S.map(x=>-x*c+0)};
}
const fh=f=>f.A?"<var>A</var>":"<var>"+f.v[0]+"</var>"+(f.p>1?"<sup>"+f.p+"</sup>":"");
const sh=s=>s.map(fh).join(" ");
function side(n,d){
  const nh=n.length?sh(n):"1";
  if(!d.length)return nh;
  return '<span class="fr"><span>'+nh+'</span><span>'+sh(d)+'</span></span>';
}
const prob=gen();
document.getElementById("eq").innerHTML=side(prob.slots[0],prob.slots[1])+" = "+side(prob.slots[2],prob.slots[3]);
const inp=document.getElementById("in"),log=document.getElementById("log");
function submit(){
  const text=inp.value;
  if(!text.trim())return;
  const d=parseUnits(text);
  const ok=!!d&&d.every((x,i)=>x===prob.dim[i]);
  const li=document.createElement("li");
  li.textContent=(ok?"✓ ":"✗ ")+text;
  log.insertBefore(li,log.firstChild);
  inp.value="";inp.focus();
}
document.getElementById("go").onclick=submit;
inp.addEventListener("keydown",e=>{if(e.key==="Enter")submit();});

const BASE = ["m", "kg", "s", "A", "K", "mol", "cd"];
const same = (a, b) => a.every((x, i) => x === b[i]);

function unitText(d) {
  if (same(d, Z)) return "1";

  // One named unit with exactly this dimension (g duplicates kg; rad and sr are dimensionless)
  const single = Object.keys(UNITS).find(
    k => k !== "g" && k !== "rad" && k !== "sr" && same(UNITS[k], d)
  );
  if (single) return single;

  // Otherwise a product of base units, positive exponents over negative ones
  const part = sign => BASE
    .map((b, i) => {
      const e = d[i] * sign;
      return e > 0 ? b + (e > 1 ? "^" + e : "") : "";
    })
    .filter(Boolean)
    .join(" ");
  const num = part(1), den = part(-1);
  return num + (den ? " / " + den : "");
}

const tb = document.getElementById("varkey");
for (const [html, , d] of V) {
  const row = tb.insertRow();
  row.insertCell().innerHTML = "<var>" + html + "</var>";
  row.insertCell().textContent = unitText(d);
}
