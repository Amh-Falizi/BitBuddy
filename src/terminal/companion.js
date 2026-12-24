const responses={
 Curious:['What comes next?','What went wrong?','Worth the wait?','Three wins! What next?','Saved! What shall we build next?','All green! What else works?','Ooh, which test broke?','You are back! What did you find?'],
 Sleepy:['Done. Nap time?','Oops... I am awake!','I had a whole nap.','Three wins before bed!','Committed. Pillow time?','Tests pass. Sweet dreams.','Tests failed... five more minutes?','Oh! I was napping too.'],
 Chaotic:['BOOM! Nailed it!','Plot twist! Try again.','That took forever!','Triple combo!','COMMITTED! No take-backs!','ALL GREEN! Party time!','Tests went KABOOM!','You are back! Chaos resumes!'],
 Grumpy:['Fine. That worked.','Called it.','Finally.','Three in a row. Decent.','Committed. About time.','Tests pass. Suspicious.','Tests failed. Naturally.','Oh. You again.'],
 Affectionate:['Proud of you <3','We can fix this <3','You were so patient!','Three cheers for you!','Lovely commit! <3','All passing! So proud <3','We will fix those tests <3','I missed you! <3']
}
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
function signatureFrames(count=8,pose=currentPose()){
 const canvas=document.createElement('canvas')
 canvas.width=54
 canvas.height=42
 const context=canvas.getContext('2d',{willReadFrequently:true})
 return Array.from({length:count},(_,i)=>{
   const action=pose[0]===customBody&&count>1?1:0
   if(asciiMode)return {...asciiFrame(i,action,pose),ms:95}
   draw(canvas,pose,i,action,'reaction')
   const bytes=context.getImageData(0,0,54,42).data
   return {art:btoa(String.fromCharCode(...bytes)),ms:95}
 })
}
function reactionLoop(index){
 const override=loops[reactionKey(index)]||customLoop()
 if(override)return override
 // Success, commits and passing tests show off the pet's signature move.
 if([0,4,5].includes(index)&&state[0]>=firstNew)return signatureFrames()
 return dressedPose([3,5,1,4,4,3,2,0][index])
}
function dressedPose(face){
 if(state[0]===customBody||lookOf(stats,look)>1||slots.some(category=>equipped(category)!==none)){
   return signatureFrames(1,currentPose(face))
 }
 return null
}
// Crop every frame to the same bounds so motion stays aligned above the prompt.
function promptFrames(loop,rgb){
 const canvas=document.createElement('canvas')
 canvas.width=54
 canvas.height=42
 const ctx=canvas.getContext('2d',{willReadFrequently:true})
 let left=54,right=-1,top=42,bottom=-1
 function include(x,y){
   left=Math.min(left,x)
   right=Math.max(right,x)
   top=Math.min(top,y)
   bottom=Math.max(bottom,y)
 }
 for(const frame of loop){
   if(asciiMode){
     frame.art.split('\n').forEach((line,y)=>{
       for(let x=0;x<line.length;x++)if(line[x]!==' ')include(x,y)
     })
   }else{
     renderPixels(canvas,frame.art)
     const pixels=ctx.getImageData(0,0,54,42).data
     for(let i=0;i<54*42;i++)if(pixels[4*i+3])include(i%54,Math.floor(i/54))
   }
 }
 if(right<0)include(0,0)
 const width=right-left+1,height=bottom-top+1
 const frames=loop.map(frame=>{
   if(asciiMode){
     return terminalText(frame,left,top,width,height)
   }
   renderPixels(canvas,frame.art)
   return encodeFrame(canvas,left,top,width,height)
     .replaceAll('~','\x1b').replaceAll('^','▀').replaceAll('_','▄').replaceAll('|','\r\n')
 })
 return {frames,width,rows:asciiMode?height:Math.ceil(height/2)}
}
function promptTiming(loop){
 const duration=loop.reduce((sum,frame)=>sum+frame.ms,0)
 const scale=Math.min(1/Number(speed.value),800/duration)
 return loop.map(frame=>frame.ms*scale)
}
// The loop for each reaction, starting with the resting pose. Null means the small built-in pose.
function promptLoops(){
 return Array.from({length:examples.length+1},(_,i)=>i===0?(customLoop()||dressedPose(state[1])):reactionLoop(i-1))
}
function promptTracks(encoded,rgb){
 const tracks=new Map()
 const definitions=[]
 const assignments=[]
 for(const [i,loop] of promptLoops().entries()){
   if(!loop)continue
   // Reactions that look the same share one copy.
   const look=JSON.stringify(loop)
   if(!tracks.has(look)){
     const {frames,width,rows}=promptFrames(loop,rgb)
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
