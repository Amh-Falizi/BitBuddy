// Totals are kept in this order in saves, progress codes and the terminal.
const countKeys=['feed','pet','play','commits','passes','fixes','streak']
const badgeXP=20
const achievements=[
 {id:'snacks',name:'Snack time',detail:'Feed your buddy 10 times',key:'feed',goal:10},
 {id:'friends',name:'Best friends',detail:'Pet your buddy 25 times',key:'pet',goal:25},
 {id:'playmate',name:'Playmate',detail:'Play together 10 times',key:'play',goal:10},
 {id:'commit',name:'First commit',detail:'Make a git commit in the terminal',key:'commits',goal:1},
 {id:'commits',name:'Committed',detail:'Make 25 git commits',key:'commits',goal:25},
 {id:'green',name:'Green light',detail:'Pass your tests',key:'passes',goal:1},
 {id:'fixer',name:'Bug squasher',detail:'Get failing tests to pass 5 times',key:'fixes',goal:5},
 {id:'streak',name:'On a roll',detail:'Run 10 commands in a row without an error',key:'streak',goal:10},
 {id:'outfit',name:'Fully dressed',detail:'Save a buddy wearing something in every category',value:()=>slots.filter(category=>equipped(category)!==none).length,goal:6},
 {id:'artist',name:'Artist',detail:'Save a buddy you drew yourself',value:()=>state[0]===customBody?1:0,goal:1},
 {id:'animator',name:'Animator',detail:'Save a custom animation with 3 or more frames',value:()=>Math.max(0,...Object.values(loops).map(frames=>frames.length)),goal:3},
 {id:'level5',name:'Rising star',detail:'Reach level 5',value:levelOf,goal:5},
 {id:'level10',name:'Double digits',detail:'Reach level 10',value:levelOf,goal:10},
 {id:'level20',name:'Legend',detail:'Reach level 20',value:levelOf,goal:20}
]
const designBadges=['outfit','artist','animator']
function validCounts(value){
 return countKeys.map((_,i)=>Number.isSafeInteger(value?.[i])&&value[i]>=0?value[i]:0)
}
function validBadges(value){
 return achievements.map(entry=>entry.id).filter(id=>Array.isArray(value)&&value.includes(id))
}
function badgeProgress(entry,stats){
 return entry.key?validCounts(stats.counts)[countKeys.indexOf(entry.key)]:entry.value(stats)
}
// Level badges can follow from the XP of other badges, so repeat until nothing changes.
function awardBadges(stats,saving=false){
 const earned=[]
 let next={...stats,badges:validBadges(stats.badges)},again=true
 while(again){
   again=false
   for(const entry of achievements){
     if(next.badges.includes(entry.id)||designBadges.includes(entry.id)&&!saving)continue
     if(badgeProgress(entry,next)<entry.goal)continue
     next={...next,xp:next.xp+badgeXP,badges:[...next.badges,entry.id]}
     earned.push(entry.name)
     again=true
   }
 }
 return {stats:earned.length?next:stats,earned}
}
function badgeText(earned){
 return earned.length?(earned.length===1?'Achievement: ':'Achievements: ')+earned.join(', ')+'! +'+earned.length*badgeXP+' XP':''
}
function freshStats(){
 return {id:crypto.randomUUID(),energy:70,happiness:60,xp:0,updated:Date.now(),cared:0,imports:{},counts:Array(countKeys.length).fill(0),badges:[]}
}
function clampStat(value){
 return Math.max(0,Math.min(100,value))
}
function rested(stats){
 if(!stats)return freshStats()
 // Whole ten-minute intervals preserve partial rest across reloads.
 const periods=Math.floor((Date.now()-stats.updated)/600000)
 if(periods<=0)return stats
 return {...stats,energy:clampStat(stats.energy+periods*5),
   happiness:Math.max(Math.min(20,stats.happiness),stats.happiness-periods),updated:stats.updated+periods*600000}
}
function levelOf(stats){
 return Math.floor(stats.xp/100)+1
}
function moodOf(stats){
 if(stats.energy<20)return 'Exhausted'
 if(stats.energy<40)return 'Sleepy'
 if(stats.happiness<40)return 'Lonely'
 if(stats.happiness>=90&&stats.energy>=65)return 'Thrilled'
 if(stats.happiness>=75)return 'Happy'
 if(stats.energy>=85)return 'Playful'
 return 'Content'
}
const careActions={
 feed:{energy:25,happiness:4,xp:8,message:'Yum! A little more fuel.',motion:1,face:0},
 petBuddy:{energy:0,happiness:15,xp:5,message:'More of that, please! <3',motion:0,face:3},
 playBuddy:{energy:-20,happiness:20,xp:15,message:'Again, again!',motion:2,face:3}
}
let stats=freshStats()
let interaction=null,evolved=false,careTimeout,unsavedCare=false
function displayStats(feedback=''){
 for(const key of ['energy','happiness']){
   get(key).value=stats[key]
   get(key+'Value').textContent=stats[key]+'%'
 }
 get('level').textContent='Lv. '+levelOf(stats)
 get('xp').value=stats.xp%100
 get('xpValue').textContent=(stats.xp%100)+'/100 XP'
 get('xp').title=stats.xp+' total XP'
 get('mood').textContent=moodOf(stats)
 get('playBuddy').disabled=stats.energy<20
 get('careFeedback').textContent=feedback||(stats.energy<20?'Feed me to play again.':currentId?'Care saves automatically.':'Save your buddy to keep progress.')
}
function latestStats(){
 if(currentId&&!unsavedCare){
   const saved=JSON.parse(localStorage.getItem(currentId))
   if(saved?.stats?.id===stats.id)stats=saved.stats
 }
 return rested(stats)
}
function recordProgress(next,feedback){
 const oldLevel=levelOf(stats),oldStage=evolutionOf(stats)
 stats=next
 unsavedCare=true
 if(currentId){
   try{
     const saved=JSON.parse(localStorage.getItem(currentId))
     if(!saved||saved.stats&&saved.stats.id!==stats.id)throw Error('Missing buddy')
     saved.stats=stats
     localStorage.setItem(currentId,JSON.stringify(saved))
     unsavedCare=false
   }catch{
     feedback='Progress in memory only. Save a copy to keep it.'
   }
 }
 displayStats(feedback)
 evolved=state[0]!==customBody&&evolutionOf(stats)>oldStage
 if(evolved||tab===2&&oldLevel!==levelOf(stats))update()
}
// Show a face, a move and a line for a moment, or until endInteraction when ms is 0.
function showInteraction(next,note,ms=2400){
 clearTimeout(careTimeout)
 interaction=next
 restIdle()
 const effect=get('careEffect')
 effect.textContent=note
 effect.classList.remove('active')
 void effect.offsetWidth
 effect.classList.add('active')
 preview()
 if(ms)endInteraction(ms)
}
function endInteraction(ms){
 clearTimeout(careTimeout)
 careTimeout=setTimeout(()=>{
   interaction=null
   preview()
   displayStats(unsavedCare&&currentId?'Progress in memory only. Save a copy to keep it.':'')
 },ms)
}
function react(action,feedback,xp,levelUp){
 const reward=rewards.find(entry=>entry.level===levelOf(stats))
 const celebration=evolved&&levelUp?(look?'A new look is ready!':'I evolved! Look at me!'):reward?reward.name+' unlocked!':'Level '+levelOf(stats)+'! We did it!'
 showInteraction({...action,message:levelUp?celebration:feedback},levelUp?evolved?'Evolved!':'Level up!':xp?'+'+xp+' XP':'♥')
}
function care(key){
 const action=careActions[key]
 let before
 try{before=latestStats()}catch{before=rested(stats)}
 let next={...before}
 if(next.energy+action.energy<0){
   stats=before
   displayStats('Feed me to play again.')
   return
 }
 next.energy=clampStat(before.energy+action.energy)
 next.happiness=clampStat(before.happiness+action.happiness)
 const changed=next.energy!==before.energy||next.happiness!==before.happiness
 const xp=changed?action.xp:0
 next.xp+=xp
 if(changed){
   next.cared=Date.now()
   next.counts=validCounts(before.counts)
   next.counts[Object.keys(careActions).indexOf(key)]++
 }
 const award=awardBadges(next)
 next=award.stats
 const leveled=levelOf(next)>levelOf(before)
 const message=badgeText(award.earned)||(changed?action.message:key==='feed'?'I am full!':'Feeling loved! <3')
 const gains=[]
 if(next.energy!==before.energy)gains.push((action.energy>0?'+':'')+(next.energy-before.energy)+' energy')
 if(next.happiness!==before.happiness)gains.push('+'+(next.happiness-before.happiness)+' happiness')
 if(xp)gains.push('+'+xp+' XP')
 recordProgress(next,gains.join(' · ')||message)
 react(action,message,xp+award.earned.length*badgeXP,leveled)
}
for(const [id,action] of Object.entries(careActions)){
 get(id).onclick=()=>care(id)
 get(id).title=[action.energy?action.energy+' energy':'',action.happiness+' happiness',action.xp+' XP'].filter(Boolean).join(' · ')
}
get('fromTerminal').onclick=()=>{
 get('progressCode').value=''
 get('transferMessage').textContent=''
 get('transfer').showModal()
}
get('cancelTransfer').onclick=()=>get('transfer').close()
get('importProgress').onclick=()=>{
 const error=get('transferMessage')
 const fields=get('progressCode').value.replace(/\s/g,'').split(':')
 const [prefix,id,session]=fields
 const numbers=fields.slice(3).map(Number)
 const [count,xp,energy,happiness,updated,active]=numbers
 // BB7 codes hold changes from one session. BB8 codes hold the terminal's lasting totals.
 // BB9 adds achievement totals to BB8.
 const lasting=prefix==='BB8'||prefix==='BB9'
 const counts=prefix==='BB9'?numbers.slice(6):null
 if(fields.length!==({BB8:9,BB9:9+countKeys.length}[prefix]||7)||!lasting&&prefix!=='BB7'||!/^[a-f0-9]{32}$/.test(session)||
    !numbers.every(Number.isSafeInteger)||count<0||xp<0||xp>count*15||
    Math.abs(energy)>100||Math.abs(happiness)>100||
    lasting&&(energy<0||happiness<0||updated<=0||active<0)||counts?.some(value=>value<0||value>count)){
   error.textContent='Check that you copied the entire progress code.'
   return
 }
 let before
 try{before=latestStats()}catch{before=rested(stats)}
 if(before.id!==id){
   error.textContent='Open the buddy you exported, then try again.'
   return
 }
 const previous=before.imports[session]||{count:0,xp:0,energy:0,happiness:0}
 if(count<=previous.count||xp<previous.xp){
   error.textContent='No new progress in this code.'
   return
 }
 const gained=xp-previous.xp
 let next={...before,xp:before.xp+gained,imports:{...before.imports,[session]:{count,xp,energy,happiness,counts:counts||validCounts(previous.counts)}}}
 if(counts){
   const old=validCounts(previous.counts),streak=countKeys.indexOf('streak')
   next.counts=validCounts(before.counts).map((total,i)=>i===streak?Math.max(total,counts[i]):total+Math.max(0,counts[i]-old[i]))
 }
 if(!lasting){
   next.energy=clampStat(before.energy+energy-previous.energy)
   next.happiness=clampStat(before.happiness+happiness-previous.happiness)
 }else if(active>=(before.cared||0)){
   // The side used last decides energy and happiness, so rest is never counted twice.
   const now=Date.now()
   next=rested({...next,energy,happiness,updated:Math.min(now,updated),cared:Math.min(now,active)})
 }
 const award=awardBadges(next)
 next=award.stats
 recordProgress(next,'Imported +'+gained+' XP from your terminal.'+(award.earned.length?' '+badgeText(award.earned):''))
 get('transfer').close()
 react(careActions.petBuddy,badgeText(award.earned)||'Welcome back!',gained+award.earned.length*badgeXP,levelOf(next)>levelOf(before))
}
setInterval(()=>{
 if(Date.now()-stats.updated<600000)return
 stats=rested(stats)
 displayStats()
},30000)
