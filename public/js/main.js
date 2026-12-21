/* tab router + start-up */
const T=['Samples','Standards','Dilution','Readings & graph','Results'];let tab=0;
function nav(){$('#nav').innerHTML=T.map((t,i)=>`<button class="t${i==tab?' on':''}"${i==tab?' aria-current="page"':''} onclick="go(${i})">${i+1} · ${t}</button>`).join('')}
function go(i){tab=i;nav();[V1,V2,V3,V4,V5][i]();scrollTo(0,0)}

nav();V1();refreshRuns();
