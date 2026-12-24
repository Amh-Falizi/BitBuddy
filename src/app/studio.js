let loops={}
const styleKey=()=>(state[0]===customBody?'drawn-':'')+(asciiMode?'ascii':'pixel')
const customLoop=()=>motion.value==='Custom'?loops[styleKey()]:null
const sheet=get('sheet'),letters=get('letters'),studio=get('studio')
const brush=sheet.getContext('2d',{willReadFrequently:true})
let draft=[],selected=0,undo=[],loopTimer=null,tool='brush',stroke=null
let resumePlayback=false
function capturePixels(){
 const bytes=brush.getImageData(0,0,54,42).data
 return btoa(String.fromCharCode(...bytes))
}
function renderPixels(canvas,data){
 const bytes=Uint8ClampedArray.from(atob(data),char=>char.charCodeAt(0))
 canvas.getContext('2d').putImageData(new ImageData(bytes,54,42),0,0)
}
function fixedText(text){
 const rows=text.split('\n')
 return Array.from({length:14},(_,i)=>(rows[i]||'').padEnd(25)).join('\n')
}
function makeFrame(blank=false){
 let art=''
 const pose=customLoop()?0:tick
 if(asciiMode){
   if(!blank){
     const frame=asciiFrame(pose,customLoop()?0:actionAt(pose))
     art=frame.art.split('\n').map(row=>row.trimEnd()).join('\n').trimEnd()
     return {art,tints:frame.tints,ms:150}
   }
 }else{
   if(blank)brush.clearRect(0,0,54,42)
   else draw(sheet,currentPose(),pose,customLoop()?0:actionAt(pose))
   art=capturePixels()
 }
 return {art,ms:150}
}
let designing=false,designText=false,designs={},redo=[]
function showDesign(){
 const current=draft[0].art
 get('undoFrame').disabled=!undo.length
 get('redoArt').disabled=!redo.length
 get('sampleArt').hidden=designText
 get('sampleText').hidden=!designText
 if(designText){
   const rows=asciiRows(current)
   const display=Array(14).fill('')
   const top=positionOnGrid(7,rows.length,14)
   rows.forEach((row,i)=>display[top+i]=row)
   get('sampleText').textContent=display.join('\n')
   get('sampleText').style.color=colors[state[3]]
 }else{
   const ctx=get('sampleArt').getContext('2d')
   ctx.clearRect(0,0,54,42)
   paintCustom(ctx,pixelSource(current),27,21)
 }
}
function designChanged(){
 const key=designText?'ascii':'pixel'
 designs[key]={art:draft[0].art,undo,redo}
 get('designTip').textContent='Your drawing will be centered in the preview.'
 get('studioNote').textContent=''
 showDesign()
}
function changeDesignMode(text){
 designText=text
 const key=text?'ascii':'pixel'
 const entry=designs[key]
 let art=entry?.art
 if(!entry){
   if(text)art=designs.pixel?pixelToText(designs.pixel.art):''
   else if(designs.ascii)art=textToPixels(designs.ascii.art,colors[state[3]])
 }
 if(!text&&!art){
   brush.clearRect(0,0,54,42)
   art=capturePixels()
 }
 draft=[{art}]
 undo=entry?.undo||[]
 redo=entry?.redo||[]
 get('designAscii').setAttribute('aria-pressed',text)
 get('designPixel').setAttribute('aria-pressed',!text)
 get('brushes').hidden=sheet.hidden=text
 letters.hidden=get('textHint').hidden=!text
 const generated=!entry&&(text?art.trim():designs.ascii?.art.trim())
 get('designTip').textContent=generated?'Generated from your other drawing. Edit it or clear it to start fresh.':'Your drawing will be centered in the preview.'
 get('studioNote').textContent=''
 showFrame()
}
function configureStudio(isDesign){
 designing=isDesign
 get('erase').disabled=get('pick').disabled=false
 studio.classList.toggle('design',designing)
 for(const id of ['designModes','designPreview','designBrush','redoArt','clearArt'])get(id).hidden=!designing
 get('applyFrames').textContent=designing?'Use drawing':'Apply loop'
 get('studioHelp').textContent=designing?'Draw either style or both. Save your buddy after applying.':'Save your buddy after applying to keep the loop.'
}
function useDrawing(){
 if(state[0]!==customBody){
   state[2]=0
   outfit={}
 }
 state[0]=customBody
 tab=tick=0
 motion.value='Idle'
 revealPet()
 setFormat(asciiMode)
}
get('useDrawing').onclick=()=>useDrawing()
get('drawPet').onclick=()=>{
 configureStudio(true)
 resumePlayback=playing
 playback(false)
 designs={}
 for(const key of ['pixel','ascii']){
   if(artwork&&artwork.generated!==key)designs[key]={art:artwork[key],undo:[],redo:[]}
 }
 selected=0
 chooseTool('brush')
 get('studioTitle').textContent=artwork?'Edit your pet':'Draw your pet'
 letters.style.color=get('paint').value=colors[state[3]]
 highlightInk()
 changeDesignMode(asciiMode)
 studio.showModal()
}
get('designPixel').onclick=()=>changeDesignMode(false)
get('designAscii').onclick=()=>changeDesignMode(true)
function applyDesign(){
 let ascii=designs.ascii?.art||''
 let pixel=designs.pixel?.art||''
 if(pixel&&!pixelSource(pixel).bounds)pixel=''
 if(!ascii.trim()&&!pixel){
   get('studioNote').textContent='Draw a pixel or type a character to create your pet.'
   return
 }
 const generated=!pixel?'pixel':!ascii.trim()?'ascii':null
 if(!pixel)pixel=textToPixels(ascii,colors[state[3]])
 if(!ascii.trim())ascii=pixelToText(pixel)
 artwork={pixel,ascii,generated}
 asciiMode=designText
 resumePlayback=true
 studio.close()
 useDrawing()
}
function highlightInk(){
 for(const button of get('inkPalette').children)button.classList.toggle('chosen',button.title===get('paint').value.toUpperCase())
}
for(const color of [...colors,'#FFFFFF','#141522','#FFF1D4']){
 const button=document.createElement('button')
 button.title=color
 button.setAttribute('aria-label','Draw with '+color)
 button.style.background=color
 button.onclick=()=>{
   get('paint').value=color
   chooseTool('brush')
   highlightInk()
 }
 get('inkPalette').append(button)
}
get('clearArt').onclick=()=>{
 remember()
 brush.clearRect(0,0,54,42)
 draft=[{art:designText?'':capturePixels()}]
 showFrame()
 designChanged()
 if(designText)letters.focus()
}
function stepDesign(from,to){
 if(!from.length)return
 to.push({frames:draft.slice(),selected:0})
 draft=from.pop().frames
 showFrame()
 designChanged()
}
get('redoArt').onclick=()=>stepDesign(redo,undo)
studio.addEventListener('keydown',event=>{
 if(!designing||!(event.ctrlKey||event.metaKey))return
 const key=event.key.toLowerCase()
 if(key!=='z'&&key!=='y')return
 event.preventDefault()
 if(event.shiftKey||key==='y')stepDesign(redo,undo)
 else stepDesign(undo,redo)
})
function remember(){
 if(designing)redo.length=0
 undo.push({frames:draft.slice(),selected})
 if(undo.length>40)undo.shift()
 get('undoFrame').disabled=false
}
function thumbnail(index){
 if(designing){
   designChanged()
   return
 }
 const frame=draft[index]
 const button=get('timeline').children[index]
 const image=document.createElement(asciiMode?'pre':'canvas')
 if(asciiMode){
   showAscii(image,frame)
 }else{
   image.width=54
   image.height=42
   renderPixels(image,frame.art)
 }
 button.replaceChildren(image,(index+1)+' · '+frame.ms+'ms')
}
function showFrame(){
 const frame=draft[selected]
 const running=loopTimer!==null
 const textMode=designing?designText:asciiMode
 get('position').textContent='Frame '+(selected+1)+' / '+draft.length
 get('duration').value=frame.ms
 get('duration').disabled=letters.readOnly=running
 get('drawing').classList.toggle('grid',!textMode&&!running&&get('grid').checked)
 if(textMode)letters.value=frame.art
 else renderPixels(sheet,frame.art)
 if(designing){
   showDesign()
   return
 }
 for(const id of ['duplicateFrame','blank','pose','erase','pick'])get(id).disabled=running
 get('deleteFrame').disabled=running||draft.length===1
 get('earlier').disabled=running||selected===0
 get('later').disabled=running||selected===draft.length-1
 get('undoFrame').disabled=running||!undo.length
 const timeline=get('timeline')
 Array.from(timeline.children).forEach((button,i)=>button.classList.toggle('selected',i===selected))
 const active=timeline.children[selected]
 const offset=active.getBoundingClientRect().left-timeline.getBoundingClientRect().left
 if(offset<0||offset+active.offsetWidth>timeline.clientWidth)timeline.scrollLeft+=offset
}
function rebuild(){
 const timeline=get('timeline')
 timeline.replaceChildren()
 draft.forEach((frame,i)=>{
   const button=document.createElement('button')
   button.onclick=()=>{stopLoop();selected=i;showFrame()}
   timeline.append(button)
   thumbnail(i)
 })
 showFrame()
}
function stopLoop(){
 clearTimeout(loopTimer)
 loopTimer=null
 get('playLoop').textContent='Play loop'
}
function playLoop(){
 get('playLoop').textContent='Pause'
 loopTimer=setTimeout(()=>{
   selected=(selected+1)%draft.length
   playLoop()
 },draft[selected].ms/Number(speed.value))
 showFrame()
}
get('playLoop').onclick=()=>{
 if(loopTimer===null)playLoop()
 else{stopLoop();showFrame()}
}
function chooseTool(value){
 tool=value
 get('erase').setAttribute('aria-pressed',value==='erase')
 get('pick').setAttribute('aria-pressed',value==='pick')
}
get('paint').oninput=()=>{chooseTool('brush');highlightInk()}
get('erase').onclick=()=>chooseTool(tool==='erase'?'brush':'erase')
get('pick').onclick=()=>chooseTool(tool==='pick'?'brush':'pick')
get('grid').onchange=()=>showFrame()
function point(event){
 const bounds=sheet.getBoundingClientRect()
 return {x:Math.floor((event.clientX-bounds.left)*54/bounds.width),
         y:Math.floor((event.clientY-bounds.top)*42/bounds.height)}
}
function paintTo(event){
 const next=point(event)
 const dx=next.x-stroke.x,dy=next.y-stroke.y
 const steps=Math.max(1,Math.abs(dx),Math.abs(dy))
 brush.fillStyle=get('paint').value
 const size=designing?Number(get('brushSize').value):1
 function dab(x,y){
   if(stroke.erase)brush.clearRect(x,y,size,size)
   else brush.fillRect(x,y,size,size)
 }
 for(let i=1;i<=steps;i++){
   const x=Math.round(stroke.x+dx*i/steps),y=Math.round(stroke.y+dy*i/steps)
   const offset=Math.floor(size/2)
   dab(x-offset,y-offset)
   if(designing&&get('mirror').checked)dab(54-x+offset-size,y-offset)
 }
 Object.assign(stroke,next)
}
sheet.oncontextmenu=event=>event.preventDefault()
sheet.onpointerdown=event=>{
 if(loopTimer!==null||stroke)return
 const start=point(event)
 if(tool==='pick'){
   const pixel=brush.getImageData(start.x,start.y,1,1).data
   if(pixel[3])get('paint').value='#'+Array.from(pixel.slice(0,3),n=>n.toString(16).padStart(2,'0')).join('')
   chooseTool('brush')
   highlightInk()
   return
 }
 remember()
 sheet.setPointerCapture(event.pointerId)
 stroke={...start,id:event.pointerId,erase:event.button===2||tool==='erase'}
 paintTo(event)
}
sheet.onpointermove=event=>{if(stroke?.id===event.pointerId)paintTo(event)}
sheet.onlostpointercapture=event=>{
 if(stroke?.id!==event.pointerId)return
 stroke=null
 draft[selected]={...draft[selected],art:capturePixels()}
 thumbnail(selected)
}
letters.oninput=()=>{
 const rows=letters.value.split('\n')
 if(rows.length>14||rows.some(line=>line.length>25||/[^ -~]/.test(line))){
   const cursor=Math.max(0,letters.selectionStart-1)
   letters.value=draft[selected].art
   letters.setSelectionRange(cursor,cursor)
   get('studioNote').textContent='Use printable ASCII within 25 columns and 14 lines.'
   return
 }
 get('studioNote').textContent=''
 remember()
 draft[selected]={...draft[selected],art:letters.value}
 thumbnail(selected)
}
get('duration').onchange=event=>{
 remember()
 const ms=Math.min(10000,Math.max(40,Math.round(Number(event.target.value)||150)))
 event.target.value=ms
 draft[selected]={...draft[selected],ms}
 thumbnail(selected)
}
function insertFrame(frame){
 remember()
 draft.splice(++selected,0,frame)
 rebuild()
}
get('duplicateFrame').onclick=()=>insertFrame({...draft[selected]})
get('blank').onclick=()=>insertFrame(makeFrame(true))
get('pose').onclick=()=>insertFrame(makeFrame())
function moveFrame(direction){
 remember()
 const frame=draft.splice(selected,1)[0]
 selected+=direction
 draft.splice(selected,0,frame)
 rebuild()
}
get('earlier').onclick=()=>moveFrame(-1)
get('later').onclick=()=>moveFrame(1)
get('deleteFrame').onclick=()=>{
 remember()
 draft.splice(selected,1)
 selected=Math.min(selected,draft.length-1)
 rebuild()
}
get('undoFrame').onclick=()=>{
 if(designing)return stepDesign(undo,redo)
 const previous=undo.pop()
 draft=previous.frames
 selected=previous.selected
 rebuild()
}
let editingReaction=null
get('editFrames').onclick=()=>openFrames(null)
function openFrames(reaction){
 configureStudio(false)
 editingReaction=reaction
 resumePlayback=playing
 playback(false)
 selected=reaction===null&&customLoop()?tick:0
 const source=reaction===null?loops[styleKey()]:reactionLoop(reaction)
 draft=source?.slice()||[makeFrame()]
 undo=[]
 chooseTool('brush')
 const title=reaction===null?'animation':examples[reaction].textContent.toLowerCase()+' reaction'
 get('studioTitle').textContent=(asciiMode?'ASCII':'Pixel')+' '+title
 get('studioNote').textContent=''
 get('brushes').hidden=sheet.hidden=asciiMode
 letters.hidden=get('textHint').hidden=!asciiMode
 letters.style.color=get('paint').value=colors[state[3]]
 studio.showModal()
 rebuild()
}
function studioEdited(){
 return studio.open&&(undo.length>0||designing&&Object.values(designs).some(entry=>entry.undo.length))
}
function leaveStudio(){
 if(!studioEdited()||confirm('Discard your changes in the studio?'))studio.close()
}
get('cancelFrames').onclick=leaveStudio
studio.oncancel=event=>{
 if(event.target!==studio)return
 event.preventDefault()
 leaveStudio()
}
studio.addEventListener('keydown',event=>{
 if(event.key!=='Escape')return
 event.preventDefault()
 leaveStudio()
})
studio.onclose=()=>{
 stopLoop()
 stroke=null
 designing=false
 playback(resumePlayback)
 if(editingReaction!==null)showReaction(editingReaction)
 editingReaction=null
}
get('applyFrames').onclick=()=>{
 if(designing)return applyDesign()
 if(editingReaction!==null){
   loops[reactionKey(editingReaction)]=draft
   studio.close()
   return
 }
 loops[styleKey()]=draft
 get('custom').disabled=false
 motion.value='Custom'
 tick=0
 resumePlayback=true
 studio.close()
 preview()
}
function setFormat(ascii){
 asciiMode=ascii
 get('custom').disabled=!loops[styleKey()]
 if(motion.value==='Custom'){
   tick=0
   if(!customLoop())motion.value='Idle'
 }
 get('pixelMode').setAttribute('aria-pressed',!ascii)
 get('asciiMode').setAttribute('aria-pressed',ascii)
 get('pet').hidden=ascii
 get('ascii').hidden=!ascii
 get('copyText').hidden=!ascii
 update()
 scheduleFrame()
}
get('pixelMode').onclick=()=>setFormat(false)
get('asciiMode').onclick=()=>setFormat(true)
