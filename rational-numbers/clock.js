const $ = id => document.getElementById(id)
const blue='#185cbb', red='#bb3349', green='#087436', orange='#c35105'
let model, current, timer, choosingEnd=false, task=null
const found=new Set()
const challenges=[
  ['7','10',14,'Find 14 fractions between 7 and 10.','Try five ticks per hour.'],
  ['3','4',9,'Find 9 fractions between 3 and 4.','You need ten steps to leave nine inner ticks.'],
  ['12','13',4,'Find 4 fractions between 12 and 13.','Count past the top of the clock in fifths.'],
  ['1/2','3/4',1,'Find a fraction between ½ and ¾.','Try eighths.'],
  ['2','3',null,'Double the denominator from 5 to 10.','Compare the number of ticks inside the interval.']
]
function parse(text){
  const s=text.trim()
  if(/^\d{1,3}\/\d{1,5}$/.test(s)){
    const [p,q]=s.split('/').map(Number)
    if(q)return [p,q]
  }
  if(/^\d{1,3}(\.\d{1,6})?$/.test(s)){
    const q=10**(s.split('.')[1]?.length||0)
    return [Number(s.replace('.','')),q]
  }
  return [NaN,1]
}
function read(){
  const [p,q]=parse($('a').value),[r,s]=parse($('b').value)
  const a=p/q,b=r/s,n=Number($('n').value),level=$('level').value
  const m={a,b,n,level,lo:p*n/q,hi:r*n/s}
  if(!(a>=0&&a<b&&b<=120))m.error='Choose a start smaller than the end, both between 0 and 120.'
  else if(level!=='7'&&(!Number.isInteger(a)||!Number.isInteger(b)))m.error='Use whole endpoints here. Choose Class 7 for fractions.'
  else{
    m.ends=true
    if(!/^\d+$/.test($('n').value)||n<1||n>60||level==='4'&&![5,10].includes(n))
      m.error=level==='4'?'Choose 5 or 10 ticks per hour.':'Enter a whole denominator from 1 to 60.'
    else if(p*n%q||r*n%s)m.error='Both endpoints must land on whole ticks. Try a common multiple of their denominators.'
    else {m.valid=true;m.count=m.hi-m.lo-1}
  }
  return m
}
function point(t,r){
  const angle=t*Math.PI/6
  return [Math.sin(angle)*r,-Math.cos(angle)*r]
}
function tickAngle(tick, scale){
  return (tick%(12*scale))*30/scale
}
function draw(){
  const {a,b,n,valid,ends,lo,hi,count}=model
  const scale=valid?n:5
  let svg='<circle r="293" fill="#103e34"/><circle r="280" fill="#fffdf5"/><circle r="265" fill="none" stroke="#cecbbb"/>'
  if(ends){
    const d=Math.min(b-a,12)
    svg+='<circle r="250" fill="none" stroke="#ffda75" stroke-width="40" stroke-dasharray="'+d*Math.PI*250/6+' 1600" transform="rotate('+(a*30-90)+')"/>'
  }
  for(let i=0;i<12*scale;i++){
    const hour=i%scale===0
    svg+='<path transform="rotate('+tickAngle(i,scale)+')" d="M0 -266V'+(hour?-237:-253)+'" stroke="'+(hour?'#133c34':'#59685d')+'" stroke-width="'+(hour?4:scale>24?1:2)+'"/>'
  }
  for(let h=1;h<=12;h++){
    const [x,y]=point(h,206)
    svg+='<text x="'+x+'" y="'+(y+13)+'" text-anchor="middle" font-size="38" font-weight="700" fill="#14372d">'+h+'</text>'
  }
  // Fixed minute marks stay aligned even when the outer fraction scale changes.
  for(let minute=0;minute<60;minute++){
    svg+='<path transform="rotate('+minute*6+')" d="M0 -181V'+(minute%5?-177:-172)+'" stroke="#639581" stroke-width="'+(minute%5?1.5:3)+'"/>'
  }
  function hour(value,color,name,offset=0){
    return '<g data-hand="'+name+'" transform="rotate('+value*30+')"><path d="M0 0 L'+offset+' -140" stroke="'+color+'" stroke-width="16" stroke-linecap="round"/></g>'
  }
  if(ends){
    const overlap=(b-a)%12===0
    svg+=hour(a,blue,'start',overlap?-8:0)
    svg+=hour(b,red,'end',overlap?8:0)
  }else if(choosingEnd)svg+=hour(a,blue,'start')
  // The denominator uses the 60-minute scale. Five minutes points to 1.
  svg+='<g data-hand="minute" transform="rotate('+(valid?n*6:0)+')" fill="'+(valid?green:'#a5afa9')+'"><path d="M-5 0 L-4 -164 L-9 -164 L0 -183 L9 -164 L4 -164 L5 0Z"/></g>'
  if(valid){
    if(count>0&&b-a<=12&&scale<=15){
      for(const k of [lo+1,hi-1]){
        const [x,y]=point(k/n,250)
        svg+='<circle cx="'+x+'" cy="'+y+'" r="5" fill="#914000"/>'
      }
    }
  }
  // The pointer tip meets the same outer tick used to lay out the dial.
  const secondAngle=current==null?0:tickAngle(current,n)
  const ink=current==null?'#858b89':orange
  const tip=current==null?'':'<path d="M-7 -250 L0 -266 L7 -250Z" stroke="none"/>'
  svg+='<g data-hand="second" transform="rotate('+secondAngle+')" stroke="'+ink+'" fill="'+ink+'"><path d="M0 45V-250" stroke-width="4"/><circle cy="43" r="7"/>'+tip+'</g>'
  svg+='<circle r="14" fill="#173e34" stroke="#fffdf5" stroke-width="4"/><circle r="4" fill="#ffda75"/>'
  $('dial').innerHTML=svg
  $('dial').setAttribute('aria-label',ends?'Start '+a+', end '+b+(valid?', denominator '+n:'')+(current!=null?', numerator '+current:''):'Clock face')
  $('readout').textContent=current!=null?$('a').value+' < '+current+'/'+n+' < '+$('b').value:ends?'From '+$('a').value+' to '+$('b').value:choosingEnd?'Choose the end hour':'Choose two endpoints'
  $('laps').textContent=ends&&b>=12?'Completed laps at start: '+Math.floor(a/12)+' · at end: '+Math.floor(b/12)+(current!=null?' · now: '+Math.floor(current/n/12):''):valid?n+' ticks per hour · '+(n*12)+' per turn':'Select two hours on the clock.'
  const minuteNote=valid?'Green hand at '+n+(n===1?' minute':' minutes')+(n%5===0?' (pointing to '+n/5+')':'')+'. ':''
  let secondNote='The second hand rests at 12 until you check a valid numerator or press Play.'
  if(current!=null){
    const hour=Math.floor(current/n), subdivision=current%n
    secondNote='Orange hand at '+current+'/'+n+' ('+(subdivision?'subdivision '+subdivision+' of '+n+' after '+hour:'whole-number tick '+hour)+').'
  }
  $('handNote').textContent=minuteNote+secondNote
  $('back').disabled=!count||current===lo+1
  $('next').disabled=!count||current===hi-1
  $('play').disabled=!count
  if(model.level==='7')numberLine()
}
function numberLine(){
  const {lo,hi,n,valid}=model
  if(!valid){$('line').textContent='Choose a valid denominator to see the number line.';return}
  const x=i=>60+(i-lo)*600/(hi-lo)
  let s='<svg viewBox="0 0 720 105" aria-label="Number line"><path d="M60 46H660" stroke="#164538" stroke-width="3"/>'
  for(let i=lo;i<hi;i+=Math.ceil((hi-lo)/100))s+='<path d="M'+x(i)+' 40v12" stroke="#164538"/>'
  for(const [i,c] of [[lo,blue],[hi,red],[current,orange]]){
    if(i==null)continue
    s+='<circle cx="'+x(i)+'" cy="46" r="7" fill="'+c+'"/><text x="'+x(i)+'" y="'+(c===orange?24:80)+'" text-anchor="middle" font-size="20" font-weight="700" fill="'+c+'">'+i+'/'+n+'</text>'
  }
  $('line').innerHTML=s+'</svg>'+(hi-lo>100?'Only selected ticks are shown for this wide interval.':'')
}
function stop(){clearInterval(timer);timer=null;$('play').textContent='▶ Play'}
function message(title,description,error=false){
  const strong=document.createElement('strong')
  strong.textContent=title
  $('result').replaceChildren(strong,description)
  $('result').classList.toggle('error',error)
}
function progress(){
  const {count,n,valid}=model
  $('progress').textContent=valid?found.size+' of '+count:''
  $('goal').textContent=task?task[3]:''
  $('challenge').textContent=!task?'':!valid?task[4]:task[2]===null?(n===10?'Correct. Nine inner ticks now, up from four.':task[4]):count!==task[2]?'This scale gives '+count+'. '+task[4]:found.size===count?'Challenge complete!':'Correct scale. Find '+(count-found.size)+' more.'
}
function fractionButton(i){
  const btn=document.createElement('button')
  btn.textContent=i+'/'+model.n
  btn.onclick=()=>{stop();select(i)}
  return btn
}
function select(i){
  const {valid,lo,hi,n,level}=model
  if(!valid||!Number.isInteger(i)||i<=lo||i>=hi)return
  example=false
  current=i
  $('k').value=i
  if(!found.has(i)){$('found').append(fractionButton(i));found.add(i)}
  const v=i/n
  const end=Number.isInteger(v)?'A whole number is rational too.':i===hi-1?'Last tick before the end.':'This tick is inside the interval.'
  message($('a').value+' < '+i+'/'+n+' < '+$('b').value,(level==='4'?'Correct! ':i+'/'+n+(Number(v.toFixed(5))*n===i?' = ':' ≈ ')+Number(v.toFixed(5))+'. ')+end)
  if(i===hi-1)stop()
  progress();draw()
}
function resetModel(){
  example=false
  stop();model=read();current=null;found.clear()
  const {valid,error,lo,hi,n,count,level}=model
  $('math').hidden=level!=='7'
  $('k').value='';$('k').placeholder=valid&&count?'Try '+Math.floor((lo+hi)/2):'—'
  $('hint').textContent=(choosingEnd?'Now tap the end hour.':'Tap two hours or type the endpoints.')+(level==='7'?' Try 1/2 or 5.2.':level==='4'?' Choose 5 or 10 ticks per hour.':'')
  $('found').replaceChildren();$('list').replaceChildren();$('list').hidden=true
  $('test').querySelector('button').disabled=!count
  $('all').disabled=!count;$('all').textContent='Show all fractions'
  $('work').textContent=valid?'na < k < nb  →  '+lo+' < k < '+hi+'.  Count = n(b − a) − 1 = '+n+' × ('+$('b').value+' − '+$('a').value+') − 1 = '+count+'.':error
  progress()
  if(task&&!$('n').value)message('Choose a denominator',task[4])
  else if(error)message('Check the inputs',error,true)
  else if(!count)message('No inner ticks','Try a larger multiple of the denominator.')
  else message(task?'Test a numerator':level==='4'?'Count the inner ticks':'Choose a numerator',task?$('challenge').textContent:level==='4'?'Start just after the blue hand. Stop before the red hand.':'Enter a whole number between '+lo+' and '+hi+', excluding both ends.')
  draw()
}
$('test').onsubmit=e=>{
  e.preventDefault();stop()
  if(!model.count)return
  const raw=$('k').value.trim(),i=Number(raw),{lo,hi}=model
  if(!/^\d+$/.test(raw)||i<=lo||i>=hi){
    current=null;draw()
    message('Try again',!/^\d+$/.test(raw)?'Enter a whole numerator.':i===lo||i===hi?'That is an endpoint. Choose a tick strictly inside.':i<lo?'Below the start. Try a larger numerator.':'Above the end. Try a smaller numerator.',true)
  }else select(i)
}
$('k').oninput=()=>{stop();current=null;draw();if(model.count)message('Ready to check','Press Check answer to test this numerator.')}
for(const id of ['a','b','n','level'])$(id).oninput=()=>{
  if(id!=='n'){task=null;choosingEnd=false}
  if(id==='level'&&$('level').value!=='7')load('7','10','5')
  else resetModel()
}
$('dial').onclick=e=>{
  const rect=$('dial').getBoundingClientRect()
  let h=Math.round(Math.atan2(e.clientX-rect.left-rect.width/2,rect.top+rect.height/2-e.clientY)*6/Math.PI)
  if(h<=0)h+=12
  task=null
  if(!choosingEnd){$('a').value=h;$('b').value='';choosingEnd=true}
  else{$('b').value=h<=Number($('a').value)?h+12:h;choosingEnd=false}
  resetModel()
  if(choosingEnd){
    message('Start at '+h,'Tap an end hour clockwise. Passing 12 adds a lap.')
  }
}
function load(a,b,n){choosingEnd=false;$('a').value=a;$('b').value=b;$('n').value=n;resetModel()}
$('reset').onclick=()=>{task=null;load('7','10','5')}
$('back').onclick=()=>{stop();select(current==null?model.hi-1:current-1)}
$('next').onclick=()=>{stop();select(current==null?model.lo+1:current+1)}
$('play').onclick=()=>{
  if(timer){stop();return}
  if(example||current==null||current===model.hi-1)select(model.lo+1)
  if(current===model.hi-1)return
  $('play').textContent='Ⅱ Pause'
  timer=setInterval(()=>select(current+1),950)
}
$('all').onclick=()=>{
  const list=$('list')
  if(!list.childElementCount)for(let i=model.lo+1;i<model.hi;i++)list.append(fractionButton(i))
  list.hidden=!list.hidden;$('all').textContent=list.hidden?'Show all fractions':'Hide fractions'
}
for(const item of challenges){
  const button=document.createElement('button')
  button.textContent=item[3]
  button.onclick=()=>{
    task=item;$('level').value='7';load(item[0],item[1],item[2]===null?'5':'')
    $('n').focus({preventScroll:true})
    document.querySelector('.lab').scrollIntoView()
  }
  $('tasks').append(button)
}
function showExample(){
  task=null
  load('7','10','5')
  select(42)
  // Show the worked example without counting it as a learner discovery.
  found.clear()
  $('found').replaceChildren()
  progress()
  example=true
}
let example=false
showExample()
