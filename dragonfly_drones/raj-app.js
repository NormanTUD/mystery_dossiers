(function(){
  const D=window.LEX;
  const $=(s,el=document)=>el.querySelector(s);
  const esc=(s='')=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  if($('#navToggle')) $('#navToggle').addEventListener('click',()=>$('#nav')?.classList.toggle('open'));
  if($('#progressBar')) window.addEventListener('scroll',()=>{const h=document.documentElement;const p=h.scrollTop/Math.max(1,h.scrollHeight-h.clientHeight)*100;$('#progressBar').style.width=p+'%';},{passive:true});
  if(!D){return;}
  if($('#stand')) $('#stand').textContent=D.meta.stand;
  const catLabel={betreiber:'Betreiber',kernzeugen:'Kernzeuge',zusatz:'Zusatzzeuge',analyse:'Analyse/Medien',forum:'Forum/Handle',institutionen:'Institution'};
  const gradeClass=g=>g.startsWith('A')||g.startsWith('B')?'high':(g.startsWith('C')?'mid':'low');
  const rows=[...D.entries].sort((a,b)=>a.name.localeCompare(b.name,'de'));
  function render(){
    if(!$('#rajNames')) return;
    const q=($('#rajNameSearch')?.value||'').trim().toLowerCase();
    const list=rows.filter(e=>!q||[e.name,e.role,e.summary,e.facts.join(' '),e.connections.join(' ')].join(' ').toLowerCase().includes(q));
    $('#rajNames').innerHTML=list.map(e=>`<tr class="name-row"><td class="stitle">${esc(e.name)}</td><td>${esc(catLabel[e.cat]||e.cat)}</td><td class="role">${esc(e.role)}</td><td><span class="badge ${gradeClass(e.grade)}">${esc(e.grade)}</span></td><td class="role">${esc((e.summary||'').slice(0,150))}${(e.summary||'').length>150?'…':''}</td><td><a class="srcpill" href="personenlexikon.html#lex-${esc(e.id)}">Eintrag ↗</a></td></tr>`).join('')||'<tr><td colspan="6" class="small">Keine Treffer.</td></tr>';
    if($('#rajNameCount')) $('#rajNameCount').textContent=`${list.length} von ${rows.length} Einträgen`;
  }
  if($('#rajNameSearch')) $('#rajNameSearch').addEventListener('input',render);
  render();
})();
