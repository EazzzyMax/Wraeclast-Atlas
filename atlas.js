'use strict';
(() => {
 const $=id=>document.getElementById(id);
 const glyph={
  search:'<circle cx="10" cy="10" r="6.4"/><path d="m15 15 5 5"/>',bookmark:'<path d="M6 3.5h12v17l-6-4.3-6 4.3z"/>',sort:'<path d="M3 6h16M3 11h11M3 16h6M18 12v8m-3-3 3 3 3-3"/>',group:'<rect x="3" y="4" width="18" height="6" rx="1"/><rect x="3" y="14" width="18" height="6" rx="1"/>',grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  sliders:'<path d="M4 6h6m4 0h6M4 12h9m4 0h3M4 18h3m4 0h9"/><circle cx="12" cy="6" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="9" cy="18" r="2"/>',x:'<path d="m5 5 14 14M19 5 5 19"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M7 3v4m10-4v4"/>',download:'<path d="M12 3v11m-4-4 4 4 4-4M5 15v5h14v-5"/>',verified:'<circle cx="12" cy="12" r="9"/><path d="m8 12 2.7 2.7L16.5 9"/>',unknown:'<circle cx="12" cy="12" r="8.5"/><path d="M8.5 12h7"/>',gem:'<path d="m12 2 8 7-8 13L4 9Z"/><path d="m4 9 8 2 8-2M12 2v9l0 11"/>',trap:'<path d="m3 17 9 4 9-4-9-4Z"/><path d="M4 9l3 6 2-4 3 6 3-6 2 4 3-6"/>',skull:'<path d="M5 10a7 7 0 0 1 14 0c0 3-1 5-4 6v3H9v-3c-3-1-4-3-4-6Z"/><circle cx="9" cy="11" r="1.1"/><circle cx="15" cy="11" r="1.1"/><path d="M12 16v3"/>'
 };
 function ico(name){return '<svg class="svg-ico" aria-hidden="true" viewBox="0 0 24 24">'+(glyph[name]||'')+'</svg>'}
 document.querySelectorAll('[data-icon]').forEach(s=>s.innerHTML=ico(s.dataset.icon));
 const classes={Duelist:'Дуэлист',Shadow:'Тень',Warrior:'Воин',Ranger:'Следопыт',Witch:'Ведьма',Sorceress:'Чародейка',Monk:'Монах',Mercenary:'Наёмник',Druid:'Друид',Huntress:'Охотница'};
 const languages={ru:'Русский',en:'Английский',pl:'Польский',de:'Немецкий',ja:'Японский',zh:'Китайский',ko:'Корейский'};
 const langCodes={ru:'RU',en:'EN',pl:'PL',de:'DE',ja:'JA',zh:'ZH',ko:'KO'};
 const roles={start:'Личный старт',lean:'Склоняется',recommend:'Советует',test:'Тестировал',endgame:'Поздний эндгейм',theory:'Теория',doubt:'Сомневается'};
 const fields={topic:'Тема канала',cls:'Класс',spec:'Восхождение',arch:'Архетип',role:'Позиция автора',trust:'Доверие от'};
 const preferred=['skladic','fubgun','zizaran','poebota','dr3adful','madarapoe','jungroan','mistercop','kondyss','lowepe'];
 const nicks={magefist:'магeфист магефист мейджфист мейдж фист',mathilification:'матил матхил',jorgenpoe:'йорген джорген',aer0:'аэро аэрo',unclejay69:'анклджей анкл джей',forefinger404:'форфингер',asmodeusclips:'асмодеус',poebota:'поебота пое бота батон',fubgun:'фубган фубгун фабган фабгун',jungroan:'джангроан жангроан джангроуан',skladic:'складик',mistercop:'мистер коп мистеркоп коп',kingpinuwu:'кингпин',ronarray:'ронаррей',mordarim:'мордарим',zizaran:'зизаран зиз',madarapoe:'мадара',spicysushi:'спайси суши спайсисуши',ruetoo:'руету руэто руиту',cardiff:'кардифф кардиф',coldvision:'колдвижн колдвизион',dr3adful:'дредфул дредфулл dreadful',lowepe:'ловепе',kondyss:'кондис кондыс'};
 const terms={Duelist:'дуалист дуэлянт дуэлист дуелист',Shadow:'шадоу',Ranger:'рейнджер охотница с луком',Huntress:'huntress охотница амазонка',Knight:'рыцарь',Infiltrator:'инфильтратор',Assassin:'ассасин',Deadeye:'снайпер',Witch:'ведьма',Druid:'друид',Warrior:'вар воин',Mercenary:'наемник',Monk:'монах',Sorceress:'сорка',Ловушки:'траппер трапер трапы ловушки ловушками trap trapper traps',Мечи:'мечник мечами sword swords','Миньоны':'миньонщик приспешники summoner minions',Cyclone:'циклон вихрь',Тотемы:'тотемщик totems'};
 const stateDefault={tab:'catalog',build:'',buildClass:'',buildSpec:'',buildQ:'',buildSort:'',act1:false,ownStart:false,ownTest:false,q:'',lang:[],topic:'',cls:'',spec:'',arch:'',role:'',trust:'',exile:false,play:false,fav:false,sort:'default',group:'none',mapMode:'start',mapClass:'',mapAxis:'class'};
 const empty=()=>({...stateDefault,lang:[]});
 const escape=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
 const norm=s=>String(s??'').toLowerCase().replaceAll('ё','е').normalize('NFKC');
 const nameClass=cls=>classes[cls]||cls;
 const pct=w=>w==null?'—':Number(w).toFixed(2).replace('.',',');
 const plural=(n,a,b,c)=>n%10===1&&n%100!==11?a:n%10>=2&&n%10<=4&&(n%100<10||n%100>=20)?b:c;
 let state=empty(),creators=[],topics=[],archs=[],specs=[],saved=new Set(),openId='',ready=false,navFocus=null,searchTimer,filterOpener=null;
 const favoriteKey='wraeclast-atlas:favorites.v1';
 try{const list=JSON.parse(localStorage.getItem(favoriteKey)||'[]');if(Array.isArray(list))saved=new Set(list.filter(x=>typeof x==='string'))}catch{}
 function readURL(){
  const params=new URLSearchParams(location.search),s=empty();
  for(const k of ['q','topic','arch','cls','spec','trust','role','sort','group','mapMode','mapClass','mapAxis','tab','build','buildClass','buildSpec','buildQ','buildSort'])if(params.has(k))s[k]=params.get(k);
  s.lang=(params.get('lang')||'').split(',').filter(k=>Object.hasOwn(languages,k));
  for(const k of ['exile','play','fav','act1','ownStart','ownTest'])s[k]=params.get(k)==='1';
  if(!['catalog','map','starters','matrix'].includes(s.tab))s.tab='catalog';
  if(!Object.hasOwn(classes,s.cls))s.cls='';
  if(!Object.hasOwn(roles,s.role))s.role='';
  if(!Object.hasOwn(roles,s.mapMode))s.mapMode='start';
  if(!['class','arch'].includes(s.mapAxis))s.mapAxis='class';
  if(!specs.includes(s.spec))s.spec='';
  if(!topics.includes(s.topic))s.topic='';
  if(!archs.includes(s.arch))s.arch='';
  if(!['','0.5','0.75','1'].includes(s.trust))s.trust='';
  if(!['default','alpha','weight','sources'].includes(s.sort))s.sort='default';
  if(!['none','language','class','role','arch','topic'].includes(s.group))s.group='none';
  state=s;
 }
 function writeURL(method='replaceState',author=openId){
  const u=new URL(location.href);u.search='';
  for(const [k,v] of Object.entries(state)){
   const buildField=k.startsWith('build')||['act1','ownStart','ownTest'].includes(k);
   if(state.tab==='starters'&&k!=='tab'&&!buildField||state.tab!=='starters'&&buildField)continue;
   if(k==='lang'){if(v.length)u.searchParams.set(k,v.join(','));continue}
   if(v!==stateDefault[k]&&v!=='')u.searchParams.set(k,typeof v==='boolean'?'1':v);
  }
  if(author)u.searchParams.set('author',author);
  if(location.href!==u.href)history[method]({atlas:true},'',u);
 }
 function matchesPick(p){return (!state.cls||p.classId===state.cls)&&(!state.spec||p.spec===state.spec)&&(!state.arch||p.archetypes.includes(state.arch))&&(!state.role||p.role===state.role)}
 function searchText(c){
  const words=[c.name,c.handle,c.original.topic,nicks[c.id]||'',c.summary,c.original.prior_notes.replace(/https?:\/\/[^)\s]+/g,''),...c.original.sources.flatMap(s=>[s.label,s.note]),languages[c.lang],...c.picks.flatMap(p=>[p.classId,nameClass(p.classId),p.spec,p.build,roles[p.role],...p.archetypes,...[p.classId,p.spec,...p.archetypes].map(a=>terms[a]||'')])];
  return norm(words.join(' '));
 }
 function isMatch(c){
  if(state.topic&&c.original.topic!==state.topic&&c.original.collection!==state.topic)return false;
  if(state.lang.length&&!state.lang.includes(c.lang)||state.fav&&!saved.has(c.id)||state.trust&&c.weight<Number(state.trust))return false;
  if(state.exile&&c.original.exilecon_2026_auckland.status!=='yes'||state.play&&c.original.prerelease_hands_on_poe2_1_0.status!=='yes')return false;
  if((state.cls||state.spec||state.arch||state.role)&&!c.picks.some(matchesPick))return false;
  return !state.q.trim()||norm(state.q).trim().split(/\s+/).every(t=>c.searchable.includes(t));
 }
 function rank(c){const n=preferred.indexOf(c.id);return n<0?preferred.length+c.order:n}
 const defaultCompare=(a,b)=>rank(a)-rank(b);
 function ordered(){
  return creators.filter(isMatch).sort((a,b)=>{
   if(state.sort==='alpha')return a.name.localeCompare(b.name,'ru',{sensitivity:'base'});
   if(state.sort==='sources')return b.original.sources.length-a.original.sources.length||defaultCompare(a,b);
   if(state.sort==='weight')return b.weight-a.weight||defaultCompare(a,b);
   return defaultCompare(a,b);
  });
 }
 function quickActive(k,v){
  if(!k)return !state.cls&&!state.spec&&!state.arch;
  return state[k]===v;
 }
 const quick=[['','','Все направления','grid'],['cls','Duelist','Дуэлист','duelist'],['cls','Shadow','Тень','shadow'],['arch','Ловушки','Ловушки','trap'],['arch','Миньоны','Миньоны','skull']];
 function renderQuick(){
  $('quick').innerHTML=quick.map(([key,v,label,img])=>'<button type="button" class="qf" data-action="quick" data-key="'+key+'" data-val="'+escape(v)+'" aria-pressed="'+quickActive(key,v)+'">'+(['duelist','shadow'].includes(img)?'<img alt="" src="assets/classes/'+img+'.webp">':ico(img))+escape(label)+'</button>').join('');
 }
 function options(config){
  return config.map(([v,l])=>'<option value="'+escape(v)+'">'+escape(l)+'</option>').join('');
 }
 function controls(){
  $('languages').innerHTML=Object.entries(languages).map(([k,l])=>'<label class="check"><input type="checkbox" name="lang" value="'+k+'"><span>'+l+'</span><small>'+creators.filter(x=>x.lang===k).length+'</small></label>').join('');
  const f={topic:[['','Все темы'],...topics.map(t=>[t,t])],cls:[['','Все классы'],...Object.entries(classes)],spec:[['','Любое восхождение'],...specs.map(s=>[s,s])],arch:[['','Все архетипы'],...archs.map(a=>[a,a])],role:[['','Любая позиция'],...Object.entries(roles)],trust:[['','Любой вес'],['0.5','0,50 и выше'],['0.75','0,75 и выше'],['1','1,00']]};
  $('select-filters').innerHTML=Object.entries(f).map(([k,op])=>'<label class="filter-select">'+fields[k]+'<select id="field-'+k+'" data-field="'+k+'">'+options(op)+'</select></label>').join('');
 }
 function syncControls(){
  $('q').value=state.q;$('sort').value=state.sort;$('group').value=state.group;
  document.querySelectorAll('input[name=lang]').forEach(el=>el.checked=state.lang.includes(el.value));
  for(const k of ['exile','play'])$(k).checked=state[k];
  Object.keys(fields).forEach(k=>$('field-'+k).value=state[k]);
  renderQuick();
 }
 const tokens=()=>[
  ...(state.topic?[['topic','',state.topic]]:[]),...state.lang.map(l=>['lang',l,languages[l]]),...(state.cls?[['cls','',nameClass(state.cls)]]:[]),...(state.spec?[['spec','',state.spec]]:[]),...(state.arch?[['arch','',state.arch]]:[]),...(state.role?[['role','',roles[state.role]]]:[]),...(state.trust?[['trust','','Вес от '+pct(state.trust)]]:[]),
  ...['exile','play','fav'].filter(k=>state[k]).map(k=>[k,'',{exile:'ExileCon 2026',play:'Плейтест 1.0',fav:'Избранное'}[k]]),...(state.q?[['q','','Поиск: '+state.q]]:[])
 ];
 function paintActive(){const tags=tokens();$('active-filters').innerHTML=tags.map(([k,v,l])=>'<button type="button" class="filter-tag" data-action="remove" data-key="'+k+'" data-val="'+escape(v)+'" aria-label="Убрать фильтр '+escape(l)+'">'+escape(l)+ico('x')+'</button>').join('');$('reset').disabled=!tags.length; }
 function favorite(id){
  if(saved.has(id))saved.delete(id);else saved.add(id);
  try{localStorage.setItem(favoriteKey,JSON.stringify([...saved]))}catch{}
  render();return saved.has(id);
 }
 function eventBadge(e,label){const yes=e.status==='yes';return '<span class="e-status '+(yes?'good':'')+'" title="'+escape(label+' — '+(yes?e.note:'участие не подтверждено'))+'">'+ico(yes?'verified':'unknown')+label+'<span class="sr-only">'+(yes?' — подтверждено':' — не подтверждено')+'</span></span>'}
 function card(c,groupKey){
  const ctx=c.picks.filter(matchesPick);
  const pick=(state.group==='class'?ctx.find(p=>nameClass(p.classId)===groupKey):state.group==='arch'?ctx.find(p=>p.archetypes.includes(groupKey)):state.group==='role'?ctx.find(p=>roles[p.role]===groupKey):null)||ctx[0];
  const starts=c.picks.filter(p=>p.role==='start');
  const startLine=starts.map(p=>[nameClass(p.classId),p.spec,p.startLabel??p.build].filter(Boolean).map(escape).join(' → ')).filter(Boolean);
  const startHTML=startLine.length?'<div class="start-route"><small>Личный старт</small><strong>'+startLine.join('<br>')+'</strong></div>':'';
  const who=pick?nameClass(pick.classId)||pick.archetypes[0]||pick.build:'';
  const status=pick?roles[pick.role]:'Личный старт не подтверждён';
  const bookmarked=saved.has(c.id);
  return '<article class="person" data-person="'+c.id+'"><div class="card-body"><div class="identity"><div class="avatar" aria-hidden="true">'+escape(c.name.slice(0,1))+'<img alt="" loading="lazy" width="46" height="46" src="assets/avatars/'+encodeURIComponent(c.handle.slice(1).toLowerCase())+'.webp"></div><div class="namebox"><button class="author-name" type="button" data-action="open" data-id="'+c.id+'" aria-label="Открыть профиль '+escape(c.name)+'">'+escape(c.name)+'</button><div class="meta"><span>'+langCodes[c.lang]+'</span><span class="sep">·</span><span class="weight" title="Коэффициент доверия в профильной теме">'+ico('gem')+' <b>'+pct(c.weight)+'</b></span></div></div><button class="fav-btn" type="button" data-action="fav" data-id="'+c.id+'" aria-pressed="'+bookmarked+'" aria-label="'+(bookmarked?'Убрать из избранного':'В избранное')+' — '+escape(c.name)+'">'+ico('bookmark')+'</button></div>'+startHTML+(pick?.role==='start'?'':'<div class="card-pick">'+(who?'<span class="class-label" data-class="'+escape(pick.classId)+'">'+escape(who)+'</span>':'')+'<span class="role-label">'+escape(status)+'</span></div>')+'<p class="card-summary">'+escape(c.summary)+'</p></div><div class="card-foot">'+eventBadge(c.original.exilecon_2026_auckland,'ExileCon')+eventBadge(c.original.prerelease_hands_on_poe2_1_0,'Плейтест')+'</div></article>';
 }
 function groupRows(list){
  const buckets=new Map();
  for(const c of list){
   const ps=c.picks.filter(matchesPick);
   const vals=state.group==='topic'?[c.original.topic||'Другие авторы']:state.group==='language'?[languages[c.lang]]:state.group==='class'?ps.map(p=>nameClass(p.classId)||'Класс не назван'):state.group==='role'?ps.map(p=>roles[p.role]):ps.flatMap(p=>p.archetypes);
   if(!vals.length)vals.push(state.group==='role'?'Позиция не заявлена':'Не указано');
   for(const v of new Set(vals)){if(!buckets.has(v))buckets.set(v,[]);buckets.get(v).push(c)}
  }
  const priority=state.group==='language'?Object.values(languages):state.group==='role'?Object.values(roles):state.group==='class'?Object.values(classes):[];
  return Array.from(buckets).sort(([a],[b])=>{const i=priority.indexOf(a),j=priority.indexOf(b);return (i<0?100:i)-(j<0?100:j)||a.localeCompare(b,'ru')});
 }
 function renderCards(){
  const list=ordered();const n=list.length;
  $('result-count').innerHTML='<b>'+n+'</b> '+plural(n,'автор','автора','авторов');
  $('apply-filters').textContent='Показать '+n+' '+plural(n,'автора','авторов','авторов');
  if(!n){$('cards').innerHTML='<div class="empty"><h3>'+(state.fav&&!saved.size?'В избранном пока пусто':'Совпадений пока нет')+'</h3><p>'+(state.fav&&!saved.size?'Нажми на закладку в карточке автора.':'Попробуй убрать один из фильтров или изменить запрос.')+'</p><button type="button" data-action="reset">Показать всех авторов</button></div>';return}
  const grid=(ls,key)=>'<div class="cardgrid">'+ls.map(c=>card(c,key)).join('')+'</div>';
  $('cards').innerHTML=state.group==='none'?grid(list,''):groupRows(list).map(([k,ls])=>'<h3 class="group-title">'+escape(k)+' <small>'+ls.length+'</small></h3>'+grid(ls,k)).join('');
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
   showArchetype:(arch,role)=>{state={...empty(),arch,role};commit('pushState');$('workspace').scrollIntoView({block:'start'})},
   openAuthor,showClass:(cls,role)=>{state={...empty(),cls,role};commit('pushState');$('workspace').scrollIntoView({block:'start'})},
   onModeChange:role=>{state.mapMode=role;state.mapClass='';writeURL()}});
 }
 function render(){
  if(!ready)return;
  const onMap=state.tab==='map',onStarters=state.tab==='starters',onMatrix=state.tab==='matrix';
  $('matrix').hidden=!onMatrix;$('catalog').hidden=onMap||onStarters||onMatrix;$('map').hidden=!onMap;$('starters').hidden=!onStarters;
  for(const [id,on] of [['nav-map',onMap],['nav-catalog',!onMap&&!onStarters&&!onMatrix&&!state.fav],['nav-matrix',onMatrix],['nav-starters',onStarters]]){$(id).classList.toggle('on',on);$(id).setAttribute('aria-pressed',String(on))}
  $('top-fav').setAttribute('aria-pressed',String(!onMap&&!onStarters&&state.fav));$('fav-count').textContent=String(saved.size);
  $('catalog-title').textContent=state.fav?'Избранные авторы':'Каталог авторов';
  if(onStarters){window.Starters.render(state);return}
  if(onMatrix){window.AuthorMatrix( $('matrix'),creators,classes,roles);return}
  if(onMap){renderMap();return}
  syncControls();paintActive();renderCards();
 }
 function commit(method='replaceState'){render();writeURL(method)}
 function clearFilters(){state={...empty(),sort:state.sort,group:state.group};commit()}
 function changeTab(name){state.tab=name;state.fav=false;commit('pushState')}
 function showFilters(visible){
  const el=$('filters');el.classList.toggle('is-open',visible);$('filter-scrim').hidden=!visible;$('open-filters').setAttribute('aria-expanded',String(visible));
  if(visible){filterOpener=document.activeElement;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');document.body.style.overflow='hidden';$('close-filters').focus()}
  else{el.removeAttribute('role');el.removeAttribute('aria-modal');document.body.style.overflow='';if(filterOpener?.isConnected)filterOpener.focus({preventScroll:true});filterOpener=null}
 }
 $('open-filters').onclick=()=>showFilters(true);['close-filters','apply-filters','filter-scrim'].forEach(id=>$(id).onclick=()=>showFilters(false));
 $('nav-matrix').onclick=()=>changeTab('matrix');
 $('nav-starters').onclick=()=>changeTab('starters');
 $('nav-map').onclick=()=>changeTab('map');$('nav-catalog').onclick=()=>changeTab('catalog');
 $('top-fav').onclick=()=>{if(state.tab==='catalog'&&state.fav)state.fav=false;else state={...empty(),fav:true,sort:state.sort};state.tab='catalog';commit('pushState')};
 $('reset').onclick=clearFilters;$('to-top').onclick=()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 $('q').oninput=e=>{state.q=e.target.value;paintActive();renderCards();clearTimeout(searchTimer);searchTimer=setTimeout(()=>writeURL(),180)};
 $('sort').onchange=e=>{state.sort=e.target.value;commit()};$('group').onchange=e=>{state.group=e.target.value;commit()};
 $('filters').onchange=e=>{const el=e.target;
  if(el.name==='lang')state.lang=el.checked?[...new Set([...state.lang,el.value])]:state.lang.filter(x=>x!==el.value);
  else if(el.id==='play'||el.id==='exile')state[el.id]=el.checked;
  else if(el.dataset.field)state[el.dataset.field]=el.value;else return;commit();
 };
 $('catalog').addEventListener('click',e=>{
  const b=e.target.closest('[data-action]');if(!b)return;const {action,key,val,id}=b.dataset;
  if(action==='open')openAuthor(id);
  if(action==='fav'){favorite(id);document.querySelector('.fav-btn[data-id="'+id+'"]')?.focus({preventScroll:true})}
  if(action==='reset')clearFilters();
  if(action==='quick'){
   const active=key&&state[key]===val;state.cls='';state.spec='';state.arch='';if(key&&!active)state[key]=val;commit();
   document.querySelector('.qf[data-key="'+key+'"][data-val="'+val+'"]')?.focus({preventScroll:true});
  }
  if(action==='remove'){if(key==='lang')state.lang=state.lang.filter(l=>l!==val);else state[key]=stateDefault[key];commit()}
 });
 document.addEventListener('error',e=>{if(e.target instanceof HTMLImageElement&&e.target.closest('.avatar'))e.target.hidden=true},true);
 document.addEventListener('keydown',e=>{
  if($('filters').classList.contains('is-open')){
   if(e.key==='Escape'){e.preventDefault();showFilters(false)}
   if(e.key==='Tab'){const items=[...$('filters').querySelectorAll('button:not(:disabled),select,input,summary')].filter(x=>x.offsetParent!==null),first=items[0],last=items.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}
   return;
  }
  if(e.key==='/'&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!openId&&!['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)){
   e.preventDefault();if(state.tab==='matrix'){$('matrix').querySelector('input')?.focus();return}if(state.tab==='starters'){window.Starters.focusSearch();return}if(state.tab!=='catalog')changeTab('catalog');$('q').focus();
  }
 });
 matchMedia('(min-width:851px)').addEventListener('change',()=>{if($('filters').classList.contains('is-open'))showFilters(false)});
 window.addEventListener('popstate',()=>{if(!ready)return;const wanted=new URLSearchParams(location.search).get('author');if(openId!==wanted&&openId){openId='';window.AuthorDetail?.close()}readURL();render();if(wanted&&!openId)openAuthor(wanted,false)});
 window.addEventListener('storage',e=>{if(e.key===favoriteKey){try{saved=new Set(JSON.parse(e.newValue||'[]'));render()}catch{}}});
 function initReviews(){
  const labels={start:'Новый личный старт',detail:'Изменение плана',opinion:'Мнение или гайд',none:'Без новых подтверждений',limited:'Ограниченный доступ'};
  const order=Object.keys(labels);
  const rows=creators.filter(c=>c.review).sort((a,b)=>order.indexOf(a.review.change)-order.indexOf(b.review.change)||a.name.localeCompare(b.name,'ru'));
  if(!rows.length)return;
  const menu=$('review-type'),query=$('review-query'),list=$('review-list'),panel=$('updates');
  const count=type=>rows.filter(c=>c.review.change===type).length;
  menu.add(new Option('Все авторы',''));
  for(const type of order)menu.add(new Option(labels[type]+' · '+count(type),type));
  $('update-count').textContent=count('start')+' новых стартов';
  function paint(){
   const words=norm(query.value).trim().split(/\s+/).filter(Boolean);
   const matches=rows.filter(c=>(!menu.value||menu.value===c.review.change)&&words.every(w=>norm([c.name,c.handle,nicks[c.id],c.review.before,c.review.after].join(' ')).includes(w)));
   $('review-total').textContent=matches.length+' из '+rows.length;
   list.replaceChildren();
   for(const c of matches){
    const row=document.createElement('article'),head=document.createElement('div');
    const author=document.createElement('button');
    author.type='button';author.textContent=c.name;author.onclick=()=>openAuthor(c.id);
    const tag=document.createElement('small');tag.textContent=labels[c.review.change];
    head.append(author,tag);row.append(head);
    for(const [label,content] of [['9 дек.',c.review.before],['10 дек.',c.review.after]]){
     const p=document.createElement('p'),date=document.createElement('b');
     date.textContent=label;p.append(date,content);row.append(p);
    }
    for(const url of c.review.urls){
     const source=c.original.sources.find(s=>s.url===url);
     if(!source||!/^https:\/\//.test(url))continue;
     const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';
     a.textContent=source.label;row.append(a);
    }
    list.append(row);
   }
   list.scrollTop=0;
  }
  menu.onchange=query.oninput=paint;
  panel.hidden=false;
  panel.ontoggle=()=>{if(panel.open&&!list.childElementCount)paint()};
  function jump(){
   if(location.hash==='#updates'){panel.open=true;paint();panel.scrollIntoView()}
  }
  window.addEventListener('hashchange',jump);jump();
 }
 async function init(){
  try{
   const r=await fetch('data.json');if(!r.ok)throw Error('data');const data=await r.json();
   creators=data.creators;topics=[...new Set(creators.flatMap(c=>[c.original.topic,c.original.collection]).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ru'));specs=[...new Set(creators.flatMap(c=>c.picks.map(p=>p.spec)).filter(Boolean))].sort();archs=[...new Set(creators.flatMap(c=>c.picks.flatMap(p=>p.archetypes)))].sort((a,b)=>a.localeCompare(b,'ru'));
   creators.forEach((c,i)=>{c.order=i;c.searchable=searchText(c)});
   const ps=creators.filter(c=>c.original.prerelease_hands_on_poe2_1_0.status==='yes').length,ec=creators.filter(c=>c.original.exilecon_2026_auckland.status==='yes').length;
   $('hero-stats').innerHTML='<span><strong>'+creators.length+'</strong> '+plural(creators.length,'автор','автора','авторов')+'</span><span><strong>'+ps+'</strong> на плейтестах</span><span><strong>'+ec+'</strong> на ExileCon</span>';
   window.Starters.init($('starters'),data.starters||[],creators,classes,(patch,method='replaceState')=>{
    Object.assign(state,patch);writeURL(method);
   });
   controls();readURL();ready=true;render();initReviews();const id=new URLSearchParams(location.search).get('author');if(id)openAuthor(id,false);
  }catch(e){$('cards').innerHTML='<div class="empty"><h3>Справочник не загрузился</h3><p>Попробуй обновить страницу.</p><button type="button" id="again">Обновить</button></div>';$('again').onclick=()=>location.reload()}
 }
 init();
})();
