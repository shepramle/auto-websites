const fs=require('node:fs'),path=require('node:path')
process.chdir(__dirname)
const read=p=>fs.readFileSync(p,'utf8')
const common=read('core.js')+'\n'+read('page.js')
const {parse,page,json}=new Function('css','photos',common+'\nreturn {parse,page,json}')(read('site.css'),JSON.parse(read('photos.json')))
let seed=parse(read('../Kazan.csv'),'Казань').concat(parse(read('../NN.csv'),'Нижний Новгород'))
const contacts=read('../Kazan-online.csv').trim().split(/\r?\n/).slice(1)
for(let line of contacts){
let parts=line.split('";"'),x=seed.find(y=>y.map===parts[7])
if(x)for(let v of parts[2].split(/\s+/)){if(v.includes('@'))x.email=v;else if(v.startsWith('https://'))x.social=v}}
if(process.argv[2]==='batch'){
if(process.argv[3])seed=JSON.parse(read(process.argv[3]))
const target=path.resolve(process.argv[4]||'public-'+Date.now())
fs.mkdirSync(target,{recursive:true})
const {esc}=new Function(common+'\nreturn {esc}')()
let index='<!doctype html><meta charset=utf-8><meta name="robots" content="noindex,nofollow"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Каталог макетов</title><style>body{font:16px/1.5 system-ui;max-width:950px;margin:5% auto;padding:15px;background:#eef2f4;color:#153244}a{display:block;padding:13px;border-bottom:1px solid #ccd7db;color:#146057;background:white;text-decoration:none}input{width:90%;padding:15px;margin-bottom:20px}</style><h1>Каталог макетов</h1><p>Внутренний указатель. Для клиента выберите один файл.</p><input placeholder="Поиск по компании, городу, адресу" oninput="for(let a of document.links)a.style.display=a.textContent.toLowerCase().includes(this.value.toLowerCase())?\'block\':\'none\'">'
for(let x of seed)if(!x.off&&/^s\d+$/.test(x.id)){
fs.writeFileSync(path.join(target,x.id+'.html'),page(x))
index+='<a href="'+x.id+'.html"><b>'+esc(x.name)+'</b> · '+esc(x.type)+' · '+esc(x.city)+' · '+esc(x.addr)+'</a>'
}
fs.writeFileSync(path.join(target,'index.html'),index)
}else{
const app='const css='+json(read('site.css'))+',photos='+read('photos.json')+',seed='+json(seed)+';\n'+common+'\n'+read('editor.js')
new Function(app)
fs.writeFileSync('../Garage.html',read('editor.html').replace('/*APP*/',()=>app.replaceAll('</script>','<\\/script>')))
fs.writeFileSync('../AIR-service.html',page(seed[0]))
}
console.log(seed.length,new Set(seed.map(x=>x.id)).size,seed.filter(x=>x.email||x.social).length)
for(let x of seed){let html=page(x);if(html.includes('undefined')||html.includes('Личные заметки'))throw Error(x.name)}

