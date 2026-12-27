let promptMode=true
// Macs and Linux computers start on Bash and Zsh.
let shellMode=/Mac|Linux/.test(navigator.platform)
const examples=Array.from(get('examples').children)
let exampleIndex=0,reactionTimer,exampleLine=''
function showReaction(index){
 clearTimeout(reactionTimer)
 exampleIndex=index
 const {messages,name,color}=companionData()
 examples.forEach((button,i)=>button.setAttribute('aria-pressed',i===index))
 const demo=get('reactionDemo')
 demo.style.setProperty('--buddy',color)
 const loop=reactionLoop(index,terminalMode())
 const canvas=get('reactionCanvas'),art=get('reactionArt')
 canvas.hidden=asciiMode
 art.hidden=!asciiMode
 get('editReaction').textContent='Edit '+examples[index].textContent.toLowerCase()+' frames'
 const override=!!loops[reactionKey(index)]
 get('resetReaction').hidden=!override
 const kind=override?'Reaction loop':customLoop()?'Custom loop':state[0]===customBody?'My drawing':
   loop.length>1?species[state[0]-firstNew][3]:slots.some(category=>equipped(category)!==none)?'Wardrobe pose':lookOf(stats,look)>1?'Evolved pose':'Built-in pose'
 get('reactionInfo').textContent=kind+(loop.length>1?' · Plays once, up to 0.8 seconds.':'')+' Save your buddy to keep edits.'
 // Keep the line while comparing sizes. Choosing a reaction shows another one.
 if(!messages[index+1].includes(exampleLine))exampleLine=nextLine(messages[index+1])
 get('reactionLine').textContent=exampleLine
 get('reactionStatus').textContent=name+'  Lv.'+levelOf(stats)+' '+moodOf(stats)
 get('reactionPrompt').textContent=shellMode?'$ _':'PS > _'
 if(!promptMode)return
 const track=promptFrames(loop)
 showSizes()
 const delays=promptTiming(loop)
 function render(i){
   if(asciiMode)art.replaceChildren(...asciiParts(loop[i],track))
   else drawSmall(canvas,track.cells[i])
   if(i+1<loop.length)reactionTimer=setTimeout(()=>render(i+1),delays[i])
 }
 render(0)
}
// Letters have no large size, and some ASCII buddies are already small.
function showSizes(){
 const tallest=Math.max(...promptLoops().map(loop=>promptFrames(loop).rows))
 let sizes=terminalSizes
 if(asciiMode){
   const chosen=terminalSize
   terminalSize='medium'
   const full=Math.max(...promptLoops().map(loop=>promptFrames(loop).rows))
   terminalSize=chosen
   const trims=state[0]!==customBody&&!customLoop()&&full>smallLimit()
   sizes=trims?['small','medium']:[]
 }
 const shown=asciiMode&&terminalSize==='large'?'medium':terminalSize
 get('sizes').hidden=!sizes.length
 Array.from(get('sizes').children).forEach((button,i)=>{
   button.hidden=!sizes.includes(terminalSizes[i])
   button.setAttribute('aria-pressed',terminalSizes[i]===shown)
 })
 get('sizeInfo').textContent='Up to '+tallest+' lines tall in the terminal.'
}
Array.from(get('sizes').children).forEach((button,i)=>button.onclick=()=>{
 terminalSize=terminalSizes[i]
 showReaction(exampleIndex)
})
// The same cropped ASCII the terminal shows, in color.
function asciiParts(frame,{left,top,width,rows}){
 const parts=[]
 asciiRuns(frame,(text,color)=>{
   const span=document.createElement('span')
   span.style.color=color
   span.textContent=text
   parts.push(span)
 },left,top,width,rows)
 return parts
}
get('editReaction').onclick=()=>openFrames(exampleIndex)
get('resetReaction').onclick=()=>{
 if(!confirm('Remove this reaction loop and use the default?'))return
 delete loops[reactionKey(exampleIndex)]
 showReaction(exampleIndex)
}
get('guide').onclose=()=>clearTimeout(reactionTimer)
examples.forEach((button,i)=>button.onclick=()=>{
 exampleLine=nextLine(companionData().messages[i+1],exampleLine)
 showReaction(i)
})
function exportMode(companion){
 promptMode=companion
 get('saveReminder').hidden=!!currentId
 get('companion').setAttribute('aria-pressed',companion)
 get('standalone').setAttribute('aria-pressed',!companion)
 get('demo').hidden=!companion
 get('animationInfo').hidden=companion
 get('usePowerShell').setAttribute('aria-pressed',!shellMode)
 get('useShell').setAttribute('aria-pressed',shellMode)
 get('companionSteps').hidden=!companion
 get('powerShellSteps').hidden=shellMode
 get('shellSteps').hidden=!shellMode
 get('powerShellHelp').hidden=!companion||shellMode
 get('shellHelp').hidden=!companion||!shellMode
 get('animationStart').textContent=shellMode?'Download the file, then run the command below to play the animation.':'Paste into PowerShell to play the animation.'
 get('runBefore').textContent=shellMode?'Run':'If you download it, run'
 // Windows blocks downloaded scripts that are started by name, so PowerShell reads the file instead.
 get('runFile').textContent=shellMode?shellCommand():'Get-Content -Raw ~\\Downloads\\'+exportName()+' | iex'
 get('runAfter').textContent='(change the folder if you saved it elsewhere).'
 get('downloadLabel').textContent='Download '+exportName()
 get('copy').textContent=shellMode?'Copy command':companion?'Copy PowerShell companion':'Copy PowerShell animation'
 // Bash and Zsh need the file first. A script this long is not safe to paste there.
 const file=[get('download'),get('runHelp')]
 if(shellMode)get('getScript').prepend(...file)
 else get('getScript').append(...file)
 get('download').classList.toggle('primary',shellMode)
 get('copy').classList.toggle('primary',!shellMode)
 showReaction(0)
}
function exportName(){
 return (promptMode?'BitBuddy':'buddy')+(shellMode?'.sh':'.ps1')
}
function shellCommand(){
 return (promptMode?'source':'bash')+' ~/Downloads/'+exportName()
}
function exportScript(){
 if(shellMode)return promptMode?shellCompanion():shellAnimation()
 return promptMode?companionScript():script()
}
get('usePowerShell').onclick=()=>{shellMode=false;exportMode(promptMode)}
get('useShell').onclick=()=>{shellMode=true;exportMode(promptMode)}
get('companion').onclick=()=>exportMode(true)
get('standalone').onclick=()=>exportMode(false)
get('help').onclick=get('export').onclick=()=>{
 exportMode(promptMode)
 get('copyText').textContent='Copy ASCII art'
 get('guide').showModal()
}
get('close').onclick=()=>get('guide').close()
get('download').onclick=()=>{
 downloadFile(new Blob([exportScript()],{type:'text/plain'}),exportName())
}
get('copyText').onclick=()=>{
 const lines=get('ascii').textContent.trimEnd().replace(/^\s*\n/,'').split('\n')
 const margin=Math.min(...lines.map(line=>line.search(/\S/)))
 copyBuddy(get('copyText'),lines.map(line=>line.slice(margin).trimEnd()).join('\n'))
}
get('copy').onclick=()=>copyBuddy(get('copy'),shellMode?shellCommand():exportScript())
async function copyBuddy(button,content){
 try{
   await navigator.clipboard.writeText(content)
   button.textContent='Copied!'
 }catch{
   button.textContent='Clipboard unavailable'
 }
}
restoreDraft()
