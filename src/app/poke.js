// Clicking the buddy makes it react, quick clicks make it dizzy and holding pets it.
// None of this gives XP. That is what Feed, Pet and Play are for.
const pokeLines={
 Curious:{poke:['Boop! What was that?','Is that your cursor?','Do it again, for science!','What does this button do? Oh, me.'],pet:'Ooh, what is this feeling?',dizzy:'Why is the room spinning?',wake:'Huh? What did I miss?'},
 Sleepy:{poke:['Mmh? Five more minutes.','I felt that. Barely.','Poke me later.','Yawn. Hello, you.'],pet:'So cozy... zzz...',dizzy:'Too much. Need a nap.',wake:'I was only resting my eyes!'},
 Chaotic:{poke:['Hehe! Poke me harder!','Boing!','You poked, I bite!','Again! Again! Again!'],pet:'I am a purring tornado!',dizzy:'Wheee! Now with three of you!',wake:'I AM AWAKE! What broke?'},
 Grumpy:{poke:['Stop poking me.','Do I poke you?','That tickles. I hate it.','Hands off the pixels.'],pet:'Fine. Do not stop.',dizzy:'Look what you did.',wake:'Who dares wake me?'},
 Affectionate:{poke:['Hi! I missed you!','A boop for me?','You found me! <3','Boop you right back!'],pet:'This is my favorite place <3',dizzy:'Dizzy, but still love you!',wake:'Oh! You came back!'}
}
// Faces are places in the Face tab, and motions are places in the Animation list.
const pokeMoves=[
 {face:3,motion:1,shift:'hop'},
 {face:3,motion:2,shift:'wiggle'},
 {face:5,motion:1,shift:'jump'},
 {face:9,motion:2,shift:'hop'},
 {special:true}
]
const lovingMove={face:6,motion:1,shift:'wiggle'}
// How the whole picture moves, as steps of left and up in hundredths of its size.
const pokeShifts={
 hop:[[0,0],[0,5],[0,0],[0,3],[0,0]],
 jump:[[0,0],[0,9],[0,9],[0,0]],
 wiggle:[[0,0],[-3,0],[3,0],[-3,0],[3,0],[0,0]],
 dizzy:[[0,0],[-3,1],[0,2],[3,1],[0,0],[-3,1],[0,2],[3,1],[0,0]],
 pet:[[0,0],[0,-1],[1,-1],[0,-1],[-1,-1],[0,0]]
}
const holdFor=450
let wasAsleep=false,pokes=[],lastPoke=null,lastPokeLine='',holdTimer,petting=false,held=false
for(const type of ['pointerdown','keydown'])document.addEventListener(type,()=>{
 wasAsleep=currentAction()===3
 lastTouch=Date.now()
},true)
function shiftBuddy(name,loop){
 const art=asciiMode?get('ascii'):get('pet')
 for(const old of art.getAnimations?.()||[])old.cancel()
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return
 const steps=pokeShifts[name].map(([x,y])=>({transform:'translate('+x+'%,'+-y+'%)'}))
 art.animate?.(steps,{duration:steps.length*110,easing:'ease-in-out',iterations:loop?Infinity:1})
}
function poke(){
 const lines=pokeLines[trait().name],now=Date.now()
 pokes=[...pokes.filter(time=>now-time<2000),now]
 if(pokes.length>=5){
   pokes=[]
   showInteraction({face:8,motion:0,message:lines.dizzy,dizzy:true},'@ * @',3000)
   shiftBuddy('dizzy')
   return
 }
 // Let the dizziness pass first.
 if(interaction?.dizzy)return
 if(wasAsleep){
   wasAsleep=false
   showInteraction({face:5,motion:1,message:lines.wake},'!')
   shiftBuddy('jump')
   return
 }
 const moves=pokeMoves.filter(move=>!move.special||playing&&specialOf(state[0]))
 if(trait().name==='Affectionate')moves.push(lovingMove,lovingMove)
 lastPoke=nextLine(moves,lastPoke)
 if(lastPoke.special){
   showInteraction(specialMove(),'',specialTime)
   return
 }
 lastPokeLine=nextLine(lines.poke,lastPokeLine)
 showInteraction({...lastPoke,message:lastPokeLine},'')
 shiftBuddy(lastPoke.shift)
}
function startPetting(){
 petting=held=true
 pokes=[]
 showInteraction({face:6,motion:0,message:pokeLines[trait().name].pet},'♥',0)
 shiftBuddy('pet',true)
}
function stopPetting(){
 clearTimeout(holdTimer)
 if(!petting)return
 petting=false
 for(const art of [get('pet'),get('ascii')])for(const old of art.getAnimations?.()||[])old.cancel()
 endInteraction(1200)
}
const pokeButton=get('poke')
pokeButton.addEventListener('pointerdown',event=>{
 held=false
 if(event.button)return
 clearTimeout(holdTimer)
 holdTimer=setTimeout(startPetting,holdFor)
})
for(const type of ['pointerup','pointercancel','pointerleave'])pokeButton.addEventListener(type,stopPetting)
// Letting go after a long press also counts as a click, and phones open a menu for it.
pokeButton.onclick=()=>{
 if(!held)poke()
 held=false
}
pokeButton.addEventListener('contextmenu',event=>{if(petting||event.pointerType==='touch')event.preventDefault()})
