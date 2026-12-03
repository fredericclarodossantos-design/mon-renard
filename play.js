(()=>{
const NS="http://www.w3.org/2000/svg";
const el=(t,a={},p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);p&&p.appendChild(e);return e};
const h=(t,c,x,p)=>{const e=document.createElement(t);e.className=c;e.textContent=x;p&&p.appendChild(e);return e};
const pt=(svg,e)=>new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
const btn=(x,p,f)=>{const b=h("button","",x,p);b.type="button";b.onclick=f;return b};

function maze(){const sec=document.getElementById("maze"),svg=sec.querySelector("svg"),n=(svg.viewBox.baseVal.width-12)/30;
const walls=svg.querySelector("path").getAttribute("d");
// murs intérieurs : segments "M x y v30" / "M x y h30"
const w=new Set([...walls.matchAll(/M(\d+) (\d+)([vh])30(?!\d)/g)].map(m=>m[3]+m[1]+","+m[2]));
const open=(a,b,c,d)=>a!=c?!w.has("v"+Math.max(a,c)*30+","+b*30):!w.has("h"+a*30+","+Math.max(b,d)*30);
const g=el("g",{class:"no"},svg),line=el("polyline",{fill:"none",stroke:"#e8762d","stroke-width":8,"stroke-linecap":"round","stroke-linejoin":"round"},g),dot=el("circle",{r:10,fill:"#e8762d"},g);
const msg=h("p","no msg","Fais glisser ton doigt depuis le point orange.",sec);let path,down=false;
const show=()=>{line.setAttribute("points",path.map(c=>(c[0]*30+15)+","+(c[1]*30+15)).join(" "));const l=path[path.length-1];dot.setAttribute("cx",l[0]*30+15);dot.setAttribute("cy",l[1]*30+15);msg.textContent=l[0]==n-1&&l[1]==n-1?"Bravo, tu as trouvé la sortie !":"Fais glisser ton doigt depuis le point orange."};
const reset=()=>{path=[[0,0]];show()};reset();btn("Recommencer",h("div","no bar","",sec),reset);
const move=e=>{const p=pt(svg,e),tx=Math.max(0,Math.min(n-1,p.x/30|0)),ty=Math.max(0,Math.min(n-1,p.y/30|0));for(let i=0;i<n*2;i++){const[x,y]=path[path.length-1];const opts=[];if(tx!=x)opts.push([x+Math.sign(tx-x),y]);if(ty!=y)opts.push([x,y+Math.sign(ty-y)]);if(Math.abs(ty-y)>Math.abs(tx-x))opts.reverse();const s=opts.find(([a,b])=>open(x,y,a,b));if(!s)break;const q=path[path.length-2];if(q&&q[0]==s[0]&&q[1]==s[1])path.pop();else path.push(s)}show()};
svg.style.touchAction="none";svg.onpointerdown=e=>{down=true;svg.setPointerCapture(e.pointerId);move(e)};svg.onpointermove=e=>down&&move(e);svg.onpointerup=svg.onpointercancel=()=>down=false}

function sudoku(){const sec=document.getElementById("sud"),tds=[...sec.querySelectorAll("td")],sym=["","●","▲","■","★"];
const msg=h("p","no msg","Touche une case vide pour choisir la forme.",sec),free=[];
const val=i=>tds[i].textContent;
const check=()=>{if(tds.some((_,i)=>!val(i))){msg.textContent="Touche une case vide pour choisir la forme.";return}const G=[];for(let k=0;k<4;k++){G.push([0,1,2,3].map(x=>k*4+x),[0,1,2,3].map(y=>y*4+k),[0,1,4,5].map(o=>o+(k%2)*2+(k/2|0)*8))}msg.textContent=G.every(g=>new Set(g.map(val)).size==4)?"Bravo, la grille est réussie !":"Presque ! Une forme est en double."};
tds.forEach(td=>{if(td.textContent)return;const s=h("span","no mine","",td);let v=0;free.push(()=>{v=0;s.textContent=""});td.classList.add("free");td.tabIndex=0;td.onclick=()=>{v=(v+1)%5;s.textContent=sym[v];check()}});
btn("Effacer",h("div","no bar","",sec),()=>{free.forEach(f=>f());check()})}

function suites(){document.querySelectorAll("#sui .suite").forEach(row=>{const t=row.textContent.replace(/_/g,"").trim(),num=/\d/.test(t);let seq,next,choices;
if(num){seq=t.split(/\s+/).map(Number);const d=seq[1]-seq[0],l=seq[seq.length-1];next=[l+d,l+2*d].map(String);choices=[...new Set([...next,String(l+1),String(l+d+1),String(l+3*d)])].sort((a,b)=>a-b)}
else{seq=[...t];const per=[1,2,3,4,5,6].find(p=>seq.every((c,i)=>c==seq[i%p]));next=[seq[7%per],seq[8%per]];choices=[...new Set(seq)]}
const box=h("div","no bar","");row.after(box);const out=h("span","msg","",null);let got=[];
const fill=()=>{out.textContent=got.join(" ")+(got.length==2?"  Bravo !":"")};
choices.forEach(c=>btn(c,box,()=>{if(got.length==2)got=[];if(c==next[got.length]){got.push(c);fill()}else{fill();out.textContent+="  Essaie encore"}}));box.appendChild(out)})}

function tangram(){const sec=document.getElementById("tan"),svgs=sec.querySelectorAll("svg");
const parse=p=>p.getAttribute("points").split(",").map(Number).reduce((a,v,i,l)=>(i%2||a.push([v/50,l[i+1]/50]),a),[]);
const raw=svgs[0].querySelectorAll("polygon"),tp=parse(svgs[1].querySelector("polygon"));
const wrap=h("div","no","",sec);h("h3","","Joue avec ton doigt",wrap);h("p","","Glisse une pièce. Touche-la pour la tourner. Recouvre la forme grise.",wrap);
const svg=el("svg",{viewBox:"0 0 9 13",class:"board",role:"img","aria-label":"Plateau de tangram"});wrap.appendChild(svg);
const wide=Math.max(...tp.map(q=>q[0])),tall=Math.max(...tp.map(q=>q[1]));
const target=tp.map(q=>[q[0]+(9-wide)/2,q[1]+.3]);el("polygon",{points:target.join(" "),fill:"#cfd6e4"},svg);
const home=[[2.3,7.6],[7,8.4],[7.6,11.3],[1,10],[4.4,9.3],[4.4,11.6],[2.3,12]];
let P,sel;const msg=h("p","msg","",wrap);
const draw=p=>p.node.setAttribute("points",p.v.join(" "));
const cen=v=>[v.reduce((s,q)=>s+q[0],0)/v.length,v.reduce((s,q)=>s+q[1],0)/v.length];
const shift=(p,dx,dy)=>p.v=p.v.map(q=>[q[0]+dx,q[1]+dy]);
const inside=(x,y,v)=>{let r=false;for(let i=0,j=v.length-1;i<v.length;j=i++)if(v[i][1]>y!=v[j][1]>y&&x<(v[j][0]-v[i][0])*(y-v[i][1])/(v[j][1]-v[i][1])+v[i][0])r=!r;return r};
const win=()=>{let all=0,ok=0;for(let x=.07;x<9;x+=.15)for(let y=.07;y<7;y+=.15)if(inside(x,y,target)){all++;if(P.filter(p=>inside(x,y,p.v)).length==1)ok++}msg.textContent=ok/all>.965?"Bravo, la forme est réussie !":""};
const snap=p=>{let best=null,bd=.35;const pts=target.concat(...P.filter(o=>o!=p).map(o=>o.v));for(const a of p.v)for(const b of pts){const d=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d<bd){bd=d;best=[b[0]-a[0],b[1]-a[1]]}}if(best)shift(p,...best)};
const turn=p=>{const[cx,cy]=cen(p.v),k=Math.SQRT1_2;p.v=p.v.map(([x,y])=>[cx+(x-cx)*k-(y-cy)*k,cy+(x-cx)*k+(y-cy)*k])};
function init(){P&&P.forEach(p=>p.node.remove());msg.textContent="";P=[...raw].map((r,i)=>{const p={v:parse(r),node:el("polygon",{fill:r.getAttribute("fill"),stroke:"#14213d","stroke-width":.05},svg)};const c=cen(p.v);shift(p,home[i][0]-c[0],home[i][1]-c[1]);draw(p);let last,moved;
p.node.onpointerdown=e=>{sel=p;svg.appendChild(p.node);p.node.setPointerCapture(e.pointerId);last=pt(svg,e);moved=0};
p.node.onpointermove=e=>{if(!last)return;const q=pt(svg,e),dx=q.x-last.x,dy=q.y-last.y;moved+=Math.hypot(dx,dy);if(moved>.15){const[cx,cy]=cen(p.v);shift(p,Math.max(.2,Math.min(8.8,cx+dx))-cx,Math.max(.2,Math.min(12.8,cy+dy))-cy);last=q;draw(p)}};
p.node.onpointerup=()=>{if(!last)return;last=null;if(moved<=.15)turn(p);snap(p);draw(p);win()};p.node.onpointercancel=()=>last=null;return p});sel=null}
init();const bar=h("div","bar","",wrap);
btn("Retourner la pièce",bar,()=>{if(!sel){msg.textContent="Touche d'abord une pièce.";return}const[cx]=cen(sel.v);sel.v=sel.v.map(([x,y])=>[2*cx-x,y]);draw(sel);win()});btn("Recommencer",bar,init)}

function words(){const sec=document.getElementById("mot"),box=h("div","no","",sec);h("p","","Dessine ton histoire avec le doigt :",box);
const c=h("canvas","pad","",box);c.width=700;c.height=500;const x=c.getContext("2d");x.lineWidth=6;x.lineCap="round";let last,col="#14213d";
const at=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height]};
const line=(a,b)=>{x.strokeStyle=col;x.beginPath();x.moveTo(...a);x.lineTo(...b);x.stroke()};
c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);last=at(e);line(last,last)};c.onpointermove=e=>{if(last){const p=at(e);line(last,p);last=p}};c.onpointerup=c.onpointercancel=()=>last=null;
const bar=h("div","bar","",box);[["Noir","#14213d"],["Rouge","#d62828"],["Vert","#2a9d4b"],["Orange","#e8762d"]].forEach(([n,v])=>btn(n,bar,()=>col=v));btn("Effacer",bar,()=>x.clearRect(0,0,c.width,c.height))}

window.play=()=>{maze();tangram();words();sudoku();suites()};
})();
