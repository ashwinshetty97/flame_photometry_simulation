/* talks to the Express backend; the simulation still works if it is offline */
/* anonymous per-browser id so saved runs stay private to this browser on a public site */
const cid=(()=>{let v=null;try{v=localStorage.getItem('cid')}catch{}if(!v){v=crypto.randomUUID?crypto.randomUUID():'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>(Math.random()*16|0).toString(16));try{localStorage.setItem('cid',v)}catch{}}return v})();
async function api(path,opt={}){const r=await fetch('/api'+path,{headers:{'Content-Type':'application/json','X-Client-Id':cid},...opt});
 if(!r.ok)throw new Error((await r.json().catch(()=>({}))).error||r.statusText);return r.status===204?null:r.json()}
const say=t=>{const e=$('#st');if(e)e.textContent=t};
async function refreshRuns(){try{const l=await api('/runs');$('#rl').innerHTML='<option value="">Load saved run…</option>'+l.map(r=>`<option value="${r.id}">${esc(r.name)}</option>`).join('')}catch{say('Backend offline')}}
async function saveRun(){const name=$('#rn').value.trim()||'Untitled run';try{await api('/runs',{method:'POST',body:JSON.stringify({name,state:S})});say('Saved ✓');refreshRuns()}catch(e){say(e.message)}}
async function loadRun(id){if(!id)return;try{const r=await api('/runs/'+id);Object.assign(S,r.state);$('#rn').value=r.name;say('Loaded ✓');go(tab)}catch(e){say(e.message)}}
