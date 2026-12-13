(function(){
  const D = window.DATA;
  const $ = (s,el=document)=>el.querySelector(s);
  const $$ = (s,el=document)=>[...el.querySelectorAll(s)];
  const esc = (s='')=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const srcMap = Object.fromEntries(D.sources.map(s=>[s.id,s]));
  const srcLink = id => {
    const s=srcMap[id]; if(!s) return '';
    const u=s.archive||s.url;
    return `<a class="srcpill" href="${esc(u)}" target="_blank" rel="noopener" title="${esc(s.publisher||'')} – ${esc(s.title||'')}">${esc(s.title.length>46?s.title.slice(0,46)+'…':s.title)}</a>`;
  };

  // meta
  $('#stand').textContent=D.meta.stand; $('#stand2').textContent=D.meta.stand;
  $('#verdictMain').textContent=D.meta.verdict; $('#verdictSub').textContent=D.meta.verdict_long;
  const stats=[['cases','Fälle + Zusatz'],['images','Bilder'],['videos','Videos'],['audio','Audio'],['sources','Quellen']];
  $('#heroStats').innerHTML=stats.map(([k,l])=>`<div class="stat"><b>${D.meta.counts[k]}</b><span>${l}</span></div>`).join('');

  // nav
  $('#navToggle').onclick=()=>$('#nav').classList.toggle('open');
  $$('#nav a').forEach(a=>a.onclick=()=>$('#nav').classList.remove('open'));
  window.addEventListener('scroll',()=>{
    const h=document.documentElement; const p=h.scrollTop/(h.scrollHeight-h.clientHeight)*100;
    $('#progressBar').style.width=p+'%';
  },{passive:true});

  // timeline
  const tTypes=[['all','Alle'],['sighting','Sichtungen'],['release','Veröffentlichungen'],['analysis','Analysen'],['media','Medien'],['aftermath','Nachwirkungen'],['forum','Foren'],['archive','Archiv']];
  $('#timelineFilters').innerHTML=tTypes.map(([k,l],i)=>`<button class="chip ${i===0?'active':''}" data-t="${k}">${l}</button>`).join('');
  function renderTimeline(filter='all'){
    const list=D.timeline.filter(x=>filter==='all'||x.type===filter);
    $('#timelineList').innerHTML=list.map(x=>`
      <article class="titem" data-type="${esc(x.type)}">
        <div class="tdate">${esc(x.date)}</div>
        <div class="tbody">
          <h4>${esc(x.title)}</h4>
          <p><span class="ttype">${esc(x.type)}</span>${esc(x.text)}</p>
          <div class="case-src">${(x.src||[]).map(srcLink).join('')}</div>
        </div>
      </article>`).join('');
  }
  renderTimeline();
  $('#timelineFilters').addEventListener('click',e=>{
    const b=e.target.closest('.chip'); if(!b) return;
    $$('#timelineFilters .chip').forEach(c=>c.classList.toggle('active',c===b));
    renderTimeline(b.dataset.t);
  });

  // cases
  function renderCases(){
    $('#caseList').innerHTML=D.cases.map(c=>`
      <article class="case" id="case-${esc(c.id)}">
        <div class="case-head">
          <div><div class="case-kicker">${esc(c.status)} · ${esc(c.date)}</div><h3>${esc(c.title)}</h3>
            <div class="case-meta"><span><b>Behauptet:</b> ${esc(c.claimed)}</span><span><b>Tatsächlich:</b> ${esc(c.actual)}</span><span><b>Zeugen:</b> ${esc(c.witnesses)}</span></div>
          </div>
          <a class="btn ghost" href="#quellen">Quellen</a>
        </div>
        <div class="case-body">
          <div class="case-text">
            <p>${esc(c.summary)}</p>
            <div class="flags">${(c.flags||[]).map(f=>`<span class="flag">${esc(f)}</span>`).join('')}</div>
            ${c.quote?`<div class="case-quote">${esc(c.quote)}</div>`:''}
            <div class="case-src">${(c.sources||[]).map(srcLink).join('')}</div>
          </div>
          <div class="case-imgs">${(c.images||[]).slice(0,9).map((src,i)=>`<img src="${esc(src)}" loading="lazy" alt="${esc(c.title)} – Bild ${i+1}" data-lb="${esc(src)}" data-cap="${esc(c.title+' – '+c.date)}">`).join('')}</div>
        </div>
      </article>`).join('');
  }
  renderCases();

  $('#suppList').innerHTML=D.supplemental.map(s=>`
    <article class="supp" data-supp="${esc(s.id)}">
      <div class="sd">${esc(s.date)}</div>
      <h4>${esc(s.title)}</h4>
      <p>${esc(s.summary)}</p>
      <div class="case-src">${(s.src||[]).map(srcLink).join('')}</div>
    </article>`).join('');
  $$('.supp').forEach(el=>el.onclick=e=>{
    if(e.target.closest('a')) return;
    const s=D.supplemental.find(x=>x.id===el.dataset.supp);
    openModal(`<h3>${esc(s.title)}</h3><div class="case-meta"><span>${esc(s.date)}</span><span>${esc(s.witness)}</span></div><p>${esc(s.summary)}</p>${(s.images||[]).length?`<div class="thumb-grid" style="grid-template-columns:repeat(3,1fr)">${s.images.map(i=>`<img src="${esc(i)}" loading="lazy" alt="">`).join('')}</div>`:''}<div class="case-src">${(s.src||[]).map(srcLink).join('')}</div>`);
  });

  // isaac thumbs
  const isaacImgs=D.cases.find(c=>c.id==='isaac').images.slice(0,8);
  $('#isaacDocs').innerHTML=isaacImgs.map((src,i)=>`<img src="${esc(src)}" loading="lazy" alt="CARET-Dokument ${i+1}" data-lb="${esc(src)}" data-cap="CARET/Isaac-Dokument ${i+1}">`).join('');

  // theories
  const tStances=[['all','Alle'],['real','Pro-Real'],['hoax','Pro-Hoax'],['meta','Meta / ungelöst']];
  $('#theoryFilters').innerHTML=tStances.map(([k,l],i)=>`<button class="chip ${i===0?'active':''}" data-s="${k}">${l}</button>`).join('');
  function renderTheories(st='all'){
    const list=D.theories.filter(t=>st==='all'||t.stance===st);
    $('#theoryList').innerHTML=list.map(t=>`
      <article class="theory" data-tid="${esc(t.id)}">
        <span class="tag ${esc(t.stance)}">${t.stance==='real'?'Pro-Real':t.stance==='hoax'?'Pro-Hoax':'Meta'}</span>
        <h4>${esc(t.title)}</h4>
        <p>${esc(t.short)}</p>
        <div class="pro"><strong>Dafür:</strong> ${esc(t.for.slice(0,2).join(' · '))}</div>
        <div class="con"><strong>Dagegen:</strong> ${esc(t.against.slice(0,2).join(' · '))}</div>
        <div class="verdict"><strong>Einschätzung:</strong> ${esc(t.verdict)}</div>
        <div class="srcs">${(t.src||[]).map(srcLink).join('')}</div>
      </article>`).join('');
  }
  renderTheories();
  $('#theoryList').addEventListener('click',e=>{
    if(e.target.closest('a')) return;
    const card=e.target.closest('.theory'); if(!card) return;
    const t=D.theories.find(x=>x.id===card.dataset.tid); if(!t) return;
    openModal(`<h3>${esc(t.title)}</h3><div class="case-meta"><span>${t.stance==='real'?'Pro-Real':t.stance==='hoax'?'Pro-Hoax':'Meta'}</span><span>${esc(t.proponents||'')}</span></div><p>${esc(t.short)}</p><h4>Dafür</h4><ul class="tight">${(t.for||[]).map(x=>`<li>${esc(x)}</li>`).join('')}</ul><h4>Dagegen</h4><ul class="tight">${(t.against||[]).map(x=>`<li>${esc(x)}</li>`).join('')}</ul><p><strong>Einschätzung:</strong> ${esc(t.verdict)}</p><div class="case-src">${(t.src||[]).map(srcLink).join('')}</div>`);
  });
  $('#theoryFilters').addEventListener('click',e=>{
    const b=e.target.closest('.chip'); if(!b) return;
    $$('#theoryFilters .chip').forEach(c=>c.classList.toggle('active',c===b));
    renderTheories(b.dataset.s);
  });

  // people
  $('#peopleList').innerHTML=D.people.map(p=>`
    <article class="person">
      <h4>${esc(p.name)}</h4>
      <div class="role">${esc(p.role)}</div>
      <p>${esc(p.bio)}</p>
      <div class="status">Status: ${esc(p.status)}</div>
      <div class="srcs" style="margin-top:8px">${(p.src||[]).map(srcLink).join('')}</div>
    </article>`).join('');

  // salad videos
  const saladIds=['R2eOtjaZ6io','Tn_BGwwP9yw','hsHn0jXdpVM','rBEYc5OUUtw','XIfr12XhrZE','FRv3WAEnHMc'];
  $('#saladVideos').innerHTML=saladIds.map(id=>{
    const v=D.videos.find(x=>x.id===id); if(!v) return '';
    const file=v.file.endsWith('.mkv')?v.file:v.file;
    return `<li><a href="${esc(file)}" target="_blank" rel="noopener">${esc(v.title)}</a> <span class="small">(${v.duration?v.duration+'s':'Video'})</span></li>`;
  }).join('');

  // evidence
  const eCats=[['all','Alle'],...[...new Set(D.evidence.map(e=>e.cat))].map(c=>[c,c])];
  $('#evidenceFilters').innerHTML=eCats.map(([k,l],i)=>`<button class="chip ${i===0?'active':''}" data-e="${esc(k)}">${esc(l)}</button>`).join('');
  function renderEvidence(cat='all'){
    const list=D.evidence.filter(e=>cat==='all'||e.cat===cat);
    $('#evidenceList').innerHTML=list.map(e=>`
      <article class="ev" data-ev="${esc(e.id)}">
        <div class="cat">${esc(e.cat)}</div>
        <h4>${esc(e.title)}</h4>
        <p>${esc(e.text)}</p>
        <div class="srcs" style="margin-top:8px">${(e.src||[]).map(srcLink).join('')}</div>
      </article>`).join('');
  }
  renderEvidence();
  $('#evidenceFilters').addEventListener('click',e=>{
    const b=e.target.closest('.chip'); if(!b) return;
    $$('#evidenceFilters .chip').forEach(c=>c.classList.toggle('active',c===b));
    renderEvidence(b.dataset.e);
  });
  $$('#evidenceList').forEach(el=>el.onclick=e=>{
    if(e.target.closest('a')) return;
    const ev=D.evidence.find(x=>x.id===el.dataset.ev);
    openModal(`<h3>${esc(ev.title)}</h3><div class="case-meta"><span>${esc(ev.cat)}</span></div><p>${esc(ev.text)}</p><ul class="tight">${(ev.points||[]).map(p=>`<li>${esc(p)}</li>`).join('')}</ul><div class="case-src">${(ev.src||[]).map(srcLink).join('')}</div>`);
  });

  // media
  $('#mediaList').innerHTML=D.media.map(m=>`
    <article class="media-card">
      <div class="md">${esc(m.date)} · ${esc(m.type)}</div>
      <h4>${esc(m.title)}</h4>
      <p>${esc(m.text)}</p>
      <a class="textlink" href="${esc(m.url)}" target="_blank" rel="noopener">Öffnen →</a>
    </article>`).join('');

  // sources
  const sCats=['all',...[...new Set(D.sources.map(s=>s.cat))]];
  $('#sourceFilters').innerHTML=sCats.map((c,i)=>`<button class="chip ${i===0?'active':''}" data-c="${esc(c)}">${c==='all'?'Alle Typen':esc(c)}</button>`).join('');
  let sCat='all', sQuery='';
  function renderSources(){
    const q=sQuery.toLowerCase();
    const list=D.sources.filter(s=>(sCat==='all'||s.cat===sCat)&&(!q||`${s.title} ${s.publisher} ${s.note} ${s.date}`.toLowerCase().includes(q)));
    $('#sourceList').innerHTML=list.map(s=>`
      <tr id="source-${esc(s.id)}">
        <td style="white-space:nowrap">${esc(s.date||'')}</td>
        <td><div class="stitle">${esc(s.title)}</div><div class="snote">${esc(s.publisher||'')}${s.note?' · '+esc(s.note):''}</div></td>
        <td><span class="stype">${esc(s.cat)}</span></td>
        <td>${s.url?`<a class="slink" href="${esc(s.url)}" target="_blank" rel="noopener">Original ↗</a>`:'<span class="small">—</span>'}</td>
        <td>${s.archive?`<a class="slink" href="${esc(s.archive)}" target="_blank" rel="noopener">Archiv ↗</a>`:'<span class="small">—</span>'}</td>
      </tr>`).join('')||`<tr><td colspan="5" class="small">Keine Treffer.</td></tr>`;
    $('#sourceCount')?.remove();
  }
  renderSources();
  $('#sourceSearch').addEventListener('input',e=>{sQuery=e.target.value;renderSources();});
  $('#sourceFilters').addEventListener('click',e=>{
    const b=e.target.closest('.chip'); if(!b) return;
    $$('#sourceFilters .chip').forEach(c=>c.classList.toggle('active',c===b));
    sCat=b.dataset.c; renderSources();
  });

  // gallery
  const gCats=[['all','Alle'],...[...new Set(D.images.map(i=>i.cat))].map(c=>[c,c.replace('cases/','Fall: ').replace('analysis','Analyse').replace('supplemental','Zusatz').replace('press','Presse').replace('gel','Margaret Gel')])];
  $('#galleryFilters').innerHTML=gCats.map(([k,l],i)=>`<button class="chip ${i===0?'active':''}" data-g="${esc(k)}">${esc(l)}</button>`).join('');
  let galleryList=[], shown=60, activeGallery=[];
  function renderGallery(cat='all'){
    activeGallery=D.images.filter(i=>cat==='all'||i.cat===cat);
    shown=60; paintGallery();
  }
  function paintGallery(){
    const slice=activeGallery.slice(0,shown);
    $('#gallery').innerHTML=slice.map((im,i)=>`<div class="gitem" data-i="${i}"><img src="${esc(im.file)}" loading="lazy" alt="${esc(im.caption)}"><span class="gcap">${esc(im.caption)}</span></div>`).join('');
    $('#galleryMore').style.display=shown<activeGallery.length?'inline-flex':'none';
  }
  renderGallery();
  $('#galleryFilters').addEventListener('click',e=>{
    const b=e.target.closest('.chip'); if(!b) return;
    $$('#galleryFilters .chip').forEach(c=>c.classList.toggle('active',c===b));
    renderGallery(b.dataset.g);
  });
  $('#galleryMore').onclick=()=>{shown+=60;paintGallery();};
  $('#gallery').addEventListener('click',e=>{
    const it=e.target.closest('.gitem'); if(!it) return;
    openLightbox(activeGallery, +it.dataset.i);
  });

  // videos
  $('#videoList').innerHTML=D.videos.map(v=>{
    const isMkv=v.file.endsWith('.mkv');
    const poster=v.poster?`poster="${esc(v.poster)}"`:'';
    return `<article class="vcard">
      ${isMkv?`<div style="height:190px;display:flex;align-items:center;justify-content:center;background:#05080d;color:#93a4bb;font-family:var(--mono);font-size:.72rem;text-align:center;padding:20px">MKV – Download/Player nötig</div>`:`<video controls preload="metadata" ${poster}><source src="${esc(v.file)}" type="video/mp4"></video>`}
      <div class="vbody"><h4>${esc(v.title)}</h4><div class="vm">${esc(v.uploader||'')}${v.upload_date?' · '+esc(v.upload_date):''}${v.duration?' · '+esc(String(v.duration))+'s':''}</div>
      <p>${esc((v.description||'').slice(0,180))}</p>
      ${v.youtube?`<a class="textlink" href="${esc(v.youtube)}" target="_blank" rel="noopener">YouTube ↗</a>`:''}
      <a class="textlink" href="${esc(v.file)}" download>Download ↓</a></div>
    </article>`;
  }).join('');

  // audio
  $('#audioList').innerHTML=D.audio.map(a=>`
    <div class="acard"><h4>${esc(a.name)}</h4><audio controls preload="none" src="${esc(a.file)}"></audio><div class="small" style="margin-top:6px"><a href="${esc(a.file)}" download>Download ↓</a> · ${(a.size/1048576).toFixed(1)} MB</div></div>`).join('');

  // lightbox
  let lbList=[], lbIndex=0;
  function openLightbox(list,index){
    lbList=list; lbIndex=index; const im=list[index];
    $('#lbImg').src=im.file; $('#lbImg').alt=im.caption;
    $('#lbCap').innerHTML=`${esc(im.caption)}<br><span class="small">${esc(im.cat)} · ${im.w}×${im.h}px · Quelle: <a href="${esc(im.source)}" target="_blank" rel="noopener">${esc(im.source_label)}</a></span>`;
    $('#lightbox').classList.add('open'); $('#lightbox').setAttribute('aria-hidden','false');
  }
  function closeLightbox(){$('#lightbox').classList.remove('open');$('#lightbox').setAttribute('aria-hidden','true');}
  $('#lbClose').onclick=closeLightbox;
  $('#lightbox').onclick=e=>{if(e.target.id==='lightbox')closeLightbox();};
  $('#lbPrev').onclick=()=>{if(!lbList.length)return;lbIndex=(lbIndex-1+lbList.length)%lbList.length;openLightbox(lbList,lbIndex);};
  $('#lbNext').onclick=()=>{if(!lbList.length)return;lbIndex=(lbIndex+1)%lbList.length;openLightbox(lbList,lbIndex);};
  document.addEventListener('keydown',e=>{
    if(!$('#lightbox').classList.contains('open'))return;
    if(e.key==='Escape')closeLightbox();
    if(e.key==='ArrowLeft')$('#lbPrev').click();
    if(e.key==='ArrowRight')$('#lbNext').click();
  });
  // any image with data-lb
  document.addEventListener('click',e=>{
    const im=e.target.closest('img[data-lb]');
    if(im){openLightbox([{file:im.dataset.lb,caption:im.dataset.cap||'',cat:'Bild',w:'',h:'',source:im.dataset.lb,source_label:'lokal'}],0);}
  });


  // ── NETWORK GRAPH ─────────────────────────────────────────────
  if (D.graph && $('#graphSvg')) {
    const NS='http://www.w3.org/2000/svg';
    const typeColors={case:'#38bdf8',witness:'#a78bfa',person:'#c084fc',org:'#22d3ee',document:'#fbbf24',place:'#34d399',analysis:'#2dd4bf',claim:'#f472b6',media:'#fb923c',event:'#facc15'};
    const certColors={dokumentiert:'#5eead4',wahrscheinlich:'#86efac',behauptet:'#fbbf24',umstritten:'#fb923c',spekulativ:'#f472b6',widerlegt:'#64748b'};
    const edgeColors={dokumentiert:'#5eead4',stuetzt:'#86efac',behauptet:'#fbbf24',spekulativ:'#f472b6',widerspricht:'#fb7185'};
    const edgeDash={dokumentiert:'',stuetzt:'',behauptet:'7 5',spekulativ:'2 6',widerspricht:'5 4'};
    const certLabel={dokumentiert:'dokumentiert',wahrscheinlich:'wahrscheinlich',behauptet:'behauptet',umstritten:'umstritten',spekulativ:'spekulativ',widerlegt:'widerlegt'};
    const typeLabel={case:'Fall',witness:'Zeuge',person:'Person',org:'Organisation',document:'Dokument',place:'Ort',analysis:'Analyse',claim:'These',media:'Medium',event:'Ereignis'};
    const edgeLabel={dokumentiert:'dokumentiert',stuetzt:'stützt',behauptet:'behauptet',spekulativ:'spekulativ',widerspricht:'widerspricht'};

    const gnodes=D.graph.nodes.map((n,i)=>({...n, i, x:600+Math.cos(i/D.graph.nodes.length*Math.PI*2)*280, y:380+Math.sin(i/D.graph.nodes.length*Math.PI*2)*260, vx:0, vy:0, deg:0}));
    const byId=Object.fromEntries(gnodes.map(n=>[n.id,n]));
    const gedges=D.graph.edges.filter(e=>byId[e.s]&&byId[e.t]).map((e,i)=>({...e,id:i,a:byId[e.s],b:byId[e.t]}));
    gnodes.forEach(n=>n.deg=0);
    gedges.forEach(e=>{e.a.deg++;e.b.deg++;});

    // deterministic RNG
    let seed=1337; const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
    // initial jitter
    gnodes.forEach(n=>{n.x+=rnd()*60-30;n.y+=rnd()*60-30;});

    const W=1200,H=760,PAD=64;
    function simulate(steps=520){
      for(let step=0;step<steps;step++){
        // repulsion
        for(let i=0;i<gnodes.length;i++){
          const a=gnodes[i];
          for(let j=i+1;j<gnodes.length;j++){
            const b=gnodes[j];
            let dx=a.x-b.x, dy=a.y-b.y; let d2=dx*dx+dy*dy;
            if(d2<1){dx=(rnd()-.5)*2;dy=(rnd()-.5)*2;d2=dx*dx+dy*dy+.01;}
            const d=Math.sqrt(d2); const rep=2600/(d2+.5);
            const fx=dx/d*rep, fy=dy/d*rep;
            a.vx+=fx; a.vy+=fy; b.vx-=fx; b.vy-=fy;
          }
        }
        // springs
        for(const e of gedges){
          let dx=e.b.x-e.a.x, dy=e.b.y-e.a.y; let d=Math.hypot(dx,dy)||.01;
          const target=e.type==='dokumentiert'?92:e.type==='stuetzt'?105:e.type==='behauptet'?125:e.type==='widerspricht'?135:155;
          const f=(d-target)*0.012;
          const fx=dx/d*f, fy=dy/d*f;
          e.a.vx+=fx; e.a.vy+=fy; e.b.vx-=fx; e.b.vy-=fy;
        }
        // gravity to center + velocity
        for(const n of gnodes){
          n.vx+=(W/2-n.x)*0.0009;
          n.vy+=(H/2-n.y)*0.0011;
          n.vx*=0.86; n.vy*=0.86;
          n.x+=n.vx; n.y+=n.vy;
          n.x=Math.max(PAD,Math.min(W-PAD,n.x));
          n.y=Math.max(PAD,Math.min(H-PAD-10,n.y));
        }
      }
      // simple overlap relaxation
      for(let k=0;k<40;k++){
        for(let i=0;i<gnodes.length;i++)for(let j=i+1;j<gnodes.length;j++){
          const a=gnodes[i],b=gnodes[j]; let dx=b.x-a.x,dy=b.y-a.y; let d=Math.hypot(dx,dy)||.1;
          const min=30; if(d<min){const push=(min-d)/2; a.x-=dx/d*push;a.y-=dy/d*push;b.x+=dx/d*push;b.y+=dy/d*push;}
        }
      }
    }
    simulate();

    function svgEl(tag,attrs={}){const e=document.createElementNS(NS,tag);for(const[k,v]of Object.entries(attrs))e.setAttribute(k,v);return e;}
    const edgeLayer=$('#graphEdges'), nodeLayer=$('#graphNodes');
    const edgeEls=gedges.map(e=>{
      const line=svgEl('line',{class:'gedge',stroke:edgeColors[e.type]||'#64748b','stroke-width':e.type==='dokumentiert'?2:e.type==='stuetzt'?2:e.type==='widerspricht'?2.2:1.5,'stroke-dasharray':edgeDash[e.type]||'','stroke-opacity':e.type==='spekulativ'?.55:.8,'stroke-linecap':'round','data-id':e.id});
      const title=svgEl('title'); title.textContent=`${e.a.label} — ${edgeLabel[e.type]} → ${e.b.label}`;
      line.appendChild(title); edgeLayer.appendChild(line); return line;
    });
    const nodeEls=gnodes.map(n=>{
      const g=svgEl('g',{class:'gnode','data-id':n.id,transform:`translate(${n.x},${n.y})`});
      const r=7+Math.min(7,Math.sqrt(n.deg)*1.7);
      const c=svgEl('circle',{r,fill:typeColors[n.type]||'#94a3b8',opacity:.96});
      const t=svgEl('text',{y:r+14});
      t.textContent=n.label;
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

    // drag
    let drag=null;
    function startDrag(ev,n,g){
      ev.preventDefault();
      const pt=toSvg(ev); drag={n,g,dx:n.x-pt.x,dy:n.y-pt.y};
      g.setPointerCapture(ev.pointerId);
      g.addEventListener('pointermove',onDrag);
      g.addEventListener('pointerup',endDrag,{once:true});
    }
    function onDrag(ev){if(!drag)return;const pt=toSvg(ev);drag.n.x=pt.x+drag.dx;drag.n.y=pt.y+drag.dy;position();}
    function endDrag(){if(!drag)return;drag.g.removeEventListener('pointermove',onDrag);drag=null;simulate(120);position();}
    function toSvg(ev){const svg=$('#graphSvg');const r=svg.getBoundingClientRect();return {x:(ev.clientX-r.left)/r.width*W,y:(ev.clientY-r.top)/r.height*H};}

    // filters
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
      const visible=new Set();
      const onlySure=$('#graphOnlySure').checked;
      gedges.forEach((e,i)=>{
        const v=edgeVisible(e)&&(!onlySure||(e.a.certainty==='dokumentiert'&&e.b.certainty==='dokumentiert'));
        edgeEls[i].style.display=v?'':'none';
        if(v){visible.add(e.a.id);visible.add(e.b.id);}
      });
      nodeEls.forEach(o=>{
        const hide=onlySure&&o.n.certainty!=='dokumentiert';
        o.g.style.display=hide?'none':'';
        o.g.classList.toggle('dim',!hide&&!visible.has(o.n.id));
      });
    }

    // labels
    $('#graphLabels').addEventListener('change',e=>$('#graphCanvas').classList.toggle('hide-labels',!e.target.checked));

    $('#graphOnlySure').addEventListener('change',applyFilter);

    // certainty coloring
    let certMode=false;
    $('#graphCertaintyMode').addEventListener('change',e=>{
      certMode=e.target.checked;
      nodeEls.forEach(o=>o.c.setAttribute('fill',certMode?(certColors[o.n.certainty]||'#94a3b8'):(typeColors[o.n.type]||'#94a3b8')));
      legend();
    });

    // select / highlight
    function selectNode(n){
      $$('.gnode').forEach(g=>g.classList.remove('highlight'));
      $$('.gedge').forEach(l=>l.classList.remove('highlight'));
      const neigh=new Set([n.id]);
      gedges.forEach((e,i)=>{
        if(e.a.id===n.id||e.b.id===n.id){edgeEls[i].classList.add('highlight');neigh.add(e.a.id);neigh.add(e.b.id);}
      });
      nodeEls.forEach(o=>{if(neigh.has(o.n.id))o.g.classList.add('highlight');});
      $('#graphInfoBody').innerHTML=`<h4>${esc(n.label)}</h4><div class="ginfo-type">${esc(typeLabel[n.type]||n.type)} · ${esc(certLabel[n.certainty]||n.certainty)}</div><p>${esc(n.desc)}</p><div class="small">Grad: ${n.deg} · Verbindungen: ${n.deg}</div><div class="srcs">${(n.src||[]).map(srcLink).join('')}</div>`;
    }
    function clearHighlight(){
      $$('.gnode').forEach(g=>g.classList.remove('highlight','pathnode'));
      $$('.gedge').forEach(l=>l.classList.remove('highlight','pathedge'));
      $('#graphInfoBody').innerHTML='<p class="small">Klicke einen Knoten an. Die Detailkarte zeigt Typ, Sicherheitsgrad, Beschreibung und Quellen.</p>';
    }
    $('#graphSvg').addEventListener('click',e=>{if(e.target.id==='graphSvg')clearHighlight();});

    // legend
    function legend(){
      const nodeRows=certMode
        ? Object.entries(certColors).map(([k,c])=>`<div class="row"><span class="dot" style="background:${c}"></span>${certLabel[k]}</div>`).join('')
        : Object.entries(typeColors).map(([k,c])=>`<div class="row"><span class="dot" style="background:${c}"></span>${typeLabel[k]||k}</div>`).join('');
      $('#graphLegend').innerHTML=`<div class="glegend">
        ${Object.entries(edgeColors).map(([k,c])=>`<div class="row"><span class="line" style="border-color:${c};border-top-style:${k==='behauptet'?'dashed':k==='spekulativ'?'dotted':'solid'}"></span>${edgeLabel[k]}</div>`).join('')}
        <div class="row" style="margin-top:8px;color:var(--ink)">${certMode?'Knoten nach Sicherheit':'Knoten nach Typ'}</div>
        ${nodeRows}
      </div>`;
    }
    legend();

    // search
    let searchHits=[];
    $('#graphSearch').addEventListener('input',e=>{
      const q=e.target.value.trim().toLowerCase(); searchHits=[];
      $$('.gnode').forEach(g=>g.classList.remove('searchhit'));
      if(!q)return;
      nodeEls.forEach(o=>{if((o.n.label+' '+o.n.id+' '+o.n.desc).toLowerCase().includes(q)){o.g.classList.add('searchhit');searchHits.push(o.n);}});
    });
    $('#graphSearch').addEventListener('keydown',e=>{if(e.key==='Enter'&&searchHits.length){selectNode(searchHits[0]);}});

    // pathfinder
    $('#pathFrom').innerHTML=D.graph.nodes.map(n=>`<option value="${esc(n.id)}">${esc(n.label)}</option>`).join('');
    $('#pathTo').innerHTML=D.graph.nodes.map(n=>`<option value="${esc(n.id)}">${esc(n.label)}</option>`).join('');
    $('#pathFrom').value='isaac'; $('#pathTo').value='hoax';
    $('#pathBtn').onclick=()=>{
      const a=$('#pathFrom').value,b=$('#pathTo').value;
      const path=shortestPath(a,b);
      $$('.gnode').forEach(g=>g.classList.remove('pathnode'));
      $$('.gedge').forEach(l=>l.classList.remove('pathedge'));
      if(!path){$('#graphInfoBody').innerHTML='<p class="small">Kein Pfad gefunden – die Knoten sind in dieser Kantenmenge nicht verbunden.</p>';return;}
      path.nodes.forEach(id=>{const o=nodeEls.find(x=>x.n.id===id);o?.g.classList.add('pathnode');});
      path.edges.forEach(i=>edgeEls[i]?.classList.add('pathedge'));
      $('#graphInfoBody').innerHTML=`<h4>Kürzester Pfad</h4><p>${path.nodes.map(id=>esc((byId[id]||{}).label||id)).join(' → ')}</p><p class="small">Länge: ${path.nodes.length-1} Kanten. Gelb hervorgehoben.</p>`;
    };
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

    // metrics: degree + betweenness (Brandes) + components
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
    const degSorted=[...gnodes].sort((a,b)=>b.deg-a.deg).slice(0,5);
    const btwSorted=[...gnodes].sort((a,b)=>CB[b.id]-CB[a.id]).slice(0,5);
    const maxB=Math.max(...Object.values(CB))||1;
    // components
    const seen=new Set();let comps=0;
    for(const n of gnodes){if(seen.has(n.id))continue;comps++;const q=[n.id];seen.add(n.id);while(q.length){const x=q.shift();for(const e of gedges){if(e.s===x&&!seen.has(e.t)){seen.add(e.t);q.push(e.t);}if(e.t===x&&!seen.has(e.s)){seen.add(e.s);q.push(e.s);}}}}
    const typeCounts={};gedges.forEach(e=>typeCounts[e.type]=(typeCounts[e.type]||0)+1);
    const certCounts={};gnodes.forEach(n=>certCounts[n.certainty]=(certCounts[n.certainty]||0)+1);
    $('#graphMetrics').innerHTML=`
      <div class="gmetric"><b>${gnodes.length}</b> Knoten · <b>${gedges.length}</b> Kanten · <b>${comps}</b> Komponenten</div>
      <div class="gmetric">Kanten: ${Object.entries(typeCounts).map(([k,v])=>`${edgeLabel[k]} ${v}`).join(' · ')}</div>
      <div class="gmetric">Knoten nach Sicherheit: ${Object.entries(certCounts).map(([k,v])=>`${certLabel[k]||k} ${v}`).join(' · ')}</div>
      <div class="gmetric"><b>Top-Grad</b>${degSorted.map(n=>`<div>${esc(n.label)} <span class="small">(${n.deg})</span><div class="gbar"><i style="width:${Math.min(100,n.deg/12*100)}%"></i></div></div>`).join('')}</div>
      <div class="gmetric"><b>Top-Betweenness</b>${btwSorted.map(n=>`<div>${esc(n.label)} <span class="small">(${CB[n.id].toFixed(1)})</span><div class="gbar"><i style="width:${Math.min(100,CB[n.id]/maxB*100)}%"></i></div></div>`).join('')}</div>`;
    $('#graphReset').onclick=()=>{gnodes.forEach((n,i)=>{n.x=600+Math.cos(i/gnodes.length*Math.PI*2)*280;n.y=380+Math.sin(i/gnodes.length*Math.PI*2)*260;n.vx=n.vy=0;});simulate(520);position();clearHighlight();};
    applyFilter();
    clearHighlight();
  }

  // matrix coloring
  $$('.matrix td').forEach(td=>{const t=td.textContent.trim();if(t==='✓')td.classList.add('ok');else if(t==='✗')td.classList.add('no');else if(t==='~')td.classList.add('mid');else if(t==='–')td.classList.add('na');});

  // modal for supplemental/evidence (simple reuse lightbox-like)
  function openModal(html){
    let m=$('#modal');
    if(!m){m=document.createElement('div');m.id='modal';m.className='lightbox open';m.innerHTML='<div class="modalbox card" style="max-width:900px;max-height:86vh;overflow:auto;padding:26px"><button class="lb-close" style="position:sticky;float:right" aria-label="Schließen">×</button><div class="modalcontent"></div></div>';document.body.appendChild(m);}
    m.querySelector('.modalcontent').innerHTML=html; m.classList.add('open');
    m.querySelector('button').onclick=()=>m.classList.remove('open');
    m.onclick=e=>{if(e.target===m)m.classList.remove('open');};
  }
})();
