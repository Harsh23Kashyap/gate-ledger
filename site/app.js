import {world,calibrate,countRows,parseCsv} from './math.mjs?v=90e657f38606';
const $=id=>document.getElementById(id), ns='http://www.w3.org/2000/svg';
const names={global_quantile:'Global quantile · 5% target',gated_quantile:'Gate-matched · 5% target',three_sigma:'Global three-sigma',population_global:'Population normal reference'};
let index,arrays,current,rho=0,shift=0,seed=1000,timer=null,phase=0,custom=null,requestId=0;
const drafts=new Map(),tabSaved=new Map();const cache=new Map(),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const pct=(n,d)=>d?`${(100*n/d).toFixed(2)}%`:'undefined (no eligible rows)';
function stop(){clearInterval(timer);timer=null;$('play').textContent='Play gate explanation';}
function worldKey(){return `gate-ledger-v1/${seed}/${rho}/${shift}`;}
function loadNote(){const key=worldKey();let saved=tabSaved.get(key)||'',unavailable=false;try{if(!tabSaved.has(key))saved=localStorage.getItem(key)||'';}catch{unavailable=true;}$('note').value=drafts.has(key)?drafts.get(key):saved;$('notestatus').textContent=drafts.has(key)?'Unsaved edit restored for this case.':unavailable?'Device storage unavailable. Notes can stay in this tab or be exported.':'';}
function svgElement(tag,attrs,text){const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);if(text!==undefined)el.textContent=text;return el;}
function draw(){
 const svg=$('scatter');for(const child of [...svg.children])if(!['title','desc'].includes(child.tagName))child.remove();
 const w=world(arrays,rho,shift,'global_quantile'),matched=world(arrays,rho,shift,'gated_quantile');
 const points=w.scores.slice(0,512),xs=arrays[2].slice(0,512),minX=Math.min(-3,...xs),maxX=Math.max(3,...xs),minY=Math.min(-3,...points),maxY=Math.max(5,...points);
 const px=x=>60+(x-minX)/(maxX-minX)*600,py=y=>400-(y-minY)/(maxY-minY)*350;
 svg.append(svgElement('rect',{x:px(1),y:30,width:660-px(1),height:370,class:'gate'}));
 svg.append(svgElement('path',{d:`M60 30V400H660`,fill:'none',stroke:'var(--line)'}));
 svg.append(svgElement('path',{d:`M${px(1)} 30V400`,class:'gate-line'}));
 for(const [name,cutoff] of [['global',w.cutoff],['matched',matched.cutoff]])svg.append(svgElement('path',{d:`M60 ${py(cutoff)}H660`,class:name+'-line'}));
 points.forEach((y,i)=>{
  const excluded=phase>=2&&!w.gates[i],alert=phase>=3&&w.gates[i]&&y>matched.cutoff;
  const x=px(xs[i]),v=py(y),color=w.labels[i]?'var(--orange)':'var(--mint)';
  const dot=w.labels[i]?svgElement('path',{d:`M${x} ${v-3}l3 3-3 3-3-3Z`,fill:'none',stroke:color}):svgElement('circle',{cx:x,cy:v,r:2.2,fill:color});
  dot.setAttribute('opacity',excluded?'.08':alert?'1':'.8');svg.append(dot);
 });
 for(const tick of [-2,0,1,2])svg.append(svgElement('text',{x:px(tick),y:418,'text-anchor':'middle'},String(tick)));
 for(const tick of [0,2,4])svg.append(svgElement('text',{x:50,y:py(tick)+4,'text-anchor':'end'},String(tick)));
 svg.append(svgElement('text',{x:60,y:447},'Trigger score →'));
 svg.append(svgElement('text',{x:65,y:20},'Anomaly score ↑'));
 svg.append(svgElement('text',{x:px(1)+7,y:44},'gate > 1'));
 svg.append(svgElement('text',{x:62,y:py(w.cutoff)-7},'global cutoff'));
 svg.append(svgElement('text',{x:475,y:py(matched.cutoff)-7},'gate-matched'));
}
function centerGate(){const wrap=document.querySelector('.chartwrap'),gate=$('scatter').querySelector('.gate-line');if(!gate)return;const x=Number(gate.getAttribute('d').match(/^M([\d.e+-]+)/)[1]);wrap.scrollLeft=Math.max(0,x*$('scatter').getBoundingClientRect().width/700-wrap.clientWidth/2);}
new ResizeObserver(centerGate).observe(document.querySelector('.chartwrap'));
function explanation(){
 const texts=['All points shown. Play explains selection in three steps.','1 / The trigger gate is fixed at X > 1. It is not fitted to test outcomes.','2 / Only gated flows reach anomaly review. Excluded anomalies are still missed.','3 / Apply the gate-matched cutoff inside that selected population. Counts below use every test row.'];
 $('motiontext').textContent=texts[phase];draw();
}
function render(){
 current=index.results.rows.find(r=>r.seed===seed&&r.rho===rho&&r.shift===shift);
 $('seedvalue').textContent=seed;$('seed').setAttribute('aria-valuetext','Saved seed '+seed);
 $('condition').textContent=shift?'Shifted population: calibration and test scores are not exchangeable. A 5% marginal rank guarantee does not apply.':'Stationary authored population: matching the gate aligns calibration and review populations. Individual realized rates can still exceed 5%.';
 $('condition').classList.toggle('shifted',!!shift);
 const first=current.policies.global_quantile;
 $('gatecount').textContent=`${first.gated_benign} / ${first.benign} benign rows reviewed · ${first.gated_anomalies} / ${first.anomalies} anomalies reviewed. ${first.anomalies-first.gated_anomalies} anomalies excluded by the gate.`;
 $('policies').replaceChildren();
 for(const policy of ['global_quantile','gated_quantile','three_sigma','population_global']){
  const n=current.policies[policy],div=document.createElement('div');div.className='policy';
  const top=document.createElement('div');top.className='policy-top';
  const label=document.createElement('span');label.className='policy-name';label.textContent=names[policy];
  const number=document.createElement('span');number.className='policy-number';number.textContent=pct(n.false_alerts,n.gated_benign);
  top.append(label,number);const p=document.createElement('p');p.textContent=`${n.false_alerts}/${n.gated_benign} gated benign rows alerted · ${pct(n.false_alerts,n.benign)} of all benign rows. Anomaly recall: ${pct(n.true_alerts,n.gated_anomalies)} gated / ${pct(n.true_alerts,n.anomalies)} overall. Cutoff ${n.threshold.toFixed(3)}.`;
  div.append(top,p);$('policies').append(div);
 }
 loadNote();phase=0;explanation();requestAnimationFrame(centerGate);
}
async function select(){
 stop();$('worldview').hidden=true;const selectedSeed=seed;const id=++requestId;$('export').disabled=true;$('loading').textContent='Loading saved inputs…';
 try{
  if(!cache.has(selectedSeed)){const response=await fetch(`inputs/${selectedSeed}.json`);if(!response.ok)throw new Error(`HTTP ${response.status}`);const values=await response.json();if(values.length!==4||values.some(a=>a.length!==4096))throw new Error('Unexpected input shape');cache.set(selectedSeed,values);}
  if(id!==requestId)return;arrays=cache.get(selectedSeed);render();$('worldview').hidden=false;$('loading').textContent=`Saved seed ${seed} loaded. Authored scores; no live network detector.`;$('export').disabled=false;$('retry').hidden=true;
 }catch(error){if(id!==requestId)return;$('loading').textContent=`Evidence unavailable (${error.message}). Retry to continue.`;$('retry').hidden=false;}
}
async function start(){
 try{const r=await fetch('index.json');if(!r.ok)throw new Error(`HTTP ${r.status}`);index=await r.json();if(index.results.rows.length!==192)throw new Error('Incomplete saved world index');
  $('cells').replaceChildren();for(const row of index.summary){const tr=document.createElement('tr');for(const value of [row.rho,row.shift,...['global_quantile','gated_quantile','three_sigma'].map(p=>(row.policies[p].gated_false_alarm_rate*100).toFixed(2)+'%')]){const td=document.createElement('td');td.textContent=value;tr.append(td);}$('cells').append(tr);}
  $('app').hidden=false;await select();
 }catch(error){$('loading').textContent=`Saved index unavailable (${error.message}). Retry to continue.`;$('retry').hidden=false;}
}
$('retry').onclick=()=>index?select():start();
for(const id of ['rho','shift'])for(const button of $(id).querySelectorAll('button'))button.onclick=()=>{for(const b of $(id).querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===button));if(id==='rho')rho=Number(button.dataset.value);else shift=Number(button.dataset.value);select();};
$('seed').oninput=()=>{seed=Number($('seed').value);$('seedvalue').textContent=seed;$('seed').setAttribute('aria-valuetext','Saved seed '+seed);select();};
$('play').onclick=()=>{if(timer){stop();return;}if(reduced.matches){$('motiontext').textContent='Reduced motion is active. Use Next step for the static explanation.';return;}$('scatter').scrollIntoView({block:'center',behavior:'instant'});phase=0;explanation();$('play').textContent='Stop explanation';timer=setInterval(()=>{phase++;explanation();if(phase===3)stop();},1100);};
$('step').onclick=()=>{stop();phase=phase===3?0:phase+1;explanation();};$('rewind').onclick=()=>{stop();phase=0;explanation();};
reduced.addEventListener('change',()=>{if(reduced.matches)stop();});document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)stop();}).observe($('scatter'));
$('note').addEventListener('input',()=>drafts.set(worldKey(),$('note').value));$('note').addEventListener('focus',stop);
$('save').onclick=()=>{const key=worldKey(),value=$('note').value;tabSaved.set(key,value);drafts.delete(key);try{localStorage.setItem(key,value);$('notestatus').textContent='Note saved in this browser for this case.';}catch{$('notestatus').textContent='Note kept in this tab only. Browser storage refused the save; export it to keep a copy.';}};
$('cancel').onclick=()=>{drafts.delete(worldKey());loadNote();};$('clear').onclick=()=>{const key=worldKey();try{localStorage.removeItem(key);drafts.delete(key);tabSaved.delete(key);$('note').value='';$('notestatus').textContent='Saved note cleared for this case.';}catch{$('notestatus').textContent='Could not clear browser storage. Your current note is still here.';}};
function download(data,name){const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$('export').onclick=()=>download({world:current,note:$('note').value,input_sha256:index.raw_sha256,scope:'Authored Gaussian score diagnostic; no operational network detection, paper reproduction or safety certification.'},`gate-ledger-S${seed}-R${rho}-D${shift}.json`);
$('preflight').onclick=async()=>{
 custom=null;$('customexport').disabled=true;$('customresult').hidden=true;
 try{
  const a=$('calfile').files[0],b=$('testfile').files[0];if(!a||!b)throw new Error('Choose both calibration and evaluation files.');if(a.size>5_000_000||b.size>5_000_000)throw new Error('Each file must be at most 5 MB.');
  const cal=parseCsv(await a.text()),test=parseCsv(await b.text(),true),cutoff=calibrate(cal.map(r=>r[0]),cal.map(r=>r[1]===1),'gated_quantile'),counts=countRows(test.map(r=>r[0]),test.map(r=>r[1]===1),test.map(r=>r[2]===1),cutoff);
  custom={scope:'Local score preflight; user-supplied labels and stationarity are unverified. No model fit, safety certification or data upload.',alpha:.05,calibration_count:cal.length,gated_calibration_count:cal.filter(r=>r[1]===1).length,cutoff,cutoff_meaning:cutoff===null?'Positive infinity: too few gated calibration rows for a finite 5% quantile':'Strict score > cutoff inside gate',counts};
  $('customresult').textContent=JSON.stringify(custom,null,2);$('customresult').hidden=false;$('customexport').disabled=false;$('customstatus').textContent=cutoff===null?'No finite cutoff: retain the no-alert fallback. More matching calibration observations are needed.':'Receipt computed locally. Stationarity, benign calibration labels and independence still require review.';
 }catch(error){$('customstatus').textContent=error.message;}
};
$('customexport').onclick=()=>download(custom,'gate-ledger-local-receipt.json');
for(const id of ['calfile','testfile'])$(id).onchange=()=>{custom=null;$('customexport').disabled=true;$('customresult').hidden=true;$('customstatus').textContent='Files changed. Run the preflight again to compute a current receipt.';};
$('theme').onclick=()=>{const light=document.documentElement.dataset.theme!=='light';document.documentElement.dataset.theme=light?'light':'dark';$('theme').setAttribute('aria-pressed',String(light));};
$('size').onclick=()=>{const large=$('size').getAttribute('aria-pressed')!=='true';$('size').setAttribute('aria-pressed',String(large));document.documentElement.style.fontSize=large?'20px':'16px';};
start();
