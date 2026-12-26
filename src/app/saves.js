const storagePrefix='bitbuddy.v2.'
let currentId=null
// How big the buddy is in the terminal.
const terminalSizes=['small','medium','large']
let terminalSize='small'
function snapshot(){
 return JSON.stringify({name:buddyName(),personality:personality.value,parts:state,
   ascii:asciiMode,motion:motion.value,speed:speed.value,look,size:terminalSize,loops,outfit,dyes,artwork})
}
function checkOutfit(buddy,progress){
 const level=levelOf(progress)
 buddy.outfit??={}
 buddy.dyes??={}
 for(const category of slots){
   const head=category==='Headwear'
   const index=head?buddy.parts[2]:buddy.outfit[category]
   const entry=wardrobe[category][index]
   if(!entry||entry.level>level){
     if(head)buddy.parts[2]=0
     else delete buddy.outfit[category]
   }
 }
}
let baseline=snapshot()
addEventListener('beforeunload',event=>{
 if(!saveDraft()||studioEdited())event.preventDefault()
})
// Unsaved edits live in a draft, so saved buddies change only when the user updates them.
const draftKey='bitbuddy-draft'
let lastDraft=null
function saveDraft(){
 try{
   const stored=localStorage.getItem(draftKey)
   if(snapshot()===baseline&&!unsavedCare){
     if(lastDraft!==null&&stored===lastDraft)localStorage.removeItem(draftKey)
     lastDraft=null
     return true
   }
   const content=JSON.stringify({id:currentId,unsavedCare,buddy:packBuddy({...JSON.parse(snapshot()),stats})})
   if(content!==lastDraft||stored===null)localStorage.setItem(draftKey,content)
   lastDraft=content
   return true
 }catch{
   return false
 }
}
function restoreDraft(){
 let content
 try{
   content=localStorage.getItem(draftKey)
   if(!content)return
   const draft=JSON.parse(content)
   const buddy=storedBuddy(draft.buddy)
   const saved=typeof draft.id==='string'&&draft.id.startsWith(storagePrefix)?JSON.parse(localStorage.getItem(draft.id)):null
   if(saved?.stats&&!draft.unsavedCare)buddy.stats=saved.stats
   openBuddy(null,buddy)
   if(saved)identify(draft.id)
   baseline=''
   unsavedCare=!!draft.unsavedCare
   lastDraft=content
   get('status').textContent='Restored your unsaved changes.'
 }catch{
   get('status').textContent='An unsaved draft was found but could not be restored.'
 }
}
setInterval(saveDraft,2000)
addEventListener('pagehide',saveDraft)
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveDraft()})
function identify(id){
 currentId=id
 baseline=snapshot()
 get('save').textContent=id?'Update buddy':'Save buddy'
 get('duplicate').hidden=!id
 unsavedCare=false
 displayStats()
 saveDraft()
}
function saveBuddy(id){
 if(!buddyName()){
   nickname.setCustomValidity('Give your buddy a name.')
   nickname.reportValidity()
   return
 }
 nickname.value=buddyName()
 try{
   const key=id || storagePrefix+crypto.randomUUID()
   // A copy keeps its progress. It gets its own terminal link unless it rescues unsaved care.
   const latest=latestStats()
   const award=awardBadges(id||!currentId||unsavedCare?latest:{...latest,id:crypto.randomUUID(),imports:{}},true)
   const progress=award.stats
   const saved=JSON.parse(snapshot())
   const grew=state[0]!==customBody&&evolutionOf(progress)>evolutionOf(latest)
   checkOutfit(saved,progress)
   localStorage.setItem(key,JSON.stringify(packBuddy({...saved,stats:progress})))
   state=saved.parts
   outfit=saved.outfit
   stats=progress
   identify(key)
   update()
   get('status').textContent=nickname.value+' saved to My buddies.'+(award.earned.length?' '+badgeText(award.earned)+'.':'')+(grew?' '+nickname.value+(look?' has a new look ready.':' evolved!'):'')
 }catch(error){
   get('status').textContent=error.name==='QuotaExceededError'?
     'Browser storage is full. Delete a buddy or shorten an animation, then save again.':
     'Could not save. Check that this browser allows local storage.'
 }
}
get('identity').onsubmit=event=>{
 event.preventDefault()
 saveBuddy(currentId)
}
get('duplicate').onclick=()=>saveBuddy(null)
document.addEventListener('input',()=>get('status').textContent='')
document.addEventListener('click',event=>{
 if(!event.target.closest('#save,#duplicate'))get('status').textContent=''
},true)
function openBuddy(id,buddy){
 if((snapshot()!==baseline||unsavedCare) && !confirm('Discard unsaved edits and continue?'))return
 clearTimeout(careTimeout)
 interaction=null
 get('careEffect').textContent=''
 stats=rested(buddy.stats)
 if(id&&!buddy.stats){
   // Give older saves a stable link to their first PowerShell export.
   try{
     const saved=JSON.parse(localStorage.getItem(id))
     if(saved.stats)stats=rested(saved.stats)
     else localStorage.setItem(id,JSON.stringify({...saved,stats}))
   }catch{
     get('status').textContent='Save a copy to keep progress for this buddy.'
   }
 }
 nickname.setCustomValidity('')
 nickname.value=buddy.name
 personality.value=buddy.personality
 checkOutfit(buddy,stats)
 artwork=buddy.artwork||null
 state=buddy.parts.slice()
 outfit={...buddy.outfit}
 dyes={...buddy.dyes}
 look=buddy.look||0
 terminalSize=terminalSizes.includes(buddy.size)?buddy.size:'small'
 slot='Headwear'
 revealPet()
 loops=buddy.loops||{}
 motion.value=buddy.motion
 speed.value=buddy.speed
 tab=tick=0
 setFormat(buddy.ascii)
 playback(true)
 update()
 identify(id)
 get('library').close()
}
get('create').onclick=()=>{
 openBuddy(null,{name:'',personality:'Curious',parts:defaults,ascii:asciiMode,motion:'Idle',speed:'1'})
 if(!get('library').open)nickname.focus()
}
// Stored pixel frames list their colors, then runs of "color:length" in base 36.
function packPixel(data){
 const bytes=atob(data)
 const palette=new Map(),runs=[]
 let previous=-1,length=0
 function finish(){
   if(length)runs.push(previous.toString(36)+(length>1?':'+length.toString(36):''))
 }
 for(let i=0;i<bytes.length;i+=4){
   let color=''
   for(let j=0;j<4;j++)color+=bytes.charCodeAt(i+j).toString(16).padStart(2,'0')
   if(!palette.has(color))palette.set(color,palette.size)
   const index=palette.get(color)
   if(index===previous)length++
   else{
     finish()
     previous=index
     length=1
   }
 }
 finish()
 const packed='rle1|'+[...palette.keys()].join(',')+'|'+runs.join(',')
 return packed.length<data.length?packed:data
}
function unpackPixel(data){
 if(typeof data!=='string'||!data.startsWith('rle1|'))return data
 const [,colorList,runList]=data.split('|')
 const palette=colorList.split(',').map(color=>String.fromCharCode(...color.match(/../g).map(hex=>parseInt(hex,16))))
 const pixels=[]
 for(const run of runList.split(',')){
   const [index,length='1']=run.split(':')
   const color=palette[parseInt(index,36)],count=parseInt(length,36)
   if(color?.length!==4||!(count>0)||pixels.length+count>54*42)throw Error('Damaged frame')
   for(let i=0;i<count;i++)pixels.push(color)
 }
 if(pixels.length!==54*42)throw Error('Damaged frame')
 return btoa(pixels.join(''))
}
function mapPixels(buddy,convert){
 const loops=Object.fromEntries(Object.entries(buddy.loops||{}).map(([key,frames])=>
   [key,key.includes('pixel')?frames.map(frame=>({...frame,art:convert(frame.art)})):frames]))
 const artwork=buddy.artwork?{...buddy.artwork,pixel:convert(buddy.artwork.pixel)}:null
 return {...buddy,loops,artwork}
}
const packBuddy=buddy=>mapPixels(buddy,packPixel)
const unpackBuddy=buddy=>mapPixels(buddy,unpackPixel)
// Portable buddy files contain only design data and current care values.
function portableBuddy(buddy){
 const {name,personality,parts,ascii,motion,speed,look=0,size='small',loops={},outfit={},dyes={},artwork=null}=buddy
 const {xp,energy,happiness,counts,badges}=rested(buddy.stats)
 const style=(parts[0]===customBody?'drawn-':'')+(ascii?'ascii':'pixel')
 return {format:'BitBuddy',version:1,buddy:{
   name,personality,parts,ascii,motion:motion==='Custom'&&!loops[style]?'Idle':motion,speed,look,size,loops,outfit,dyes,artwork,stats:{xp,energy,happiness,counts:validCounts(counts),badges:validBadges(badges)}
 }}
}
function fileStem(name){
 return name.replace(/[<>:"/\\|?*]/g,'_').trim()||'Buddy'
}
function buddyFile(buddy){
 return new File([JSON.stringify(portableBuddy(buddy))],fileStem(buddy.name)+'.bitbuddy.json',{type:'application/json'})
}
function validObject(value){
 return value!==null&&typeof value==='object'&&!Array.isArray(value)
}
function validIndex(value,max){
 return Number.isSafeInteger(value)&&value>=0&&value<=max
}
function validColor(value){
 return typeof value==='string'&&/^#[a-f0-9]{6}$/i.test(value)
}
function validPixel(value){
 // A 54 x 42 RGBA canvas has exactly 12,096 base64 characters.
 return typeof value==='string'&&value.length===12096&&/^[A-Za-z0-9+/]+$/.test(value)
}
function validAscii(value){
 if(typeof value!=='string'||value.length>363)return false
 const lines=value.split('\n')
 return lines.length<=14&&lines.every(line=>/^[ -~]{0,25}$/.test(line))
}
function readBuddyFile(text){
 let file
 try{file=JSON.parse(text)}catch{throw Error('Choose a .bitbuddy.json file exported by BitBuddy.')}
 if(file?.format!=='BitBuddy')throw Error('This file is not a BitBuddy export.')
 if(file.version!==1)throw Error('This buddy file needs a different version of BitBuddy.')
 const b=file.buddy
 function check(ok){
   if(!ok)throw Error('This buddy file contains incomplete or invalid data.')
 }
 check(validObject(b)&&typeof b.name==='string'&&b.name.trim()&&b.name.length<=22&&!/[\x00-\x1f\x7f-\x9f]/.test(b.name))
 check(traits.some(entry=>entry.name===b.personality)&&typeof b.ascii==='boolean')
 const limits=[parts[0].length-1,parts[1].length-1,wardrobe.Headwear.length-1,colors.length-1]
 check(Array.isArray(b.parts)&&b.parts.length===4&&limits.every((max,i)=>validIndex(b.parts[i],max)))
 check(Array.from(motion.options).some(option=>option.value===b.motion))
 check(Array.from(speed.options).some(option=>option.value===b.speed))
 check(validObject(b.stats)&&validIndex(b.stats.xp,Number.MAX_SAFE_INTEGER)&&validIndex(b.stats.energy,100)&&validIndex(b.stats.happiness,100))
 const progress={...freshStats(),xp:b.stats.xp,energy:b.stats.energy,happiness:b.stats.happiness,
   counts:validCounts(b.stats.counts),badges:validBadges(b.stats.badges)}
 check(validObject(b.outfit)&&validObject(b.dyes))
 check(wardrobe.Headwear[b.parts[2]].level<=levelOf(progress))
 for(const [key,index] of Object.entries(b.outfit)){
   check(slots.includes(key)&&key!=='Headwear'&&validIndex(index,wardrobe[key].length-1))
   check(wardrobe[key][index].level<=levelOf(progress))
 }
 for(const [key,color] of Object.entries(b.dyes)){
   check(Object.values(wardrobe).some(items=>items.some(entry=>entry.name===key))&&validColor(color))
 }
 let art=null
 if(b.artwork!==null){
   check(validObject(b.artwork))
   const {pixel,ascii,generated}=b.artwork
   check(validPixel(pixel)&&validAscii(ascii)&&ascii.trim()&&pixelSource(pixel).bounds)
   check([null,'ascii','pixel'].includes(generated))
   art={pixel,ascii,generated}
 }
 check(b.parts[0]!==customBody||art)
 check(validObject(b.loops))
 const animations={}
 for(const [key,frames] of Object.entries(b.loops)){
   check(/^(drawn-)?(pixel|ascii)(Reaction[0-7])?$/.test(key)&&Array.isArray(frames)&&frames.length)
   animations[key]=frames.map(frame=>{
     check(validObject(frame)&&validIndex(frame.ms,10000)&&frame.ms>=40)
     check(key.includes('ascii')?validAscii(frame.art):validPixel(frame.art))
     const clean={art:frame.art,ms:frame.ms}
     if(frame.tints!==undefined){
       check(validObject(frame.tints))
       for(const [cell,color] of Object.entries(frame.tints)){
         check(String(Number(cell))===cell&&validIndex(Number(cell),349)&&validColor(color))
       }
       clean.tints=frame.tints
     }
     return clean
   })
 }
 const style=(b.parts[0]===customBody?'drawn-':'')+(b.ascii?'ascii':'pixel')
 return {name:b.name.trim(),personality:b.personality,parts:b.parts,ascii:b.ascii,
   motion:b.motion==='Custom'&&!animations[style]?'Idle':b.motion,
   speed:b.speed,look:[1,2].includes(b.look)?b.look:0,size:terminalSizes.includes(b.size)?b.size:'small',loops:animations,outfit:b.outfit,dyes:b.dyes,artwork:art,stats:progress}
}
// Check a buddy from a draft or backup, keeping the identity that links it to the terminal.
function storedBuddy(value){
 const raw=unpackBuddy(value)
 const name=typeof raw.name==='string'?raw.name.slice(0,22):''
 const buddy=readBuddyFile(JSON.stringify(portableBuddy({...raw,name:name.trim()?name:'Buddy'})))
 buddy.name=name
 const old=raw.stats
 if(!old)return buddy
 buddy.stats.xp=old.xp
 buddy.stats.energy=old.energy
 buddy.stats.happiness=old.happiness
 if(/^[a-f0-9-]{36}$/.test(old.id))buddy.stats.id=old.id
 if(Number.isSafeInteger(old.updated)&&old.updated>0)buddy.stats.updated=Math.min(Date.now(),old.updated)
 if(Number.isSafeInteger(old.cared)&&old.cared>0)buddy.stats.cared=Math.min(Date.now(),old.cared)
 for(const [session,entry] of Object.entries(old.imports||{})){
   const {count,xp,energy,happiness}=entry
   if(/^[a-f0-9]{32}$/.test(session)&&[count,xp,energy,happiness].every(Number.isSafeInteger)){
     buddy.stats.imports[session]={count,xp,energy,happiness,counts:validCounts(entry.counts)}
   }
 }
 return buddy
}
function savedKeys(){
 return Object.keys(localStorage).filter(key=>key.startsWith(storagePrefix))
}
function plural(count){
 return count+(count===1?' buddy':' buddies')
}
get('backup').onclick=()=>{
 const buddies=[]
 let damaged=0
 const notice=get('libraryNotice')
 try{
   for(const key of savedKeys())try{
     const buddy=JSON.parse(localStorage.getItem(key))
     storedBuddy(buddy)
     buddies.push({key,buddy:packBuddy(unpackBuddy(buddy))})
   }catch{damaged++}
 }catch{
   notice.textContent='Could not read the local collection.'
   return
 }
 if(!buddies.length){
   notice.textContent='Save a buddy first, then back up your collection.'
   return
 }
 const day=new Date().toISOString().slice(0,10)
 downloadFile(new Blob([JSON.stringify({format:'BitBuddyBackup',version:1,buddies})],{type:'application/json'}),'BitBuddy-backup-'+day+'.json')
 notice.textContent='Backed up '+plural(buddies.length)+'.'+
   (damaged?' '+plural(damaged)+' could not be read.':'')+
   (snapshot()!==baseline||unsavedCare?' Unsaved edits are not included.':'')
}
// Add missing buddies only. Anything already in the collection is left as it is.
function restoreBackup(file){
 if(file.version!==1||!Array.isArray(file.buddies))throw Error('This backup needs a different version of BitBuddy.')
 const ids=new Set()
 for(const key of savedKeys())try{ids.add(JSON.parse(localStorage.getItem(key)).stats.id)}catch{}
 let added=0,skipped=0,damaged=0,full=false
 for(const entry of file.buddies){
   let buddy
   try{
     if(!/^bitbuddy\.v2\.[\w-]{1,64}$/.test(entry.key))throw Error('Bad key')
     buddy=storedBuddy(entry.buddy)
     if(!buddy.name.trim())throw Error('No name')
   }catch{
     damaged++
     continue
   }
   if(localStorage.getItem(entry.key)!==null||ids.has(buddy.stats.id)){
     skipped++
     continue
   }
   try{
     localStorage.setItem(entry.key,JSON.stringify(packBuddy(buddy)))
     ids.add(buddy.stats.id)
     added++
   }catch{
     full=true
     break
   }
 }
 return 'Restored '+plural(added)+'.'+
   (skipped?' '+plural(skipped)+' already here, left unchanged.':'')+
   (damaged?' '+plural(damaged)+' could not be read.':'')+
   (full?' Browser storage is full, so the rest were not added.':'')
}
