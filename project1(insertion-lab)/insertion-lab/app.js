const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
function show(v){$$('.view').forEach(e=>e.classList.toggle('on',e.id==='v-'+v));$$('nav button[data-v]').forEach(b=>b.classList.toggle('on',b.dataset.v===v));scrollTo({top:0});if(v==='ana')drawAna();if(v==='cmp')drawCmp();if(v==='report')drawRep();if(v==='plan')renderPlan();history.replaceState(null,'','#'+v)}
$$('nav button[data-v]').forEach(b=>b.onclick=()=>show(b.dataset.v));$$('[data-go]').forEach(b=>b.onclick=()=>show(b.dataset.go));
$('#theme').onclick=()=>{const r=document.documentElement;const dk=matchMedia('(prefers-color-scheme:dark)').matches;const cur=r.dataset.theme||(dk?'dark':'light');r.dataset.theme=cur==='dark'?'light':'dark'};
/* ---------- algorithms ---------- */
function ins(a){let c=0,s=0;for(let i=1;i<a.length;i++){const k=a[i];let j=i-1;while(j>=0){c++;if(a[j]>k){a[j+1]=a[j];s++;j--}else break}a[j+1]=k}return{c,s}}
function mrg(a){let c=0,m=0;const t=new Array(a.length);(function r(l,h){if(h-l<2)return;const md=(l+h)>>1;r(l,md);r(md,h);let i=l,j=md,k=l;while(i<md&&j<h){c++;t[k++]=a[i]<=a[j]?a[i++]:a[j++];m++}while(i<md){t[k++]=a[i++];m++}while(j<h){t[k++]=a[j++];m++}for(k=l;k<h;k++)a[k]=t[k];m+=h-l})(0,a.length);return{c,s:m}}
function gen(n,t){const a=new Array(n);for(let i=0;i<n;i++)a[i]=t==='sorted'?i+1:t==='reverse'?n-i:Math.floor(Math.random()*n*10);return a}
const isSorted=a=>a.every((v,i)=>!i||a[i-1]<=v);
/* step generator: real insertion sort that records a snapshot per operation */
function steps(src){const a=[...src],E=[];let c=0,s=0;const snap=(o)=>E.push({d:o.d||[...a],hole:-1,cmp:-1,sh:-1,sorted:0,key:null,line:0,msg:'',c,s,done:false,...o});
snap({msg:'Array loaded. The first element is a sorted portion of size 1.'});
for(let i=1;i<a.length;i++){const k=a[i];let j=i-1;const D=()=>{const d=[...a];d[j+1]=k;return d};
snap({line:1,hole:i,sorted:i,key:k,msg:`i = ${i}: take Key = ${k}. Look left from j = ${j}.`});
while(j>=0){c++;if(a[j]>k){snap({line:2,d:D(),hole:j+1,cmp:j,sorted:i,key:k,msg:`Comparing Key = ${k} with element ${a[j]}. ${a[j]} > ${k}, so it must move right.`});a[j+1]=a[j];s++;snap({line:3,d:(()=>{const d=[...a];d[j]=k;return d})(),hole:j,sh:j+1,sorted:i,key:k,msg:`Shift: ${a[j+1]} moves one position to the right.`});j--}
else{snap({line:2,d:D(),hole:j+1,cmp:j,sorted:i,key:k,msg:`Comparing Key = ${k} with element ${a[j]}. ${a[j]} ≤ ${k}, so the scan stops.`});break}}
a[j+1]=k;snap({line:4,hole:j+1,sorted:i,key:k,msg:`Inserting ${k} at index ${j+1}.`})}
snap({sorted:a.length,done:true,msg:'Done. The array is sorted.'});return E}
/* ---------- visualizer ---------- */
const PC=['for i = 1 to n - 1:','    key = arr[i]; j = i - 1','    while j >= 0 and arr[j] > key:','        arr[j+1] = arr[j]; j = j - 1','    arr[j+1] = key'];
let orig=[9,5,7,3,8,1],E=[],p=0,tm=null;
function load(a){stop();orig=a;E=steps(a);p=0;$('#vSum').innerHTML='';draw()}
function draw(){const e=E[p],mx=Math.max(...orig),mn=Math.min(...orig,0),sp=(mx-mn)||1;
$('#bars').innerHTML=e.d.map((v,i)=>`<div class="${i===e.hole&&e.key!==null?'ky':i===e.cmp?'cm':i===e.sh?'sh':(i<=e.sorted||e.done)?'so':''}" style="height:${12+(v-mn)/sp*88}%"><span>${v}</span></div>`).join('');
$('#vCode').innerHTML=PC.map((l,i)=>`<div class="${i===e.line&&!e.done&&p>0?'hl':''}">${l.replace(/ /g,'&nbsp;')}</div>`).join('');
$('#vMsg').textContent=e.msg;$('#sS').textContent=p;$('#sC').textContent=e.c;$('#sH').textContent=e.s;$('#sN').textContent=orig.length;$('#sK').textContent=e.key??'–';$('#sT').textContent=e.done?'Finished':tm?'Running':p?'Paused':'Ready';
$('#vPlay').textContent=tm?'⏸ Pause':(p>0&&!e.done?'▶ Resume':'▶ Start');
if(e.done)$('#vSum').innerHTML=`<div class="box dk"><b>Result</b><br>Original: <span class="mono">[${orig}]</span><br>Sorted: <span class="mono">[${e.d}]</span><br>Comparisons: ${e.c} · Shifts: ${e.s} · Total steps: ${p}</div>`}
function stop(){clearInterval(tm);tm=null}
function tick(){if(p<E.length-1){p++;draw()}else{stop();draw()}}
$('#vPlay').onclick=()=>{if(tm){stop();draw();return}if(E[p].done)load(orig);tm=setInterval(tick,1100-$('#vSp').value*100);draw()};
$('#vSp').oninput=()=>{if(tm){stop();tm=setInterval(tick,1100-$('#vSp').value*100)}};
$('#vStep').onclick=()=>{stop();tick();draw()};$('#vReset').onclick=()=>load(orig);
$('#vSet').onclick=()=>{const t=$('#arrIn').value.split(/[\s,;]+/).filter(Boolean),a=t.map(Number);if(!a.length||a.some(x=>!isFinite(x))||a.length>40){$('#vErr').textContent='Enter 1–40 valid numbers separated by commas.';return}$('#vErr').textContent='';load(a)};
$('#vRnd').onclick=()=>{const n=Math.min(40,Math.max(2,+$('#vN').value||10));const a=Array.from({length:n},()=>1+Math.floor(Math.random()*99));$('#arrIn').value=a.join(', ');$('#vErr').textContent='';load(a)};
/* ---------- experiment ---------- */
let R=[];const SZ=[100,500,1000,2000,3000,4000,5000],selS=new Set([100,500,1000,2000,3000,4000,5000]),selD=new Set(['sorted','reverse','random']);
function chips(){$('#cD').innerHTML=['sorted','reverse','random'].map(d=>`<button class="chip ${selD.has(d)?'on':''}" data-d="${d}" aria-pressed="${selD.has(d)}">${d}</button>`).join('');
$('#cS').innerHTML=[...new Set([...SZ,...selS])].sort((a,b)=>a-b).map(n=>`<button class="chip ${selS.has(n)?'on':''}" data-s="${n}" aria-pressed="${selS.has(n)}">${n}</button>`).join('');
$$('[data-d]').forEach(b=>b.onclick=()=>{const d=b.dataset.d;selD.has(d)?selD.delete(d):selD.add(d);chips()});$$('[data-s]').forEach(b=>b.onclick=()=>{const n=+b.dataset.s;selS.has(n)?selS.delete(n):selS.add(n);chips()})}
chips();$('#cuB').onclick=()=>{const n=Math.round(+$('#cu').value);if(n>=100&&n<=5000){selS.add(n);chips();$('#cu').value=''}else alert('Size must be between 100 and 5,000.')};
const med=a=>{a=[...a].sort((x,y)=>x-y);const m=a.length>>1;return a.length%2?a[m]:(a[m-1]+a[m])/2};
const yld=()=>new Promise(r=>setTimeout(r,0));
$('#run').onclick=async()=>{const sizes=[...selS].sort((a,b)=>a-b),ds=['sorted','reverse','random'].filter(d=>selD.has(d)),al=$('#cA').value==='both'?['ins','mrg']:[$('#cA').value];
if(!sizes.length||!ds.length)return alert('Select at least one size and one distribution.');
$('#run').disabled=true;R=[];let done=0;const tot=sizes.length*ds.length*al.length;
for(const n of sizes)for(const d of ds){const base=gen(n,d);for(const a of al){const f=a==='ins'?ins:mrg;f(base.slice());const ts=[];let res;
for(let r=0;r<5;r++){const arr=base.slice();const t0=performance.now();res=f(arr);const t1=performance.now();ts.push(t1-t0);if(!isSorted(arr))throw new Error('Sort failed')}
R.push({alg:a==='ins'?'Insertion':'Merge',n,dist:d,ms:med(ts),c:res.c,s:res.s});done++;$('#pg').style.width=done/tot*100+'%';$('#pt').textContent=`Running ${done}/${tot}: ${a==='ins'?'Insertion':'Merge'} · n=${n} · ${d}`;await yld()}}
$('#pt').textContent=`Finished ${tot} experiments. Median of 5 runs, in ms.`;$('#run').disabled=false;table()};
let sk='n',sd=1;
function table(){if(!R.length){$('#tb').innerHTML='<div class="empty">No results yet. Choose a configuration and press RUN EXPERIMENT.</div>';return}
const f=$('#fl').value,rows=R.filter(r=>!f||r.dist===f).sort((a,b)=>(a[sk]>b[sk]?1:a[sk]<b[sk]?-1:0)*sd);
const H=[['alg','Algorithm'],['n','Input Size'],['dist','Distribution'],['ms','Time (ms)'],['c','Comparisons'],['s','Shifts / Moves']];
$('#tb').innerHTML=`<div class="tw"><table><tr>${H.map(h=>`<th data-k="${h[0]}">${h[1]}${sk===h[0]?(sd>0?' ▲':' ▼'):''}</th>`).join('')}</tr>${rows.map(r=>`<tr><td>${r.alg}</td><td class="n">${r.n}</td><td>${r.dist}</td><td class="n">${r.ms.toFixed(3)}</td><td class="n">${r.c.toLocaleString()}</td><td class="n">${r.s.toLocaleString()}</td></tr>`).join('')}</table></div>`;
$$('th[data-k]').forEach(t=>t.onclick=()=>{sd=sk===t.dataset.k?-sd:1;sk=t.dataset.k;table()})}
$('#fl').onchange=table;table();
function dl(){if(!R.length)return alert('No results to export yet.');const s='algorithm,n,distribution,median_ms,comparisons,shifts_or_moves\n'+R.map(r=>[r.alg,r.n,r.dist,r.ms.toFixed(4),r.c,r.s].join(',')).join('\n');saveFile('insertion-lab-results.csv',new Blob([s],{type:'text/csv'}))}
$('#csv').onclick=dl;$('#csv2').onclick=dl;$('#clr').onclick=()=>{if(confirm('Delete all experiment results?')){R=[];$('#pg').style.width=0;$('#pt').textContent='';table()}};
/* ---------- charts (hand-built SVG) ---------- */
const DC={sorted:'#171717',reverse:'#E94B16',random:'#FF9F6B'};
function line(series,xl,yl){const pts=series.flatMap(s=>s.p);if(!pts.length)return'<div class="empty">No data for this chart.</div>';const W=560,H=300,L=64,B=44,T=14,Rr=14,mx=Math.max(...pts.map(p=>p[0])),my=Math.max(...pts.map(p=>p[1]))||1;
const X=x=>L+x/mx*(W-L-Rr),Y=y=>H-B-y/my*(H-B-T);let g='';for(let i=0;i<=4;i++){const v=my*i/4;g+=`<line x1="${L}" x2="${W-Rr}" y1="${Y(v)}" y2="${Y(v)}" stroke="#e8dcd2"/><text x="${L-6}" y="${Y(v)+4}" text-anchor="end" font-size="10" fill="#77716D" font-family="JetBrains Mono">${v>=1000?(v/1000).toFixed(1)+'k':v<10?v.toFixed(2):Math.round(v)}</text><text x="${X(mx*i/4)}" y="${H-B+16}" text-anchor="middle" font-size="10" fill="#77716D" font-family="JetBrains Mono">${Math.round(mx*i/4)}</text>`}
const P=series.map(s=>`<path d="${s.p.map((q,i)=>(i?'L':'M')+X(q[0])+' '+Y(q[1])).join('')}" fill="none" stroke="${s.c}" stroke-width="2.5" ${s.dash?'stroke-dasharray="6 4"':''}/>${s.dash&&!s.pt?'':s.p.map(q=>`<circle cx="${X(q[0])}" cy="${Y(q[1])}" r="4" fill="${s.c}"><title>${s.name}: n=${q[0]}, ${+q[1].toPrecision(4)}</title></circle>`).join('')}`).join('');
return`<svg viewBox="0 0 ${W} ${H}" role="img"><rect width="${W}" height="${H}" fill="#fff" rx="10"/>${g}${P}<text x="${(W+L)/2}" y="${H-6}" text-anchor="middle" font-size="11" fill="#171717">${xl}</text><text transform="translate(13 ${H/2}) rotate(-90)" text-anchor="middle" font-size="11" fill="#171717">${yl}</text></svg><div class="lg">${series.map(s=>`<span><i style="background:${s.c}"></i>${s.name}</span>`).join('')}</div>`}
const ser=(alg,key,dists,dash)=>dists.map(d=>({name:`${alg} · ${d}`,c:DC[d],dash,pt:1,p:R.filter(r=>r.alg===alg&&r.dist===d).sort((a,b)=>a.n-b.n).map(r=>[r.n,r[key]])})).filter(s=>s.p.length);
const slope=(alg,d,k)=>{const r=R.filter(x=>x.alg===alg&&x.dist===d&&x[k]>0).sort((a,b)=>a.n-b.n);if(r.length<2)return null;const a=r[0],b=r[r.length-1];return Math.log(b[k]/a[k])/Math.log(b.n/a.n)};
function drawAna(){if(!R.length){$('#an').innerHTML='<div class="empty">No experiment data yet. Run an experiment first.</div>';return}
const D=['sorted','reverse','random'],d=$('#aD').value,box=(t,h)=>`<div class="box ch"><b>${t}</b>${h}</div>`;
const th=(f,c,n)=>{const m=R.filter(r=>r.alg==='Insertion'&&r.dist===d).sort((a,b)=>a.n-b.n);if(!m.length)return null;const e=m[m.length-1][f]||1,mx=m[m.length-1].n;return{name:n,c,dash:1,p:m.map(r=>[r.n,f==='ms'?0:0]).map((q,i)=>[m[i].n,f(m[i].n/mx)])}};
const meas=R.filter(r=>r.alg==='Insertion'&&r.dist===d).sort((a,b)=>a.n-b.n),last=meas[meas.length-1],tser=last?[{name:`Measured (${d}), normalized`,c:'#171717',pt:1,p:meas.map(r=>[r.n,r.ms/last.ms])},{name:'O(n) model',c:'#FF9F6B',dash:1,p:meas.map(r=>[r.n,r.n/last.n])},{name:'O(n²) model',c:'#E94B16',dash:1,p:meas.map(r=>[r.n,(r.n/last.n)**2])}]:[];
const ms=['Insertion','Merge'].flatMap(a=>[{name:`${a} · ${d}`,c:a==='Insertion'?'#E94B16':'#171717',dash:a==='Merge',pt:1,p:R.filter(r=>r.alg===a&&r.dist===d).sort((x,y)=>x.n-y.n).map(r=>[r.n,r.ms])}]).filter(s=>s.p.length);
const sl=D.map(x=>[x,slope('Insertion',x,'ms'),slope('Insertion',x,'c')]).filter(x=>x[1]!==null);
const I=[];const at=(dd)=>R.filter(r=>r.alg==='Insertion'&&r.dist===dd).sort((a,b)=>b.n-a.n)[0];const so=at('sorted'),rv=at('reverse'),rn=at('random');
if(so&&rv&&so.n===rv.n)I.push(`At n=${so.n}: reverse took ${rv.ms.toFixed(3)} ms vs ${so.ms.toFixed(3)} ms sorted (${(rv.ms/so.ms).toFixed(1)}×). Shifts: ${rv.s.toLocaleString()} vs ${so.s}.`);
if(rv&&rn&&rv.n===rn.n)I.push(`Random input measured ${rn.s.toLocaleString()} shifts at n=${rn.n}, about ${(rn.s/rv.s*100).toFixed(0)}% of reverse-sorted (theory ≈ 50%).`);
sl.forEach(x=>I.push(`${x[0]}: log-log slope of time ≈ ${x[1].toFixed(2)}, of comparisons ≈ ${x[2].toFixed(2)} (1 ≈ linear, 2 ≈ quadratic).`));
$('#an').innerHTML=`<div class="grid2">${box('1 · Runtime vs n (Insertion)',line(ser('Insertion','ms',D),'Input size n','Time (ms)'))}${box('2 · Insertion vs Merge ('+d+')',line(ms,'Input size n','Time (ms)'))}${box('3 · Comparisons (Insertion)',line(ser('Insertion','c',D),'Input size n','Comparisons'))}${box('4 · Shifts (Insertion)',line(ser('Insertion','s',D),'Input size n','Shifts'))}${box('5 · Measured vs theoretical growth',line(tser,'Input size n','Normalized to value at max n')+'<p class="warn">Dashed curves are illustrative normalized growth models, not measured times.</p>')}
<div class="box"><b>Insights from your data</b><ul class="ins">${I.map(i=>`<li>${i}</li>`).join('')||'<li>Run more sizes/distributions for insights.</li>'}</ul><p class="warn">Theory counts operations; measured time also depends on the JS engine, JIT warm-up, caches and timer resolution, so small n is noisy.</p></div></div>`}
function drawCmp(){const m=Math.max(0,...R.map(r=>r.n)),rows=R.filter(r=>r.n===m);if(!rows.length){$('#cp').innerHTML='<div class="empty">Run an experiment with Both algorithms to see the head-to-head.</div>';return}
$('#cp').innerHTML=`<b>Head-to-head at n = ${m}</b><div class="tw"><table><tr><th>Distribution</th><th>Algorithm</th><th>Time (ms)</th><th>Comparisons</th><th>Shifts / Moves</th></tr>${rows.sort((a,b)=>a.dist.localeCompare(b.dist)||a.alg.localeCompare(b.alg)).map(r=>`<tr><td>${r.dist}</td><td>${r.alg}</td><td class="n">${r.ms.toFixed(3)}</td><td class="n">${r.c.toLocaleString()}</td><td class="n">${r.s.toLocaleString()}</td></tr>`).join('')}</table></div>`}
function drawRep(){if(!R.length){$('#rep').innerHTML='<div class="empty">Experimental data is not yet available. Run an experiment in the Experiment Lab first.</div>';return}
const m=Math.max(...R.map(r=>r.n)),sizes=[...new Set(R.map(r=>r.n))].sort((a,b)=>a-b),ds=[...new Set(R.map(r=>r.dist))],g=(a,d)=>R.find(r=>r.alg===a&&r.dist===d&&r.n===m);
const row=r=>r?`<td class="n">${r.ms.toFixed(3)}</td><td class="n">${r.c.toLocaleString()}</td><td class="n">${r.s.toLocaleString()}</td>`:'<td>–</td><td>–</td><td>–</td>';
const sl=ds.map(d=>[d,slope('Insertion',d,'c')]).filter(x=>x[1]!==null).map(x=>`${x[0]}: ${x[1].toFixed(2)}`).join(' · ');
const so=g('Insertion','sorted'),rv=g('Insertion','reverse'),ms=g('Merge','random'),ir=g('Insertion','random');
$('#rep').innerHTML=`<h1>Insertion Sort: Empirical Performance Analysis</h1><small>Generated ${new Date().toLocaleDateString()} from live measurements</small>
<h3>Objective & Algorithm</h3>Implement Insertion Sort, measure its running time for n = ${sizes[0]}–${m}, and compare with theory and with Merge Sort. Insertion Sort grows a sorted prefix by shifting larger elements right and inserting each key.
<h3>Methodology</h3>Sizes: ${sizes.join(', ')}. Distributions: ${ds.join(', ')}. Each case: 1 warm-up then 5 timed runs on fresh copies (generation excluded); median via performance.now(). Comparisons = arr[j] &gt; key tests; shifts = arr[j+1] = arr[j].
<h3>Results at n = ${m}</h3><table><tr><th>Algorithm</th><th>Dist.</th><th>ms</th><th>Comparisons</th><th>Shifts/Moves</th></tr>${ds.flatMap(d=>['Insertion','Merge'].map(a=>g(a,d)?`<tr><td>${a}</td><td>${d}</td>${row(g(a,d))}</tr>`:'')).join('')}</table>
<h3>Main Findings</h3><ul>${so&&rv?`<li>Sorted ran in ${so.ms.toFixed(3)} ms vs ${rv.ms.toFixed(3)} ms reverse-sorted (${(rv.ms/Math.max(so.ms,1e-6)).toFixed(1)}×); shifts ${so.s} vs ${rv.s.toLocaleString()}.</li>`:''}${ir&&rv?`<li>Random shifts were ${(ir.s/rv.s*100).toFixed(0)}% of the worst case.</li>`:''}${sl?`<li>Growth exponent of comparisons (log-log slope): ${sl}.</li>`:''}</ul>
<h3>Comparison with Merge Sort</h3>${ms&&ir?`On random input at n=${m}, Merge Sort took ${ms.ms.toFixed(3)} ms vs ${ir.ms.toFixed(3)} ms for Insertion (${(ir.ms/ms.ms).toFixed(1)}×), using ${ms.c.toLocaleString()} vs ${ir.c.toLocaleString()} comparisons, at the cost of O(n) extra memory.`:'Run both algorithms on random input to include this comparison.'}
<h3>Conclusion</h3>Measured counts follow the theory: near-linear for sorted input and quadratic for reverse/random input. Insertion Sort suits small or nearly sorted data; Merge Sort scales better. Timings are machine-dependent.`}
async function saveFile(name,blob){try{const d=window.claude&&await claude.use('downloads');if(d){await d.save({filename:name,data:blob});return}}catch(e){if(e&&e.code==='declined')return}
const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(a.href)},1500)}
$('#pdf').onclick=async()=>{drawRep();const m=$('#pdfm');if(!R.length){m.textContent='Run an experiment first.';return}
try{m.textContent='Building PDF…';const cv=await html2canvas($('#rep'),{scale:2,backgroundColor:'#fff'}),{jsPDF}=window.jspdf,pdf=new jsPDF('p','mm','a4');let w=190,h=cv.height*w/cv.width;if(h>277){w=w*277/h;h=277}
pdf.addImage(cv.toDataURL('image/jpeg',.95),'JPEG',(210-w)/2,10,w,h);await saveFile('insertion-lab-report.pdf',pdf.output('blob'));m.textContent=''}catch(e){m.textContent='PDF failed ('+(e.message||e)+'). Try Ctrl+P instead.'}};
/* ---------- Smart Daily Planner (reuses the Insertion Sort pattern on task objects) ---------- */
/*A*/
const PR={High:0,Medium:1,Low:2};
const dk=t=>(t.due||'9999-99-99')+' '+(t.time||'23:59');
const CMP={due:(a,b)=>dk(a)>dk(b)?1:dk(a)<dk(b)?-1:0,prio:(a,b)=>PR[a.prio]-PR[b.prio],comb:(a,b)=>PR[a.prio]-PR[b.prio]||CMP.due(a,b)};
/* Generic insertion sort over objects. Starts at index `start` so a new item appended to a sorted list is inserted incrementally.
   Shifts only when cmp(a[j],key) > 0, so equal items keep their order (stable). Records one snapshot per operation. */
