let promptMode=true
// Macs and Linux computers start on Bash and Zsh.
let shellMode=/Mac|Linux/.test(navigator.platform)
const examples=Array.from(get('examples').children)
let exampleIndex=0,reactionTimer
function showReaction(index){
 clearTimeout(reactionTimer)
 exampleIndex=index
 const {poses,messages,name,color}=companionData()
 examples.forEach((button,i)=>button.setAttribute('aria-pressed',i===index))
 const demo=get('reactionDemo')
 demo.style.color=color
 const loop=reactionLoop(index)
 const canvas=get('reactionCanvas'),art=get('reactionArt')
 canvas.hidden=!loop||asciiMode
 art.hidden=!!loop&&!asciiMode
 get('editReaction').textContent='Edit '+examples[index].textContent.toLowerCase()+' frames'
 const override=!!loops[reactionKey(index)]
 get('resetReaction').hidden=!override
 get('reactionInfo').textContent=loop?
   (override?'Reaction loop':customLoop()?'Custom loop':state[0]===customBody?'My drawing':loop.length===1?(slots.some(category=>equipped(category)!==none)?'Wardrobe pose':'Evolved pose'):species[state[0]-firstNew][3])+' · Plays once, up to 0.8 seconds. Save your buddy to keep edits.':
   'Using the built-in pose. Edit frames to animate this reaction.'
 get('reactionLine').textContent=name+' > '+messages[index+1]+(shellMode?'\n$ _':'\nPS > _')
 if(!loop){
   art.textContent=poses[index+1]
   return
 }
 if(!promptMode)return
 const delays=promptTiming(loop)
 function render(i){
   if(asciiMode)showAscii(art,loop[i])
   else renderPixels(canvas,loop[i].art)
   if(i+1<loop.length)reactionTimer=setTimeout(()=>render(i+1),delays[i])
 }
 render(0)
}
get('editReaction').onclick=()=>openFrames(exampleIndex)
get('resetReaction').onclick=()=>{
 if(!confirm('Remove this reaction loop and use the default?'))return
 delete loops[reactionKey(exampleIndex)]
 showReaction(exampleIndex)
}
get('guide').onclose=()=>clearTimeout(reactionTimer)
examples.forEach((button,i)=>button.onclick=()=>showReaction(i))
function exportMode(companion){
 promptMode=companion
 get('saveReminder').hidden=!!currentId
 get('companion').setAttribute('aria-pressed',companion)
 get('standalone').setAttribute('aria-pressed',!companion)
 get('demo').hidden=!companion
 get('animationInfo').hidden=companion
 get('usePowerShell').setAttribute('aria-pressed',!shellMode)
 get('useShell').setAttribute('aria-pressed',shellMode)
 get('powerShellHelp').hidden=shellMode
 get('shellHelp').hidden=!shellMode
 get('animationStart').textContent=shellMode?'Download the file, then run the command below to play the animation.':'Paste into PowerShell to play the animation.'
 get('runBefore').textContent=shellMode?'Run':'Or run'
 get('runFile').textContent=shellMode?shellCommand():'.\\'+exportName()
 get('runAfter').textContent=shellMode?'(change the folder if you saved it somewhere else).':'in the download folder using Windows Terminal.'
 get('downloadLabel').textContent='Download '+exportName()
 get('copy').textContent=shellMode?'Copy command':companion?'Copy PowerShell companion':'Copy PowerShell animation'
 // Bash and Zsh need the file first. A script this long is not safe to paste there.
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
