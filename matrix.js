'use strict';
window.AuthorMatrix=function(root,creators,classes,roles){
  if(root.childElementCount)return;
  const el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n};
  const rolesOrder=Object.keys(roles);
  const all=creators.flatMap(c=>c.picks);
  const columns=[...new Set(all.map(p=>p.spec).filter(Boolean))].sort((a,b)=>{
    const cls=s=>all.find(p=>p.spec===s)?.classId||'';
    return cls(a).localeCompare(cls(b))||a.localeCompare(b);
  }).concat('');
  const heading=el('h2','Авторы × восхождения'),bar=el('div'),search=el('input'),select=el('select'),role=el('select');
  bar.className='mx-bar';search.type='search';search.placeholder='Найти автора';search.setAttribute('aria-label','Найти автора');
  function options(n,label,items){n.setAttribute('aria-label',label);n.add(new Option(label,''));for(const [key,title] of items)n.add(new Option(title,key))}
  options(select,'Все классы',Object.entries(classes));options(role,'Все позиции',Object.entries(roles));
  bar.append(search,select,role);
  const wrap=el('div'),dlg=el('dialog'),body=el('div'),close=el('button','Закрыть');
  wrap.className='mx-scroll';wrap.tabIndex=0;wrap.setAttribute('aria-label','Таблица с горизонтальной прокруткой');
  dlg.className='mx-dialog';dlg.setAttribute('aria-labelledby','mx-title');close.onclick=()=>dlg.close();dlg.append(close,body);
  root.append(heading,bar,wrap,dlg);
  function skill(p){return p.startLabel??(p.build||p.archetypes.join(', '))}
  function open(c,s,ps){
    const title=el('h3',c.name+' · '+(s||'Подкласс не объявлен'));title.id='mx-title';body.replaceChildren(title);
    for(const p of ps){
      const item=el('section');item.append(el('strong',[roles[p.role],classes[p.classId],p.spec].filter(Boolean).join(' · ')),el('p',p.build||skill(p)||'Навык пока не указан'));
      if(p.source){const a=el('a','Источник');a.href=p.source;a.target='_blank';a.rel='noopener';item.append(a)}
      body.append(item);
    }
    const a=el('a','Профиль автора и все материалы');a.href='?author='+encodeURIComponent(c.id);body.append(a);dlg.showModal();
  }
  function paint(){
    const valid=p=>(!select.value||p.classId===select.value)&&(!role.value||p.role===role.value);
    const cols=columns.filter(s=>all.some(p=>p.spec===s&&valid(p)));
    const table=el('table'),head=table.createTHead().insertRow();
    for(const s of ['Автор',...cols]){
      const h=el('th',s||'Подкласс не объявлен');h.scope='col';head.append(h);
    }
    const tbody=table.createTBody();
    for(const c of creators){
      if(!(c.name+' '+c.handle).toLowerCase().includes(search.value.trim().toLowerCase()))continue;
      const picks=c.picks.filter(valid);
      if(!picks.length&&(select.value||role.value))continue;
      const row=tbody.insertRow(),name=el('th',c.name);name.scope='row';row.append(name);
      for(const s of cols){
        const td=row.insertCell(),ps=picks.filter(p=>p.spec===s).sort((a,b)=>rolesOrder.indexOf(a.role)-rolesOrder.indexOf(b.role));
        if(!ps.length){td.textContent='—';continue}
        const b=el('button');b.type='button';b.setAttribute('aria-label',[c.name,s||'Подкласс не объявлен',...ps.map(p=>roles[p.role])].join(' · '));
        for(const key of new Set(ps.map(p=>p.role))){
          const entries=ps.filter(p=>p.role===key),first=entries[0];
          b.append(el('strong',roles[key]),el('span',[!s&&classes[first.classId],skill(first)].filter(Boolean).join(' · ')+(entries.length>1?' (+'+(entries.length-1)+')':'')));
        }
        b.onclick=()=>open(c,s,ps);td.append(b);
      }
    }
    wrap.replaceChildren(tbody.rows.length?table:el('p','Совпадений нет'));
  }
  search.oninput=select.onchange=role.onchange=paint;paint();
};
