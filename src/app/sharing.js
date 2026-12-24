const exchange=get('exchange')
let cardBuddy=null,cardFile=null,cardTimer
function previewCard(ascii){
 clearTimeout(cardTimer)
 const b=cardBuddy
 const canvas=get('cardPixel')
 const text=get('cardAscii')
 canvas.hidden=ascii
 text.hidden=!ascii
 get('showPixel').setAttribute('aria-pressed',!ascii)
 get('showAscii').setAttribute('aria-pressed',ascii)
 const key=(b.parts[0]===customBody?'drawn-':'')+(ascii?'ascii':'pixel')
 const loop=b.motion==='Custom'?b.loops?.[key]:null
 const personality=traits.find(entry=>entry.name===b.personality)
 const pose=posed(b.parts,b.stats,b.look)
 let i=0
 function render(){
   const frame=loop?.[i]
   const idle=personality.idle[Math.floor(i/8)]
   const action={Bounce:1,Dance:2,Sleep:3}[b.motion]??(b.stats.energy<20?3:idle)
   if(ascii){
     const text=frame||asciiFrame(i,action,pose,b.outfit,b.dyes,b.artwork)
     showAscii(get('cardAscii'),text,colors[b.parts[3]])
   }else if(frame)renderPixels(canvas,frame.art)
   else draw(canvas,pose,i,action,'preview',b.outfit,b.dyes,b.artwork)
   i=(i+1)%(loop?.length||48)
   cardTimer=setTimeout(render,Math.round((frame?.ms||145)/Number(b.speed)))
 }
 render()
}
function showExchange(buddy,importing){
 cardBuddy=buddy
 cardFile=importing?null:buddyFile(buddy)
 get('exchangeTitle').textContent=importing?'Import buddy':'Share buddy'
 get('cardName').textContent=buddy.name
 const accessories=slots.map(key=>equipped(key,buddy.parts[2],buddy.outfit)).filter(item=>item!==none)
 const animations=Object.values(buddy.loops||{})
 const frameCount=animations.reduce((count,frames)=>count+frames.length,0)
 const details=[parts[0][buddy.parts[0]]||'Custom drawing',buddy.personality,'Lv. '+levelOf(buddy.stats),buddy.motion]
 if(frameCount)details.push(frameCount+' custom frame'+(frameCount===1?'':'s'))
 if(accessories.length)details.push(accessories.map(item=>item.name).join(', '))
 get('cardDetails').textContent=details.join(' · ')
 get('cardInstructions').textContent=importing?
   'Add a separate copy with its artwork, animations, outfit and care stats. Existing buddies keep their names and progress.':
   'Send the .bitbuddy.json file to a friend. In BitBuddy v10, they can open My buddies and choose Import buddy. Both art styles, personality, animations, outfit and care stats travel together.'
 get('addBuddy').hidden=!importing
 get('downloadBuddy').hidden=importing
 get('sendBuddy').hidden=importing||!navigator.share||!navigator.canShare?.({files:[cardFile]})
 get('exchangeNotice').textContent=''
 exchange.showModal()
 previewCard(buddy.ascii)
}
get('showPixel').onclick=()=>previewCard(false)
get('showAscii').onclick=()=>previewCard(true)
get('closeExchange').onclick=()=>exchange.close()
exchange.onclose=()=>{
 clearTimeout(cardTimer)
 cardFile=cardBuddy=null
}
get('shareCurrent').onclick=()=>{
 const b=JSON.parse(snapshot())
 b.name=b.name||'Buddy'
 b.stats=rested(stats)
 showExchange(b,false)
}
function downloadFile(blob,name){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(blob)
 link.download=name
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
get('downloadBuddy').onclick=()=>downloadFile(cardFile,cardFile.name)
get('sendBuddy').onclick=async()=>{
 try{
   await navigator.share({files:[cardFile],title:cardBuddy.name})
 }catch(error){
   if(error.name!=='AbortError')get('exchangeNotice').textContent='Download the buddy file to share it manually.'
 }
}
get('importBuddy').onclick=()=>get('buddyFile').click()
get('buddyFile').onchange=async event=>{
 const file=event.target.files[0]
 event.target.value=''
 if(!file)return
 const notice=get('libraryNotice')
 notice.textContent=''
 get('importBuddy').disabled=true
 try{
   if(file.size>16*1024*1024)throw Error('This file exceeds the 16 MB import limit.')
   const text=await file.text()
   let backup=null
   try{backup=JSON.parse(text)}catch{}
   if(backup?.format==='BitBuddyBackup'){
     const result=restoreBackup(backup)
     listBuddies()
     notice.textContent=result
     return
   }
   const buddy=readBuddyFile(text)
   if(get('library').open)showExchange(buddy,true)
 }catch(error){
   notice.textContent=error.message||'Could not open this buddy file.'
 }finally{
   get('importBuddy').disabled=false
 }
}
get('addBuddy').onclick=()=>{
 if(!cardBuddy||cardFile||!exchange.open)return
 try{
   const key=storagePrefix+crypto.randomUUID()
   localStorage.setItem(key,JSON.stringify(packBuddy(cardBuddy)))
   get('libraryNotice').textContent=cardBuddy.name+' added to My buddies.'
   exchange.close()
   listBuddies(key)
 }catch{
   get('exchangeNotice').textContent='Could not save this buddy. Check available browser storage and try again.'
 }
}
function listBuddies(firstKey){
 const entries=get('entries')
 entries.replaceChildren()
 try{
   let damaged=0
   for(const key of Object.keys(localStorage).filter(key=>key.startsWith(storagePrefix)))try{
     const buddy=unpackBuddy(JSON.parse(localStorage.getItem(key)))
     const entry=document.createElement('div')
     entry.className='entry'
     const load=document.createElement('button')
     const icon=document.createElement('canvas')
     icon.width=54
     icon.height=42
     const progress=rested(buddy.stats)
     draw(icon,posed(buddy.parts,progress,buddy.look),0,0,'reaction',buddy.outfit||{},buddy.dyes||{},buddy.artwork)
     const label=document.createElement('span')
     label.textContent=buddy.name
     const detail=document.createElement('small')
     detail.textContent='Lv. '+levelOf(progress)+' · '+moodOf(progress)+' · '+buddy.personality+' · '+(buddy.ascii?'ASCII':'Pixel')
     label.append(detail)
     load.append(icon,label)
     load.onclick=()=>openBuddy(key,buddy)
     const share=document.createElement('button')
     share.className='shareSaved'
     share.textContent='Share'
     share.onclick=()=>{
       const saved={...buddy,stats:rested(buddy.stats),loops:buddy.loops||{},outfit:buddy.outfit||{},dyes:buddy.dyes||{},artwork:buddy.artwork||null}
       showExchange(saved,false)
     }
     const remove=document.createElement('button')
     remove.textContent='Delete'
     remove.onclick=()=>{
       if(!confirm('Delete '+buddy.name+' from My buddies?'))return
       try{localStorage.removeItem(key)}catch{alert('Could not delete this buddy.');return}
       if(currentId===key){
         const edited=snapshot()!==baseline
         identify(null)
         if(edited)baseline=''
       }
       listBuddies()
     }
     entry.append(load,share,remove)
     if(key===firstKey)entries.prepend(entry)
     else entries.append(entry)
   }catch{damaged++}
   if(damaged){
     const note=document.createElement('p')
     note.textContent=damaged+(damaged===1?' saved buddy is':' saved buddies are')+' damaged and could not be shown.'
     entries.append(note)
   }
   if(!entries.children.length)entries.textContent='Your collection is empty.'
 }catch{
   entries.append('Could not read the local collection.')
 }
}
get('collection').onclick=()=>{
 get('libraryNotice').textContent=''
 listBuddies()
 get('library').showModal()
}
get('dismiss').onclick=()=>get('library').close()
draw(get('logo'),[0,0,0,0],0,0,'logo')
