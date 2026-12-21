/* tab 4: readings tables + calibration graph */
/* 4 readings + graph + flame */
let step=0,tm=0,vw=null,ex=false,A=true; // vw = manual zoom window, ex = extrapolate mode, A = play entry animations
function V4(){vw=null;ex=false;A=true;$('#main').innerHTML=`<div class="g2"><div><div class="card"><h2>Standards</h2><table id="ts"></table></div><div class="card"><h2>Sample replicates</h2><table id="tm"></table><small>Demo values – replace with your lab readings.</small></div>
<div class="card"><h2>Flame</h2><canvas id="fl" width="240" height="280"></canvas><select id="fs" onchange="setF(+this.value)"></select><p class="mut" id="fr" style="margin:8px 0 0"></p></div></div>
<div class="card"><div class="hd"><h2>Calibration graph</h2><span class="chip">volume of standard vs reading</span></div><div class="row tb"><button class="sm" onclick="zm(.7)">＋ Zoom in</button><button class="sm" onclick="zm(1/.7)">－ Zoom out</button><button class="sm" onclick="zfit()">Fit samples</button><button class="sm" onclick="vw=null;gr()">Reset view</button><button class="sm" id="bx" onclick="ex=!ex;this.classList.toggle('on',ex);this.setAttribute('aria-pressed',ex);if(ex)zfit();else{vw=null;gr()}">Extrapolate</button></div><svg id="gr" role="img" aria-label="Calibration graph: photometer reading against volume of standard solution" viewBox="0 0 560 340" width="100%"></svg><small class="mut">Drag to pan · Ctrl + scroll to zoom · dashed line = extrapolated beyond the standards</small><div id="gs"></div><p id="gc" aria-live="polite" style="min-height:42px"></p><div class="row" style="flex:none"><button class="sm" id="bb" onclick="mv(-1)">‹ Back</button><button class="sm" id="bn" onclick="mv(1)">Next ›</button><button class="sm" onclick="play()">⟲ Replay</button></div></div></div>`;tbl();upd();bindG()}
function tbl(){$('#ts').innerHTML='<tr><th>Stock (mL)<th>Reading<th></tr>'+S.std.map((s,i)=>`<tr><td><input type="number" step="any" value="${s[0]}" oninput="S.std[${i}][0]=num(this.value);upd()"><td><input type="number" step="any" value="${s[1]}" oninput="S.std[${i}][1]=num(this.value);upd()"><td><button class="lk" onclick="S.std.splice(${i},1);tbl();upd()">×</button></tr>`).join('')+'<tr><td colspan="3"><button class="lk" onclick="S.std.push([\'\',\'\']);tbl()">+ standard</button></tr>';
$('#tm').innerHTML='<tr><th>Sample<th>R1<th>R2<th>R3<th>Mean</tr>'+S.smp.map((s,i)=>`<tr><td><span class="dot" style="background:${s.c}"></span>${esc(s.n)}</td>${[0,1,2].map(j=>`<td><input type="number" step="any" value="${s.r[j]}" oninput="S.smp[${i}].r[${j}]=num(this.value);upd()">`).join('')}<td id="m${i}"></tr>`).join('')}
function upd(){const keep=($('#fs')||{}).value;S.smp.forEach((s,i)=>{const e=$('#m'+i);if(e)e.textContent=f(mean(s))});const sl=$('#fs');sl.innerHTML=S.std.filter(s=>ok(s[1])).map(s=>`<option value="${s[1]}">Standard ${s[0]} mL</option>`).join('')+S.smp.filter(s=>isFinite(mean(s))).map(s=>`<option value="${mean(s)}">${esc(s.n)} (mean)</option>`).join('');if([...sl.options].some(o=>o.value==keep))sl.value=keep;gr()}
function mv(d){step=Math.max(0,Math.min(2+S.smp.length,step+d));A=true;gr()}
function play(){clearInterval(tm);step=0;A=true;gr();tm=setInterval(()=>{if(step>=2+S.smp.length||tab!=3)return clearInterval(tm);mv(1)},2200)}

