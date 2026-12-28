// Pick a line at random, but never the one just said.
function nextLine(lines,last){
 const others=lines.filter(line=>line!==last)
 return others.length?others[Math.floor(Math.random()*others.length)]:lines[0]
}
let idleLine='',idleTurn=-1
// The buddy says something new every 16 frames, or at once when its personality changes.
function idleSaying(){
 const turn=Math.floor(tick/16)
 if(turn!==idleTurn||!trait().lines.includes(idleLine)){
   idleTurn=turn
   idleLine=nextLine(trait().lines,idleLine)
 }
 return idleLine
}
function preview(){
 const selectedPet=species[state[0]-firstNew]
 const bodyLabel=state[0]===customBody?'My drawing':parts[0][state[0]]
 get('petLabel').textContent=customLoop()?'Custom loop':bodyLabel+(selectedPet?' · '+selectedPet[2]:'')
 get('speaker').textContent=(buddyName()||'Buddy')+' >'
 const mood=moodOf(stats)
 const lines={Exhausted:'A snack would help...',Sleepy:'Time for a nap?',Lonely:'Could I have a pat?',Thrilled:'Best day ever!',Playful:'Play a round with me?',Happy:'Happy to be here!'}
 const action=currentAction()
 const shown=interaction||idleNow(),special=shown?.special===specialOf(state[0])?shown?.special:null,time=special?Math.min(1,(Date.now()-shown.from)/specialTime):0
 get('saying').textContent=shown?.message||(dozing()?'Zzz...':tick<16&&lines[mood])||idleSaying()
 const frame=customLoop()?.[tick]
 const pose=currentPose(special?specialFace(special,time):shown?.face)
 if(asciiMode){
   get('ascii').style.color=colors[state[3]]
   const plain=frame||asciiFrame(tick,action,pose)
   showAscii(get('ascii'),special&&!frame?asciiSpecial(plain,special,time,colors[state[3]]):plain)
   return
 }
 if(frame)renderPixels(get('pet'),frame.art)
 else{
   draw(get('pet'),pose,tick,action)
   if(special)drawSpecial(get('pet'),special,time,colors[state[3]])
 }
}
const searchPets=get('searchPets')
let petPage=0
function revealPet(){
 searchPets.value=''
 get('family').value=''
 petPage=Math.floor(Math.max(0,petNumbers().indexOf(state[0]))/6)
}
for(const family of [...new Set(petNumbers().map(familyOf))].sort())get('family').add(new Option(family,family))
get('family').onchange=searchPets.oninput=()=>{petPage=0;update()}
get('prevPets').onclick=()=>{petPage--;update()}
get('nextPets').onclick=()=>{petPage++;update()}
function gearIcon(entry){
 if(asciiMode){
   const pre=document.createElement('pre')
   pre.textContent=entry.text.join('\n')
   return pre
 }
 const canvas=document.createElement('canvas')
 const ctx=canvas.getContext('2d')
 canvas.width=22
 canvas.height=14
 if(entry===none)canvas.className='noItem'
 const palette=spriteColors(entry)
 const left=Math.floor((canvas.width-entry.sprite[0].length)/2)
 const top=Math.floor((canvas.height-entry.sprite.length)/2)
 entry.sprite.forEach((line,y)=>[...line].forEach((key,x)=>{
   if(!palette[key])return
   ctx.fillStyle=palette[key]
   ctx.fillRect(left+x,top+y,1,1)
 }))
 return canvas
}
function chooseGear(index){
 const entry=wardrobe[slot][index]
 if(entry.level>levelOf(stats))return
 if(slot==='Headwear')state[2]=index
 else outfit[slot]=index
 if(customLoop()){
   motion.value='Idle'
   tick=0
   scheduleFrame()
 }
 update()
 get('choices').children[index].focus({preventScroll:true})
}
function showWardrobe(){
 const area=get('choices')
 const selected=equipped(slot)
 const level=levelOf(stats)
 wardrobe[slot].forEach((entry,index)=>{
   const button=document.createElement('button')
   button.className='tile'+(entry===selected?' active':'')
   button.setAttribute('aria-pressed',entry===selected)
   button.append(gearIcon(entry),entry.name)
   if(entry.level>level){
     button.disabled=true
     const lock=document.createElement('span')
     lock.className='lock'
     lock.textContent='Unlock at Lv. '+entry.level
     button.append(lock)
   }
   button.onclick=()=>chooseGear(index)
   area.append(button)
 })
 const next=allRewards().find(entry=>entry.level>level)
 get('outfitHint').textContent=next?'Next reward · '+next.name+' at level '+next.level:'All level rewards unlocked'
}
// Evolutions need a built-in buddy, so custom drawings only list items.
function allRewards(){
 return state[0]===customBody?rewards:[...rewards,...evolutions].sort((a,b)=>a.level-b.level)
}
function chooseLook(stage){
 // Picking the newest look also follows later evolutions.
 look=stage===evolutionOf(stats)?0:stage
 if(customLoop()){
   motion.value='Idle'
   tick=0
   scheduleFrame()
 }
 update()
}
function showLooks(){
 const reached=evolutionOf(stats),worn=lookOf(stats,look)
 get('looks').hidden=tab!==0||state[0]===customBody
 Array.from(get('looks').children).forEach((button,i)=>{
   const locked=i+1>reached
   button.disabled=locked
   button.textContent=(i?'Stage '+(i+1):'Original')+(locked?' · Lv. '+evolutionLevels[i]:'')
   button.setAttribute('aria-pressed',i+1===worn)
   button.onclick=()=>chooseLook(i+1)
 })
}
function lookIcon(stage){
 const canvas=document.createElement('canvas')
 canvas.width=54
 canvas.height=42
 draw(canvas,[state[0],state[1],0,state[3],stage],0,0,'reaction',{},{})
 return canvas
}
function showPalette(){
 const gear=tab===2
 const own=state[0]===customBody
 document.querySelector('.colors').hidden=own&&!gear&&!asciiMode
 const entry=equipped(slot)
 const hidden=gear&&entry===none
 const color=gear?dye(entry):colors[state[3]]
 get('colorTitle').textContent=gear?(hidden?'Choose an item to color':entry.name+' color'):own?'ASCII color':'Body color'
 get('hex').textContent=hidden?'':color.toUpperCase()
 get('palette').hidden=hidden
 get('dye').hidden=!gear||hidden
 get('dye').value=color
 get('outfitHint').hidden=!gear
 Array.from(get('palette').children).forEach((button,i)=>{
   const selected=colors[i]===color.toUpperCase()
   button.classList.toggle('active',selected)
   button.setAttribute('aria-pressed',selected)
   button.textContent=selected?'✓':''
 })
}
function changeColor(color){
 if(tab===2){
   const entry=equipped(slot)
   if(entry===none)return
   dyes[entry.name]=color
   if(customLoop()){
     tick=0
     motion.value='Idle'
     scheduleFrame()
   }
 }else{
   state[3]=colors.indexOf(color)
   if(artwork?.generated==='pixel')artwork.pixel=textToPixels(artwork.ascii,color)
   if(artwork)drawingCache.delete(artwork)
 }
 update()
}
function openSlot(category){
 slot=category
 get('category').value=slot
 update()
 get('choices').scrollTop=0
 const selected=get('choices').querySelector('.active')
 if(selected)selected.scrollIntoView({block:'nearest'})
}
for(const category of slots)get('category').add(new Option(category,category))
get('category').onchange=event=>openSlot(event.target.value)
get('dye').oninput=event=>changeColor(event.target.value)
get('rewards').onclick=()=>{
 const level=levelOf(stats)
 get('rewardLevel').textContent=(buddyName()||'Buddy')+' · Level '+level+' · '+stats.xp+' XP'
 const list=get('rewardList')
 list.replaceChildren()
 for(const entry of allRewards()){
   const category=slots.find(key=>wardrobe[key].includes(entry))
   const row=document.createElement('div')
   row.className='reward'
   const label=document.createElement('span')
   label.textContent=entry.name+' · Lv. '+entry.level
   const button=document.createElement('button')
   button.disabled=level<entry.level
   if(entry.stage){
     const worn=lookOf(stats,look)===entry.stage
     button.textContent=button.disabled?(entry.level-1)*100-stats.xp+' XP left':worn?'In use':'Use'
     button.onclick=()=>{
       get('rewardGuide').close()
       tab=0
       chooseLook(entry.stage)
     }
     row.append(lookIcon(entry.stage),label,button)
     list.append(row)
     continue
   }
   button.textContent=button.disabled?(entry.level-1)*100-stats.xp+' XP left':equipped(category)===entry?'Equipped':'Equip'
   button.onclick=()=>{
     get('rewardGuide').close()
     openSlot(category)
     chooseGear(wardrobe[category].indexOf(entry))
     get('choices').querySelector('.active').scrollIntoView({block:'nearest'})
   }
   row.append(gearIcon(entry),label,button)
   list.append(row)
 }
 get('rewardGuide').showModal()
}
get('openBadges').onclick=()=>{
 const badges=validBadges(stats.badges)
 get('badgeCount').textContent=badges.length+' of '+achievements.length+' earned. Each one gives '+badgeXP+' XP. Terminal progress counts when you import it.'
 get('badgeList').replaceChildren(...achievements.map(entry=>{
   const done=badges.includes(entry.id)
   const row=document.createElement('div'),mark=document.createElement('i'),label=document.createElement('div')
   const detail=document.createElement('small'),amount=document.createElement('b')
   row.className='badge'+(done?' earned':'')
   mark.textContent=done?'★':'☆'
   detail.textContent=entry.detail
   label.append(entry.name,detail)
   const value=Math.min(entry.goal,badgeProgress(entry,stats))
   amount.textContent=done?'Earned':designBadges.includes(entry.id)&&value===entry.goal?'Save to earn':value+' / '+entry.goal
   row.append(mark,label,amount)
   return row
 }))
 get('badgeGuide').showModal()
}
get('closeBadges').onclick=()=>get('badgeGuide').close()
get('closeRewards').onclick=()=>get('rewardGuide').close()
function update(){
 const own=state[0]===customBody
 get('custom').disabled=!loops[styleKey()]
 get('drawBar').hidden=tab!==0
 get('drawPet').textContent=artwork?'Edit drawing':'+ Draw your own pet'
 get('useDrawing').hidden=!artwork||own
 tabs[1].disabled=own
 tabs[1].title=own?'Edit the face in your drawing':''
 if(own&&tab===1)tab=0
 preview()
 tabs.forEach((button,i)=>button.classList.toggle('active',i===tab))
 const area=get('choices')
 const scroll=area.scrollTop
 area.replaceChildren()
 area.classList.toggle('gear',tab===2)
 get('wardrobeBar').hidden=tab!==2
 get('picker').hidden=tab!==0
 showLooks()
 showPalette()
 if(tab===2){
   showWardrobe()
   area.scrollTop=scroll
   return
 }
 let indices=tab===0?petNumbers():parts[tab].map((_,i)=>i)
 if(tab===0){
   const query=searchPets.value.toLowerCase().trim()
   const family=get('family').value
   indices=indices.filter(i=>{
     if(family&&familyOf(i)!==family)return false
     const pet=species[i-firstNew]
     const words=pet?[pet[0],pet[2],pet[3]].join(' '):parts[0][i]+' '+familyOf(i)
     return words.toLowerCase().includes(query)
   })
   const pages=Math.ceil(indices.length/6)
   get('prevPets').disabled=petPage===0
   get('nextPets').disabled=petPage+1>=pages
   get('pageNumber').textContent=(pages?petPage+1:0)+' / '+pages
   if(!pages){
     const empty=document.createElement('div')
     empty.className='empty'
     empty.textContent='No pets found. Try a name or family.'
     get('choices').append(empty)
   }
   indices=indices.slice(petPage*6,petPage*6+6)
 }
 indices.forEach((i,position)=>{
   const name=parts[tab][i]
   const button=document.createElement('button')
   button.className='tile'+(state[tab]===i?' active':'')
   button.setAttribute('aria-pressed',state[tab]===i)
   if(tab===1&&asciiMode){
     const portrait=document.createElement('pre')
     const [head,face]=faceLines(state[0],i)
     portrait.textContent=' '+head+'\n'+face
     button.append(portrait,name)
   }else{
     const canvas=document.createElement('canvas')
     canvas.width=[30,23][tab]
     canvas.height=[28,16][tab]
     if(tab===1)canvas.className='portrait'
     const sample=tab===0?[i,0,0,natural[i]]:state.slice()
     if(tab===0&&state[0]===i)sample[3]=state[3]
     sample[tab]=i
     draw(canvas,sample,0,0,['body','portrait'][tab])
     button.append(canvas,name)
   }
   button.onclick=()=>{
     if(tab===0&&state[0]!==i)state[3]=natural[i]
     if(state[tab]!==i){
       if(customLoop())motion.value='Idle'
       tick=0
       scheduleFrame()
     }
     state[tab]=i
     update()
     get('choices').children[position].focus({preventScroll:true})
   }
   get('choices').append(button)
 })
}
colors.forEach((c,i)=>{
 const button=document.createElement('button')
 button.className='swatch'
 button.style.background=c
 button.title=['Peach','Rose','Gold','Lime','Mint','Sky','Lilac','Silver','Charcoal'][i]
 button.setAttribute('aria-label',button.title)
 button.onclick=()=>changeColor(c)
 get('palette').append(button)
})
tabs.forEach((button,i)=>button.onclick=()=>{
 tab=i
 if(tab===2)openSlot(slot)
 else update()
})
let animationTimer
function playback(on){
 playing=on
 scheduleFrame()
 get('pause').innerHTML=icon(on?'pause':'play')
 get('pause').setAttribute('aria-label',on?'Pause':'Play')
}
get('pause').onclick=()=>playback(!playing)
motion.onchange=()=>{tick=0;update();playback(true)}
get('shuffle').onclick=()=>{
 if(motion.value==='Custom'){
   motion.value='Idle'
   tick=0
 }
 const unlocked=wardrobe.Headwear.flatMap((entry,index)=>entry.level<=levelOf(stats)?[index]:[])
 state=[petNumbers(),parts[1],unlocked,colors].map(list=>Math.floor(Math.random()*list.length))
 state[0]=petNumbers()[state[0]]
 state[2]=unlocked[state[2]]
 revealPet()
 scheduleFrame()
 update()
}
get('reset').onclick=()=>{
 state=defaults.slice()
 outfit={}
 dyes={}
 look=0
 revealPet()
 tab=tick=motion.selectedIndex=0
 speed.value='1'
 playback(true)
 update()
}
get('expand').onclick=()=>document.fullscreenElement?document.exitFullscreen():get('terminal').requestFullscreen()
