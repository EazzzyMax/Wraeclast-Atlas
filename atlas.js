'use strict';
(() => {
 const $=id=>document.getElementById(id);
 const glyph={
  copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v9a1 1 0 0 0 1 1h1"/>',
  search:'<circle cx="10" cy="10" r="6.4"/><path d="m15 15 5 5"/>',bookmark:'<path d="M6 3.5h12v17l-6-4.3-6 4.3z"/>',sort:'<path d="M3 6h16M3 11h11M3 16h6M18 12v8m-3-3 3 3 3-3"/>',group:'<rect x="3" y="4" width="18" height="6" rx="1"/><rect x="3" y="14" width="18" height="6" rx="1"/>',grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  sliders:'<path d="M4 6h6m4 0h6M4 12h9m4 0h3M4 18h3m4 0h9"/><circle cx="12" cy="6" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="9" cy="18" r="2"/>',x:'<path d="m5 5 14 14M19 5 5 19"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M7 3v4m10-4v4"/>',download:'<path d="M12 3v11m-4-4 4 4 4-4M5 15v5h14v-5"/>',verified:'<circle cx="12" cy="12" r="9"/><path d="m8 12 2.7 2.7L16.5 9"/>',unknown:'<circle cx="12" cy="12" r="8.5"/><path d="M8.5 12h7"/>',gem:'<path d="m12 2 8 7-8 13L4 9Z"/><path d="m4 9 8 2 8-2M12 2v9l0 11"/>',trap:'<path d="m3 17 9 4 9-4-9-4Z"/><path d="M4 9l3 6 2-4 3 6 3-6 2 4 3-6"/>',skull:'<path d="M5 10a7 7 0 0 1 14 0c0 3-1 5-4 6v3H9v-3c-3-1-4-3-4-6Z"/><circle cx="9" cy="11" r="1.1"/><circle cx="15" cy="11" r="1.1"/><path d="M12 16v3"/>'
 };
 function ico(name){return '<svg class="svg-ico" aria-hidden="true" viewBox="0 0 24 24">'+(glyph[name]||'')+'</svg>'}
 document.querySelectorAll('[data-icon]').forEach(s=>s.innerHTML=ico(s.dataset.icon));
 const classes={Duelist:'Duelist',Shadow:'Shadow',Warrior:'Warrior',Ranger:'Ranger',Witch:'Witch',Sorceress:'Sorceress',Monk:'Monk',Mercenary:'Mercenary',Druid:'Druid',Huntress:'Huntress'};
 const languages={ru:'Русский',en:'Английский',pl:'Польский',de:'Немецкий',ja:'Японский',zh:'Китайский',ko:'Корейский'};
 const flagFiles={ru:'ru',en:'gb',pl:'pl',de:'de',ja:'jp',zh:'cn',ko:'kr'};
 const roles={start:'Личный старт',lean:'Склоняется',recommend:'Советует',test:'Тестировал',endgame:'Поздний эндгейм',theory:'Теория',doubt:'Сомневается'};
 const modes={
  difficulty:{label:'Сложность',flag:'hc',options:{sc:'SC',hc:'HC'}},
  economy:{label:'Торговля',flag:'ssf',options:{trade:'Trade',ssf:'SSF'}}
 };
 const fields={cls:'Класс',spec:'Восхождение'};
 const preferred=['skladic','fubgun','zizaran','poebota','dr3adful','madarapoe','jungroan','mistercop','kondyss','lowepe'];
 const nicks={alohaa:'алоха алохаа aloha alohaatwitch alohaatft ll566847#3765 монах виверна',kingkongor:'кингконгор кинг конгор конгор king kongor kongor KingKongor#1831',talamoana:'таламоана тала моана таламоан тала моан таламоана2 talamoana2 talamoan mrshock3d',ckaiba9:'скайба скаиба скарабей скарабеевы мысли скарабьи мысли scarab9 ckaiba9 skaiba skyba',magefist:'магeфист магефист мейджфист мейдж фист',mathilification:'матил матхил',jorgenpoe:'йорген джорген',aer0:'аэро аэрo',unclejay69:'анклджей анкл джей',forefinger404:'форфингер',asmodeusclips:'асмодеус',poebota:'поебота пое бота батон',fubgun:'фубган фубгун фабган фабгун',jungroan:'джангроан жангроан джангроуан',skladic:'складик',mistercop:'мистер коп мистеркоп коп',kingpinuwu:'кингпин',ronarray:'ронаррей',mordarim:'мордарим',zizaran:'зизаран зиз',madarapoe:'мадара',spicysushi:'спайси суши спайсисуши',ruetoo:'руету руэто руиту',cardiff:'кардифф кардиф',coldvision:'колдвижн колдвизион',dr3adful:'дредфул дредфулл dreadful',lowepe:'ловепе',kondyss:'кондис кондыс'};
 const terms={Duelist:'дуалист дуэлянт дуэлист дуелист',Shadow:'шадоу',Ranger:'рейнджер охотница с луком',Huntress:'huntress охотница амазонка',Knight:'рыцарь',Infiltrator:'инфильтратор',Assassin:'ассасин',Deadeye:'снайпер',Witch:'ведьма',Druid:'друид',Warrior:'вар воин',Mercenary:'наемник',Monk:'монах',Sorceress:'сорка',Ловушки:'траппер трапер трапы ловушки ловушками trap trapper traps',Мечи:'мечник мечами sword swords','Миньоны':'миньонщик приспешники summoner minions',Cyclone:'циклон вихрь',Тотемы:'тотемщик totems'};
 const stateDefault={tab:'catalog',build:'',buildClass:'',buildSpec:'',buildQ:'',act1:false,ownStart:false,ownTest:false,q:'',cls:[],spec:[],arch:'',live:false,play:false,poe:false,difficulty:'',economy:'',fav:false,sort:'default',group:'language',mapMode:'start',mapClass:'',mapAxis:'class'};
 const empty=()=>({...stateDefault});
 const escape=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
 const norm=s=>String(s??'').toLowerCase().replaceAll('ё','е').normalize('NFKC');
 const nameClass=cls=>classes[cls]||cls;
 const plural=(n,a,b,c)=>n%10===1&&n%100!==11?a:n%10>=2&&n%10<=4&&(n%100<10||n%100>=20)?b:c;
 let state=empty(),creators=[],archs=[],specs=[],saved=new Set(),openId='',ready=false,navFocus=null,searchTimer,filterOpener=null;
 const favoriteKey='wraeclast-atlas:favorites.v1';
 const linkSizer=new ResizeObserver(entries=>{
  const rows=new Set(entries.map(({target})=>target.closest('.meta')).filter(Boolean));
  const sizes=Array.from(rows,row=>{
   const links=row.firstElementChild;
   return [links,Math.min(1,row.getBoundingClientRect().width/links.offsetWidth)];
  });
  for(const [links,scale] of sizes)if(scale>0)links.style.setProperty('--link-scale',scale);
 });
 function catalogLinks(c){
  const nav=window.AuthorDetail.authorLinks(c);
  for(const [key,name] of Object.entries({youtube:'YouTube',bilibili:'Bilibili',telegram:'Telegram',twitch:'Twitch'})){
   const a=nav.querySelector('.service-'+key),count=c.audience?.[key];
   if(!a||!count)continue;
   const number=document.createElement('small');
   number.textContent=new Intl.NumberFormat('en',{notation:'compact',maximumFractionDigits:1}).format(count);
   const info=name+' · '+count.toLocaleString('ru-RU')+(key==='telegram'&&a.href.includes('t.me/+')?' участников':' подписчиков')+' · 11 декабря 2026';
   a.classList.add('with-count');a.title=info;a.setAttribute('aria-label',c.name+' · '+info);
   a.dataset.audience=info;
   a.append(number);
  }
  return nav.outerHTML;
 }
 function loadFavorites(){
  try{
   const list=JSON.parse(localStorage.getItem(favoriteKey)||'[]');
   if(Array.isArray(list))saved=new Set(creators.filter(c=>list.includes(c.id)).map(c=>c.id));
  }catch{}
 }
 function readURL(){
  const params=new URLSearchParams(location.search),s=empty();
  for(const k of ['q','sort','group','mapMode','mapClass','mapAxis','tab','build','buildClass','buildSpec','buildQ' ])if(params.has(k))s[k]=params.get(k);
  for(const k of ['live','play','fav','act1','ownStart','ownTest'])s[k]=params.get(k)==='1';
  s.poe=['yes','1'].includes(params.get('poe'));
  for(const [key,mode] of Object.entries(modes)){
   const v=params.get(key);
   if(Object.hasOwn(mode.options,v))s[key]=v;
  }
  if(!['catalog','map','starters'].includes(s.tab))s.tab='catalog';
  for(const key of Object.keys(fields)){
   const valid=new Set(filterOptions(key).map(([value])=>value));
   s[key]=[...new Set(params.getAll(key))].filter(value=>valid.has(value));
  }
  if(s.tab==='starters'){
   for(const [old,key] of [['buildClass','cls'],['buildSpec','spec']]){
    if(!s[key].length&&filterOptions(key).some(([v])=>v===s[old]))s[key]=[s[old]];
    s[old]='';
   }
  }
  if(!Object.hasOwn(roles,s.mapMode))s.mapMode='start';
  if(!['class','arch'].includes(s.mapAxis))s.mapAxis='class';
  s.arch=params.get('direction')||'';
  if(!archs.includes(s.arch))s.arch='';
  if(!['default','alpha','sources','audience'].includes(s.sort))s.sort='default';
  if(!['none','language','class','spec','role'].includes(s.group))s.group=stateDefault.group;
  state=s;
 }
 function writeURL(method='replaceState',author=openId){
  const u=new URL(location.href);u.search='';
  for(const [k,v] of Object.entries(state)){
   const buildField=k.startsWith('build')||['act1','ownStart','ownTest'].includes(k);
   if(state.tab==='starters'&&!['tab','cls','spec','poe','live','play','difficulty','economy'].includes(k)&&!buildField||state.tab!=='starters'&&buildField)continue;
   if(Array.isArray(v)){for(const value of v)u.searchParams.append(k,value);continue}
   if(v!==stateDefault[k]&&v!=='')u.searchParams.set(k==='arch'?'direction':k,typeof v==='boolean'?'1':v);
  }
  if(author)u.searchParams.set('author',author);
  if(location.href!==u.href)history[method]({atlas:true},'',u);
 }
 const filteringStarts=()=>state.cls.length>0||state.spec.length>0;
 function matchesPick(p){
  return (!filteringStarts()||p.role==='start') &&
   (!state.cls.length||state.cls.includes(p.classId)) &&
   (!state.spec.length||state.spec.includes(p.spec)) &&
   (!state.arch||p.archetypes.includes(state.arch));
 }
 function searchText(c){
  const words=[c.name,c.handle,c.aliases,c.original.topic,nicks[c.id]||'',c.summary,c.original.prior_notes.replace(/https?:\/\/[^)\s]+/g,''),...c.original.sources.flatMap(s=>[s.label,s.note]),languages[c.lang],...c.picks.flatMap(p=>[p.classId,nameClass(p.classId),p.spec,p.build,roles[p.role],...p.archetypes,...[p.classId,p.spec,...p.archetypes].map(a=>terms[a]||'')])];
  return norm(words.join(' '));
 }
 function matchesAuthor(c,filters=state){
  if(filters.poe&&!c.poeMain)return false;
  for(const [key,{flag}] of Object.entries(modes)){
   if(filters[key] && (filters[key]===flag)!==(c.modes?.[flag]===true))return false;
  }
  if(filters.tab!=="starters"&&filters.fav&&!saved.has(c.id))return false;
  if(filters.live && window.AuthorDetail.streamStatus.get(c.twitch)!==true)return false;
  if(filters.play&&c.original.prerelease_hands_on_poe2_1_0.status!=='yes')return false;

  return filters.tab==='starters'||!filters.q.trim()||norm(filters.q).trim().split(/\s+/).every(t=>c.searchable.includes(t));
 }
 function isMatch(c){
  return matchesWith(c,state);
 }
 function matchesWith(c,filters){
  return matchesAuthor(c,filters)&&(!(filteringStarts()||state.arch)||c.picks.some(matchesPick));
 }
 function updateFlagCounts(){
  const count=(key,value)=>{const filters={...state,[key]:value};return state.tab==='starters'?window.Starters.count(filters):creators.filter(c=>matchesWith(c,filters)).length};
  for(const key of ['poe','play','live']){
   $(key+'-count').textContent=key==='live'&&!window.AuthorDetail.streamStatus.size?(checkedAt?'—':'…'):count(key,true);
  }
  for(const button of $('mode-options').querySelectorAll('button')){
   button.querySelector('small').textContent=count(button.dataset.key,button.dataset.val);
  }
 }
 function updateCounts(){
  updateFlagCounts();
  const counts={cls:new Map(),spec:new Map()},totals={cls:new Set(),spec:new Set()};
  if(state.tab==='starters'){
   for(const key of ['cls','spec']){
    for(const b of window.Starters.matchingBuilds({...state,[key]:[]})){
     const value=key==='cls'?b.cls:b.spec,id=b.familyId;
     if(!value)continue;
     if(!counts[key].has(value))counts[key].set(value,new Set());
     counts[key].get(value).add(id);totals[key].add(id);
    }
   }
  }else for(const c of creators){
   if(!matchesAuthor(c))continue;
   for(const p of c.picks){
    if(p.role!=='start'||(state.arch&&!p.archetypes.includes(state.arch)))continue;
    for(const [key,value] of [['cls',p.classId],['spec',p.spec]]){
     if(!value)continue;
     if(key==='cls'&&state.spec.length&&!state.spec.includes(p.spec))continue;
     if(key==='spec'&&state.cls.length&&!state.cls.includes(p.classId))continue;
     if(!counts[key].has(value))counts[key].set(value,new Set());
     counts[key].get(value).add(c.id);
     totals[key].add(c.id);
    }
   }
  }
  for(const group of $('filter-groups').querySelectorAll('fieldset')){
   const rows=Array.from(group.querySelectorAll('label'));
   for(const row of rows){
    const input=row.querySelector('input');
    const key=input.dataset.field,count=counts[key].get(input.value)?.size||0;
    row.querySelector('small').textContent=count;
    row.style.setProperty('--share',100*count/(totals[key].size||1)+'%');
   }
   rows.sort((a,b)=>Number(b.lastElementChild.textContent)-Number(a.lastElementChild.textContent)||a.dataset.index-b.dataset.index);
   const focus=group.contains(document.activeElement)?document.activeElement:null;
   rows.forEach((row,i)=>{if(group.children[i+1]!==row)group.insertBefore(row,group.children[i+1])});
   if(focus&&document.activeElement!==focus)focus.focus({preventScroll:true});
  }
 }
 function rank(c){const n=preferred.indexOf(c.id);return n<0?preferred.length+c.order:n}
 const defaultCompare=(a,b)=>rank(a)-rank(b);
 function ordered(){
  return creators.filter(isMatch).sort((a,b)=>{
   if(state.sort==='alpha')return a.name.localeCompare(b.name,'ru',{sensitivity:'base'});
   if(state.sort==='audience')return b.totalAudience-a.totalAudience||defaultCompare(a,b);
   if(state.sort==='sources')return b.original.sources.length-a.original.sources.length||defaultCompare(a,b);
   return defaultCompare(a,b);
  });
 }
 function filterOptions(key){
  if(key==='spec')return specs.map(s=>[s,s]);
  return Object.entries(classes);
 }
 function controls(){
  $('mode-options').innerHTML=Object.entries(modes).map(([key,{label,options}])=>
   '<div role="group" aria-label="'+label+'">'+Object.entries(options).map(([value,name])=>
    '<button type="button" data-action="mode" data-key="'+key+'" data-val="'+value+'">'+name+'<small></small></button>'
   ).join('')+'</div>'
  ).join('');
  $('filter-groups').innerHTML=Object.entries(fields).map(([key,title])=>{
   const rows=filterOptions(key).map(([value,label],i)=>{
    const file=value.toLowerCase().replaceAll(' ','-');
    const portrait='<img class="filter-portrait" alt="" src="assets/filter-portraits/'+escape(file)+'.webp?v=alpha10">';
    return '<label class="check" data-index="'+i+'"><input type="checkbox" data-field="'+key+'" value="'+escape(value)+'">'+portrait+'<span>'+escape(label)+'</span><small></small></label>';
   });
   return '<fieldset><legend>'+title+'</legend>'+rows.join('')+'</fieldset>';
  }).join('');
 }
 function toggleChoice(key,value){
  const selected=state[key];
  state[key]=selected.includes(value)?selected.filter(v=>v!==value):[...selected,value];
 }
 function syncControls(){
  $('q').value=state.q;$('sort').value=state.sort;$('group').value=state.group;
  for(const button of $('mode-options').querySelectorAll('button'))button.setAttribute('aria-pressed',state[button.dataset.key]===button.dataset.val);
  for(const k of ['poe','live','play'])$(k).checked=state[k];
  for(const input of $('filter-groups').querySelectorAll('input'))input.checked=state[input.dataset.field].includes(input.value);
 }
 const tokens=()=>[
  ...(state.poe?[['poe','','Трушные']]:[]),
  ...Object.keys(modes).filter(k=>state[k]).map(k=>[k,'',modes[k].options[state[k]]]),
  ...state.cls.map(v=>['cls',v,nameClass(v)]),
  ...state.spec.map(v=>['spec',v,v]),...(state.arch?[['arch','',state.arch]]:[]),
  ...['live','play','fav'].filter(k=>state[k]).map(k=>[k,'',{live:'Online',play:'Плейтест 1.0',fav:'Избранное'}[k]]),...(state.q?[['q','','Поиск: '+state.q]]:[])
 ];
 function paintActive(){const tags=tokens().filter(([k])=>state.tab!=='starters'||!['q','fav','arch'].includes(k));$('active-filters').innerHTML=tags.map(([k,v,l])=>'<button type="button" class="filter-tag" data-action="remove" data-key="'+k+'" data-val="'+escape(v)+'" aria-label="Убрать фильтр '+escape(l)+'">'+escape(l)+ico('x')+'</button>').join('');$('reset').disabled=!tags.length; }
 function favorite(id){
  if(saved.has(id))saved.delete(id);else saved.add(id);
  try{localStorage.setItem(favoriteKey,JSON.stringify([...saved]))}catch{}
  const isFavorite=saved.has(id);
  if(state.fav && state.tab==='catalog')render();
  else {
   $('fav-count').textContent=String(saved.size);
   const creator=creators.find(c=>c.id===id);
   document.querySelectorAll('.fav-btn').forEach(button=>{
    if(button.dataset.id!==id)return;
    button.setAttribute('aria-pressed',String(isFavorite));
    button.setAttribute('aria-label',(isFavorite?'Убрать из избранного':'В избранное')+' — '+(creator?.name||''));
   });
  }
  return isFavorite;
 }
 function card(c,groupKey){
  const ctx=c.picks.filter(matchesPick);
  const pick=(state.group==='class'?ctx.find(p=>nameClass(p.classId)===groupKey):state.group==='spec'?ctx.find(p=>p.spec===groupKey):state.group==='role'?ctx.find(p=>roles[p.role]===groupKey):null)||ctx[0];
  const starts=ctx.filter(p=>p.role==='start' &&
   (state.group!=='spec'||p.spec===pick?.spec) &&
   (state.group!=='class'||p.classId===pick?.classId) &&
   (state.group!=='role'||p.role===pick?.role));
  const startLine=starts.map(p=>[nameClass(p.classId),p.spec,p.startLabel??p.build].filter(Boolean).map(escape).join(' → ')).filter(Boolean);
  const startHTML=startLine.length?'<div class="start-route"><small>Личный старт</small><strong>'+startLine.join('<br>')+'</strong></div>':'';
  const alternatives=ctx.filter(p=>p.role==='lean' && p.classId);
  const multiLean=pick?.role==='lean' && state.group!=='class' && state.group!=='spec' && new Set(alternatives.map(p=>p.classId)).size>1;
  const who=multiLean?[...new Set(alternatives.map(p=>nameClass(p.classId)))].join(' / '):state.group==='spec'&&pick?.spec?[pick.classId,pick.spec,pick.build].filter(Boolean).join(' → '):pick?nameClass(pick.classId)||pick.archetypes[0]||pick.build:'';
  const status=multiLean?'Рассматривает':pick?roles[pick.role]:'Личный старт не подтверждён';
  const bookmarked=saved.has(c.id);
  return '<article class="person" data-person="'+c.id+'"><div class="card-body"><div class="identity"><div class="avatar" aria-hidden="true">'+escape(c.name.slice(0,1))+'<img alt="" loading="lazy" width="46" height="46" src="assets/avatars/'+encodeURIComponent(c.handle.slice(1).toLowerCase())+'.webp"></div><div class="namebox"><div class="name-line"><span class="card-language" data-language="'+languages[c.lang]+'"><img src="assets/flags/'+flagFiles[c.lang]+'.svg" alt="'+languages[c.lang]+'"></span><button class="author-name" type="button" data-action="open" data-id="'+c.id+'" aria-label="Открыть профиль '+escape(c.name)+' · '+languages[c.lang]+'">'+escape(c.name)+'</button><button type="button" class="copy-name" data-action="copy-name" title="Скопировать имя" aria-label="Скопировать имя '+escape(c.name)+'">'+ico('copy')+'</button>'+window.AuthorDetail.modeBadges(c)+window.AuthorDetail.liveBadge(c.twitch)+'</div><div class="meta">'+catalogLinks(c)+'</div></div><button class="fav-btn" type="button" data-action="fav" data-id="'+c.id+'" aria-pressed="'+bookmarked+'" aria-label="'+(bookmarked?'Убрать из избранного':'В избранное')+' — '+escape(c.name)+'">'+ico('bookmark')+'</button></div>'+startHTML+(pick?.role==='start'?'':'<div class="card-pick">'+(who?'<span class="class-label" data-class="'+escape(pick.classId)+'">'+escape(who)+'</span>':'')+'<span class="role-label">'+escape(status)+'</span></div>')+'<p class="card-summary">'+escape(c.summary)+'</p></div>'+'</article>';
 }
 const collapsedGroups=new Set();
 function groupRows(list){
  const buckets=new Map();
  for(const c of list){
   const ps=c.picks.filter(matchesPick);
   const vals=state.group==='spec'?ps.map(p=>p.spec).filter(Boolean):state.group==='language'?[languages[c.lang]]:state.group==='class'?ps.map(p=>nameClass(p.classId)||'Класс не назван'):ps.map(p=>roles[p.role]);
   if(!vals.length)vals.push(state.group==='role'?'Позиция не заявлена':state.group==='spec'?'Восхождение не указано':'Не указано');
   for(const v of new Set(vals)){if(!buckets.has(v))buckets.set(v,[]);buckets.get(v).push(c)}
  }
  const priority=state.group==='language'?Object.values(languages):state.group==='role'?Object.values(roles):state.group==='class'?Object.values(classes):state.group==='spec'?specs:[];
  return Array.from(buckets).sort(([a],[b])=>{const i=priority.indexOf(a),j=priority.indexOf(b);return (i<0?100:i)-(j<0?100:j)||a.localeCompare(b,'ru')});
 }
 function renderCards(){
  linkSizer.disconnect();
  updateCounts();
  const list=ordered();const n=list.length;
  $('result-count').innerHTML='<b>'+n+'</b> '+plural(n,'автор','автора','авторов');
  $('apply-filters').textContent='Показать '+n+' '+plural(n,'автора','авторов','авторов');
  if(!n && state.live && !window.AuthorDetail.streamStatus.size){
   $('cards').innerHTML='<div class="empty"><h3>'+(checkedAt?'Статусы Twitch недоступны':'Проверяем эфиры Twitch…')+'</h3></div>';return;
  }
  if(!n && filteringStarts() && !state.fav && !state.q && !state.live && !state.play && !state.arch && !state.difficulty && !state.economy && !state.poe){
   $('cards').innerHTML='<div class="empty"><h3>Личных стартов пока нет</h3><p>Попробуй другой класс или восхождение.</p><button type="button" data-action="reset">Показать всех авторов</button></div>';return;
  }
  if(!n){$('cards').innerHTML='<div class="empty"><h3>'+(state.fav&&!saved.size?'В избранном пока пусто':'Совпадений пока нет')+'</h3><p>'+(state.fav&&!saved.size?'Нажми на закладку в карточке автора.':'Попробуй убрать один из фильтров или изменить запрос.')+'</p><button type="button" data-action="reset">Показать всех авторов</button></div>';return}
  const grid=(ls,key,id='',closed=false)=>'<div class="cardgrid"'+(id?' id="'+id+'"':'')+(closed?' hidden':'')+'>'+ls.map(c=>card(c,key)).join('')+'</div>';
  $('cards').innerHTML=state.group==='none'?grid(list,''):groupRows(list).map(([k,ls],i)=>{
   const key=state.group+':'+k,id='author-group-'+i,closed=collapsedGroups.has(key);
   return '<h3 class="group-title"><button type="button" data-action="toggle-group" data-key="'+escape(key)+'" aria-expanded="'+!closed+'" aria-controls="'+id+'">'+escape(k)+' <small>'+ls.length+'</small></button></h3>'+grid(ls,k,id,closed);
  }).join('');
  $('cards').querySelectorAll('.meta').forEach(row=>{
   linkSizer.observe(row);
   linkSizer.observe(row.firstElementChild);
  });
  window.AuthorDetail.fitNames();
 }
 function openAuthor(id,add=true){
  const c=creators.find(x=>x.id===id);if(!c||!window.AuthorDetail)return;
  navFocus=document.activeElement;
  openId=id;if(add)writeURL('pushState',id);
  window.AuthorDetail.open(c,{isFavorite:saved.has(id),onFavorite:()=>favorite(id),onClose:()=>{
   const closed=openId;openId='';if(closed)writeURL('replaceState','');
   if(navFocus?.isConnected)navFocus.focus({preventScroll:true});
   else document.querySelector('[data-action="open"][data-id="'+c.id+'"]')?.focus({preventScroll:true});
  }});
 }
 function renderMap(){
  window.Opinions?.render($('map'),creators,{mode:state.mapMode,axis:state.mapAxis,classId:state.mapClass,
   onClassChange:key=>{state.mapClass=key;writeURL()},onAxisChange:axis=>{state.mapAxis=axis;state.mapClass='';writeURL()},
   showArchetype:arch=>{state={...empty(),arch};commit('pushState');$('workspace').scrollIntoView({block:'start'})},
   openAuthor,showClass:cls=>{state={...empty(),cls:[cls]};commit('pushState');$('workspace').scrollIntoView({block:'start'})},
   onModeChange:role=>{state.mapMode=role;state.mapClass='';writeURL()}});
 }
 const panel=$('filters'),scrim=$('filter-scrim'),opener=$('open-filters'),tags=$('active-filters');
 const originalGrid=panel.parentElement,toolbar=opener.parentElement;
 function mountFilters(grid,actions,container){
  if(panel.parentElement!==grid)grid.prepend(scrim,panel);
  if(opener.parentElement!==actions)actions.insertBefore(opener,actions.children[1]);
  if(tags.parentElement!==container)container.insertBefore(tags,container.lastElementChild);
 }
 function starterPanel(n){
  mountFilters($('sb-layout'),$('sb-toolbar'),$('sb-results'));
  syncControls();paintActive();updateCounts();
  $('apply-filters').textContent='Показать '+n+' '+plural(n,'сборку','сборки','сборок');
  $('reset').disabled=$('sb-toolbar').querySelector('[data-reset]').disabled;
 }
 function render(){
  if(!ready)return;
  const onMap=state.tab==='map',onStarters=state.tab==='starters';
  $('catalog').hidden=onMap||onStarters;$('map').hidden=!onMap;$('starters').hidden=!onStarters;
  for(const [id,on] of [['nav-map',onMap],['nav-catalog',!onMap&&!onStarters&&!state.fav],['nav-starters',onStarters]]){$(id).classList.toggle('on',on);$(id).setAttribute('aria-pressed',String(on))}
  $('top-fav').setAttribute('aria-pressed',String(!onMap&&!onStarters&&state.fav));$('fav-count').textContent=String(saved.size);
  $('catalog-title').textContent=state.fav?'Избранные авторы':'Каталог авторов';
  if(!onStarters||state.build)mountFilters(originalGrid,toolbar,$('cards').parentElement);
  if(onStarters){window.Starters.render(state);return}
  if(onMap){renderMap();return}
  syncControls();paintActive();renderCards();
 }
 function commit(method='replaceState'){render();writeURL(method)}
 function applySidebar(){
  if(state.tab==='starters'){window.Starters.results();writeURL()}
  else commit();
 }
 function clearFilters(){if(state.tab==='starters'){window.Starters.reset();return}state={...empty(),sort:state.sort,group:state.group};commit()}
 function changeTab(name){state.tab=name;state.fav=false;commit('pushState')}
 function showFilters(visible){
  const el=$('filters');el.classList.toggle('is-open',visible);$('filter-scrim').hidden=!visible;$('open-filters').setAttribute('aria-expanded',String(visible));
  if(visible){filterOpener=document.activeElement;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');document.body.style.overflow='hidden';$('close-filters').focus()}
  else{el.removeAttribute('role');el.removeAttribute('aria-modal');document.body.style.overflow='';if(filterOpener?.isConnected)filterOpener.focus({preventScroll:true});filterOpener=null}
 }
 $('open-filters').onclick=()=>showFilters(true);['close-filters','apply-filters','filter-scrim'].forEach(id=>$(id).onclick=()=>showFilters(false));
 $('nav-starters').onclick=()=>changeTab('starters');
 $('nav-map').onclick=()=>changeTab('map');$('nav-catalog').onclick=()=>changeTab('catalog');
 $('top-fav').onclick=()=>{if(state.tab==='catalog'&&state.fav)state.fav=false;else state={...empty(),fav:true,sort:state.sort};state.tab='catalog';commit('pushState')};
 $('reset').onclick=clearFilters;$('to-top').onclick=()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 $('q').oninput=e=>{state.q=e.target.value;paintActive();renderCards();clearTimeout(searchTimer);searchTimer=setTimeout(()=>writeURL(),180)};
 $('sort').onchange=e=>{state.sort=e.target.value;commit()};$('group').onchange=e=>{state.group=e.target.value;commit()};
 $('filters').onchange=e=>{const el=e.target;
  if(['poe','live','play'].includes(el.id))state[el.id]=el.checked;
  else if(el.dataset.field)toggleChoice(el.dataset.field,el.value);
  else return;
  applySidebar();
 };
 $('workspace').addEventListener('click',e=>{
  const b=e.target.closest('[data-action]');if(!b)return;const {action,key,val,id}=b.dataset;
  if(action==='mode'){state[key]=state[key]===val?'':val;applySidebar()}
  if(action==='copy-name'){
   const name=b.previousElementSibling.textContent;
   navigator.clipboard.writeText(name).then(()=>{
    b.innerHTML=ico('verified');b.title='Скопировано';
   },()=>{b.innerHTML=ico('x');b.title='Не удалось скопировать'}).finally(()=>{
    clearTimeout(b.restoreIcon);
    b.restoreIcon=setTimeout(()=>{b.innerHTML=ico('copy');b.title='Скопировать имя'},1200);
   });
   return;
  }
  if(action==='toggle-group'){
   const group=$(b.getAttribute('aria-controls'));
   group.hidden=!group.hidden;
   b.setAttribute('aria-expanded',!group.hidden);
   if(group.hidden)collapsedGroups.add(key);
   else{collapsedGroups.delete(key);window.AuthorDetail.fitNames()}
   return;
  }
  if(action==='open')openAuthor(id);
  if(action==='fav'){favorite(id);document.querySelector('.fav-btn[data-id="'+id+'"]')?.focus({preventScroll:true})}
  if(action==='reset')clearFilters();
  if(action==='remove'){
   if(Array.isArray(state[key]))state[key]=state[key].filter(v=>v!==val);
   else state[key]=stateDefault[key];
   commit();
  }
 });
 document.addEventListener('error',e=>{if(e.target instanceof HTMLImageElement&&e.target.closest('.avatar'))e.target.hidden=true},true);
 document.addEventListener('keydown',e=>{
  if($('filters').classList.contains('is-open')){
   if(e.key==='Escape'){e.preventDefault();showFilters(false)}
   if(e.key==='Tab'){const items=[...$('filters').querySelectorAll('button:not(:disabled),select,input,summary')].filter(x=>x.offsetParent!==null),first=items[0],last=items.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}
   return;
  }
  if(e.key==='/'&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!openId&&!['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)){
   e.preventDefault();if(state.tab==='starters'){window.Starters.focusSearch();return}if(state.tab!=='catalog')changeTab('catalog');$('q').focus();
  }
 });
 matchMedia('(min-width:1900px)').addEventListener('change',()=>{if($('filters').classList.contains('is-open'))showFilters(false)});
 window.addEventListener('popstate',()=>{if(!ready)return;const wanted=new URLSearchParams(location.search).get('author');if(openId!==wanted&&openId){openId='';window.AuthorDetail?.close()}readURL();render();if(wanted&&!openId)openAuthor(wanted,false)});
 window.addEventListener('storage',e=>{if(e.key===favoriteKey){loadFavorites();render()}});
 let checking=false,checkedAt=0;
 async function refreshStreams(){
  if(checking || document.hidden || Date.now()-checkedAt<55000)return;
  checking=true;
  const {streamStatus,updateTwitch}=window.AuthorDetail;
  const names=[...new Set(creators.map(c=>c.twitch).filter(Boolean))];
  const next=new Map(),jobs=[];
  async function batch(logins){
   const res=await fetch('https://api.ivr.fi/v2/twitch/user?login='+logins.join(','),{
    credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(12000)
   });
   if(!res.ok)return;
   for(const item of await res.json()){
    const login=item.login?.toLowerCase();
    if(!logins.includes(login))continue;
    if(item.stream===null || item.stream?.type==='live')next.set(login,item.stream!==null);
   }
  }
  for(let i=0;i<names.length;i+=50)jobs.push(batch(names.slice(i,i+50)));
  await Promise.allSettled(jobs);
  checkedAt=Date.now();checking=false;
  const changed=names.some(k=>(streamStatus.get(k)===true)!==(next.get(k)===true));
  streamStatus.clear();next.forEach((v,k)=>streamStatus.set(k,v));
  if(state.tab==='starters'&&state.live&&changed&&$('sb-layout'))window.Starters.results();
  else if(state.tab!=='starters'||$('sb-layout'))updateFlagCounts();
  $('live-health').textContent=!next.size?'Нет данных · повтор через минуту':next.size<names.length?'Нет данных по '+(names.length-next.size)+' каналам':'';
  $('live-count').title='Проверено '+next.size+' из '+names.length+' · '+new Date().toLocaleTimeString('ru');
  document.querySelectorAll('.service-twitch[data-login]').forEach(updateTwitch);
  if(changed){
   document.querySelectorAll('.live-badge').forEach(b=>b.hidden=next.get(b.dataset.login)!==true);
   window.AuthorDetail.fitNames();
  }
  if(state.tab==='catalog' && state.live && (changed||!$('cards').querySelector('.person')))renderCards();
 }
 async function init(){
  try{
   const r=await fetch('data.json',{cache:'no-cache'});if(!r.ok)throw Error('data');const data=await r.json();
   creators=data.creators;loadFavorites();specs=[...new Set(creators.flatMap(c=>c.picks.map(p=>p.spec)).filter(Boolean))].sort();archs=[...new Set(creators.flatMap(c=>c.picks.flatMap(p=>p.archetypes)))].sort((a,b)=>a.localeCompare(b,'ru'));
   creators.forEach((c,i)=>{c.order=i;c.totalAudience=(c.audience?.youtube??0)+(c.audience?.telegram??0)+(c.audience?.twitch??0);c.twitch=window.AuthorDetail.twitchLogin(c.original);c.searchable=searchText(c)});
   window.Starters.init($('starters'),data.starters||[],creators,classes,(patch,method='replaceState')=>{
    Object.assign(state,patch);writeURL(method);
   },openAuthor,data.videoStats,matchesAuthor,starterPanel,()=>mountFilters(originalGrid,toolbar,$('cards').parentElement));
   controls();readURL();ready=true;render();refreshStreams();setInterval(refreshStreams,60000);document.addEventListener("visibilitychange",refreshStreams);const id=new URLSearchParams(location.search).get('author');if(id)openAuthor(id,false);
  }catch(e){$('cards').innerHTML='<div class="empty"><h3>Справочник не загрузился</h3><p>Попробуй обновить страницу.</p><button type="button" id="again">Обновить</button></div>';$('again').onclick=()=>location.reload()}
 }
 init();
})();
