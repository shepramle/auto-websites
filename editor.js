const $=k=>document.getElementById(k),states=['Новый','Сайт подготовлен','Ссылка отправлена','Сайт просмотрен','Есть интерес','Переговоры','Продано','Отказ','Не звонить'],key='garage-v1'
let db=seed
try{db=JSON.parse(localStorage.getItem(key))||seed}catch{}
let current=db.find(x=>x.id==location.hash.slice(1))||db[0]
function save(){
try{localStorage.setItem(key,JSON.stringify(db));$('changes').textContent='Сохранено в браузере';$('changes').className=''}
catch{$('changes').className='warn';$('changes').textContent='Скачайте копию базы!';alert('Браузер не сохранил изменения. Скачайте копию базы до закрытия.')}}
function download(name,text,type='text/html'){
let el=document.createElement('a');el.download=name;el.href=URL.createObjectURL(new Blob([text],{type:type+';charset=utf-8'}));el.click();setTimeout(()=>URL.revokeObjectURL(el.href),60000)}
function display(){
$('label').textContent=current.name+'  /  '+themes[current.theme]
$('screen').srcdoc=current.off?'<h2>Предпросмотр отключён</h2>':page(current)
$('export').disabled=$('preview').disabled=!!current.off
try{history.replaceState(null,'','#'+current.id)}catch{}}
function options(arr,k){return arr.map(v=>'<option '+(v===k?'selected':'')+'>'+esc(v)+'</option>').join('')}
function filters(){let v=$('city').value;$('city').innerHTML='<option value="">Все города</option>'+options([...new Set(db.map(x=>x.city))],v)}
$('type').innerHTML+=options(Object.keys(catalog));$('status').innerHTML+=options(states)
function list(){
let a=db.filter(x=>['type','city','status'].every(k=>!$(k).value||$(k).value===x[k])&&[x.name,x.addr,x.phone,x.city].join(' ').toLowerCase().includes($('find').value.toLowerCase()))
$('number').textContent=a.length+' из '+db.length+' компаний'
$('cards').innerHTML=a.map((x,i)=>'<button class="entry '+(x===current?'chosen':'')+'" data-i="'+i+'">'+esc(x.name)+'<small>'+esc(x.city)+' · '+esc(x.type)+'</small><small>'+esc(x.addr)+'</small><small>'+esc(x.off?'Отключён':x.status)+'</small></button>').join('')
$('cards').onclick=e=>{let b=e.target.closest('button');if(b){current=a[b.dataset.i];display();list()}}}
function tab(edit){$('edit').hidden=!edit;$('browsePane').hidden=edit;$('custom').className=edit?'chosen':'';$('browse').className=edit?'':'chosen';$('side').scrollTop=0;if(edit)editor();else{filters();list()}}
$('browse').onclick=()=>tab(false);$('custom').onclick=()=>tab(true)
for(let k of ['type','city','status','find'])$(k).oninput=list
let fields={name:'Компания',type:'Направление',theme:'Оформление',title:'Заголовок',desc:'Подзаголовок',services:'Услуги, по одной в строке',prices:'Пример цен через запятую',about:'О компании',city:'Город',addr:'Адрес',phone:'Телефон',email:'Почта',social:'Мессенджер (https://)',map:'Ссылка на карту (https://)',hours:'График',rating:'Рейтинг',votes:'Количество оценок',status:'Статус в базе',note:'Личные заметки'}
function editor(){
let x=current
$('edit').innerHTML='<small>Изменения применяются после выхода из поля. Смена направления обновит услуги, заголовок, стиль и цены.</small>'+Object.entries(fields).map(([k,label])=>{
let val=x[k]??'',arr={theme:themes,type:Object.keys(catalog),status:states}[k]
return '<label>'+label+(arr?'<select data-k="'+k+'">'+options(arr,k==='theme'?themes[val]:val)+'</select>':['services','desc','about','note'].includes(k)?'<textarea rows="'+(k==='services'?5:3)+'" data-k="'+k+'">'+esc(k==='services'?val.join('\n'):val)+'</textarea>':'<input data-k="'+k+'" value="'+esc(val)+'">')+'</label>'
}).join('')+['logo','pic','pic2','pic3'].map((k,i)=>'<label>'+['Логотип','Главное фото','Фото 2','Фото 3'][i]+'<input type=file accept="image/jpeg,image/png,image/webp" data-img="'+k+'"></label>'+(x[k]?'<button data-clear="'+k+'">Сбросить</button>':'')).join('')+'<hr><button id="off">'+(x.off?'Включить':'Отключить')+' предпросмотр</button> <button id="remove">Удалить компанию</button>'
$('edit').onchange=async e=>{
let k=e.target.dataset.k,v=e.target.value.trim(),photo=e.target.dataset.img
if(photo){let f=e.target.files[0];if(!f)return
try{let b=await createImageBitmap(f),c=document.createElement('canvas'),scale=Math.min(1,(photo==='logo'?300:1200)/Math.max(b.width,b.height));c.width=b.width*scale;c.height=b.height*scale;c.getContext('2d').drawImage(b,0,0,c.width,c.height);x[photo]=c.toDataURL('image/webp',.81)}catch{return alert('Не удалось открыть фото')}}
else if(k==='type'){Object.assign(x,{type:v,prices:[],desc:''},catalog[v])}
else if(k==='theme')x.theme=themes.indexOf(v)
else if(k==='services'){let a=v.split('\n').map(s=>s.trim()).filter(Boolean);if(a.length&&a.length<=12)x.services=a;else{alert('Укажите от 1 до 12 услуг');return editor()}}
else if(k==='prices')x.prices=v.split(',').map(n=>Math.max(0,+n||0))
else if(['name','title','phone'].includes(k)&&!v)return editor()
else x[k]=v
save();display();if(k==='type'||photo)editor()}
$('edit').querySelectorAll('[data-clear]').forEach(b=>b.onclick=()=>{delete x[b.dataset.clear];save();display();editor()})
$('off').onclick=()=>{x.off=!x.off;save();display();editor()}
$('remove').onclick=()=>{if(db.length>1&&confirm('Удалить '+x.name+'?')){db=db.filter(y=>y!==x);current=db[0];save();display();tab(false)}}}
$('add').onclick=()=>{current={id:'s'+Date.now(),name:'Новый сервис',city:'Казань',phone:'',addr:'',status:'Новый',type:'Автосервис',...catalog.Автосервис};db.unshift(current);save();display();tab(true)}
$('toggle').onclick=()=>$('side').hidden=!$('side').hidden
$('mobile').onclick=()=>$('screen').style.maxWidth='390px'
$('desktop').onclick=()=>$('screen').style.maxWidth='100%'
$('export').onclick=()=>download(current.name.replace(/[^а-яёa-z0-9_-]/gi,'-')+'-'+current.id+'.html',page(current))
$('preview').onclick=()=>{let u=URL.createObjectURL(new Blob([page(current)],{type:'text/html;charset=utf-8'}));window.open(u,'_blank','noopener');setTimeout(()=>URL.revokeObjectURL(u),120000)}
$('backup').onclick=()=>download('garage.json',JSON.stringify(db,null,2),'application/json')
$('link').onclick=()=>prompt('Локальная ссылка для вас. Клиенту отправляйте отдельный файл через «Скачать сайт».',location.href.split('#')[0]+'#'+current.id)
$('load').onclick=()=>$('importer').showModal()
$('upload').onchange=async e=>{let f=e.target.files[0];if(!f)return
try{let text=await f.text()
if(/\.json$/i.test(f.name)){let a=JSON.parse(text)
if(!Array.isArray(a)||!a.length||!a.every(x=>/^s\d+$/.test(x.id)&&Number.isInteger(x.theme)&&themes[x.theme]&&typeof x.name==='string'&&typeof x.phone==='string'&&Array.isArray(x.services)&&x.services.length&&x.services.every(v=>typeof v==='string')&&Object.hasOwn(catalog,x.type)))throw Error('Неверная копия')
if(!confirm('Заменить текущую базу данными из файла?'))return;db=a}
else{let a=parse(text,$('defaultCity').value),seen=new Set(db.map(x=>x.phone.replace(/\D/g,'').slice(-10))),ids=new Set(db.map(x=>x.id)),added=[]
for(let x of a){let p=x.phone.replace(/\D/g,'').slice(-10);if(!seen.has(p)&&!ids.has(x.id)){added.push(x);seen.add(p);ids.add(x.id)}}
alert('Добавлено компаний: '+added.length);if(!added.length)return;db=added.concat(db)}
current=db[0];for(let k of ['find','city','type','status'])$(k).value='';save();display();tab(false);$('importer').close()
}catch(err){alert(err.message)}finally{e.target.value=''}}
tab(false);display()
