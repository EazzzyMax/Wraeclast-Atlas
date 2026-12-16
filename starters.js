'use strict';
window.Starters=(()=>{
  const roles={start:'Личный старт',guide:'Гайд',test:'Личный тест',opinion:'Мнение',theory:'Теория'};
  const stages={acts:'Кампания',maps:'Карты',bosses:'Боссы',all:'Кампания и карты',update:'Обновление билда',build:'Разбор сборки'};
  const defaults={buildQ:'',buildSite:'',buildStage:'',cls:[],spec:[],poe:false,live:false,play:false,difficulty:'',economy:'',act1:false,ownStart:false,ownTest:false};
  const quick={act1:'Есть гайд с первого акта',ownStart:'Автор сам стартовал'};
  const sites={'':'Гайды и планеры',youtube:'YouTube',mobalytics:'Mobalytics',maxroll:'Maxroll',all:'Все материалы'};
  const phases={'':'Все этапы',acts:'Кампания',maps:'Эндгейм',update:'Обновления',general:'Общие гайды'};
  function selector(key,label,options){
    return '<select data-filter="'+key+'" aria-label="'+label+'">'+Object.entries(options).map(([value,text])=>'<option value="'+value+'"'+(state[key]===value?' selected':'')+'>'+text+'</option>').join('')+'</select>';
  }
  function service(url){
    const host=new URL(url).hostname.replace(/^www\./,'');
    return ({'youtu.be':'youtube','youtube.com':'youtube','mobalytics.gg':'mobalytics','maxroll.gg':'maxroll'})[host]||'';
  }
  const isGuide=e=>exact(e)&&e.kind==='guide';
  const filtered=f=>f.buildStage||f.act1||(f.buildSite?f.buildSite!=='all':!f.ownStart);
  function guideMatch(e,f){
    if(!filtered(f))return true;
    if(!isGuide(e)||f.act1&&!e.fromAct1)return false;
    if(f.buildSite&&!['guides','all'].includes(f.buildSite)&&service(e.url)!==f.buildSite)return false;
    return !f.buildStage||f.buildStage==='general'&&e.general||e.stage===f.buildStage||e.stage==='all'&&['maps','acts'].includes(f.buildStage)||
      f.buildStage==='maps'&&(e.stage==='bosses'||e.endgame);
  }
  const aliases={Duelist:'дуалист дуэлянт',Knight:'рыцарь',Shadow:'шадоу',Infiltrator:'инфильтратор',Cyclone:'циклон вихрь',Trap:'ловушка трапер траппер',Flicker:'фликер фликерстрайк',Squire:'оруженосец',Worldcutter:'ворлдкаттер'};
  const esc=v=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const norm=v=>String(v).toLowerCase().replaceAll('ё','е');
  const plural=(n,one,few,many)=>n%10===1&&n%100!==11?one:n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?few:many;
  let authorMatches,refreshPanel,releasePanel,root,builds,people,classes,save,state,byId;
  const exact=e=>e.patch==='1.0'&&!e.related;
  const has=(b,k)=>b.evidence.some(e=>exact(e)&&(k==='act1'?e.kind==='guide'&&e.fromAct1:e.kind===({ownStart:'start',ownTest:'test'})[k]));
  const authors=(b,kind)=>[...new Set(b.evidence.filter(e=>exact(e)&&e.kind===kind).map(e=>e.author))];
  const displayClass=b=>b.general?'Общие гайды':classes[b.cls]||'Класс не указан';
  function searchText(b){
    const names=b.evidence.filter(direct).flatMap(e=>[people.get(e.author)?.name,e.author]);
    const values=[b.archetypeTitle||'',b.title,displayClass(b),b.cls,b.spec,...b.tags,b.intro,...names,...b.evidence.filter(isGuide).flatMap(e=>[e.materialTitle,service(e.url),...(e.skills||[])])].join(' ');
    return norm(values+' '+Object.entries(aliases).filter(([key])=>norm(values).includes(norm(key))).map(([,term])=>term).join(' '));
  }
  function update(patch,method){save(patch,method);Object.assign(state,patch)}
  function href(build){
    const url=new URL(location.href);url.searchParams.set('tab','guides');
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
    const name = '<span>'+esc(person?.name||id)+'</span>';
    const identity = avatar ? '<span class="sb-nick">'+window.AuthorDetail.languageFlag(person)+name+window.AuthorDetail.modeBadges(person)+'</span>' : name;
    return '<a class="sb-author-name" data-author="'+esc(id)+'" href="'+esc(url.pathname+url.search)+'">'+photo+identity+'</a>';
  }
  function strength(e){return people.get(e.author)?.weight||0}
  function orderedEvidence(list){return [...list].sort((a,b)=>Number(b.patch==='1.0')-Number(a.patch==='1.0')||strength(b)-strength(a)||(b.date||'').localeCompare(a.date||''))}
  function mainSource(b){
    const now=b.evidence.filter(exact);
    return orderedEvidence(now.filter(e=>e.kind==='guide'&&e.fromAct1))[0]||orderedEvidence(now.filter(e=>e.kind==='guide'))[0]||orderedEvidence(now.filter(e=>e.kind==='start'))[0]||orderedEvidence(now)[0];
  }
  function evidenceList(rows){
    return '<ul class="sb-evidence">'+orderedEvidence(rows).map(e=>{
      const meta=[e.plannerOnly?'Планер':roles[e.kind],(e.versions||[]).join(' / '),e.general?'PoE 2':e.patch&&'PoE 2 '+e.patch,stages[e.stage],e.date].filter(Boolean).map(esc).join(' · ');
      return '<li><div class="sb-byline"><strong>'+authorLink(e.author)+'</strong><span>'+meta+'</span></div><p>'+esc(e.text)+'</p>'+(e.scope?'<small>'+esc(e.scope)+'</small> ':'')+source(e)+(e.planner?' <a class="sb-source" href="'+esc(e.planner)+'" target="_blank" rel="noopener noreferrer">Открыть планер</a>':'')+'</li>';
    }).join('')+'</ul>';
  }
  function counters(b){return [['start','Личный старт'],['guide','Авторы гайдов'],['test','Тестировали']].map(([kind,label])=>'<span>'+label+' <b>'+authors(b,kind).length+'</b></span>').join('')}
  function identity(b){
    if(b.general)return '<div class="sb-identity">Общие гайды</div>';
    if(b.variants?.length>1)return '<div class="sb-identity">'+esc([...new Set(b.variants.map(v=>displayClass(v)))].join(' / '))+' · '+esc([...new Set(b.variants.map(v=>v.spec||'восхождение не указано'))].join(' / '))+'</div>';
    const img=b.cls&&Object.hasOwn(classes,b.cls)?'<img src="assets/classes/'+esc(b.cls.toLowerCase())+'.webp" alt="" width="36" height="36">':'';
    return '<div class="sb-identity">'+img+'<span>'+esc(displayClass(b))+(b.spec?' · <strong>'+esc(b.spec)+'</strong>':' · Восхождение не указано')+'</span></div>';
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
  const direct=e=>!e.related&&(exact(e)||e.kind==='guide');
  function contributors(b,filters=state){
    const list=b.evidence.filter(e=>direct(e)&&guideMatch(e,filters));
    if(filtered(filters))return [...new Set(list.map(e=>e.author))].filter(id=>(!filters.ownStart||authors(b,'start').includes(id))&&authorMatches(people.get(id),filters));
    const main=list.filter(e=>e.kind==='guide'||e.kind==='start');
    return [...new Set([...authors(b,'start'),...(filters.ownStart?[]:(main.length?main:list).map(e=>e.author))])].filter(id=>authorMatches(people.get(id),filters));
  }
  function materialLinks(person,variants){
    const records=variants.flatMap(v=>v.evidence.filter(e=>e.author===person.id&&direct(e)&&guideMatch(e,state)));
    const extra=filtered(state)?[]:person.original.sources.filter(s=>s.starterId&&variants.some(v=>s.starterId===v.id));
    const priority={guide:0,start:1,test:2,opinion:3,theory:4};
    records.sort((a,b)=>Number(exact(b))-Number(exact(a))||priority[a.kind]-priority[b.kind]||(b.date||'').localeCompare(a.date||''));
    const links=new Map();
    for(const item of [...records,...extra]){
      const key=materialKey(item.url);
      if(!links.has(key))links.set(key,item);
    }
    return [...links.values()].map(item=>{
      const titleText=item.materialTitle||item.label||person.original.sources.find(s=>s.url===item.url)?.label||item.text||sourceLabel(item.url);
      const label=item.patch&&item.patch!=='1.0'?'Архив '+item.patch+' · '+titleText:titleText;
      const link=window.AuthorDetail.sourceLink('',item.url);
      const title=document.createElement('span');
      title.className='sb-material-title';
      title.textContent=label;
      link.append(title);
      if(isGuide(item)){
        link.dataset.guide='1';
        const tag=document.createElement('small');
        tag.textContent=item.plannerOnly?'Планер':({acts:'Акты',maps:'Эндгейм',bosses:'Боссы',update:'Обновление',all:'Все этапы'})[item.stage]||'Гайд';
        link.append(tag);
      }
      link.dataset.material=materialKey(item.url);
      link.setAttribute('aria-label',person.name+' · '+label);
      return link.outerHTML;
    }).join('');
  }
  function starterAuthors(b){
    const ids=contributors(b);
    if(!ids.length)return '';
    const cards=ids.map(id=>{
      const person=people.get(id);
      const variants=(b.variants||[b]).filter(v=>contributors(v).includes(id));
      const entries=variants.flatMap(v=>v.evidence.filter(e=>e.author===id&&direct(e)&&guideMatch(e,state)));
      const guide=entries.find(e=>e.kind==='guide'&&exact(e))||entries.find(e=>e.kind==='guide');
      const role=authors(b,'start').includes(id)?'':guide?(exact(guide)?'Автор гайда':'Гайд для '+guide.patch):roles[entries[0].kind];
      const specs=[...new Set(variants.map(v=>v.spec||displayClass(v)))];
      const caption=[role,b.variants?.length>1?specs.join(' / '):''].filter(Boolean).join(' · ');
      const spec=caption?'<small>'+esc(caption)+'</small>':'';
      return '<div class="sb-author" data-starter-author="'+esc(id)+'">'+
        '<div class="sb-author-head"><div class="sb-author-id">'+authorLink(id,true)+spec+'</div>'+
        window.AuthorDetail.authorLinks(person,true).outerHTML+'</div>'+
        '<div class="sb-materials">'+materialLinks(person,variants)+'</div></div>';
    });
    return '<div class="sb-authors" role="group" aria-label="Авторы сборки">'+cards.join('')+'</div>';
  }
  function card(b){
    const tested=[...new Set(b.evidence.filter(e=>exact(e)&&e.kind==='test').map(e=>stages[e.stage]||'этап не указан'))];
    const intro=b.variants?.length>1||!b.intro||b.intro===[b.cls,b.spec].filter(Boolean).join(' · ')?'':'<p>'+esc(b.intro)+'</p>';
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
      const key=row.familyId;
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
  function matchingBuilds(filters=state){
    const words=norm(filters.buildQ||'').trim().split(/\s+/).filter(Boolean);
    return builds.filter(b=>(!filters.cls.length||filters.cls.includes(b.cls))&&
      (!filters.spec.length||filters.spec.includes(b.spec))&&
      Object.keys(quick).every(k=>!filters[k]||has(b,k))&&
      words.every(w=>b.search.includes(w))&&contributors(b,filters).length);
  }
  function count(filters){return new Set(matchingBuilds(filters).map(b=>b.familyId)).size}
  function matchingFamilies(){return families(matchingBuilds())}
  function reset(){update({...defaults,cls:[],spec:[]});catalog()}
  const collapsed=new Set();
  function results(){
    const rows=matchingFamilies();
    root.querySelector('.sb-count').textContent=rows.length+' '+plural(rows.length,'тема','темы','тем');
    masonry.disconnect();
    const groups=new Map();
    for(const row of rows){
      const key=row.general?'general':row.cls||'';
      if(!groups.has(key))groups.set(key,[]);
      groups.get(key).push(row);
    }
    const list=root.querySelector('.sb-groups');
    list.innerHTML=[...groups].sort(([a,x],[b,y])=>!a?1:!b?-1:y.length-x.length||a.localeCompare(b)).map(([key,items])=>
      '<details data-class="'+esc(key)+'" '+(collapsed.has(key)?'':'open')+'><summary>'+esc(displayClass(items[0]))+' <small>'+items.length+'</small></summary><div class="sb-grid">'+items.map(card).join('')+'</div></details>'
    ).join('')||'<div class="empty"><h3>Таких сборок пока нет</h3><button type="button" data-clear>Сбросить фильтры</button></div>';
    for(const group of list.children){
      if(group.tagName!=='DETAILS')continue;
      const grid=group.querySelector('.sb-grid');
      if(group.open)layoutCards(grid);
      group.ontoggle=()=>{
        if(!group.isConnected)return;
        if(group.open){collapsed.delete(group.dataset.class);if(!grid.classList.contains('sb-packed'))layoutCards(grid)}
        else collapsed.add(group.dataset.class);
      };
    }
    const total=new Set([...list.querySelectorAll('[data-guide]')].map(a=>a.dataset.material)).size;
    root.querySelector('.sb-count').textContent+=' · '+total+' '+plural(total,'материал','материала','материалов')+' · PoE 2 1.0';
    root.querySelector('[data-reset]').disabled=!Object.keys(defaults).some(k=>Array.isArray(state[k])?state[k].length:state[k]);
    refreshPanel(rows.length);
  }
  function catalog(){
    root.innerHTML='<div class="catalog-head"><h2>Гайды</h2><label class="searchbox"><input id="sb-search" type="search" aria-label="Найти сборку" placeholder="Автор, умение, класс или механика" value="'+esc(state.buildQ)+'"><kbd>/</kbd></label></div>'+
    '<div class="catalog-grid" id="sb-layout"><div class="results" id="sb-results"><div class="sb-controls" id="sb-toolbar">'+
    selector('buildSite','Площадка',sites)+selector('buildStage','Этап игры',phases)+
    '<div class="sb-checks">'+Object.entries(quick).map(([k,label])=>'<label><input type="checkbox" data-filter="'+k+'"'+(state[k]?' checked':'')+'>'+label+'</label>').join('')+'</div>'+
    '<button class="reset" type="button" data-reset>Сбросить</button></div><div class="sb-count" aria-live="polite"></div><div class="sb-groups"></div></div></div>';
    results();
  }
  function detail(b){
    releasePanel();masonry.disconnect();
    const first=mainSource(b),current=b.evidence.filter(exact),related=b.evidence.filter(e=>e.related&&e.patch==='1.0'),arch=b.evidence.filter(e=>e.patch!=='1.0');
    const sections=[['Гайды и планеры',current.filter(e=>e.kind==='guide')],['Как прошёл старт',current.filter(e=>['start','opinion','theory'].includes(e.kind))],['Что проверено',current.filter(e=>e.kind==='test')],['По отдельным умениям и смежным сборкам',related],['Материалы прошлых патчей',arch]];
    root.innerHTML=linkTo('','Все гайды','sb-back')+'<article class="sb-detail">'+identity(b)+'<h2 tabindex="-1">'+esc(b.title)+'</h2>'+(b.variants?.length>1||!b.intro?'':'<p class="sb-intro">'+esc(b.intro)+'</p>')+starterAuthors(b)+(b.general?'':'<div class="sb-stats">'+counters(b)+'</div>')+(b.route||b.variants?'<section class="sb-route"><h3>О сборке</h3><p>'+(b.variants?b.variants.map(v=>'<strong>'+esc(v.spec||displayClass(v))+' · '+esc([...new Set(v.evidence.filter(exact).map(e=>people.get(e.author)?.name))].join(', '))+'</strong><br>'+esc(v.intro)+' '+esc(v.route)).join('</p><p>'):esc(b.route))+'</p>'+
      (first?'<div class="sb-primary">'+esc(people.get(first.author)?.name||first.author)+' · '+esc(roles[first.kind])+' '+source(first)+'</div>':'')+'</section>':'')+
      sections.map(([title,list])=>list.length?'<section><h3>'+title+'</h3>'+evidenceList(list)+'</section>':'').join('')+'</article>';
  }
  function render(s){
    state=s;
    const group=byId.get(s.build);
    if(!group){catalog();return}
    const filtered=matchingFamilies().find(b=>b.id===group.id);
    detail(filtered||group);
  }
  function focusSearch(){if(state.build){update({build:''},'pushState');catalog()}root.querySelector('#sb-search')?.focus()}
  const relative=new Intl.RelativeTimeFormat('ru',{numeric:'always'});
  const calendar=new Intl.DateTimeFormat('ru',{day:'numeric',month:'long',year:'numeric'});
  function published(timestamp){
    const date=new Date(timestamp*1000),seconds=(Date.now()-date)/1000;
    if(seconds>604800||seconds<0)return calendar.format(date).replace(/\s*г\.$/,'');
    if(seconds<60)return 'только что';
    if(seconds<3600)return relative.format(-Math.floor(seconds/60),'minute');
    if(seconds<86400)return relative.format(-Math.floor(seconds/3600),'hour');
    return relative.format(-Math.floor(seconds/86400),'day');
  }
  function runtime(seconds){
    const pad=n=>String(n).padStart(2,'0');
    return (seconds>=3600?Math.floor(seconds/3600)+':':'')+pad(Math.floor(seconds/60)%60)+':'+pad(Math.floor(seconds)%60);
  }
  function setupTips(stats){
    const tip=document.createElement('div');
    tip.id='material-tip';tip.hidden=true;tip.setAttribute('role','tooltip');
    document.body.append(tip);
    let current;
    function hide(){
      current?.removeAttribute('aria-describedby');
      current=null;tip.hidden=true;tip.querySelector('.tip-cover')?.remove();
    }
    function position(){
      if(!current)return;
      const r=current.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight;
      if(!current.isConnected||!r.width||r.bottom<0||r.top>innerHeight)return hide();
      tip.style.left=Math.max(8,Math.min(r.left,innerWidth-w-8))+'px';
      tip.style.top=(r.top>=h+10?r.top-h-8:Math.min(innerHeight-h-8,r.bottom+8))+'px';
    }
    function show(e){
      const a=e.target.closest('a[data-material]');
      if(!a||current===a||e.pointerType==='touch')return;
      hide();current=a;
      const v=stats[a.dataset.material];
      const meta=[];
      const metric=(label,path,value)=>'<svg role="img" aria-label="'+label+'" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">'+path+'</svg>'+esc(value);
      if(v?.views!=null)meta.push(metric('Просмотры','<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',v.views>=1000?(v.views/1000).toLocaleString('ru',{maximumFractionDigits:1})+'k':v.views));
      if(v?.likes!=null)meta.push(metric('Лайки','<path d="M3 10h4v11H3zM7 10l5-8c2 0 3 1 3 3l-1 4h6a2 2 0 0 1 2 2.5l-2 8A2 2 0 0 1 18 21H7"/>',v.likes.toLocaleString('ru')));
      if(v?.time)meta.push(esc(published(v.time)));
      const icon=a.firstElementChild.cloneNode(true);
      tip.innerHTML='<div class="tip-head"><span>'+esc(new URL(a.href).hostname.replace(/^www\./,''))+'</span>'+(v?.duration?'<b>'+runtime(v.duration)+'</b>':'')+'</div><strong>'+esc(a.querySelector('.sb-material-title').textContent)+'</strong>'+
        (meta.length?'<div class="tip-meta">'+meta.map(x=>'<span>'+x+'</span>').join('')+'</div>':'');
      tip.className=a.className;tip.firstElementChild.prepend(icon);
      const video=/^video:([a-zA-Z0-9_-]{11})$/.exec(a.dataset.material);
      if(video){
        const img=new Image();
        img.alt='';img.className='tip-cover';img.referrerPolicy='no-referrer';
        img.onerror=()=>{if(img.parentNode===tip){img.remove();position()}};
        tip.querySelector('strong').after(img);
        img.src='https://i.ytimg.com/vi/'+video[1]+'/mqdefault.jpg';
      }
      tip.hidden=false;a.setAttribute('aria-describedby',tip.id);position();
    }
    root.addEventListener('pointerover',show);
    root.addEventListener('focusin',show);
    for(const type of ['pointerout','focusout'])root.addEventListener(type,e=>{
      if(current?.contains(e.target)&&!current.contains(e.relatedTarget))hide();
    });
    root.addEventListener('click',hide);
    document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});
    window.addEventListener('scroll',position,true);
    window.addEventListener('resize',hide);
    new MutationObserver(()=>{if(current&&!current.isConnected)hide()}).observe(root,{childList:true,subtree:true});
  }
  function init(container,data,creators,classNames,onChange,openAuthor,stats={},matchesAuthor,onResults,onDetail){
    authorMatches=matchesAuthor;refreshPanel=onResults;releasePanel=onDetail;
    root=container;people=new Map(creators.map(c=>[c.id,c]));classes=classNames;save=onChange;
    setupTips(stats);
    builds=data.map(b=>({...b,search:searchText(b)})).sort((a,b)=>Number(b.evidence.some(isGuide))-Number(a.evidence.some(isGuide))||Number(has(b,'act1'))-Number(has(a,'act1'))||authors(b,'start').length-authors(a,'start').length||a.title.localeCompare(b.title,'ru'));
    // Use a stable variant ID for families spanning different classes.
    for(const b of builds){
      const mixed=b.archetype&&builds.some(v=>v.archetype===b.archetype&&v.cls!==b.cls);
      b.familyId=mixed?data.find(v=>v.archetype===b.archetype&&v.cls===b.cls).id:b.archetype||b.id;
    }
    byId=new Map();
    for(const group of families(builds)){
      byId.set(group.id,group);
      if(group.archetype&&!byId.has(group.archetype))byId.set(group.archetype,group);
      for(const v of group.variants||[group]){
        byId.set(v.id,group);
        for(const id of v.legacyIds||[])byId.set(id,group);
      }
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
      update(patch);results();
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
      }else{reset();focusSearch()}
    });
  }
  return {init,render,focusSearch,matchingBuilds,count,results,reset};
})();
