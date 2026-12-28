// What a buddy does when nobody touches it: its own calm motion, a random move once in a while,
// and sleep after a minute. Saved pictures and scripts use the fixed loop in actionAt instead,
// because they have to repeat.
// 'gap' is the shortest and longest wait between moves in seconds. A move is a motion from the
// Animation list (0 is the pet's own) and sometimes a place in the Face tab.
const idleHabits={
 Curious:{gap:[7,14],moves:[{motion:1},{motion:0,face:2},{motion:0,face:5},{motion:2}]},
 Sleepy:{gap:[6,12],moves:[{motion:3},{motion:3},{motion:0,face:1},{motion:1}]},
 Chaotic:{gap:[3,7],moves:[{motion:1},{motion:2},{motion:2,face:9},{motion:0,face:8},{motion:1,face:3}]},
 Grumpy:{gap:[10,18],moves:[{motion:0,face:4},{motion:3},{motion:0,face:1},{motion:1}]},
 Affectionate:{gap:[7,14],moves:[{motion:2},{motion:0,face:6},{motion:1,face:3},{motion:0,face:3}]}
}
// About one idle move in five is the buddy's own special scene (see art/specials.js).
const dozeAfter=60000,idleMoveTime=2400,specialChance=.2
let lastTouch=Date.now(),idleMove=null,lastIdleMove=null,idleUntil=0,idleNext=0,idleTrait=''
function restIdle(now=Date.now()){
 const [least,most]=idleHabits[trait().name].gap
 idleTrait=trait().name
 idleMove=null
 idleNext=now+(least+Math.random()*(most-least))*1000
}
const idling=()=>motion.value==='Idle'&&!interaction
// Left alone for a minute, a buddy without a chosen animation falls asleep.
function dozing(){
 return playing&&idling()&&Date.now()-lastTouch>=dozeAfter
}
function specialMove(now=Date.now()){
 const special=specialOf(state[0])
 return special&&{motion:special.motion||0,special,from:now,message:special.line}
}
// The move playing right now, or null between moves. A paused buddy keeps what it was doing.
function idleNow(now=Date.now()){
 if(!idling()||stats.energy<20||dozing())return null
 if(!playing)return idleMove
 if(idleTrait!==trait().name||idleMove&&now>=idleUntil)restIdle(now)
 else if(!idleMove&&now>=idleNext){
   const special=specialMove(now)
   idleMove=special&&!lastIdleMove?.special&&Math.random()<specialChance?special:nextLine(idleHabits[idleTrait].moves,lastIdleMove)
   lastIdleMove=idleMove
   idleUntil=now+(idleMove.special?specialTime:idleMoveTime)
 }
 return idleMove
}
// Which motion plays right now: 0 is the pet's own, then Bounce, Dance and Sleep.
function currentAction(){
 if(interaction)return interaction.motion
 if(motion.value!=='Idle')return actionAt(tick)
 return stats.energy<20||dozing()?3:idleNow()?.motion??0
}
