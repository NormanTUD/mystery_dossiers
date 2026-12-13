(function(){
  const D = window.LEX;
  const $ = (s,el=document)=>el.querySelector(s);
  const $$ = (s,el=document)=>[...el.querySelectorAll(s)];
  const esc = (s='') => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  if(!D){ if($('#lexList')) $('#lexList').innerHTML='<p class="small">Daten konnten nicht geladen werden.</p>'; return; }
  if($('#stand')) $('#stand').textContent = D.meta.stand;
  if($('#stand2')) $('#stand2').textContent = D.meta.stand;
  if($('#navToggle')) $('#navToggle').addEventListener('click',()=>$('#nav')?.classList.toggle('open'));
  if($('#progressBar')) window.addEventListener('scroll',()=>{
    const h=document.documentElement, p=h.scrollTop/Math.max(1,h.scrollHeight-h.clientHeight)*100;
    $('#progressBar').style.width=p+'%';
  },{passive:true});

  const catOrder=['betreiber','kernzeugen','zusatz','analyse','forum','institutionen'];
  const catLabel={betreiber:'Betreiber & Identitäten',kernzeugen:'Kernzeugen & Multiplikatoren',zusatz:'Zusatzzeugen (namhaft/aliasiert)',analyse:'Analyse, Medien & Institutionen – Personen',forum:'Foren, Archive & Handles',institutionen:'Institutionen & Medien'};
  const catShort={betreiber:'Betreiber',kernzeugen:'Kernzeugen',zusatz:'Zusatzzeugen',analyse:'Analyse/Medien',forum:'Foren/Handles',institutionen:'Institutionen'};
  const gradeLabel={A:'A · archivalisch',B:'B · stark',C:'C · Spur',D:'D · offen/alias'};
  const gradeClass=g=>g.startsWith('A')||g.startsWith('B')?'high':(g.startsWith('C')?'mid':'low');

  const entries=[...D.entries].sort((a,b)=>a.name.localeCompare(b.name,'de'));
  const byName=new Map(entries.map(e=>[e.name,e]));
  let cat='Alle', grade='Alle', q='';

  function badge(g){return `<span class="badge ${gradeClass(g)}">${esc(g)}</span>`}
  function chipsFor(arr){
    if(!arr||!arr.length) return '';
    return `<div class="lex-conn">${arr.map(x=>{
      const hit=byName.get(x);
      return hit?`<a class="chip" href="#lex-${esc(hit.id)}" data-open="${esc(hit.id)}">${esc(x)}</a>`:`<span class="chip">${esc(x)}</span>`;
    }).join('')}</div>`;
  }
  function entryHTML(e){
    const aliases=e.aliases&&e.aliases.length?`<span class="alias">${e.aliases.map(esc).join(' · ')}</span>`:'';
    const facts=(e.facts||[]).map(x=>`<li>${esc(x)}</li>`).join('');
    const opens=(e.open||[]).map(x=>`<li>${esc(x)}</li>`).join('');
    const quotes=(e.quotes||[]).map(x=>`<div class="lex-quote">„${esc(x.text.replace(/^„|“$/g,''))}“<span>${esc(x.cite||'')}</span></div>`).join('');
    const links=(e.links||[]).map(x=>`<a class="srcpill" href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.label)} ↗</a>`).join('');
    return `<details class="lex-entry" id="lex-${esc(e.id)}" data-cat="${esc(e.cat)}" data-grade="${esc(e.grade)}">
      <summary>
        <div>
          <div class="lex-name"><h3>${esc(e.name)}</h3>${aliases}${badge(e.grade)}</div>
          <p class="lex-role">${esc(e.role)}</p>
          <div class="lex-meta"><span class="badge">${esc(catShort[e.cat]||e.cat)}</span><span class="badge">${e.depth==='deep'?'Tiefenakte':'Kompaktakte'}</span></div>
        </div>
      </summary>
      <div class="lex-body">
        <p class="lead">${esc(e.summary)}</p>
        <div class="lex-grid">
          <div><h4>Dokumentiert</h4><ul>${facts}</ul></div>
          <div><h4>Verbindungen</h4>${chipsFor(e.connections)||'<p class="small">Keine dokumentierten Verbindungen.</p>'}</div>
          <div><h4>Offen</h4>${opens?`<ul>${opens}</ul>`:'<p class="small">Keine offenen Punkte dokumentiert.</p>'}</div>
        </div>
        ${quotes}
        <div class="lex-links">${links}</div>
      </div>
    </details>`;
  }
  function render(){
    if(!$('#lexList')) return;
    const qq=q.trim().toLowerCase();
    const filtered=entries.filter(e=>{
      if(cat!=='Alle'&&e.cat!==cat) return false;
      if(grade!=='Alle'&&!e.grade.startsWith(grade)) return false;
      if(!qq) return true;
      const hay=[e.name,e.aliases.join(' '),e.role,e.summary,e.facts.join(' '),e.open.join(' '),e.connections.join(' '),e.quotes.map(x=>x.text).join(' ')].join(' ').toLowerCase();
      return hay.includes(qq);
    });
    let html='', last='';
    for(const e of filtered){
      if(e.cat!==last){
        html+=`<h3 class="lex-group">${esc(catLabel[e.cat]||e.cat)}</h3>`;
        last=e.cat;
      }
      html+=entryHTML(e);
    }
    if(!filtered.length) html='<p class="small">Keine Treffer. Suche oder Filter ändern.</p>';
    $('#lexList').innerHTML=html;
    if($('#lexCount')) $('#lexCount').textContent=`${filtered.length} von ${entries.length} Einträgen`;
  }
  const cats=[['Alle','Alle'],...catOrder.map(k=>[k,catShort[k]])];
  if($('#lexFilters')) $('#lexFilters').innerHTML=cats.map(([k,l],i)=>`<button class="chip ${i===0?'active':''}" data-cat="${esc(k)}">${esc(l)}</button>`).join('');
  if($('#gradeFilters')) $('#gradeFilters').innerHTML=[['Alle','Alle Grade'],['A','A'],['B','B/B+'],['C','C'],['D','D']].map(([k,l],i)=>`<button class="chip ${i===0?'active':''}" data-grade="${esc(k)}">${esc(l)}</button>`).join('');
  if($('#lexFilters')) $('#lexFilters').addEventListener('click',e=>{
    const b=e.target.closest('.chip'); if(!b)return;
    $$('#lexFilters .chip').forEach(c=>c.classList.toggle('active',c===b));
    cat=b.dataset.cat; render();
  });
  if($('#gradeFilters')) $('#gradeFilters').addEventListener('click',e=>{
    const b=e.target.closest('.chip'); if(!b)return;
    $$('#gradeFilters .chip').forEach(c=>c.classList.toggle('active',c===b));
    grade=b.dataset.grade; render();
  });
  if($('#lexSearch')) $('#lexSearch').addEventListener('input',e=>{q=e.target.value;render();});
  if($('#lexOpen')) $('#lexOpen').onclick=()=>$$('#lexList details').forEach(d=>d.open=true);
  if($('#lexClose')) $('#lexClose').onclick=()=>$$('#lexList details').forEach(d=>d.open=false);
  document.addEventListener('click',e=>{
    const a=e.target.closest('[data-open]'); if(!a)return;
    const id=a.getAttribute('data-open'); const el=document.getElementById('lex-'+id);
    if(el){el.open=true; setTimeout(()=>el.scrollIntoView({behavior:'smooth',block:'start'}),50);}
  });
  render();
})();
