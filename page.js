function live(){
let $=id=>document.getElementById(id),form=$('booking'),sel=$('service')
function calc(){let cost=+sel.selectedOptions[0].dataset.price
$('result').textContent=cost?Math.round(cost*+$('size').value).toLocaleString('ru')+' ₽':'По запросу'
document.querySelectorAll('.card').forEach((e,i)=>e.classList.toggle('on',i===sel.selectedIndex))}
sel.onchange=$('size').onchange=calc;calc()
document.querySelectorAll('.card').forEach((e,i)=>e.onclick=()=>{sel.selectedIndex=i;calc();$('price').scrollIntoView()})
$('menu').onclick=()=>$('nav').classList.toggle('open');$('nav').onclick=()=>$('nav').classList.remove('open')
document.querySelectorAll('[data-book]').forEach(el=>el.onclick=()=>{$('done').hidden=true;form.hidden=false;$('chosen').value=sel.value;$('modal').showModal()})
form.onsubmit=e=>{e.preventDefault();form.reset();form.hidden=true;$('done').hidden=false}
document.querySelectorAll('figure').forEach(el=>{el.onclick=()=>{$('full').src=el.firstChild.src;$('zoom').showModal()};el.onkeydown=e=>{if(e.key==='Enter')el.click()}})
document.querySelectorAll('.close').forEach(e=>e.onclick=()=>e.closest('dialog').close())
}
function page(x){
let {name,city,phone,addr,type,theme:t,services:ss}=x,p=phone.replace(/[^+0-9]/g,''),map=safe(x.map)||'https://yandex.ru/maps/?text='+encodeURIComponent(city+' '+addr+' '+name)
let img=n=>/^data:image\/(png|jpeg|webp);base64,[a-z0-9+/=]+$/i.test(n)?n:''
let pics=[img(x.pic)||photos[t],img(x.pic2)||photos[(t+5)%6],img(x.pic3)||photos[(t+2)%6]]
let color=['#f03731','#e6bc76','#ff9029','#0863dc','#bdf440','#384e65'][t]
let opts=ss.map((s,i)=>'<option data-price="'+(Number(x.prices?.[i])||[1500,2400,3200,4200,2100,3800][i%6])+'">'+esc(s)+'</option>').join('')
let desc=x.desc||ss.slice(0,3).join(' · '),book='<button class="cta" data-book>Записаться <span>↗</span></button>'
let list=ss.map((s,i)=>'<button class="card"><small> / '+String(i+1).padStart(2,'0')+' <span>↘</span></small>'+esc(s)+'</button>').join('')
let rate=Number(String(x.rating).replace(',','.'))>0
let tire=/Шин/.test(type),size=tire?['До R16','R17–18','R19 и больше']:['Легковой автомобиль','Кроссовер','Внедорожник']
return `<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${esc(name)} · ${esc(city)}</title><style>${css}</style><body class="t${t}" style="--accent:${color}">
<div class="demo">Демонстрационная версия · Услуги и цены для примера</div><main class="wrap">
<header><a class="brand" href="#">${img(x.logo)?'<img alt="" src="'+img(x.logo)+'">':'<i class="mark"></i>'}${esc(name)}</a><nav id="nav"><a href="#services">Услуги</a><a href="#price">Стоимость</a><a href="#about">О нас</a><a href="#contacts">Контакты</a></nav><a class="tel" href="tel:${p}">${esc(phone)}</a><button id="menu" class="menu ghost" aria-label="Меню">☰</button></header>
<div class="hero"><div class="copy"><div class="eyebrow">${esc(city)} / ${esc(type)}</div><h1>${esc(x.title)}</h1><p>${esc(desc)}</p><div class="actions">${book}<a class="cta ghost" href="#price">Рассчитать цену</a></div></div><div class="visual"><img alt="Иллюстрация для сайта" src="${pics[0]}"></div></div>
<div class="row bar"><a href="${map}" target="_blank" rel="noopener">${rate?'<b class="star">★</b> <b>'+esc(x.rating)+'</b> <span> / '+esc(x.votes||'—')+' оценок на Яндекс Картах ↗</span>':'Посмотреть на карте ↗'}</a><b>${esc(addr||city)}</b><a class="link" href="#contacts">Как добраться ↓</a></div>
<section id="services"><div class="eyebrow">01 / Направления</div><h2>Услуги</h2><div class="grid">${list}</div></section>
<section id="price" class="split"><div><div class="eyebrow">02 / Калькулятор</div><h2>Сколько стоит работа?</h2><p>Выберите услугу и ${tire?'диаметр колёс':'класс автомобиля'}. Расчёт демонстрационный. Точную цену нужно согласовать с мастером.</p></div><div class="box"><label>Услуга<select id="service">${opts}</select></label><label>${tire?'Размер колёс':'Автомобиль'}<select id="size">${size.map((s,i)=>'<option value="'+[1,1.2,1.4][i]+'">'+s+'</option>').join('')}</select></label><div class="row"><output id="result"></output>${book}</div></div></section>
<section id="about"><div class="eyebrow">03 / О нас</div><h2>${esc(name)}</h2><p>${esc(x.about||name+' · '+type.toLowerCase()+'. '+city+(addr?', '+addr:'')+'. Выберите услугу из списка или уточните детали по телефону.')}</p><div class="gallery">${pics.map(v=>'<figure role="button" tabindex="0"><img alt="Открыть фото" src="'+v+'"></figure>').join('')}</div><p>Иллюстрации для макета. <a class="link" href="${map}" target="_blank" rel="noopener">Фото и отзывы на Яндекс Картах ↗</a></p></section>
<section id="contacts" class="split"><div><div class="eyebrow">04 / Контакты</div><h2>${esc(city)}</h2><p>${esc(addr)}<br>${esc(x.hours)}</p></div><div><h3><a href="tel:${p}">${esc(phone)}</a></h3><div class="actions"><a class="cta" href="${map}" target="_blank" rel="noopener">Открыть карту ↗</a>${safe(x.social)?'<a class="cta ghost" href="'+safe(x.social)+'" target="_blank" rel="noopener">Написать ↗</a>':''}${/^[\w.-]+@[\w.-]+$/.test(x.email||'')?'<a class="cta ghost" href="mailto:'+esc(x.email)+'">Почта ↗</a>':''}</div></div></section>
<footer class="row">${esc(name)} · Макет сайта <a href="#">Наверх ↑</a></footer></main>
<dialog id="modal"><button class="ghost close" aria-label="Закрыть">×</button><h2>Запись</h2><form id="booking" autocomplete="off"><p>Демо. Используйте вымышленные данные. Форма ничего не отправляет.</p><label>Услуга<select id="chosen">${opts}</select></label><label>Имя<input required placeholder="Алексей"></label><label>Телефон<input type="tel" required placeholder="+7"></label><label>Автомобиль<input placeholder="Марка и модель"></label><label>Дата<input type="date"></label><label>Комментарий<textarea rows="2"></textarea></label><button>Проверить запись →</button></form><p id="done" hidden>Форма заполнена. Это демонстрация, запись не создана.</p></dialog>
<dialog id="zoom"><button class="ghost close">Закрыть ×</button><img id="full" alt="Увеличенное фото"></dialog><script>(${live.toString()})()</script></body></html>`
}
