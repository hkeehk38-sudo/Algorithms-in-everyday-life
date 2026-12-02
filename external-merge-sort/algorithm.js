/* ===== Algorithm core (independent of UI) ===== */
class Heap{constructor(){this.a=[];this.ops=0;this.cmp=0}
push(x){const a=this.a;a.push(x);let i=a.length-1;this.ops++;while(i>0){const p=(i-1)>>1;this.cmp++;if(a[p][0]<=a[i][0])break;[a[p],a[i]]=[a[i],a[p]];i=p}}
pop(){const a=this.a,t=a[0],l=a.pop();this.ops++;if(a.length){a[0]=l;let i=0;const n=a.length;for(;;){let s=i,L=2*i+1,R=L+1;if(L<n){this.cmp++;if(a[L][0]<a[s][0])s=L}if(R<n){this.cmp++;if(a[R][0]<a[s][0])s=R}if(s===i)break;[a[s],a[i]]=[a[i],a[s]];i=s}}return t}}
function ext(d,M,K,T){
 const S={cmp:0,hp:0,rd:0,wr:0,passes:0},N=d.length;let t0=performance.now();
 T&&T(0,`The file holds ${N} elements and memory fits ${M} → ${Math.ceil(N/M)} chunks expected.`,{});
 const ch=[];for(let i=0;i<N;i+=M)ch.push(d.slice(i,i+M));S.rd+=N;
 const t1=performance.now();T&&T(1,`The file is split into ${ch.length} chunks of at most M=${M} elements (${N} elements read from disk).`,{ch});
 const runs=[];ch.forEach((c,i)=>{const r=c.slice();r.sort((a,b)=>{S.cmp++;return a-b});runs.push(r);T&&T(2,`Chunk ${i+1} is sorted in RAM with an internal sort.`,{ch,runs:runs.slice(0,i+1),act:i})});
 const t2=performance.now();S.wr+=N;T&&T(3,`${runs.length} sorted runs are written to disk. A run is a chunk that is already sorted, ready to be merged.`,{ch,runs});
 let cur=runs;
 while(cur.length>1){S.passes++;const nx=[];
  for(let g=0;g<cur.length;g+=K){const grp=cur.slice(g,g+K);if(grp.length===1){nx.push(grp[0]);continue}
   const h=new Heap(),p=grp.map(()=>0),out=[];
   grp.forEach((r,i)=>{h.push([r[0],i]);p[i]=1});
   T&&T(4,`Pass ${S.passes}: merging ${grp.length} runs. The first element of each run goes into the Min Heap.`,{runs:grp,ptr:p.slice(),heap:h.a.map(x=>x[0]),out:[]});
   while(h.a.length){const[v,i]=h.pop();out.push(v);let m=`Extract minimum ${v} from Run ${i+1}.`;
    if(p[i]<grp[i].length){h.push([grp[i][p[i]],i]);m+=` Insert ${grp[i][p[i]]} from the same run.`;p[i]++}
    T&&T(4,m,{runs:grp,ptr:p.slice(),heap:h.a.map(x=>x[0]),out:out.slice(),act:i})}
   S.hp+=h.ops;S.cmp+=h.cmp;S.rd+=out.length;S.wr+=out.length;nx.push(out)}
  cur=nx}
 const t3=performance.now(),o=cur[0]||[];
 T&&T(5,'Merge complete: the final output is sorted.',{runs:[o],out:o});
 return{out:o,n:N,m:M,k:K,chunks:ch.length,runs:runs.length,passes:S.passes,heap:S.hp,cmp:S.cmp,rd:S.rd,wr:S.wr,tc:t1-t0,ts:t2-t1,tm:t3-t2,tt:t3-t0}}
const med=a=>{a=a.slice().sort((x,y)=>x-y);return a[a.length>>1]};
const gen=(n,dist)=>{const a=Array.from({length:n},()=>Math.random()*1e6|0);if(dist!=='random')a.sort((x,y)=>x-y);if(dist==='rev')a.reverse();return a};
