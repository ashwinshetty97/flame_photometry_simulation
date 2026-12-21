/* beaker markup + pouring animation */
const bk=id=>`<div class="bk" id="${id}"><div class="liq"><i class="a"></i><i class="b"></i></div></div>`;
/* returns false if cancelled (re-clicked or tab changed), true when finished */
async function pour(el,col,fa,say=()=>{}){if(!el)return false;const a=$('.a',el),b=$('.b',el),id=el._r=(el._r||0)+1,w=async m=>{await z(m);return el.isConnected&&el._r===id};fa=cl01(fa);
a.style.background=col;b.style.background=W;a.style.height=b.style.height='0%';el.classList.remove('sw');
if(!await w(150))return false;say('Adding sample…');a.style.height=fa*100+'%';if(!await w(1300))return false;say('Adding water…');b.style.height=(1-fa)*100+'%';if(!await w(1400))return false;
say('Mixing…');a.style.background=b.style.background=mx(col,fa);el.classList.add('sw');if(!await w(1600))return false;el.classList.remove('sw');return true}