/* graph helpers: sample points, auto view, zoom/pan, label placement */
const G={W:560,H:340,L:54,R:16,T:16,B:46},cl=(q,a,b)=>Math.min(b,Math.max(a,q));
const tc=h=>{const n=parseInt(h.slice(1),16);return((n>>16)*299+(n>>8&255)*587+(n&255)*114)/1000>150?'#1d2024':'#fff'};
function pts(){const F=fit();return S.smp.map(s=>{const y=mean(s);return F&&isFinite(y)?{s,y,x:(y-F.b)/F.m}:null}).filter(Boolean)}
function auto(){const P=pts(),xs=S.std.map(a=>+a[0]||0),ys=S.std.map(a=>+a[1]||0),x0=Math.min(0,...P.map(p=>p.x)),y0=Math.min(0,...P.map(p=>p.y));
 return{x:[x0<0?x0*1.15:0,Math.max(...xs,1,...P.map(p=>p.x))*1.06],y:[y0<0?y0*1.15:0,Math.max(...ys,1,...P.map(p=>p.y))*1.1]}}
function zm(k,fx=.5,fy=.5){const v=vw||auto(),[a,b]=v.x,[c,d]=v.y,nx=(b-a)*k,ny=(d-c)*k;if(nx<1e-4||ny<1e-4||nx>1e5)return;
 vw={x:[a+(b-a-nx)*fx,a+(b-a-nx)*fx+nx],y:[c+(d-c-ny)*fy,c+(d-c-ny)*fy+ny]};gr()}
function zfit(){const P=pts();if(!P.length)return;const xm=Math.max(...P.map(p=>p.x)),ym=Math.max(...P.map(p=>p.y)),xn=Math.min(0,...P.map(p=>p.x)),yn=Math.min(0,...P.map(p=>p.y));
 vw={x:[xn-.08*(xm-xn||1),xm+.45*(xm-xn||1)],y:[yn-.08*(ym-yn||1),ym+.45*(ym-yn||1)]};gr()}
function bindG(){const g=$('#gr'),{W,H,L,R,T,B}=G;let d=null;const rc=()=>{const r=g.getBoundingClientRect();return[r,W/r.width]};
 g.onpointerdown=e=>{d={x:e.clientX,y:e.clientY,v:JSON.parse(JSON.stringify(vw||auto()))};g.setPointerCapture(e.pointerId)};
 g.onpointermove=e=>{if(!d)return;const[,sc]=rc(),[a,b]=d.v.x,[c,k]=d.v.y,dx=(e.clientX-d.x)*sc/(W-L-R)*(b-a),dy=(e.clientY-d.y)*sc/(H-B-T)*(k-c);vw={x:[a-dx,b-dx],y:[c+dy,k+dy]};gr()};
 g.onpointerup=g.onpointercancel=()=>{d=null};
 g.onwheel=e=>{if(!(e.ctrlKey||e.metaKey))return;e.preventDefault();const[r,sc]=rc();zm(e.deltaY<0?.8:1.25,cl(((e.clientX-r.left)*sc-L)/(W-L-R),0,1),cl(1-((e.clientY-r.top)*sc-T)/(H-B-T),0,1))}}
