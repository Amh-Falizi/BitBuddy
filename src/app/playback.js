const theme=get('theme')
function updateTheme(){
 const dark=preference ? preference==='dark' : systemTheme.matches
 document.documentElement.classList.toggle('dark',dark)
 theme.innerHTML=icon(dark?'sun':'moon')
 theme.title=dark?'Switch to light mode':'Switch to dark mode'
 theme.setAttribute('aria-pressed',dark)
}
theme.onclick=()=>{
 preference=document.documentElement.classList.contains('dark')?'light':'dark'
 try{localStorage.setItem('bitbuddy-theme',preference)}catch{}
 updateTheme()
}
systemTheme.addEventListener('change',updateTheme)
updateTheme()
displayStats()
playback(true)
update()
function scheduleFrame(){
 clearTimeout(animationTimer)
 if(!playing)return
 const loop=customLoop()
 const delay=loop?loop[tick].ms:145
 animationTimer=setTimeout(()=>{
   tick=(tick+1)%(loop?.length||48)
   preview()
   scheduleFrame()
 },Math.round(delay/Number(speed.value)))
}
speed.onchange=scheduleFrame

