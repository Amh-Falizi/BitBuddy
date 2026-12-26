const responses={
 Curious:['What comes next?','What went wrong?','Worth the wait?','Three wins! What next?','Saved! What shall we build next?','All green! What else works?','Ooh, which test broke?','You are back! What did you find?'],
 Sleepy:['Done. Nap time?','Oops... I am awake!','I had a whole nap.','Three wins before bed!','Committed. Pillow time?','Tests pass. Sweet dreams.','Tests failed... five more minutes?','Oh! I was napping too.'],
 Chaotic:['BOOM! Nailed it!','Plot twist! Try again.','That took forever!','Triple combo!','COMMITTED! No take-backs!','ALL GREEN! Party time!','Tests went KABOOM!','You are back! Chaos resumes!'],
 Grumpy:['Fine. That worked.','Called it.','Finally.','Three in a row. Decent.','Committed. About time.','Tests pass. Suspicious.','Tests failed. Naturally.','Oh. You again.'],
 Affectionate:['Proud of you <3','We can fix this <3','You were so patient!','Three cheers for you!','Lovely commit! <3','All passing! So proud <3','We will fix those tests <3','I missed you! <3']
}
// How many terminal columns a name takes. Emoji and East Asian characters take two.
function textWidth(text){
 return Array.from(text).reduce((sum,char)=>sum+(/\p{Mark}|\u200d|\ufe0f/u.test(char)?0:/[\u1100-\u115f\u2e80-\ua4cf\uac00-\ud7a3\uf900-\ufaff\ufe30-\ufe6f\uff00-\uff60\uffe0-\uffe6]|\p{Emoji_Presentation}/u.test(char)?2:1),0)
}
// Poses are the plain fallback for terminals that are too narrow or have no color.
function companionData(){
 const [body,face,hat,color]=state
 const messages=['Ready!'].concat(responses[personality.value])
 if(body===customBody){
   const compact=asciiRows(artwork.ascii).join('\n')
   return {poses:Array(9).fill(compact),messages,name:buddyName()||'Buddy',color:colors[color]}
 }
 const moods=[face,3,5,1,4,4,3,2,0]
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
// Mode 'reaction' is full size for the editor. Mode 'terminal' has the simpler face of the small buddy.
function signatureFrames(count=8,pose=currentPose(),mode='reaction'){
 const canvas=document.createElement('canvas')
 canvas.width=54
 canvas.height=42
 const context=canvas.getContext('2d',{willReadFrequently:true})
 return Array.from({length:count},(_,i)=>{
   const action=pose[0]===customBody&&count>1?1:0
   if(asciiMode)return {...asciiFrame(i,action,pose),ms:95,trim:mode==='terminal'&&pose[0]!==customBody}
   const paint=()=>{
     draw(canvas,pose,i,action,mode)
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
 })
}
function reactionLoop(index,mode){
 const override=loops[reactionKey(index)]||customLoop()
 if(override)return override
 // Success, commits and passing tests show off the pet's signature move.
 if([0,4,5].includes(index)&&state[0]>=firstNew)return signatureFrames(8,currentPose(),mode)
 return signatureFrames(1,currentPose([3,5,1,4,4,3,2,0][index]),mode)
}
// Crop every frame to the same bounds so motion stays aligned beside the speech bubble.
function promptFrames(loop){
 if(!asciiMode){
   const {frames,width,rows}=smallFrames(loop.map(frame=>({bytes:Uint8Array.from(atob(frame.art),char=>char.charCodeAt(0)),face:frame.face})))
   return {frames:frames.map(smallText),cells:frames,width,rows}
 }
 let left=25,right=-1,top=14,bottom=-1
 for(const frame of loop){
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
 const width=right-left+1,rows=bottom-top+1
 return {frames:loop.map(frame=>terminalText(frame,left,top,width,rows)),left,top,width,rows}
}
function promptTiming(loop){
 const duration=loop.reduce((sum,frame)=>sum+frame.ms,0)
 const scale=Math.min(1/Number(speed.value),800/duration)
 return loop.map(frame=>frame.ms*scale)
}
// The loop for each reaction, starting with the resting pose.
function promptLoops(){
 return Array.from({length:examples.length+1},(_,i)=>i===0?(customLoop()||signatureFrames(1,currentPose(),terminalMode())):reactionLoop(i-1,terminalMode()))
}
function promptTracks(encoded){
 const tracks=new Map()
 const definitions=[]
 const assignments=[]
 for(const [i,loop] of promptLoops().entries()){
   // Reactions that look the same share one copy.
   const look=JSON.stringify(loop)
   if(!tracks.has(look)){
     const {frames,width,rows}=promptFrames(loop)
     const variable='$track'+tracks.size
     tracks.set(look,variable)
     const delays=promptTiming(loop).map(ms=>ms.toFixed(3))
     definitions.push('    '+variable+' = @{',
       '        Width = '+width,'        Rows = '+rows,
       '        Delays = @('+delays.join(',')+')',
       '        Frames = @(',
       ...frames.map(frame=>"            [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String('"+encoded(frame)+"'))"),
       '        )','    }')
   }
   assignments.push('    $tracks['+i+'] = '+tracks.get(look))
 }
 return [...definitions,...assignments].join('\n')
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
 const strings=[name,...poses,...messages].map(encoded)
 return `{{terminal/companion.template.ps1}}`.replaceAll('\n','\r\n')
}
