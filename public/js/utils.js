/* helpers, constants and the least-squares fit */
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const cl01=v=>Math.min(1,Math.max(0,+v||0));
const $=(s,e=document)=>e.querySelector(s),z=m=>new Promise(r=>setTimeout(r,m)),W='#cfe6f3',NA=22.99/58.44,PAL=['#efe3c2','#c9dd7a','#f4e04d','#f2b6c0'];
const num=v=>v===''?'':+v,ok=x=>x!==''&&isFinite(x),avg=a=>a.reduce((p,c)=>p+c,0)/a.length,f=(x,d=2)=>isFinite(x)&&x!==''?(+x).toFixed(d):'–';
const DF=()=>(S.sv+S.wv)/S.sv,mx=(c,fa)=>`color-mix(in srgb,${c} ${fa*100}%,${W})`;
const mean=s=>{const v=s.r.filter(ok).map(Number);return v.length?avg(v):NaN};
const ns=v=>{const p=10**Math.floor(Math.log10(v)),n=v/p;return(n<=1?1:n<=2?2:n<=5?5:10)*p};
function fit(){const p=S.std.filter(a=>ok(a[0])&&ok(a[1])).map(a=>[+a[0],+a[1]]);if(p.length<2)return null;const mx_=avg(p.map(a=>a[0])),my=avg(p.map(a=>a[1]));let xy=0,xx=0,yy=0;p.forEach(([x,y])=>{xy+=(x-mx_)*(y-my);xx+=(x-mx_)**2;yy+=(y-my)**2});if(!xx)return null;const m=xy/xx;return{m,b:my-m*mx_,r2:yy?xy*xy/(xx*yy):1}}
