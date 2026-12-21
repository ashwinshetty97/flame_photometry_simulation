/* tabs 1, 2, 3 and 5 */
/* 1 samples */
/* settings must be positive numbers (water may be 0); invalid input is flagged, the last good value is kept */
function setP(k,e){const x=+e.value,okv=e.value!==''&&isFinite(x)&&(k=='wv'?x>=0:x>0);e.classList.toggle('bad',!okv);if(okv)S[k]=x}
function V1(){$('#main').innerHTML=`<div class="card"><h2>Experiment settings</h2><div class="row">${[['Stock NaCl (g / 100 mL)','stock'],['Flask volume (mL)','flask'],['Sample taken (mL)','sv'],['Water added (mL)','wv'],['Serving size (mL)','serv']].map(([l,k])=>`<label>${l}<input type="number" step="any" value="${S[k]}" oninput="setP('${k}',this)"></label>`).join('')}</div><small>Dilution factor = (sample + water) ÷ sample. Sodium fraction in NaCl = 22.99 ÷ 58.44.</small></div>
<div class="grid">${S.smp.map((s,i)=>`<div class="card"><label>Sample name<input value="${esc(s.n)}" oninput="S.smp[${i}].n=this.value"></label><div class="row"><label>Colour<input type="color" value="${s.c}" oninput="S.smp[${i}].c=this.value"></label><label>Label Na (mg/100 mL)<input type="number" step="any" value="${s.l}" placeholder="optional" oninput="S.smp[${i}].l=num(this.value)"></label></div><button class="lk" onclick="S.smp.splice(${i},1);V1()">Remove</button></div>`).join('')}<button class="card add" onclick="S.smp.push({n:'New sample',c:PAL[S.smp.length%4],r:['','',''],l:''});V1()">+ Add sample</button></div>`}
/* 2 standards */
function V2(){$('#main').innerHTML=`<div class="card"><div class="hd"><h2>Standard solutions</h2><button class="pr" onclick="runStd()">▶ Prepare</button></div><div class="bks">${S.std.map((s,i)=>`<div class="col">${bk('s'+i)}<b>${+s[0]?s[0]+' mL':'Blank'}</b><small>${+s[0]?'stock':'water only'} → ${S.flask} mL</small></div>`).join('')}</div><small>Each flask gets the stock volume, then distilled water up to the mark.</small></div>`}
function runStd(){S.std.forEach((s,i)=>pour($('#s'+i),'#8fb5d6',(+s[0]||0)/S.flask))}
/* 3 dilution */
function V3(){$('#main').innerHTML=`<div class="card"><div class="hd"><h2>Sample dilution</h2><button class="pr" onclick="runDil()">▶ Dilute all</button></div><div class="bks">${S.smp.map((s,i)=>`<div class="col">${bk('d'+i)}<div class="vials">${[0,1,2].map(j=>`<div class="vl"><i id="v${i}${j}"></i></div>`).join('')}</div><b><span class="dot" style="background:${s.c}"></span>${esc(s.n)}</b><small id="c${i}">${S.sv} mL sample + ${S.wv} mL water</small></div>`).join('')}</div></div>`}
function runDil(){S.smp.forEach(async(s,i)=>{const el=$('#d'+i),c=$('#c'+i);if(!el||!c)return;const fa=S.sv/(S.sv+S.wv),m=mx(s.c,fa),vs=[0,1,2].map(j=>$('#v'+i+j));vs.forEach(q=>{q.style.height='0';q.style.background=m});
if(!await pour(el,s.c,fa,t=>c.textContent=t))return;c.textContent='Drawing 3 × 10 mL replicates…';$('.a',el).style.height=fa*70+'%';$('.b',el).style.height=(1-fa)*70+'%';vs.forEach(q=>q.style.height='70%');await z(1300);if(el.isConnected)c.textContent='3 replicate flasks ready'})}

/* 5 results */
function V5(){const F=fit();if(!F){$('#main').innerHTML='<div class="card">Enter at least two standard readings in step 4.</div>';return}
const sk=S.stock*10,sv_=S.std.filter(a=>ok(a[0])&&ok(a[1])).map(a=>+a[0]),hi=Math.max(...sv_),lo=Math.min(...sv_.filter(q=>q>0)),
chk=(V)=>!isFinite(V)?'No readings entered for this sample.':V<0?'Reading is below the blank, so the result is not meaningful.':V>hi?`Above the highest standard (${hi} mL): extrapolated, less reliable.`:isFinite(lo)&&V<lo?`Below the lowest non-zero standard (${lo} mL): interpolated from the blank, treat with caution.`:'',
rows=S.smp.map(s=>{const r=mean(s),V=(r-F.b)/F.m,c1=V*sk/S.flask,c2=c1*DF(),na=c2*NA;return{s,r,V,c1,c2,na,p100:na*100,srv:na*S.serv,w:chk(V)}}),M=Math.max(...rows.map(o=>Math.max(o.p100||0,+o.s.l||0)),1);
$('#main').innerHTML=`<div class="card"><h2>Sodium content</h2>${F.r2<.99?`<small class="warn">⚠ Calibration R² is ${f(F.r2,4)} (below 0.99) – check the standards.</small>`:''}${rows.map(o=>`<div style="margin-bottom:12px"><b><span class="dot" style="background:${o.s.c}"></span>${esc(o.s.n)}</b> <span class="big">${f(o.p100,1)}</span> mg Na / 100 mL <small>· ${f(o.na,3)} mg/mL · ${f(o.srv,0)} mg per ${S.serv} mL</small>${o.w?`<small class="warn">⚠ ${o.w}</small>`:''}<div class="bar"><i style="width:${(o.p100||0)/M*100}%;background:var(--ac)"></i></div>${ok(o.s.l)&&+o.s.l>0?`<small>Label ${f(o.s.l,1)} mg/100 mL · difference ${f((o.p100-o.s.l)/o.s.l*100,1)} %</small><div class="bar"><i style="width:${o.s.l/M*100}%;background:var(--mut)"></i></div>`:''}</div>`).join('')}</div>
<div class="grid">${rows.map(o=>`<div class="card"><h2>${esc(o.s.n)} – working</h2>
<div class="ln">Mean reading = <b>${f(o.r)}</b></div>
<div class="ln">Equivalent stock volume V = (${f(o.r)} − ${f(F.b,3)}) ÷ ${f(F.m,3)} = <b>${f(o.V,3)} mL</b></div>
<div class="ln">NaCl in measured solution = ${f(o.V,3)} × ${f(sk,1)} mg/mL ÷ ${S.flask} mL = <b>${f(o.c1,3)} mg/mL</b></div>
<div class="ln">Undiluted sample = ${f(o.c1,3)} × DF ${DF()} = <b>${f(o.c2,3)} mg NaCl/mL</b></div>
<div class="ln">Sodium = ${f(o.c2,3)} × ${f(NA,4)} = <b>${f(o.na,3)} mg Na/mL</b></div>
<div class="ln" style="border:0">= <b>${f(o.p100,1)} mg</b> per 100 mL = <b>${f(o.na/1000*S.serv,3)} g</b> per ${S.serv} mL</div></div>`).join('')}</div>`}
