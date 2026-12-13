(function(){
  const D = window.NEO;
  const $ = (s,el=document)=>el.querySelector(s);
  const $$ = (s,el=document)=>[...el.querySelectorAll(s)];
  if ($('#stand')) $('#stand').textContent = D.meta?.stand || '23. Oktober 2026';
  if ($('#stand2')) $('#stand2').textContent = D.meta?.stand || '23. Oktober 2026';
  if ($('#navToggle')) $('#navToggle').addEventListener('click',()=>$('#nav')?.classList.toggle('open'));
  if ($('#progressBar')) window.addEventListener('scroll',()=>{
    const h=document.documentElement;
    const p=h.scrollTop/Math.max(1,h.scrollHeight-h.clientHeight)*100;
    $('#progressBar').style.width=p+'%';
  },{passive:true});
  const esc = (s='') => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const srcMap = Object.fromEntries((D.sources||[]).map(s=>[s.id,s]));
  const srcLink = id => {
    const s = srcMap[id]; if(!s) return '';
    const u = s.archive || s.url;
    return `<a class="srcpill" href="${esc(u)}" target="_blank" rel="noopener" title="${esc(s.publisher||'')} – ${esc(s.title||'')}">${esc((s.title||id).length>54?(s.title||id).slice(0,54)+'…':(s.title||id))}</a>`;
  };
  const typeColors = {case:'#38bdf8',witness:'#a78bfa',person:'#c084fc',org:'#22d3ee',document:'#fbbf24',place:'#34d399',analysis:'#2dd4bf',claim:'#f472b6',media:'#fb923c',event:'#facc15'};
  const certColors = {dokumentiert:'#5eead4',wahrscheinlich:'#86efac',behauptet:'#fbbf24',umstritten:'#fb923c',spekulativ:'#f472b6',widerlegt:'#64748b'};
  const edgeColors = {dokumentiert:'#5eead4',stuetzt:'#86efac',behauptet:'#fbbf24',spekulativ:'#f472b6',widerspricht:'#fb7185'};
  const edgeDash = {dokumentiert:'',stuetzt:'',behauptet:'7 5',spekulativ:'2 6',widerspricht:'5 4'};
  const certLabel = {dokumentiert:'dokumentiert',wahrscheinlich:'wahrscheinlich',behauptet:'behauptet',umstritten:'umstritten',spekulativ:'spekulativ',widerlegt:'widerlegt'};
  const typeLabel = {case:'Fall',witness:'Zeuge',person:'Person',org:'Organisation',document:'Dokument',place:'Ort',analysis:'Analyse',claim:'These',media:'Medium',event:'Ereignis'};
  const edgeLabel = {dokumentiert:'dokumentiert',stuetzt:'stützt',behauptet:'behauptet',spekulativ:'spekulativ',widerspricht:'widerspricht'};

  // ---- sources ----
  const cats = ['Alle','Primär','Forum','Archiv','Medien','Analyse','Attribution'];
  let srcCat = 'Alle';
  if ($('#srcFilters')) $('#srcFilters').innerHTML = cats.map((c,i)=>`<button class="chip ${i===0?'active':''}" data-sc="${esc(c)}">${esc(c)}</button>`).join('');
  function renderSources(){
    if(!$('#srcList')) return;
    const q = ($('#srcSearch')?.value || '').trim().toLowerCase();
    const rows = (D.sources||[]).filter(s=>{
      const catOk = srcCat==='Alle' || s.cat===srcCat;
      const hay = [s.title,s.publisher,s.note,s.date,s.cat].join(' ').toLowerCase();
      return catOk && (!q || hay.includes(q));
    });
    $('#srcList').innerHTML = rows.map(s=>{
      const u = s.archive || s.url;
      return `<tr><td class="stitle"><a href="${esc(u)}" target="_blank" rel="noopener">${esc(s.title)}</a><div class="snote">${esc(s.note||'')}</div></td><td>${esc(s.publisher||'')}</td><td>${esc(s.date||'')}</td><td>${esc(s.cat||'')}</td><td><a class="srcpill" href="${esc(u)}" target="_blank" rel="noopener">öffnen ↗</a></td></tr>`;
    }).join('') || '<tr><td colspan="5" class="small">Keine Treffer.</td></tr>';
    if($('#srcCount')) $('#srcCount').textContent = `${rows.length} von ${(D.sources||[]).length} Quellen`;
  }
  if ($('#srcFilters')) $('#srcFilters').addEventListener('click',e=>{
    const b=e.target.closest('.chip'); if(!b) return;
    $$('#srcFilters .chip').forEach(c=>c.classList.toggle('active',c===b));
    srcCat=b.dataset.sc; renderSources();
  });
  if ($('#srcSearch')) $('#srcSearch').addEventListener('input',renderSources);
  renderSources();

  // ---- person register ----
  const pCats = [['Alle','Alle'],['betreiber','Betreiber'],['kernzeugen','Kernzeugen'],['zusatz','Zusatzzeugen'],['analyse','Analyse/Medien'],['forum','Foren/Handles'],['institutionen','Institutionen']];
  let pCat = 'Alle';
  if ($('#personFilters')) $('#personFilters').innerHTML = pCats.map(([k,l],i)=>`<button class="chip ${i===0?'active':''}" data-pc="${esc(k)}">${esc(l)}</button>`).join('');
  function applyPersonFilter(){
    if(!$('#personRegister')) return;
    const q = ($('#personSearch')?.value || '').trim().toLowerCase();
    let shown = 0;
    $$('#personRegister tr[data-cat]').forEach(tr=>{
      const catOk = pCat==='Alle' || tr.dataset.cat===pCat;
      const txt = tr.textContent.toLowerCase();
      const ok = catOk && (!q || txt.includes(q));
      tr.style.display = ok ? '' : 'none';
      if(ok) shown++;
    });
    $$('#personRegister tr.grouprow').forEach(tr=>{tr.style.display = (pCat==='Alle' && !q) ? '' : 'none';});
    if($('#personCount')) $('#personCount').textContent = `${shown} von ${$$('#personRegister tr[data-cat]').length} Einträgen`;
  }
  if ($('#personFilters')) $('#personFilters').addEventListener('click',e=>{
    const b=e.target.closest('.chip'); if(!b)return;
    $$('#personFilters .chip').forEach(c=>c.classList.toggle('active',c===b));
    pCat=b.dataset.pc; applyPersonFilter();
  });
  if ($('#personSearch')) $('#personSearch').addEventListener('input',applyPersonFilter);
  applyPersonFilter();

  // ---- graph ----
  if (!D.nodes || !$('#graphSvg')) return;
  const NS='http://www.w3.org/2000/svg';
  const gnodes=D.nodes.map((n,i)=>({...n, i, x:600+Math.cos(i/D.nodes.length*Math.PI*2)*290, y:380+Math.sin(i/D.nodes.length*Math.PI*2)*270, vx:0, vy:0, deg:0}));
  const byId=Object.fromEntries(gnodes.map(n=>[n.id,n]));
  const gedges=D.edges.filter(e=>byId[e.s]&&byId[e.t]).map((e,i)=>({...e,id:i,a:byId[e.s],b:byId[e.t]}));
  gedges.forEach(e=>{e.a.deg++;e.b.deg++;});
  let seed=7331; const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  gnodes.forEach(n=>{n.x+=rnd()*60-30;n.y+=rnd()*60-30;});
  const W=1200,H=760,PAD=64;
  function simulate(steps=560){
    for(let step=0;step<steps;step++){
      for(let i=0;i<gnodes.length;i++)for(let j=i+1;j<gnodes.length;j++){
        const a=gnodes[i],b=gnodes[j]; let dx=a.x-b.x,dy=a.y-b.y,d2=dx*dx+dy*dy;
        if(d2<1){dx=(rnd()-.5)*2;dy=(rnd()-.5)*2;d2=dx*dx+dy*dy+.01;}
        const d=Math.sqrt(d2), rep=2400/(d2+.5), fx=dx/d*rep, fy=dy/d*rep;
        a.vx+=fx;a.vy+=fy;b.vx-=fx;b.vy-=fy;
      }
      for(const e of gedges){
        let dx=e.b.x-e.a.x,dy=e.b.y-e.a.y,d=Math.hypot(dx,dy)||.01;
        const target=e.type==='dokumentiert'?94:e.type==='stuetzt'?108:e.type==='behauptet'?128:e.type==='widerspricht'?140:158;
        const f=(d-target)*0.012, fx=dx/d*f, fy=dy/d*f;
        e.a.vx+=fx;e.a.vy+=fy;e.b.vx-=fx;e.b.vy-=fy;
      }
      for(const n of gnodes){
        n.vx+=(W/2-n.x)*0.0009; n.vy+=(H/2-n.y)*0.0011;
        n.vx*=0.86;n.vy*=0.86;n.x+=n.vx;n.y+=n.vy;
        n.x=Math.max(PAD,Math.min(W-PAD,n.x)); n.y=Math.max(PAD,Math.min(H-PAD-10,n.y));
      }
    }
    for(let k=0;k<44;k++)for(let i=0;i<gnodes.length;i++)for(let j=i+1;j<gnodes.length;j++){
      const a=gnodes[i],b=gnodes[j]; let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.1;
      const min=31; if(d<min){const push=(min-d)/2;a.x-=dx/d*push;a.y-=dy/d*push;b.x+=dx/d*push;b.y+=dy/d*push;}
    }
  }
  simulate();
  const svgEl=(tag,attrs={})=>{const e=document.createElementNS(NS,tag);for(const[k,v]of Object.entries(attrs))e.setAttribute(k,v);return e;};
  const edgeLayer=$('#graphEdges'), nodeLayer=$('#graphNodes');
  const edgeEls=gedges.map(e=>{
    const line=svgEl('line',{class:'gedge',stroke:edgeColors[e.type]||'#64748b','stroke-width':e.type==='dokumentiert'?2:e.type==='stuetzt'?2:e.type==='widerspricht'?2.2:1.5,'stroke-dasharray':edgeDash[e.type]||'','stroke-opacity':e.type==='spekulativ'?.55:.8,'stroke-linecap':'round','data-id':e.id});
    const title=svgEl('title'); title.textContent=`${e.a.label} — ${edgeLabel[e.type]} → ${e.b.label}`;
    line.appendChild(title); edgeLayer.appendChild(line); return line;
  });
  const nodeEls=gnodes.map(n=>{
    const g=svgEl('g',{class:'gnode','data-id':n.id,transform:`translate(${n.x},${n.y})`});
    const r=7+Math.min(8,Math.sqrt(n.deg)*1.7);
    const c=svgEl('circle',{r,fill:typeColors[n.type]||'#94a3b8',opacity:.96});
    const t=svgEl('text',{y:r+14}); t.textContent=n.label;
    g.appendChild(c);g.appendChild(t);
    g.addEventListener('click',ev=>{ev.stopPropagation();selectNode(n);});
    g.addEventListener('pointerdown',ev=>startDrag(ev,n,g));
    nodeLayer.appendChild(g);
    return {g,c,t,n,r};
  });
  function position(){
    gedges.forEach((e,i)=>{const l=edgeEls[i];l.setAttribute('x1',e.a.x);l.setAttribute('y1',e.a.y);l.setAttribute('x2',e.b.x);l.setAttribute('y2',e.b.y);});
    nodeEls.forEach(o=>o.g.setAttribute('transform',`translate(${o.n.x},${o.n.y})`));
  }
  position();
  let drag=null;
  function toSvg(ev){const svg=$('#graphSvg'),r=svg.getBoundingClientRect();return {x:(ev.clientX-r.left)/r.width*W,y:(ev.clientY-r.top)/r.height*H};}
  function startDrag(ev,n,g){ev.preventDefault();const pt=toSvg(ev);drag={n,g,dx:n.x-pt.x,dy:n.y-pt.y};g.setPointerCapture(ev.pointerId);g.addEventListener('pointermove',onDrag);g.addEventListener('pointerup',endDrag,{once:true});}
  function onDrag(ev){if(!drag)return;const pt=toSvg(ev);drag.n.x=pt.x+drag.dx;drag.n.y=pt.y+drag.dy;position();}
  function endDrag(){if(!drag)return;drag.g.removeEventListener('pointermove',onDrag);drag=null;simulate(120);position();}

  const modes=[['all','Alles'],['evidence','Nur belegt'],['claimed','Behauptungen'],['spec','Spekulation'],['contra','Widersprüche']];
  $('#graphFilters').innerHTML=modes.map(([k,l],i)=>`<button class="chip ${i===0?'active':''}" data-gm="${k}">${l}</button>`).join('');
  let gMode='all';
  $('#graphFilters').addEventListener('click',e=>{
    const b=e.target.closest('.chip'); if(!b)return;
    $$('#graphFilters .chip').forEach(c=>c.classList.toggle('active',c===b));
    gMode=b.dataset.gm; applyFilter();
  });
  function edgeVisible(e){
    if(gMode==='all')return true;
    if(gMode==='evidence')return ['dokumentiert','stuetzt','widerspricht'].includes(e.type);
    if(gMode==='claimed')return e.type==='behauptet';
    if(gMode==='spec')return e.type==='spekulativ';
    if(gMode==='contra')return e.type==='widerspricht';
    return true;
  }
  function applyFilter(){
    const visible=new Set(); const onlySure=$('#graphOnlySure')?.checked;
    gedges.forEach((e,i)=>{
      const v=edgeVisible(e)&&(!onlySure||(e.a.certainty==='dokumentiert'&&e.b.certainty==='dokumentiert'));
      edgeEls[i].style.display=v?'':'none'; if(v){visible.add(e.a.id);visible.add(e.b.id);}
    });
    nodeEls.forEach(o=>{
      const hide=onlySure&&o.n.certainty!=='dokumentiert';
      o.g.style.display=hide?'none':''; o.g.classList.toggle('dim',!hide&&!visible.has(o.n.id));
    });
  }
  if($('#graphLabels')) $('#graphLabels').addEventListener('change',e=>$('#graphCanvas').classList.toggle('hide-labels',!e.target.checked));
  if($('#graphOnlySure')) $('#graphOnlySure').addEventListener('change',applyFilter);
  let certMode=false;
  if($('#graphCertaintyMode')) $('#graphCertaintyMode').addEventListener('change',e=>{
    certMode=e.target.checked;
    nodeEls.forEach(o=>o.c.setAttribute('fill',certMode?(certColors[o.n.certainty]||'#94a3b8'):(typeColors[o.n.type]||'#94a3b8')));
    legend();
  });
  function selectNode(n){
    $$('.gnode').forEach(g=>g.classList.remove('highlight'));
    $$('.gedge').forEach(l=>l.classList.remove('highlight'));
    const neigh=new Set([n.id]);
    gedges.forEach((e,i)=>{if(e.a.id===n.id||e.b.id===n.id){edgeEls[i].classList.add('highlight');neigh.add(e.a.id);neigh.add(e.b.id);}});
    nodeEls.forEach(o=>{if(neigh.has(o.n.id))o.g.classList.add('highlight');});
    $('#graphInfoBody').innerHTML=`<h4>${esc(n.label)}</h4><div class="ginfo-type">${esc(typeLabel[n.type]||n.type)} · ${esc(certLabel[n.certainty]||n.certainty)}</div><p>${esc(n.desc)}</p><div class="small">Grad: ${n.deg} · Verbindungen: ${n.deg}</div><div class="srcs">${(n.src||[]).map(srcLink).join('')}</div>`;
  }
  function clearHighlight(){
    $$('.gnode').forEach(g=>g.classList.remove('highlight','pathnode'));
    $$('.gedge').forEach(l=>l.classList.remove('highlight','pathedge'));
    $('#graphInfoBody').innerHTML='<p class="small">Klicke einen Knoten an. Die Detailkarte zeigt Typ, Sicherheitsgrad, Beschreibung und Quellen.</p>';
  }
  $('#graphSvg').addEventListener('click',e=>{if(e.target.id==='graphSvg')clearHighlight();});
  function legend(){
    const nodeRows=certMode
      ? Object.entries(certColors).map(([k,c])=>`<div class="row"><span class="dot" style="background:${c}"></span>${certLabel[k]}</div>`).join('')
      : Object.entries(typeColors).map(([k,c])=>`<div class="row"><span class="dot" style="background:${c}"></span>${typeLabel[k]||k}</div>`).join('');
    $('#graphLegend').innerHTML=`<div class="glegend">${Object.entries(edgeColors).map(([k,c])=>`<div class="row"><span class="line" style="border-color:${c};border-top-style:${k==='behauptet'?'dashed':k==='spekulativ'?'dotted':'solid'}"></span>${edgeLabel[k]}</div>`).join('')}<div class="row" style="margin-top:8px;color:var(--ink)">${certMode?'Knoten nach Sicherheit':'Knoten nach Typ'}</div>${nodeRows}</div>`;
  }
  legend();
  let searchHits=[];
  if($('#graphSearch')) $('#graphSearch').addEventListener('input',e=>{
    const q=e.target.value.trim().toLowerCase(); searchHits=[];
    $$('.gnode').forEach(g=>g.classList.remove('searchhit'));
    if(!q)return;
    nodeEls.forEach(o=>{if((o.n.label+' '+o.n.id+' '+o.n.desc).toLowerCase().includes(q)){o.g.classList.add('searchhit');searchHits.push(o.n);}});
  });
  if($('#graphSearch')) $('#graphSearch').addEventListener('keydown',e=>{if(e.key==='Enter'&&searchHits.length){selectNode(searchHits[0]);}});
  if($('#pathFrom')) $('#pathFrom').innerHTML=D.nodes.map(n=>`<option value="${esc(n.id)}">${esc(n.label)}</option>`).join('');
  if($('#pathTo')) $('#pathTo').innerHTML=D.nodes.map(n=>`<option value="${esc(n.id)}">${esc(n.label)}</option>`).join('');
  if($('#pathFrom')) $('#pathFrom').value='todd';
  if($('#pathTo')) $('#pathTo').value='neo';
  function shortestPath(a,b){
    if(a===b)return {nodes:[a],edges:[]};
    const adj=new Map(gnodes.map(n=>[n.id,[]]));
    gedges.forEach((e,i)=>{adj.get(e.s).push([e.t,i]);adj.get(e.t).push([e.s,i]);});
    const q=[a],prev=new Map([[a,null]]),prevE=new Map();
    while(q.length){const x=q.shift();if(x===b)break;for(const[y,ei]of adj.get(x)||[]){if(!prev.has(y)){prev.set(y,x);prevE.set(y,ei);q.push(y);}}}
    if(!prev.has(b))return null;
    const nodes=[],edges=[];let cur=b;
    while(cur!==null){nodes.unshift(cur);if(prevE.has(cur))edges.unshift(prevE.get(cur));cur=prev.get(cur);}
    return {nodes,edges};
  }
  if($('#pathBtn')) $('#pathBtn').onclick=()=>{
    const a=$('#pathFrom').value,b=$('#pathTo').value,path=shortestPath(a,b);
    $$('.gnode').forEach(g=>g.classList.remove('pathnode')); $$('.gedge').forEach(l=>l.classList.remove('pathedge'));
    if(!path){$('#graphInfoBody').innerHTML='<p class="small">Kein Pfad gefunden – die Knoten sind in dieser Kantenmenge nicht verbunden.</p>';return;}
    path.nodes.forEach(id=>{const o=nodeEls.find(x=>x.n.id===id);o?.g.classList.add('pathnode');});
    path.edges.forEach(i=>edgeEls[i]?.classList.add('pathedge'));
    $('#graphInfoBody').innerHTML=`<h4>Kürzester Pfad</h4><p>${path.nodes.map(id=>esc((byId[id]||{}).label||id)).join(' → ')}</p><p class="small">Länge: ${path.nodes.length-1} Kanten. Gelb hervorgehoben.</p>`;
  };
  function computeBetweenness(){
    const adj=new Map(gnodes.map(n=>[n.id,[]]));
    gedges.forEach(e=>{adj.get(e.s).push(e.t);adj.get(e.t).push(e.s);});
    const CB=Object.fromEntries(gnodes.map(n=>[n.id,0]));
    for(const s of gnodes.map(n=>n.id)){
      const S=[],P=Object.fromEntries(gnodes.map(n=>[n.id,[]])),sigma=Object.fromEntries(gnodes.map(n=>[n.id,0])),d=Object.fromEntries(gnodes.map(n=>[n.id,-1]));
      sigma[s]=1;d[s]=0;const Q=[s];
      while(Q.length){const v=Q.shift();S.push(v);for(const w of adj.get(v)){if(d[w]<0){d[w]=d[v]+1;Q.push(w);}if(d[w]===d[v]+1){sigma[w]+=sigma[v];P[w].push(v);}}}
      const delta=Object.fromEntries(gnodes.map(n=>[n.id,0]));
      while(S.length){const w=S.pop();for(const v of P[w]){delta[v]+=(sigma[v]/sigma[w])*(1+delta[w]);}if(w!==s)CB[w]+=delta[w];}
    }
    return CB;
  }
  const CB=computeBetweenness();
  const degSorted=[...gnodes].sort((a,b)=>b.deg-a.deg).slice(0,6);
  const btwSorted=[...gnodes].sort((a,b)=>CB[b.id]-CB[a.id]).slice(0,6);
  const maxB=Math.max(...Object.values(CB))||1;
  const seen=new Set();let comps=0;
  for(const n of gnodes){if(seen.has(n.id))continue;comps++;const q=[n.id];seen.add(n.id);while(q.length){const x=q.shift();for(const e of gedges){if(e.s===x&&!seen.has(e.t)){seen.add(e.t);q.push(e.t);}if(e.t===x&&!seen.has(e.s)){seen.add(e.s);q.push(e.s);}}}}
  const typeCounts={};gedges.forEach(e=>typeCounts[e.type]=(typeCounts[e.type]||0)+1);
  const certCounts={};gnodes.forEach(n=>certCounts[n.certainty]=(certCounts[n.certainty]||0)+1);
  $('#graphMetrics').innerHTML=`<div class="gmetric"><b>${gnodes.length}</b> Knoten · <b>${gedges.length}</b> Kanten · <b>${comps}</b> Komponenten</div><div class="gmetric">Kanten: ${Object.entries(typeCounts).map(([k,v])=>`${edgeLabel[k]} ${v}`).join(' · ')}</div><div class="gmetric">Knoten: ${Object.entries(certCounts).map(([k,v])=>`${certLabel[k]||k} ${v}`).join(' · ')}</div><div class="gmetric"><b>Top-Grad</b>${degSorted.map(n=>`<div>${esc(n.label)} <span class="small">(${n.deg})</span><div class="gbar"><i style="width:${Math.min(100,n.deg/14*100)}%"></i></div></div>`).join('')}</div><div class="gmetric"><b>Top-Betweenness</b>${btwSorted.map(n=>`<div>${esc(n.label)} <span class="small">(${CB[n.id].toFixed(1)})</span><div class="gbar"><i style="width:${Math.min(100,CB[n.id]/maxB*100)}%"></i></div></div>`).join('')}</div>`;
  if($('#graphReset')) $('#graphReset').onclick=()=>{gnodes.forEach((n,i)=>{n.x=600+Math.cos(i/gnodes.length*Math.PI*2)*290;n.y=380+Math.sin(i/gnodes.length*Math.PI*2)*270;n.vx=n.vy=0;});simulate(560);position();clearHighlight();};
  applyFilter(); clearHighlight();
})();