const hit=(r,u)=>u.filter(q=>r[0]<q[0]+q[2]&&r[0]+r[2]>q[0]&&r[1]<q[1]+q[3]&&r[1]+r[3]>q[1]).length;
function gr(){const el=$('#gr');if(!el)return;
const F=fit(),n=S.smp.length,N=2+n,{W:Wd,L,R,T:Tp}=G,v=vw||auto(),[xa,xb]=v.x,[ya,yb]=v.y;if(!(xb>xa&&yb>ya)){vw=null;return gr()}step=Math.min(step,N);
const sx=q=>L+(q-xa)/(xb-xa)*(Wd-L-R),
ys=S.std.map(a=>+a[1]||0),P=pts(),fd=A?'fd':'',dr=A?'dr':'',idx=p=>S.smp.indexOf(p.s),shown=F?P.filter(p=>ex||idx(p)<step-2):[];
/* axis tags (name + volume) below the axis, stacked in lanes so they never overlap; the graph grows taller to fit them */
const tags=shown.filter(p=>sx(p.x)>=L&&sx(p.x)<=Wd-R).map(p=>({p,t:p.s.n+' · '+f(p.x,3)+' mL',px:sx(p.x)})).sort((a,b)=>a.px-b.px),lanes=[];
tags.forEach(t=>{t.w=t.t.length*6.2+16;t.x=cl(t.px-t.w/2,L+2,Wd-R-2-t.w);let l=0;while(lanes[l]!==undefined&&t.x<lanes[l]+6)l++;lanes[l]=t.x+t.w;t.l=l});
const nl=lanes.length,H=G.H+nl*20,B=G.B+nl*20,sy=q=>H-B-(q-ya)/(yb-ya)*(H-B-Tp);el.setAttribute('viewBox',`0 0 ${Wd} ${H}`);
let s='',g='',gd='',ld='',lb='';
const gx=ns((xb-xa)/6),gy=ns((yb-ya)/5),dx=Math.max(0,-Math.floor(Math.log10(gx))),dy=Math.max(0,-Math.floor(Math.log10(gy)));
for(let i=Math.ceil(xa/gx-1e-9);i*gx<=xb+1e-9;i++){const q=i*gx,X=sx(q);s+=`<line class="gl" x1="${X}" x2="${X}" y1="${Tp}" y2="${H-B}"/><text class="tk" x="${X}" y="${H-B+16}" text-anchor="middle">${q.toFixed(dx)}</text>`}
for(let i=Math.ceil(ya/gy-1e-9);i*gy<=yb+1e-9;i++){const q=i*gy,Y=sy(q);s+=`<line class="gl" x1="${L}" x2="${Wd-R}" y1="${Y}" y2="${Y}"/><text class="tk" x="${L-8}" y="${Y+4}" text-anchor="end">${q.toFixed(dy)}</text>`}
let cap='Press Next to build the calibration graph step by step.',fr=null,eq='';const used=[[L+4,Tp+2,310,26]];
if(F&&step>=1){S.std.filter(a=>ok(a[0])&&ok(a[1])).forEach((a,i)=>{g+=`<circle class="${fd}" style="animation-delay:${A?i*.15:0}s" cx="${sx(a[0])}" cy="${sy(a[1])}" r="5" fill="var(--ink)"/>`;used.push([sx(a[0])-7,sy(a[1])-7,14,14])});cap='Step 1 · The standard readings are plotted against stock volume.';fr=Math.max(...ys)}
if(F&&(step>=2||ex)){const xs=S.std.filter(a=>ok(a[0])&&ok(a[1])).map(a=>+a[0]),seg=(p,q,e)=>`<line x1="${sx(p)}" y1="${sy(F.m*p+F.b)}" x2="${sx(q)}" y2="${sy(F.m*q+F.b)}" stroke="var(--ac)" stroke-width="2.5" ${e}/>`;
 if(ex)g+=seg(xa,xb,'stroke-dasharray="6 5" opacity=".7"');g+=seg(Math.min(...xs),Math.max(...xs),`class="${dr}" pathLength="1"`);
 eq=`<text class="${fd}" x="${L+12}" y="${Tp+18}" fill="var(--ink)" style="font-size:13px">y = ${f(F.m,3)}x ${F.b<0?'−':'+'} ${f(Math.abs(F.b),3)}   R² = ${f(F.r2,4)}</text>`;cap='Step 2 · Least-squares line through the standards (blank included).'}
shown.forEach(p=>used.push([sx(p.x)-8,sy(p.y)-8,16,16]));
shown.forEach(p=>{const X=sx(p.x),Y=sy(p.y),c=p.s.c;gd+=`<g class="${fd}"><line x1="${L}" x2="${X}" y1="${Y}" y2="${Y}" stroke="${c}" stroke-width="2" stroke-dasharray="5 4"/><line x1="${X}" x2="${X}" y1="${Y}" y2="${H-B}" stroke="${c}" stroke-width="2" stroke-dasharray="5 4"/><circle cx="${X}" cy="${Y}" r="6" fill="${c}" stroke="var(--ink)"/></g>`});
/* point labels: nearest free spot around the point (searching outwards), leader line when moved away */
shown.forEach(p=>{const X=sx(p.x),Y=sy(p.y),w=p.s.n.length*6.6+14,inb=r=>r[0]>=L+2&&r[0]+r[2]<=Wd-R-2&&r[1]>=Tp+2&&r[1]+r[3]<=H-B-2;let best=null,bh=1e9;
 search:for(let d=10;d<=260;d+=14)for(const[a,b]of[[1,-1],[1,1],[-1,-1],[-1,1],[0,-1],[0,1],[1,0],[-1,0]]){const r=[a>0?X+d:a<0?X-d-w:X-w/2,b>0?Y+d:b<0?Y-d-18:Y-9,w,18];if(!inb(r))continue;const h=hit(r,used);if(h<bh){bh=h;best=r;if(!h)break search}}
 best=best||[cl(X+10,L+2,Wd-R-2-w),cl(Y-24,Tp+2,H-B-22),w,18];used.push(best);const[bx,by]=best,qx=cl(X,bx,bx+w),qy=cl(Y,by,by+18);
 if(Math.hypot(X-qx,Y-qy)>12)ld+=`<line x1="${X}" y1="${Y}" x2="${qx}" y2="${qy}" stroke="${p.s.c}" stroke-width="1.5"/>`;
 lb+=`<g class="${fd}"><rect class="lb" x="${bx}" y="${by}" width="${w}" height="18" rx="6" fill="var(--card)" fill-opacity=".92" stroke="${p.s.c}"/><text x="${bx+7}" y="${by+13}" fill="var(--ink)" style="font-size:12px">${esc(p.s.n)}</text></g>`});
g+=gd+ld+lb;
const tg=tags.map(t=>`<g class="${fd}"><rect class="tg" x="${t.x}" y="${H-B+24+t.l*20}" width="${t.w}" height="16" rx="8" fill="${t.p.s.c}" stroke="var(--ink)" stroke-opacity=".45"/><text x="${t.x+t.w/2}" y="${H-B+36+t.l*20}" text-anchor="middle" fill="${tc(t.p.s.c)}" style="font-size:11px;font-weight:500">${esc(t.t)}</text></g>`).join('');
if(F&&!ex&&step>=3){const p=P.find(q=>idx(q)===step-3);if(p){cap=`Step ${step} · ${p.s.n}: mean reading ${f(p.y)} → equivalent standard volume ${f(p.x,3)} mL.`;fr=p.y}}
if(ex){cap='Extrapolation view · every sample reading is projected onto the volume axis; the dashed line continues the calibration beyond the standards.';if(shown.length)fr=shown[shown.length-1].y}
const off=shown.filter(p=>p.x<xa||p.x>xb||p.y<ya||p.y>yb).length;if(off)cap+=` (${off} point${off>1?'s':''} outside this view – use Fit samples or Reset view)`;
else if(shown.length>1&&Math.max(...shown.map(p=>p.x))-Math.min(...shown.map(p=>p.x))<.08*(xb-xa))cap+=' The samples sit close together – press Fit samples to zoom in.';
el.innerHTML=`<defs><clipPath id="cp"><rect x="${L}" y="${Tp}" width="${Wd-L-R}" height="${H-B-Tp}"/></clipPath></defs>${s}<g clip-path="url(#cp)">${g}</g>${tg}${eq}<text class="ax" x="${(L+Wd-R)/2}" y="${H-8}" text-anchor="middle">Volume of standard NaCl solution (mL)</text><text class="ax" transform="translate(14 ${(Tp+H-B)/2}) rotate(-90)" text-anchor="middle">Photometer reading</text>`;
$('#gs').innerHTML=shown.map(p=>`<span class="sc"><i style="background:${p.s.c}"></i>${esc(p.s.n)} · reading ${f(p.y)} → <b>${f(p.x,3)} mL</b></span>`).join('');
$('#gc').textContent=cap;$('#bb').disabled=step==0;$('#bn').disabled=step>=N;setF(fr===null?0:fr);A=false}
