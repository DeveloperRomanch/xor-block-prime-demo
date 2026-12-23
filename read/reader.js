const $=id=>document.getElementById(id)
const books=new Map([
 ['rational-numbers','Finding Rational Numbers Between Two Numbers'],
 ['llm-tool-calling','How LLMs Call Tools'],
 ['locks-primes-and-lotteries','Locks, Primes and Lotteries']
])
const params=new URLSearchParams(location.search)
const book=books.has(params.get('book'))?params.get('book'):'rational-numbers'
const url='../papers/'+book+'.pdf'
$('title').textContent=document.title=books.get(book)
$('download').href=url
document.querySelectorAll('.projects a').forEach(a=>{
 if(a.href.includes('book='+book))a.setAttribute('aria-current','page')
})
let doc,num=1,zoom=1,text=false,version=0
const status=$('status')
function error(e){status.textContent='Unable to display this page. You can still download the original PDF.';console.error(e)}
async function render(target,scroll=true){
 if(!doc)return
 const id=++version
 num=Math.min(doc.numPages,Math.max(1,Math.floor(Number(target)||1)))
 $('page').value=num
 $('prev').disabled=num===1;$('next').disabled=num===doc.numPages
 $('minus').disabled=zoom<=0.75;$('plus').disabled=zoom>=3
 history.replaceState(null,'','?book='+book+'&page='+num)
 status.textContent='Loading page '+num+'…'
 try{
 const page=await doc.getPage(num)
 if(id!==version)return
 if(text){
  const content=await page.getTextContent()
  if(id!==version)return
  const body=content.items.map(item=>(item.str||'')+(item.hasEOL?'\n':' ')).join('').trim()
  $('words').textContent=body||'This page contains illustrations. Switch to Page view.'
  $('words').style.fontSize=20*zoom+'px'
 }else{
  const width=Math.min(940,$('viewport').parentElement.clientWidth-28)*zoom
  const scale=width/page.getViewport({scale:1}).width
  const viewport=page.getViewport({scale:scale*Math.min(2,window.devicePixelRatio||1,3800/width)})
  const canvas=document.createElement('canvas')
  canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height)
  canvas.style.width=width+'px';canvas.setAttribute('aria-label',books.get(book)+', page '+num)
  await page.render({canvas,viewport}).promise
  if(id!==version)return
  $('viewport').replaceChildren(canvas)
 }
 $('words').hidden=!text;$('viewport').hidden=text
 $('mode').textContent=text?'Page view':'Text view'
 status.textContent='Page '+num+' of '+doc.numPages+' · '+Math.round(zoom*100)+'%'+(text?' · Extracted text may omit diagrams or misread mathematical notation.':'')
 if(scroll)$('tools').scrollIntoView()
 }catch(e){if(id===version)error(e)}
}
$('tools').onsubmit=e=>{e.preventDefault();render($('page').value)}
$('prev').onclick=()=>render(num-1)
$('next').onclick=()=>render(num+1)
$('plus').onclick=()=>{zoom+=.25;render(num,false)}
$('minus').onclick=()=>{zoom-=.25;render(num,false)}
$('fit').onclick=()=>{zoom=1;render(num,false)}
$('mode').onclick=()=>{text=!text;render(num)}
let timer
window.onresize=()=>{clearTimeout(timer);timer=setTimeout(()=>render(num,false),200)}
try{
 const pdf=await import('./pdf.min.js')
 pdf.GlobalWorkerOptions.workerSrc='./pdf.worker.min.js'
 doc=await pdf.getDocument({url,isEvalSupported:false,useWasm:false}).promise
 $('page').max=doc.numPages;$('total').textContent='of '+doc.numPages
 await render(params.get('page'),false)
}catch(e){error(e)}
