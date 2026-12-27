const get = id => document.getElementById(id)
const dialog = document.querySelector('dialog')
const form = dialog.querySelector('form')
const menu = get('menu')
function setMenu(open) {
  get('links').classList.toggle('show', open)
  menu.setAttribute('aria-expanded',open)
  menu.textContent = open ? '×' : '☰'
}
menu.onclick = () => setMenu(menu.getAttribute('aria-expanded')==='false')
document.addEventListener('click', e=>{if(e.target!==menu)setMenu(false)})
document.addEventListener('keydown', e=>{if(e.key==='Escape')setMenu(false)})
const batch=get('batch')
batch.onchange=()=>{
  get('flavor').textContent=[
    'A long, steady soak. Garlic goes in at the first checkpoint and stays through convergence.',
    'Quick pulses of heat keep the center snappy. Finished to order in a single pass.',
    'Extended thinking time gives the vinegar a little longer to work.'
  ][batch.selectedIndex]
}
batch.onchange()
const render=flightRenderer(document.querySelector('canvas'))
const flight=get('flight'),receipt=get('receipt')
const demo={lat:37,lon:-122,name:'Demo · California'}
let animation,request
function stop(){
  cancelAnimationFrame(animation)
  request?.abort()
  dialog.classList.remove('flying')
  flight.hidden=true
}
function reset(){
  stop()
  form.hidden=false
  receipt.hidden=true
  batch.focus()
}
document.querySelectorAll('[data-drop]').forEach(btn=>btn.onclick=()=>{dialog.showModal();reset()})
get('close').onclick=()=>dialog.close()
dialog.onclose=stop
get('reset').onclick=reset
async function locate(signal){
  try{
    const res=await fetch('https://ipapi.co/json/',{signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'})
    if(!res.ok)return demo
    const {latitude,longitude,region,country_name}=await res.json()
    if(!Number.isFinite(latitude)||!Number.isFinite(longitude)||Math.abs(latitude)>90||Math.abs(longitude)>180||!(region||country_name))return demo
    return {lat:Math.round(latitude),lon:Math.round(longitude),name:[region,country_name].filter(Boolean).join(', ')}
  }catch{return demo}
}
form.onsubmit=e=>{
  e.preventDefault()
  form.hidden=true
  let loc=demo
  function finish(){
    stop()
    receipt.querySelector('p').textContent=batch.value+' — One simulated pickle delivered. One jar of heat removed from orbit.'+(flightStarted?' Destination: '+loc.name+'.':'')
    receipt.hidden=false
    get('reset').focus()
  }
  const flightStarted=!matchMedia('(prefers-reduced-motion: reduce)').matches
  if(!flightStarted)return finish()
  request=new AbortController()
  const signal=request.signal
  if(get('regional').checked)locate(signal).then(result=>{if(!signal.aborted)loc=result})
  flight.hidden=false
  dialog.classList.add('flying')
  get('skip').onclick=finish
  get('skip').focus()
  const ends=[2200,4600,6800,10200,13800]
  const names=['Boiling the brine','Decanting','Mach 2','Approach','Parafoil deployed']
  const start=performance.now()
  let previous=-1
  function tick(now){
    const ms=Math.max(0,now-start)
    const step=ends.findIndex(end=>ms<end)
    if(step<0)return finish()
    if(step!==previous){
      if(step>=3)request.abort()
      get('stage').textContent=names[step]
      get('info').textContent=[batch.value,'Carbon nanofiber pod','Reentry · Brine stable',loc.name,loc.name][step]
      previous=step
    }
    const from=ends[step-1]||0
    render(step,(ms-from)/(ends[step]-from),loc)
    flight.querySelector('progress').value=ms/ends[4]
    animation=requestAnimationFrame(tick)
  }
  tick(start)
}
let audio
get('audio').onclick=async()=>{
  if(!audio){
    audio=new AudioContext()
    for(const hz of [55,82.41,110.25,164.81,220]){
      const tone=audio.createOscillator(), gain=audio.createGain()
      tone.frequency.value=hz
      gain.gain.value=3/hz
      tone.connect(gain).connect(audio.destination)
      tone.start()
    }
  }
  const on=get('audio').getAttribute('aria-pressed')==='false'
  if(on)await audio.resume()
  else await audio.suspend()
  get('audio').setAttribute('aria-pressed',on)
  get('audio').lastChild.textContent=on?' Sound on':' Sound off'
}