function isortT(list,cmp,start,label,incr){const a=[...list],ev=[];let c=0,s=0;
const sn=o=>ev.push({d:[...a],hole:-1,cmp:-1,sh:-1,line:0,msg:'',c,s,key:null,done:false,...o});
sn({msg:a.length<2?'Fewer than two tasks: nothing to compare.':'Sorted list before insertion. Starting insertion sort.'});
for(let i=Math.max(1,start);i<a.length;i++){const k=a[i];let j=i-1;const D=()=>{const d=[...a];d[j+1]=k;return d};
sn({line:1,hole:i,key:k,msg:`Key = "${k.title}". Scan left from j = ${j}.`});
while(j>=0){c++;if(cmp(a[j],k)>0){sn({line:2,d:D(),hole:j+1,cmp:j,key:k,msg:`Compare "${k.title}" with "${a[j].title}": the earlier task must come later, so it shifts right.`});a[j+1]=a[j];s++;const d2=[...a];d2[j]=k;sn({line:3,d:d2,hole:j,sh:j+1,key:k,msg:`Shift "${a[j+1].title}" one position to the right.`});j--}
else{sn({line:2,d:D(),hole:j+1,cmp:j,key:k,msg:`Compare "${k.title}" with "${a[j].title}": already in order, stop scanning.`});break}}
a[j+1]=k;sn({line:4,hole:j+1,key:k,msg:`Insert "${k.title}" at position ${j+1}.`})}
sn({done:true,msg:'Done. The list is sorted.'});return{arr:a,c,s,ev,before:incr?list.slice(0,start):list,label}}
/*B*/
const PK='il_tasks',SK='il_sort',PCT=['for i = start to n - 1:','    key = tasks[i]; j = i - 1','    while j >= 0 and compare(tasks[j], key) > 0:','        tasks[j+1] = tasks[j]; j = j - 1','    tasks[j+1] = key'];
let T=[],SB='comb',tr=null,xi=0,xt=null,fl='all',ed=null;
try{T=JSON.parse(localStorage.getItem(PK)||'[]');SB=localStorage.getItem(SK)||'comb';if(!Array.isArray(T))T=[];if(!CMP[SB])SB='comb'}catch(e){T=[]}
const pSave=()=>{try{localStorage.setItem(PK,JSON.stringify(T));localStorage.setItem(SK,SB)}catch(e){}};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SBL={comb:'Priority + Due date',due:'Due date',prio:'Priority'};
function run(list,start,label,incr){xStop();tr=isortT(list,CMP[SB],start,label,incr);T=tr.arr;xi=0;pSave();renderPlan();renderX()}
function renderPlan(){const n=new Date(),p2=v=>String(v).padStart(2,'0'),today=[n.getFullYear(),p2(n.getMonth()+1),p2(n.getDate())].join('-'),now=today+' '+n.toTimeString().slice(0,5);
const tot=T.length,dn=T.filter(t=>t.done).length,od=t=>!t.done&&t.due&&dk(t)<now,tdl=T.filter(t=>t.due===today),tdd=tdl.filter(t=>t.done).length,up=T.filter(t=>!t.done&&t.due>today).length;
$('#pS').innerHTML=[['Total Tasks',tot],['Completed',dn],['Pending',tot-dn],['Overdue',T.filter(od).length],['Daily Progress',tdl.length?Math.round(tdd/tdl.length*100)+'%':'–'],['Upcoming',up]].map(x=>`<div><small>${x[0]}</small><b>${x[1]}</b></div>`).join('');
$('#pTabs').innerHTML=['all','today','upcoming','completed'].map(k=>`<button class="chip ${fl===k?'on':''}" data-t="${k}">${k[0].toUpperCase()+k.slice(1)}</button>`).join('');
const q=$('#pQ').value.toLowerCase(),c=$('#pCat').value;
const L=T.filter(t=>(fl==='all'||(fl==='today'&&t.due===today)||(fl==='upcoming'&&!t.done&&t.due>today)||(fl==='completed'&&t.done))&&(!c||t.cat===c)&&(!q||(t.title+' '+t.desc).toLowerCase().includes(q)));
$('#pL').innerHTML=L.length?L.map(t=>`<div class="trow ${t.done?'dn':''}"><input type="checkbox" data-act="tg" data-id="${esc(t.id)}" aria-label="Mark complete" ${t.done?'checked':''}><div style="flex:1"><b>${esc(t.title)}</b>${t.desc?`<br><small>${esc(t.desc)}</small>`:''}<br><small class="mono">${esc(t.due||'no date')} ${esc(t.time||'')} · ${esc(t.prio)} · ${esc(t.cat)} ${od(t)?'<span class="tag">OVERDUE</span>':''}</small></div><button class="chip" data-act="ed" data-id="${esc(t.id)}">Edit</button><button class="chip" data-act="del" data-id="${esc(t.id)}">Delete</button></div>`).join(''):`<div class="empty">${T.length?'No tasks match this view.':'No tasks yet. Add your first task and watch Insertion Sort place it.'}</div>`}
function formReset(){ed=null;['#tT','#tD','#tDt','#tTm'].forEach(s=>$(s).value='');$('#tP').value='Medium';$('#tC').value='Study';$('#fT').textContent='Add task';$('#tS').textContent='Add task';$('#tX').style.display='none';$('#tE').textContent=''}
$('#pL').onclick=e=>{const b=e.target.closest('[data-act]');if(!b)return;const id=b.dataset.id,t=T.find(x=>String(x.id)===id);if(!t)return;
if(b.dataset.act==='tg'){t.done=!t.done;pSave();renderPlan()}
else if(b.dataset.act==='del'){if(confirm('Delete this task?')){T=T.filter(x=>x!==t);if(ed===t.id)formReset();pSave();renderPlan()}}
else{ed=t.id;$('#tT').value=t.title;$('#tD').value=t.desc;$('#tDt').value=t.due;$('#tTm').value=t.time;$('#tP').value=t.prio;$('#tC').value=t.cat;$('#fT').textContent='Edit task';$('#tS').textContent='Save changes';$('#tX').style.display='';$('#tT').focus()}};
$('#pTabs').onclick=e=>{const b=e.target.closest('[data-t]');if(b){fl=b.dataset.t;renderPlan()}};
$('#pQ').oninput=renderPlan;$('#pCat').onchange=renderPlan;$('#tX').onclick=formReset;
$('#pSo').onchange=()=>{SB=$('#pSo').value;run(T,1,'Re-sorted by '+SBL[SB],false)};
$('#tS').onclick=()=>{const title=$('#tT').value.trim();if(!title){$('#tE').textContent='Title is required.';return}$('#tE').textContent='';
const v={title,desc:$('#tD').value.trim(),due:$('#tDt').value,time:$('#tTm').value,prio:$('#tP').value,cat:$('#tC').value};
if(ed===null){run([...T,{id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),done:false,...v}],T.length,`Inserted "${title}"`,true)}
else{const o=T.find(x=>x.id===ed),nw={...o,...v};if(o.due!==v.due||o.time!==v.time||o.prio!==v.prio){const rest=T.filter(x=>x.id!==ed);run([...rest,nw],rest.length,`Repositioned "${title}"`,true)}else{T=T.map(x=>x.id===ed?nw:x);pSave();renderPlan()}}
formReset()};
/* Explain How It Sorted: plays back the recorded snapshots of the real run */
const xStop=()=>{clearInterval(xt);xt=null};
const xTick=()=>{if(tr&&xi<tr.ev.length-1)xi++;else xStop();renderX()};
function renderX(){const b=$('#xb');if(!tr){b.innerHTML='<div class="empty">Add a task or change a deadline/priority, then replay the real Insertion Sort run here.</div>';$('#xl').textContent='';$('#xPl').textContent='▶ Play';return}
const e=tr.ev[xi],nm=t=>esc(t.title),row=(t,i,c)=>`<div class="trow ${c}"><span class="mono">${i+1}</span><div style="flex:1"><b>${nm(t)}</b><br><small class="mono">${esc(t.prio)} · ${esc(t.due||'no date')} ${esc(t.time||'')}</small></div></div>`;
$('#xl').textContent=tr.label+' · '+SBL[SB];
b.innerHTML=`<div class="grid2"><div><small>List at step ${xi} of ${tr.ev.length-1}</small>${e.d.length?e.d.map((t,i)=>row(t,i,i===e.hole&&e.key?'ky':i===e.cmp?'cm':i===e.sh?'sh':'')).join(''):'<div class="empty">Empty list</div>'}</div><div><div class="code">${PCT.map((l,i)=>`<div class="${i===e.line&&xi>0&&!e.done?'hl':''}">${esc(l).replace(/ /g,'&nbsp;')}</div>`).join('')}</div><div class="msg" style="margin-top:10px">${esc(e.msg)}</div></div></div><div class="st"><div><small>Step</small><b>${xi}</b></div><div><small>Comparisons</small><b>${e.c}</b></div><div><small>Shifts</small><b>${e.s}</b></div><div><small>Key</small><b style="font-size:15px">${e.key?nm(e.key):'–'}</b></div><div><small>Insertion position</small><b>${e.hole>=0?e.hole+1:'–'}</b></div></div>${e.done?`<div class="box dk"><b>Result</b><br>Original list: ${tr.before.map(nm).join(' → ')||'(empty)'}<br>Final list: ${e.d.map(nm).join(' → ')||'(empty)'}<br>Comparisons ${e.c} · Shifts ${e.s}</div>`:''}`;
$('#xPl').textContent=xt?'⏸ Pause':(xi>0&&!e.done?'▶ Resume':'▶ Play')}
$('#xPl').onclick=()=>{if(!tr)return;if(xt){xStop();renderX();return}if(tr.ev[xi].done)xi=0;xt=setInterval(xTick,1100-$('#xSp').value*100);renderX()};
$('#xN').onclick=()=>{xStop();xTick()};$('#xR').onclick=()=>{xStop();xi=0;renderX()};
$('#xSp').oninput=()=>{if(xt){xStop();xt=setInterval(xTick,1100-$('#xSp').value*100)}};
$('#xGo').onclick=()=>{$('#xp').scrollIntoView({behavior:'smooth'});if(tr){xi=0;renderX()}};
$('#pSo').value=SB;renderPlan();renderX();
const h=(location.hash||'#home').slice(1);load(orig);show(['home','learn','viz','exp','ana','cmp','report','plan'].includes(h)?h:'home');