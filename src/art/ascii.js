const tabs=[...document.querySelectorAll('nav button')]
let asciiMode=false
const nickname=get('nickname'),personality=get('personality')
const traits=[
 {name:'Curious',idle:[0,0,0,0,1,0],lines:['What does that do?','Can I press it?','Ooh, a clue!','What is behind that window?','Why is it called a cursor?','I found a pixel!','What are you making?','Do keys have feelings?','Is this the inside of a computer?','Tell me a fact!']},
 {name:'Sleepy',idle:[0,0,3,3,3,3],lines:['Five more minutes...','Zzz...','Dreaming of snacks.','So warm in here.','Yawn. Carry on.','Is it bedtime yet?','I am only resting my eyes.','Shh. Quiet typing, please.','Counting sheep. Lost count.','This is a good spot.']},
 {name:'Chaotic',idle:[2,1,0,1,2,1],lines:['Wheeee!','I have a plan. Maybe.','Do it again!','What does THIS button do?','I bit a semicolon!','Race you to the corner!','I hid something. Good luck!','Louder! Faster! Sparklier!','Gravity is a suggestion!','I renamed myself twice today!']},
 {name:'Grumpy',idle:[0,0,0,3,0,0],lines:['Hmph.','Too many tabs.','Fine. I like it.','Stop staring.','Is it over yet?','I was here first.','That color again?','Back in my day, we had 16 colors.','No, I am not smiling.','You may pet me. Once.']},
 {name:'Affectionate',idle:[0,2,0,0,2,0],lines:['Hi, favorite human!','Proud of you <3','Have a tiny hug.','You look nice today!','I am glad you are here.','Did you eat something yet?','We make a good team.','You are my favorite tab.','Take your time. I will wait.','Sending you a warm thought <3']}
]
for(const trait of traits)personality.add(new Option(trait.name,trait.name))
function trait(){
 return traits[personality.selectedIndex]
}
function actionAt(frame){
 return motion.selectedIndex || trait().idle[Math.floor(frame/8)]
}
function buddyName(){
 return nickname.value.replace(/[\u0000-\u001f\u007f-\u009f]/g,'').trim()
}
personality.onchange=()=>{tick=0;preview()}
nickname.oninput=()=>{nickname.setCustomValidity('');preview()}
// Heads are seven characters wide.
const asciiHeads=['/\\___/\\','(\\___/)','(o)_(o)','o.___.o',' .---. ',' .---. ']
// Seven columns keep the face aligned with ears, hats and moving limbs.
const asciiFaces={
 Cat:         ['=o w o=','=- w -=','=O . o=','=^ W ^=','=B-w-B=','=O O O='],
 Bunny:       ['.o Y o.','.- Y -.','.o ? O.','.^ U ^.','.B-Y-B.','.O 0 O.'],
 Frog:        ['o \\_/ o','- ___ -','o ._? O','^ \\U/ ^','B-===-B','O (o) O'],
 Bear:        ['o (T) o','- (T) -','o (t) O','^ (W) ^','B-(T)-B','O (Q) O'],
 Ghost:       ['0 ~w~ 0','- ~.~ -','0 ~?~ o','^ ~U~ ^','B-~-~-B','0 ~O~ 0'],
 Penguin:     ['o <v> o','- <=> -','o <.> O','^ <V> ^','B-<v>-B','O <O> O'],
 Dragon:      ['o . . o','- . . -','o . . O','^ . . ^','B-.-.-B','O . . O'],
 Slime:       ['.  u  .','_  .  _','.  ?  o','^ ~V~ ^','b--~--d','o  O  o'],
 Robot:       ['+ [_] +','_ [=] _','+ [?] 0','X [V] X','H-[=]-H','0 [!] 0'],
 Mushroom:    [' * u * ',' : - : ',' . ? * ',' ^ U ^ ',' b-~-d ',' * o * '],
 Octopus:     ['o (o) o','- (.) -','o (>) O','^ (@) ^','B-(o)-B','O (@) O'],
 Bat:         ['x v-v x','- v-v -','x v.? X','^ V-V ^','B-v-v-B','X vOv X'],
 'Coffee Cup':[' o w o ',' - u - ',' O . o ',' ^ v ^ ',' B-B-B ',' O o O '],
 Fox:         ['>^ v ^<','>- v -<','>o v O<','>^ V ^<','>B-v-B<','>O V O<'],
 Dog:         ['o :P  o','- :3  -','o :?  O','^ :D  ^','B-:P--B','O :O  O'],
 Axolotl:     ['.\\___/.','-.___.-','.\\__? O','^\\_U_/^','B-___-B','O\\_o_/O'],
 Cactus:      ['+ {w} +','- {w} -','+ {?} O','^ {W} ^','B-{w}-B','O {o} O'],
 Jellyfish:   ['*  v  *','~  .  ~','*  ?  o','^  u  ^','B--v--B','*  O  *']
}
// Make the in love, crying, dizzy and starry faces from a pet's own happy, sleepy and joyful ones.
function withNewFaces(faces){
 const joyful=[...faces[3]].map((char,i)=>/[\^X]/.test(char)?i:-1).filter(i=>i>=0)
 const eyes=(text,eye)=>[...text].map((char,i)=>i===joyful[0]||i===joyful[joyful.length-1]?eye:char).join('')
 return [...faces,'<3'+faces[0].slice(2,5)+'<3',eyes(faces[1],'T'),eyes(faces[1],'@'),eyes(faces[3],'*')]
}
for(const pet of Object.keys(asciiFaces))asciiFaces[pet]=withNewFaces(asciiFaces[pet])
function faceText(body,face){
 return asciiFaces[parts[0][body]][face]
}
function faceLines(body,face){
 const pet=parts[0][body]
 const text=faceText(body,face)
 // Frog eyes sit on top of the head.
 if(pet==='Frog'&&face===6)return ['(<3_<3)','( '+asciiFaces.Frog[0].slice(1,6)+' )']
 if(pet==='Frog')return ['('+text[0]+')_('+text[6]+')','( '+text.slice(1,6)+' )']
 const borders={Robot:['[',']'],'Coffee Cup':['|','|D'],Cactus:['|','|']}
 const [left,right]=borders[pet]||['(',')']
 return [asciiHeads[body],left+text+right]
}
const newHeads=['V\\___/V',' .~~~. ','[==o==]','/o.o.o\\',' .ooo. ','/\\___/\\','(=====)','/\\___/\\','u.___.u','}.___.{',' .^.^. ',' .---. ']
asciiHeads.push(...newHeads)
function drawAsciiPet(pet,put,base,center,frame,mood,sleeping){
 const phase=frame%8
 const up=phase<4
 function line(row,text){
   put(base+row,center-Math.floor(text.length/2),text)
 }
 function sides(row,left,right){
   put(base+row,center-4-left.length,left)
   put(base+row,center+5,right)
 }
 switch(pet){
   case 'Dragon':
     line(-1,['\\v___v/','\\ ___ /','\\  _/ /','\\v U v/','\\ --- /','\\  O  /','\\v___v/','\\ .-. /','\\ ~~~ /','\\v U v/'][mood])
     sides(-1,up?'/^/':'_/^',up?'\\^\\':'^\\_')
     line(0,'/v/| = |\\v\\')
     line(1,'~(_/___\\_)')
     if(breathesFire(frame,mood,sleeping)){
       const puff=['','','~*','~~*','~~{**}','~~{***}','~~{*}','~*'][phase]
       put(base-1,center+3,puff.padEnd(7))
     }
     break
   case 'Slime':
     line(-1,up?'/       \\':'/         \\')
     line(0,up?'(_________)':'(___________)')
     if(!up)line(-2,'( '+asciiFaces.Slime[mood]+' )')
     break
   case 'Robot':
     line(-1,'-['+'='.repeat(phase%4+1).padEnd(5,' ')+']-')
     line(0,' [_] [_] ')
     sides(-3,up?'*':'o',up?'*':'o')
     break
   case 'Mushroom':
     line(-3,'/o. o .o\\')
     line(-1,'|     |')
     line(0,'(_____)')
     sides(-3-phase%3,'.','*')
     break
   case 'Octopus':
     line(-1,'/| | | |\\')
     line(0,up?'~)~(~)~(~':'~(~)~(~)~')
     break
   case 'Bat':
     sides(-2,up?'/^^\\':'\\__/',up?'/^^\\':'\\__/')
     line(-1,'\\ v v /')
     line(0,'U U')
     break
   case 'Coffee Cup':
     line(-1,'\\_____/')
     line(0,'(_________)')
     sides(-4,up?'(' :')',up?')':'(')
     sides(-5,up?')':'(',up?'(':')')
     break
   case 'Fox':
     line(-1,'\\  V  /')
     line(0,'(_|_|_)')
     sides(up?-1:0,'',up?' /^)':'__/>')
     break
   case 'Dog':
     sides(up?-3:-2,up?'/':'U',up?'\\':'U')
     line(-1,'/| v |\\')
     line(0,'(")___(")')
     break
   case 'Axolotl':
     sides(-2,up?'>=':'}~',up?'=>':'~{')
     line(-1,'\\     /')
     line(0,'(")~(")')
     break
   case 'Cactus':
     sides(-2,'U=','=U')
     sides(-3,up?'*':'{*}','')
     line(-1,'[=======]')
     line(0,'\\_____/')
     break
   default:
     addedPets[pet].ascii.draw({line,sides,put,base,center,phase,up,mood,sleeping})
     break
   case 'Jellyfish':
     line(-1,up?'(_(_)_(_)_)':'(_(_)_)')
     line(0,up?') ( ) ( )':'( ) ( ) (')
     line(1,up?'( ) ( ) (':') ( ) ( )')
     break
 }
}
function asciiFrame(frame,action=actionAt(frame),buddy=currentPose(),items=outfit,palette=dyes,art=artwork){
 const [body,face,hat,,stage=1]=buddy
 const phase=frame%8
 const sleeping=action===3
 const dancing=action===2
 const drift=body===customBody&&phase>=4?1:0
 const lift=action===1?[0,1,2,3,3,2,1,0][phase]:dancing?phase%2:drift
 const center=12+(dancing?(phase<4?-1:1):0)
 const base=10-lift
 const ownRows=body===customBody?asciiRows(art.ascii):null
 const ownTop=ownRows?positionOnGrid(base-2,ownRows.length,14):0
 const rows=Array(14).fill(' '.repeat(25))
 function put(row,col,text){
   rows[row]=rows[row].slice(0,col)+text+rows[row].slice(col+text.length)
 }
 const tints={}
 function wear(entry,row,col,text){
   if(entry===none||row<0||row>=14)return
   for(let i=0;i<text.length;i++){
     const x=col+i
     if(x<0||x>=25||text[i]===' ')continue
     put(row,x,text[i])
     tints[row*25+x]=dye(entry,palette,buddy)
   }
 }
 // Decorations go beside whatever is already on the row, in cells that are still empty.
 function evolve(){
   function fill(row,col,text,color){
     for(let i=0;i<text.length;i++){
       const x=col+i
       if(text[i]===' '||x<0||x>=25||rows[row][x]!==' ')continue
       put(row,x,text[i])
       if(color)tints[row*25+x]=color
     }
   }
   for(const {row,text,left,right,color} of evolutionLines(parts[0][body],stage,colors[buddy[3]])){
     const y=base+row
     if(y<0||y>=14||row<=-4&&hat)continue
     if(text)fill(y,center-Math.floor(text.length/2),text,color)
     else{
       // Rows above the head have no body to sit beside.
       const used=rows[y].search(/\S/),end=rows[y].trimEnd().length
       const start=Math.min(center-4,used<0?25:used),stop=Math.max(center+5,end)
       fill(y,start-left.length,left,color)
       fill(y,stop,right,color)
     }
   }
 }
 function dress(){
   const head=equipped('Headwear',hat,items)
   if(head.name==='Headphones'){
     wear(head,base-4,center-4,head.text[0])
     wear(head,base-2,center-5,'[')
     wear(head,base-2,center+5,']')
   }else{
     head.text.forEach((line,i)=>{
       const gap=head.name==='Halo'?1:0
       const top=ownRows?ownTop:base-3
       wear(head,Math.max(0,top-head.text.length-gap)+i,center-Math.floor(line.length/2),line)
     })
   }
   const back=equipped('Back',hat,items)
   back.text.forEach((line,i)=>{
     const row=base-1+i
     wear(back,row,center-line.length-4,line)
     if(back.name!=='Backpack'){
       const mirrored=[...line].reverse().map(ch=>ch==='/'?'\\':ch===')'?'(':ch).join('')
       wear(back,row,center+5,mirrored)
     }
   })
   const glasses=equipped('Eyewear',hat,items)
   const eyeRow=body===2?base-3:base-2
   const eyeGap=[2,9,12,13].includes(body)?2:addedPets[parts[0][body]]?.ascii.eyeGap??3
   if(glasses.name==='Monocle')wear(glasses,eyeRow,center+eyeGap-1,'(o):')
   else if(glasses.name==='Eye patch')wear(glasses,eyeRow,center-eyeGap-1,'[x]/')
   else if(glasses!==none){
     const lens={'Round glasses':'(o)','Star shades':'<*>'}[glasses.name]||'[#]'
     wear(glasses,eyeRow,center-eyeGap-1,lens)
     wear(glasses,eyeRow,center+eyeGap-1,lens)
     wear(glasses,eyeRow,center,'-')
   }
   const neck=equipped('Neckwear',hat,items)
   if(neck!==none)wear(neck,base-1,center-2,neck.text[0])
   const item=equipped('Handheld',hat,items)
   item.text.forEach((line,i)=>wear(item,base+1-item.text.length+i,center-11,line))
   const effect=equipped('Effects',hat,items)
   if(effect!==none){
     for(const side of [-1,1]){
       const t=(phase+(side>0?4:0))%8
       const step=effect.name==='Snowflakes'?t:7-t
       wear(effect,base-7+Math.floor(step/2),center+side*9-1,effect.text[0])
       if(effect.name==='Glowing aura'){
         wear(effect,base+2,center+side*5-1,'~*~')
         wear(effect,base-2,center+side*8,'*')
       }
     }
   }
   return {art:rows.join('\n'),tints}
 }
 if(ownRows){
   const left=positionOnGrid(center,ownRows[0].length,25)
   ownRows.forEach((line,i)=>put(ownTop+i,left,line))
   return dress()
 }
 const blink=frame%24===20
 const mood=sleeping||blink?1:face
 const [head,features]=faceLines(body,mood)
 put(base-3,center-3,head)
 put(base-2,center-4,features)
 if(body>=firstNew){
   drawAsciiPet(parts[0][body],put,base,center,frame,mood,sleeping)
   if(stage>1)evolve()
   if(sleeping)put(base-4,center+7,'zZ')
   return dress()
 }
 const arms=[' /|   |\\ ',' /| : |\\ ',' /|___|\\ ',' /| o |\\ ',' /     \\ ',' /| V |\\ ']
 const feet=['(_|___|_)','(")___(")','_/\\___/\\_','(o)___(o)',' ~^~^~^~ ',' /_/ \\_\\ ']
 const wave=dancing||(!sleeping&&phase>=6)
 let torso=arms[body]
 if(wave)torso=phase<4?' \\'+torso.slice(2):torso.slice(0,7)+'/ '
 put(base-1,center-4,torso)
 put(base,center-4,feet[body])
 if(body===0)put(base-1,center+4,phase<4?'__/)':'_,-~')
 if(stage>1)evolve()
 if(sleeping)put(base-4-Math.floor(frame%12/4),center+5,'zZ')
 else if(stage===1)put(base-3,center+(phase<4?6:-6),phase%4<2?'+':'*')
 return dress()
}
// Use the same runs of colored text for the preview and terminal.
function asciiRuns(frame,visit,left=0,top=0,width=25,height=14,baseColor=colors[state[3]]){
 const rows=fixedText(frame.art).split('\n')
 for(let y=top;y<top+height;y++){
   let color='',text=''
   for(let x=left;x<left+width;x++){
     const tint=frame.tints?.[y*25+x]||baseColor
     if(tint!==color&&text){
       visit(text,color)
       text=''
     }
     color=tint
     text+=rows[y][x]
   }
   visit(text+(y+1<top+height?'\n':''),color)
 }
}
function showAscii(element,frame,baseColor){
 const fragment=document.createDocumentFragment()
 asciiRuns(frame,(text,color)=>{
   const span=document.createElement('span')
   span.style.color=color
   span.textContent=text
   fragment.append(span)
 },0,0,25,14,baseColor)
 element.replaceChildren(fragment)
}
function terminalText(frame,left,top,width,height){
 let previous='',output=''
 asciiRuns(frame,(text,color)=>{
   if(color!==previous){
     const rgb=color.slice(1).match(/../g).map(hex=>parseInt(hex,16)).join(';')
     output+='\x1b[38;2;'+rgb+'m'
     previous=color
   }
   output+=text
 },left,top,width,height)
 return output.replaceAll('\n','\r\n')+'\x1b[0m'
}
