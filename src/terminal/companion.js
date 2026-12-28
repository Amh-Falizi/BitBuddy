// How many terminal columns a name takes. Emoji and East Asian characters take two.
function textWidth(text){
 return Array.from(text).reduce((sum,char)=>sum+(/\p{Mark}|\u200d|\ufe0f/u.test(char)?0:/[\u1100-\u115f\u2e80-\ua4cf\uac00-\ud7a3\uf900-\ufaff\ufe30-\ufe6f\uff00-\uff60\uffe0-\uffe6]|\p{Emoji_Presentation}/u.test(char)?2:1),0)
}
// Poses are the plain fallback for terminals that are too narrow or have no color.
// The face for each reaction, by its place in the Face tab.
const reactionFaces=[3,8,1,9,4,3,7,6]
function companionData(){
 const [body,face,hat,color]=state
 const messages=voiceLines()
 if(body===customBody){
   const compact=asciiRows(artwork.ascii).join('\n')
   return {poses:Array(9).fill(compact),messages,name:buddyName()||'Buddy',color:colors[color]}
 }
 const moods=[face,...reactionFaces]
 const hats=['','Y','W','><','o','^','n','T','~','x','*','W','^','U']
 const pixels=['▙   ▟','▐   ▌','▟   ▙','▛   ▜',' ▄█▄ ',' ▄█▄ ',
   '◥▄ ▄◤',' ▄█▄ ','●▀▀▀●','▄●▀●▄',' ▄█▄ ','◥   ◤','≈▀▀▀≈','▙   ▟','▛▀▀▀▜','≋▄ ▄≋','✿▄ ▄ ',' ▄█▄ ']
 const feet=['▀ ▀ /','▀ ▀','▄ ▄','▘ ▝','▀▄▀▄▀','▚ ▞',
   '◢▀ ▀◣','▀▀▀▀▀','▙ ▄ ▟',' ▀▀▀ ','∿∿∿∿∿','◥ ▾ ◤','▀▀▀▀◘','▀ ▀◢','▘ ▝','≋▀▀▀≋','▝▀▀▀▘','╰╮╰╮╰']
 const poses=moods.map(mood=>{
   const [head,expression]=faceLines(body,mood)
   if(asciiMode){
     const top=head.split('')
     if(hat)top.splice(3,1,hats[hat])
     return ' '+top.join('')+'\n'+expression
   }
   const small=addedPets[parts[0][body]]?.small
   const top=(small?.head||pixels[body]).split('')
   if(hat)top[2]=['','⚘','♛','✿','●','▲','▆','∩','◯','☠','✿','♛','▲','◠'][hat]
   const glyphs={o:'●',O:'◉',x:'×','*':'✦','^':'⌃',v:'▼','-':'━','_':'▄','.':'▪'}
   const compact=faceText(body,mood).replace(/[oOx*^v_.-]/g,c=>glyphs[c])
   return '  '+top.join('')+'\n▌'+compact+'▐\n  '+(small?.feet||feet[body])
 })
 return {poses,messages,name:buddyName()||'Buddy',color:colors[color]}
}
function reactionKey(index){
 return styleKey()+'Reaction'+index
}
// How the buddy moves for each reaction, one step at a time. A step is how far left and how far up it is.
// Every move ends back in place.
const hop=[[0,1],[0,1],[0,0],[0,0],[0,1],[0,1],[0,0],[0,0]]
const sway=[[1,0],[1,0],[0,0],[0,0],[1,0],[1,0],[0,0],[0,0]]
const shake=[[1,0],[0,0],[1,0],[0,0],[1,0],[0,0],[0,0],[0,0]]
const dance=[[1,0],[1,1],[1,0],[0,0],[0,1],[0,0],[1,0],[0,0]]
const nod=[[0,0],[0,0],[1,0],[1,0],[1,0],[0,0],[0,0],[0,0]]
const reactionMoves=[
 {name:'Bounce',steps:hop},{name:'Shake',steps:shake,still:true},{name:'Sleepy nod',steps:nod,still:true,faces:[0,1,1,0,0,1,1,1]},
 {name:'Dance',steps:dance},{name:'Happy bounce',steps:hop},{name:'Dance',steps:dance},{name:'Shake',steps:shake,still:true},
 {name:'Happy bounce',steps:hop}
]
function reactionMove(index){
 // Newer pets have a signature move of their own, so they only step from side to side with it.
 const signature=index===0&&species[state[0]-firstNew]?.[3]
 return signature?{name:signature,steps:sway}:reactionMoves[index]
}
// Mode 'reaction' is full size for the editor. Mode 'terminal' has the simpler face of the small buddy.
function reactionFrame(phase,pose,mode){
 if(asciiMode)return {...asciiFrame(phase,0,pose),ms:95,trim:mode==='terminal'&&pose[0]!==customBody}
 const canvas=document.createElement('canvas')
 canvas.width=54
 canvas.height=42
 const context=canvas.getContext('2d',{willReadFrequently:true})
 const paint=()=>{
   draw(canvas,pose,phase,0,mode)
   return context.getImageData(0,0,54,42).data
 }
 if(mode!=='terminal')return {art:btoa(String.fromCharCode(...paint())),ms:95}
 const whole=paint()
 faceParts=[]
 const bytes=paint(),parts=faceParts
 faceParts=null
 // Glasses and other items on top hide the parts under them.
 const face=parts.filter(part=>part.rows.some((row,y)=>row.some((color,x)=>{
   const at=((part.top+2*y)*54+part.left+x)*4
   return color&&hexColor(longHex(color)).every((value,k)=>value===whole[at+k])
 })))
 return {art:btoa(String.fromCharCode(...bytes)),face,ms:95}
}
// Reactions often share pictures, so each one is drawn once and kept in 'drawn'.
function reactionLoop(index,mode,drawn=new Map()){
 const override=loops[reactionKey(index)]||customLoop()
 if(override)return override
 const {steps,still,faces}=reactionMove(index)
 const own=[0,4,5].includes(index)&&state[0]>=firstNew
 return steps.map((move,i)=>{
   const pose=own?currentPose():currentPose(faces?.[i]??reactionFaces[index])
   const phase=still?0:(i+1)%8,key=JSON.stringify([pose,phase])
   if(!drawn.has(key))drawn.set(key,reactionFrame(phase,pose,mode))
   return {...drawn.get(key),move}
 })
}
// The same loop as plain frames for the studio, with the movement drawn in.
function editableLoop(index){
 return reactionLoop(index,'reaction').map(({move,...frame})=>{
   if(!move||!move[0]&&!move[1])return frame
   const [left,up]=move
   if(asciiMode){
     const tints={}
     for(const [at,color] of Object.entries(frame.tints||{})){
       const x=at%25-left,y=Math.floor(at/25)-up
       if(x>=0&&y>=0)tints[y*25+x]=color
     }
     const rows=fixedText(frame.art).split('\n').slice(up).map(row=>row.slice(left).padEnd(25))
     return {...frame,tints,art:fixedText(rows.join('\n'))}
   }
   const from=Uint8Array.from(atob(frame.art),char=>char.charCodeAt(0)),to=new Uint8Array(from.length)
   for(let y=2*up;y<42;y++)to.set(from.subarray((y*54+left)*4,(y+1)*54*4),(y-2*up)*54*4)
   return {...frame,art:btoa(String.fromCharCode(...to))}
 })
}
// Crop every frame to the same bounds so motion stays aligned beside the speech bubble.
function promptFrames(loop){
 // The small face is kept apart from the art, so both decide whether two frames are the same.
 const looks=loop.map(({art,face,tints})=>JSON.stringify([art,face,tints]))
 const unique=loop.filter((_,i)=>looks.indexOf(looks[i])===i)
 const place=looks.map(look=>unique.indexOf(loop[looks.indexOf(look)]))
 let left=0,top=0,width,rows,cells,texts
 if(!asciiMode){
   const small=smallFrames(unique.map(frame=>({bytes:Uint8Array.from(atob(frame.art),char=>char.charCodeAt(0)),face:frame.face})))
   width=small.width
   rows=small.rows
   cells=small.frames
 }else{
   let right=-1,bottom=-1
   left=25
   top=14
   for(const frame of unique){
     frame.art.split('\n').forEach((line,y)=>{
       for(let x=0;x<line.length;x++)if(line[x]!==' '){
         left=Math.min(left,x);right=Math.max(right,x)
         top=Math.min(top,y);bottom=Math.max(bottom,y)
       }
     })
   }
   if(right<0)left=right=top=bottom=0
   // Letters cannot shrink, so tall decorations on built-in buddies lose their top.
   if(terminalSize==='small'&&loop.every(frame=>frame.trim))top=Math.max(top,bottom+1-smallLimit())
   width=right-left+1
   rows=bottom-top+1
   texts=unique.map(frame=>terminalText(frame,left,top,width,rows))
 }
 // Move the finished picture instead of the drawing, so a buddy keeps its size while it moves.
 // Bigger buddies move further, as long as they still fit in a normal window.
 const reach=asciiMode?1:terminalSizes.indexOf(terminalSize)+1
 const moves=loop.map(({move=[0,0]})=>[Math.min(move[0]*reach,54-width),Math.min(move[1]*reach,Math.max(0,21-rows))])
 const side=Math.max(...moves.map(move=>move[0])),lift=Math.max(...moves.map(move=>move[1]))
 const track={width:width+side,rows:rows+lift,side,lift,moves,crop:{left,top,width,rows}}
 if(cells){
   // The preview shows moved cells. The terminal moves the text by itself.
   const empty=count=>Array(count).fill({bits:0,front:null,back:null})
   track.cells=moves.map(([x,y],i)=>[...Array.from({length:lift-y},()=>empty(width+side)),
     ...cells[place[i]].map(line=>[...empty(side-x),...line,...empty(x)]),...Array.from({length:y},()=>empty(width+side))])
   texts=cells.map(smallText)
 }
 track.frames=place.map(i=>texts[i])
 return track
}
function promptTiming(loop){
 const duration=loop.reduce((sum,frame)=>sum+frame.ms,0)
 const scale=Math.min(1/Number(speed.value),800/duration)
 return loop.map(frame=>frame.ms*scale)
}
// The loop for each reaction, starting with the resting pose.
function promptLoops(){
 const mode=terminalMode(),drawn=new Map()
 return Array.from({length:examples.length+1},(_,i)=>i===0?(customLoop()||[reactionFrame(0,currentPose(),mode)]):reactionLoop(i-1,mode,drawn))
}
function promptTracks(encoded){
 const tracks=new Map()
 const pictures=[]
 const definitions=[]
 const assignments=[]
 for(const [i,loop] of promptLoops().entries()){
   // Reactions that look the same share one copy.
   const look=JSON.stringify(loop)
   if(!tracks.has(look)){
     const {frames,width,rows,side,lift,moves}=promptFrames(loop)
     const variable='$track'+tracks.size
     tracks.set(look,variable)
     const delays=promptTiming(loop).map(ms=>ms.toFixed(3))
     definitions.push('    '+variable+' = @{',
       '        Width = '+width,'        Rows = '+rows,'        Side = '+side,'        Lift = '+lift,
       '        Left = @('+moves.map(move=>move[0]).join(',')+')','        Up = @('+moves.map(move=>move[1]).join(',')+')',
       '        Delays = @('+delays.join(',')+')',
       '        Frames = @('+frames.map(frame=>{
         if(!pictures.includes(frame))pictures.push(frame)
         return '$pictures['+pictures.indexOf(frame)+']'
       }).join(', ')+')','    }')
   }
   assignments.push('    $tracks['+i+'] = '+tracks.get(look))
 }
 // Each picture is stored once, however often it is shown.
 return ['    $pictures = @(',...pictures.map(frame=>"        [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String('"+encoded(frame)+"'))"),'    )',
   ...definitions,...assignments].join('\n')
}
// Where each reaction's lines start once all lists are joined.
function lineStarts(lists){
 return lists.map((_,i)=>lists.slice(0,i).flat().length)
}
function companionScript(){
 const {poses,messages,name,color}=companionData()
 const progress=rested(stats)
 const progressId=progress.id.replace(/[^a-f0-9-]/g,'')
 const encoded=text=>btoa(String.fromCharCode(...new TextEncoder().encode(text)))
 const imported=Object.entries(progress.imports||{}).filter(([key])=>/^[a-f0-9]{32}$/.test(key))
   .map(([key,entry])=>"'"+key+"' = "+Number(entry.xp)).join('; ')
 const importedCounts=Object.entries(progress.imports||{}).filter(([key])=>/^[a-f0-9]{32}$/.test(key))
   .map(([key,entry])=>"'"+key+"' = @("+validCounts(entry.counts).join(',')+')').join('; ')
 const terminalBadges=achievements.filter(entry=>entry.key)
   .map(entry=>"@{ Name = '"+entry.name+"'; Key = "+countKeys.indexOf(entry.key)+'; Goal = '+entry.goal+'; Earned = $'+validBadges(progress.badges).includes(entry.id)+' }').join(',\n            ')
 const rgb=color.slice(1).match(/../g).map(hex=>parseInt(hex,16)).join(';')
 // Encode display strings as data, including names with quotes and PowerShell metacharacters.
 const strings=[name,...poses,...messages.flat()].map(encoded)
 return `{{terminal/companion.template.ps1}}`.replaceAll('\n','\r\n')
}
