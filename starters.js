'use strict';
window.Starters=(()=>{
  const roles={start:'Личный старт',guide:'Гайд',test:'Личный тест',opinion:'Мнение',theory:'Теория'};
  const stages={acts:'Кампания',maps:'Карты',bosses:'Боссы'};
  const defaults={buildQ:'',buildClass:'',buildSpec:'',act1:false,ownStart:false,ownTest:false,buildSort:''};
  const quick={act1:'Есть гайд с первого акта',ownStart:'Автор сам стартует',ownTest:'Есть личный тест'};
  const aliases={Duelist:'дуалист дуэлянт',Knight:'рыцарь',Shadow:'шадоу',Infiltrator:'инфильтратор',Cyclone:'циклон вихрь',Trap:'ловушка трапер траппер',Flicker:'фликер фликерстрайк',Squire:'оруженосец',Worldcutter:'ворлдкаттер'};
  const esc=v=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const norm=v=>String(v).toLowerCase().replaceAll('ё','е');
  const plural=(n,one,few,many)=>n%10===1&&n%100!==11?one:n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?few:many;
  let root,builds,people,classes,save,state,byId;
  const exact=e=>e.patch==='1.0'&&!e.related;
  const has=(b,k)=>b.evidence.some(e=>exact(e)&&(k==='act1'?e.kind==='guide'&&e.fromAct1:e.kind===({ownStart:'start',ownTest:'test'})[k]));
  const authors=(b,kind)=>[...new Set(b.evidence.filter(e=>exact(e)&&e.kind===kind).map(e=>e.author))];
  const displayClass=b=>classes[b.cls]||'Класс не указан';
  function option(value,title,selected){return '<option value="'+esc(value)+'"'+(value===selected?' selected':'')+'>'+esc(title)+'</option>'}
  function searchText(b){
    const names=authors(b,'start').map(id=>people.get(id)?.name);
    const values=[b.archetypeTitle||'',b.title,displayClass(b),b.cls,b.spec,...b.tags,b.intro,...names].join(' ');
    return norm(values+' '+Object.entries(aliases).filter(([key])=>norm(values).includes(norm(key))).map(([,term])=>term).join(' '));
  }
  function update(patch,method){save(patch,method);Object.assign(state,patch)}
  function href(build){
    const url=new URL(location.href);url.searchParams.set('tab','starters');
    if(build)url.searchParams.set('build',build);else url.searchParams.delete('build');
    url.searchParams.delete('author');return url.pathname+url.search;
  }
  function linkTo(build,label,cls=''){return '<a class="'+cls+'" href="'+esc(href(build))+'" data-build="'+esc(build)+'">'+esc(label)+'</a>'}
  function clip(url){
    const u=new URL(url);if(!/^(www\.|m\.)?youtube\.com$|^youtu\.be$/.test(u.hostname))return '';
    const t=u.searchParams.get('t')||u.searchParams.get('start')||'';
    if(!t)return 'YouTube · ролик целиком';
    const m=t.match(/^(?:(\d+)h)?(?:(\d+)m)?(\d+)s?$/);
    if(!m)return 'YouTube · фрагмент';
    const n=(+m[1]||0)*3600+(+m[2]||0)*60+(+m[3]||0);
    return 'YouTube · '+(n>=3600?Math.floor(n/3600)+':':'')+String(Math.floor(n/60)%60).padStart(n>=3600?2:1,'0')+':'+String(n%60).padStart(2,'0');
  }
  function sourceLabel(url){return clip(url)||new URL(url).hostname.replace(/^www\./,'')}
  function source(e){return '<a class="sb-source" href="'+esc(e.url)+'" target="_blank" rel="noopener noreferrer">'+esc(sourceLabel(e.url))+'</a>'}
  function authorLink(id,avatar=false){
    const url=new URL(location.href);url.searchParams.set('author',id);
    const person=people.get(id);
    const photo=avatar?'<img width="32" height="32" alt="" loading="lazy" src="assets/avatars/'+encodeURIComponent(person.handle.slice(1).toLowerCase())+'.webp">':'';
    return '<a class="sb-author-name" data-author="'+esc(id)+'" href="'+esc(url.pathname+url.search)+'">'+photo+'<span>'+esc(person?.name||id)+'</span></a>';
  }
  function strength(e){return people.get(e.author)?.weight||0}
  function orderedEvidence(list){return [...list].sort((a,b)=>Number(b.patch==='1.0')-Number(a.patch==='1.0')||strength(b)-strength(a)||(b.date||'').localeCompare(a.date||''))}
  function mainSource(b){
    const now=b.evidence.filter(exact);
    return orderedEvidence(now.filter(e=>e.kind==='guide'&&e.fromAct1))[0]||orderedEvidence(now.filter(e=>e.kind==='guide'))[0]||orderedEvidence(now.filter(e=>e.kind==='start'))[0]||orderedEvidence(now)[0];
  }
  function evidenceList(rows){
    return '<ul class="sb-evidence">'+orderedEvidence(rows).map(e=>{
      const meta=[roles[e.kind],(e.versions||[]).join(' / '),e.patch&&'PoE 2 '+e.patch,stages[e.stage],e.date].filter(Boolean).map(esc).join(' · ');
      return '<li><div class="sb-byline"><strong>'+authorLink(e.author)+'</strong><span>'+meta+'</span></div><p>'+esc(e.text)+'</p>'+(e.scope?'<small>'+esc(e.scope)+'</small> ':'')+source(e)+'</li>';
    }).join('')+'</ul>';
  }
  function counters(b){return [['start','Личный старт'],['guide','Авторы гайдов'],['test','Тестировали']].map(([kind,label])=>'<span>'+label+' <b>'+authors(b,kind).length+'</b></span>').join('')}
  function identity(b){
    if(b.variants?.length>1)return '<div class="sb-identity">'+esc([...new Set(b.variants.map(v=>displayClass(v)))].join(' / '))+' · '+esc([...new Set(b.variants.map(v=>v.spec||'восхождение открыто'))].join(' / '))+'</div>';
    const img=b.cls&&Object.hasOwn(classes,b.cls)?'<img src="assets/classes/'+esc(b.cls.toLowerCase())+'.webp" alt="" width="36" height="36">':'';
    return '<div class="sb-identity">'+img+'<span>'+esc(displayClass(b))+(b.spec?' · <strong>'+esc(b.spec)+'</strong>':' · Восхождение открыто')+'</span></div>';
  }
  function materialLabel(item){
    if(item.starterLabel)return item.starterLabel;
    const url=new URL(item.url),host=url.hostname.replace(/^www\./,'');
    if(host==='youtube.com'||host==='youtu.be'){
      if(url.pathname.startsWith('/post/'))return 'Пост на YouTube';
      return {guide:'YouTube-гайд',start:'План старта',test:'Плейтест',theory:'Разбор билда',opinion:'Разбор'}[item.kind];
    }
    if(host==='docs.google.com')return url.pathname.startsWith('/spreadsheets/')?(item.kind==='opinion'?'Особенности билда':'Таблица'):'Google Документ';
    return {'mobalytics.gg':'Mobalytics','maxroll.gg':'Maxroll','poe-vault.com':'PoE Vault',
      't.me':'Пост в Telegram','x.com':'Пост в X','pobb.in':'PoB'}[host]||host;
  }
  function materialKey(href){
    const url=new URL(href);
    // Different timestamps for the same guide remain available in the full evidence list.
    if(clip(href)){
      const id=url.searchParams.get('v')||(url.hostname==='youtu.be'||url.pathname.startsWith('/live/')?url.pathname.split('/').pop():'');
      if(id)return 'video:'+id;
    }
    return href;
  }
  function materialLinks(person,variants){
    const records=variants.flatMap(v=>v.evidence.filter(e=>e.author===person.id&&exact(e)));
    const extra=person.original.sources.filter(s=>s.starterId&&variants.some(v=>s.starterId===v.id));
    const priority={guide:0,start:1,test:2,opinion:3,theory:4};
    records.sort((a,b)=>priority[a.kind]-priority[b.kind]||(b.date||'').localeCompare(a.date||''));
    const links=new Map();
    for(const item of [...extra,...records]){
      const key=materialKey(item.url);
      if(!links.has(key))links.set(key,item);
    }
    const items=[...links.values()];
    const labels=items.map(materialLabel);
    return items.map((item,i)=>{
      let label=labels[i];
      if(labels.indexOf(label)!==labels.lastIndexOf(label)){
        const stamp=clip(item.url).split(' · ')[1];
        label+=' · '+(stamp&&stamp.includes(':')?stamp:labels.slice(0,i+1).filter(x=>x===label).length);
      }
      const link=window.AuthorDetail.sourceLink(label,item.url);
      link.title=item.note||item.text||item.label||label;
      link.setAttribute('aria-label',person.name+' · '+label);
      return link.outerHTML;
    }).join('');
  }
  function starterAuthors(b){
    const ids=authors(b,'start');
    if(!ids.length)return '';
    const cards=ids.map(id=>{
      const person=people.get(id);
      const variants=(b.variants||[b]).filter(v=>authors(v,'start').includes(id));
      const specs=[...new Set(variants.map(v=>v.spec||displayClass(v)))];
      const spec=b.variants?.length>1?'<small>'+esc(specs.join(' / '))+'</small>':'';
      return '<div class="sb-author" data-starter-author="'+esc(id)+'">'+
        '<div class="sb-author-head"><div class="sb-author-id">'+authorLink(id,true)+spec+'</div>'+
        window.AuthorDetail.authorLinks(person,true).outerHTML+'</div>'+
        '<div class="sb-materials">'+materialLinks(person,variants)+'</div></div>';
    });
    return '<div class="sb-authors" role="group" aria-label="Личный старт">'+cards.join('')+'</div>';
  }
  function card(b){
    const tested=[...new Set(b.evidence.filter(e=>exact(e)&&e.kind==='test').map(e=>stages[e.stage]||'этап не указан'))];
    const intro=b.variants?.length>1?'':'<p>'+esc(b.intro)+'</p>';
    return '<article class="sb-card">'+identity(b)+'<h3>'+linkTo(b.id,b.title)+'</h3>'+intro+
      starterAuthors(b)+
      (tested.length?'<div class="sb-brief"><b>Проверено</b> '+esc(tested.join(', '))+'</div>':'')+
      (!state.act1&&has(b,'act1')?'<div class="sb-verified">Гайд с первого акта</div>':'')+'</article>';
  }
  // One-pixel tracks let the next card use the shortest free column in source order.
  const masonry=new ResizeObserver(entries=>{
    for(const entry of entries){
      const height=entry.borderBoxSize?.[0]?.blockSize??entry.target.offsetHeight;
      if(height)entry.target.style.gridRowEnd='span '+(Math.ceil(height)+14);
    }
  });
  function layoutCards(grid){
    masonry.disconnect();
    const cards=[...grid.querySelectorAll('.sb-card')];
    grid.classList.remove('sb-packed');
    const heights=cards.map(card=>card.getBoundingClientRect().height);
    cards.forEach((card,i)=>{
      card.style.gridRowEnd='span '+(Math.ceil(heights[i])+14);
      masonry.observe(card,{box:'border-box'});
    });
    if(cards.length)grid.classList.add('sb-packed');
  }
  function families(rows){
    const buckets=new Map();
    for(const row of rows){
      const key=row.archetype||row.id;
      if(!buckets.has(key))buckets.set(key,[]);
      buckets.get(key).push(row);
    }
    return Array.from(buckets,([key,variants])=>{
      const first=variants[0];
      if(!first.archetype)return first;
      const evidence=new Map();
      for(const v of variants)for(const e of v.evidence){
        const k=JSON.stringify([e.author,e.url,e.kind,e.text]);
        if(!evidence.has(k))evidence.set(k,{...e,versions:[]});
        const label=v.spec||displayClass(v);
        if(!evidence.get(k).versions.includes(label))evidence.get(k).versions.push(label);
      }
      return {...first,id:key,title:first.archetypeTitle,variants,evidence:[...evidence.values()],
        intro:variants.length===1?first.intro:variants.map(v=>{
          const names=authors(v,'start').map(id=>people.get(id)?.name).filter(Boolean);
          return (names.length?names.join(', ')+' · ':'')+(v.spec||displayClass(v));
        }).join(' / ')};
    });
  }
  function matchingFamilies(){
    const words=norm(state.buildQ||'').trim().split(/\s+/).filter(Boolean);
    return families(builds.filter(b=>(!state.buildClass||b.cls===state.buildClass)&&(!state.buildSpec||b.spec===state.buildSpec)&&Object.keys(quick).every(k=>!state[k]||has(b,k))&&words.every(w=>b.search.includes(w))));
  }
  function results(){
    const rows=matchingFamilies();
    if(state.buildSort==='authors')rows.sort((a,b)=>authors(b,'start').length-authors(a,'start').length);
    if(state.buildSort==='tests')rows.sort((a,b)=>authors(b,'test').length-authors(a,'test').length);
    if(state.buildSort==='name')rows.sort((a,b)=>a.title.localeCompare(b.title,'ru'));
    root.querySelector('.sb-count').textContent=rows.length+' '+plural(rows.length,'сборка','сборки','сборок');
    root.querySelector('.sb-grid').innerHTML=rows.length?rows.map(card).join(''):'<div class="empty"><h3>Таких сборок пока нет</h3><p>Можно убрать один фильтр или очистить выбор.</p><button type="button" data-clear>Сбросить фильтры</button></div>';
    layoutCards(root.querySelector('.sb-grid'));
    root.querySelector('[data-reset]').disabled=!Object.keys(defaults).some(k=>state[k]);
  }
  function catalog(){
    const cls=[...new Set(builds.map(b=>b.cls).filter(Boolean))].sort((a,b)=>classes[a].localeCompare(classes[b],'ru'));
    const spec=[...new Set(builds.filter(b=>!state.buildClass||b.cls===state.buildClass).map(b=>b.spec).filter(Boolean))].sort();
    root.innerHTML='<div class="catalog-head"><h2>Каталог стартеров</h2><label class="searchbox"><input id="sb-search" type="search" aria-label="Найти сборку" placeholder="Автор, умение, класс или механика" value="'+esc(state.buildQ)+'"><kbd>/</kbd></label></div>'+
    '<div class="sb-controls"><label>Класс<select data-filter="buildClass">'+option('','Все классы',state.buildClass)+cls.map(k=>option(k,classes[k],state.buildClass)).join('')+'</select></label>'+
    '<label>Восхождение<select data-filter="buildSpec">'+option('','Все восхождения',state.buildSpec)+spec.map(k=>option(k,k,state.buildSpec)).join('')+'</select></label>'+
    '<label>Сортировка<select data-filter="buildSort">'+[['','Сначала с гайдом по актам'],['authors','По числу личных стартов'],['tests','По числу тестировавших'],['name','По названию']].map(([v,l])=>option(v,l,state.buildSort)).join('')+'</select></label><button class="reset" type="button" data-reset>Сбросить</button></div><div class="sb-checks">'+Object.entries(quick).map(([k,label])=>'<label><input type="checkbox" data-filter="'+k+'"'+(state[k]?' checked':'')+'>'+label+'</label>').join('')+'</div>'+
    '<div class="sb-count" aria-live="polite"></div><div class="sb-grid"></div>';
    results();
  }
  function detail(b){
    masonry.disconnect();
    const first=mainSource(b),current=b.evidence.filter(exact),related=b.evidence.filter(e=>e.related&&e.patch==='1.0'),arch=b.evidence.filter(e=>e.patch!=='1.0');
    const sections=[['Гайды и планеры',current.filter(e=>e.kind==='guide')],['Кто стартует и что говорят',current.filter(e=>['start','opinion','theory'].includes(e.kind))],['Что проверено',current.filter(e=>e.kind==='test')],['По отдельным умениям и смежным сборкам',related],['Материалы прошлых патчей',arch]];
    root.innerHTML=linkTo('','Все стартеры','sb-back')+'<article class="sb-detail">'+identity(b)+'<h2 tabindex="-1">'+esc(b.title)+'</h2>'+(b.variants?.length>1?'':'<p class="sb-intro">'+esc(b.intro)+'</p>')+starterAuthors(b)+'<div class="sb-stats">'+counters(b)+'</div><section class="sb-route"><h3>Как стартовать</h3><p>'+(b.variants?b.variants.map(v=>'<strong>'+esc(v.spec||displayClass(v))+' · '+esc([...new Set(v.evidence.filter(exact).map(e=>people.get(e.author)?.name))].join(', '))+'</strong><br>'+esc(v.intro)+' '+esc(v.route)).join('</p><p>'):esc(b.route))+'</p>'+
      (first?'<div class="sb-primary">'+esc(people.get(first.author)?.name||first.author)+' · '+esc(roles[first.kind])+' '+source(first)+'</div>':'')+'</section>'+
      sections.map(([title,list])=>list.length?'<section><h3>'+title+'</h3>'+evidenceList(list)+'</section>':title==='Что проверено'?'<section><h3>'+title+'</h3><p>Для этой сборки в подборке пока нет записи личного теста 1.0.</p></section>':'').join('')+'</article>';
  }
  function render(s){
    state=s;
    const group=byId.get(s.build);
    if(!group){catalog();return}
    const filtered=matchingFamilies().find(b=>b.id===group.id);
    detail(filtered||group);
  }
  function focusSearch(){if(state.build){update({build:''},'pushState');catalog()}root.querySelector('#sb-search')?.focus()}
  function init(container,data,creators,classNames,onChange,openAuthor){
    root=container;people=new Map(creators.map(c=>[c.id,c]));classes=classNames;save=onChange;
    builds=data.map(b=>({...b,search:searchText(b)})).sort((a,b)=>Number(has(b,'act1'))-Number(has(a,'act1'))||authors(b,'start').length-authors(a,'start').length||a.title.localeCompare(b.title,'ru'));
    byId=new Map();
    for(const group of families(builds)){
      byId.set(group.id,group);
      for(const v of group.variants||[])byId.set(v.id,group);
    }
    for(const c of creators)c.starterBuilds=[...new Set(byId.values())].flatMap(b=>{
      const own=(b.variants||[b]).filter(v=>v.evidence.some(e=>exact(e)&&e.author===c.id));
      if(!own.length)return [];
      const labels=[...new Set(own.map(v=>v.spec||displayClass(v)))];
      return [{id:b.id,title:[b.title,labels.join(' / ')].join(' · ')}];
    });
    root.addEventListener('input',e=>{if(e.target.id==='sb-search'){update({buildQ:e.target.value});results()}});
    root.addEventListener('change',e=>{
      const k=e.target.dataset.filter;if(!k)return;
      const patch={[k]:e.target.type==='checkbox'?e.target.checked:e.target.value};
      if(k==='buildClass'&&state.buildSpec&&!builds.some(b=>(!patch[k]||b.cls===patch[k])&&b.spec===state.buildSpec))patch.buildSpec='';
      update(patch);if(k==='buildClass'){catalog();root.querySelector('[data-filter="buildClass"]').focus()}else results();
    });
    root.addEventListener('click',e=>{
      const author=e.target.closest('[data-author]');
      if(author&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey&&e.button===0){
        e.preventDefault();openAuthor(author.dataset.author);return;
      }
      const el=e.target.closest('[data-build],[data-clear],[data-reset]');if(!el)return;
      if(el.hasAttribute('data-build')){
        if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
        e.preventDefault();const previous=state.build;update({build:el.dataset.build},'pushState');render(state);
        const dest=state.build?root.querySelector('h2'):Array.from(root.querySelectorAll('[data-build]')).find(a=>a.dataset.build===previous);
        (dest||root).scrollIntoView({block:'nearest'});dest?.focus({preventScroll:true});
      }else{update(defaults);catalog();focusSearch()}
    });
  }
  return {init,render,focusSearch};
})();
