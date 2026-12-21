/* canvas flame driven by the active reading */
let lv=0,tl=0;
function setF(r){const m=Math.max(...S.std.map(a=>+a[1]||0),1);tl=Math.min(1.1,Math.sqrt(Math.max(0,r)/m));const e=$('#fr');if(e)e.textContent='Reading in flame: '+f(r)+' (flame size uses a square-root scale)'}
(function loop(t){const c=$('#fl');if(c){const x=c.getContext('2d'),Wd=c.width,H=c.height;lv+=(tl-lv)*.07;x.clearRect(0,0,Wd,H);const cx=Wd/2,by=H-46,h=26+lv*150,w=16+lv*22;
const g=x.createRadialGradient(cx,by-h*.45,2,cx,by-h*.45,40+lv*110);g.addColorStop(0,`rgba(255,170,40,${.1+lv*.4})`);g.addColorStop(1,'rgba(255,170,40,0)');x.fillStyle=g;x.fillRect(0,0,Wd,H);
[[1,'#f08a1c',.85],[.78,'#ffc23d',.95],[.5,'#fff1a8',1]].forEach(([k,col,a],i)=>{const fl=Math.sin(t/(130+i*40)+i)*3*(.4+lv),hh=h*k*(1+Math.sin(t/200+i)*.04);x.beginPath();x.moveTo(cx,by);x.bezierCurveTo(cx-w*k,by-hh*.25,cx-w*k*.7,by-hh*.7,cx+fl,by-hh);x.bezierCurveTo(cx+w*k*.7,by-hh*.7,cx+w*k,by-hh*.25,cx,by);x.fillStyle=col;x.globalAlpha=a;x.fill()});
x.globalAlpha=1;x.beginPath();x.ellipse(cx,by-4,w*.55,10,0,0,7);x.fillStyle='rgba(90,160,255,.55)';x.fill();x.fillStyle='#3a3d42';x.fillRect(cx-26,by+2,52,10);x.fillStyle='#2a2c30';x.fillRect(cx-9,by+12,18,34)}
requestAnimationFrame(loop)})(0);
