// Pictures: one shared painter feeds the preview, the PNG and the GIF.
const picture=get('picture')
let pictureGif=false,pictureTick=0,pictureTimer,pictureJob=0
function pictureFrame(index){
 const loop=customLoop()
 const frame=loop?.[index]
 const action=motion.value==='Idle'&&stats.energy<20?3:actionAt(index)
 const canvas=document.createElement('canvas')
 canvas.width=54
 canvas.height=42
 const ms=(frame?.ms||145)/Number(speed.value)
 if(asciiMode)return {text:frame||asciiFrame(index,action),ms}
 if(frame)renderPixels(canvas,frame.art)
 else draw(canvas,currentPose(),index,action)
 return {canvas,ms}
}
function paintPicture(canvas,scale,back,frame){
 canvas.width=54*scale
 canvas.height=42*scale
 const ctx=canvas.getContext('2d',{willReadFrequently:true})
 if(back){
   ctx.fillStyle=back
   ctx.fillRect(0,0,canvas.width,canvas.height)
 }
 if(frame.canvas){
   ctx.imageSmoothingEnabled=false
   ctx.drawImage(frame.canvas,0,0,canvas.width,canvas.height)
   return ctx
 }
 // Place each character on a fixed grid so columns line up in any monospace font.
 const cell=canvas.height/14,size=cell*.95
 ctx.font='bold '+size+'px Consolas,"Courier New",monospace'
 ctx.textAlign='center'
 ctx.textBaseline='middle'
 const step=ctx.measureText('0').width
 const left=(canvas.width-25*step)/2
 fixedText(frame.text.art).split('\n').forEach((row,y)=>[...row].forEach((letter,x)=>{
   if(letter===' ')return
   ctx.fillStyle=frame.text.tints?.[y*25+x]||colors[state[3]]
   ctx.fillText(letter,left+(x+.5)*step,(y+.5)*cell)
 }))
 return ctx
}
// GIF allows 256 colors per frame. Index 0 is reserved for transparency.
function indexColors(data){
 for(let bits=0;;bits++){
   const found=new Map(),palette=[0,0,0]
   const indices=new Uint8Array(data.length/4)
   const half=bits?1<<(bits-1):0
   let fits=true
   for(let i=0;i<indices.length;i++){
     if(data[4*i+3]<128)continue
     const rgb=[0,1,2].map(j=>bits?Math.min(255,(data[4*i+j]>>bits<<bits)+half):data[4*i+j])
     const key=rgb[0]<<16|rgb[1]<<8|rgb[2]
     let index=found.get(key)
     if(index===undefined){
       index=found.size+1
       if(index>255){fits=false;break}
       found.set(key,index)
       palette.push(...rgb)
     }
     indices[i]=index
   }
   if(fits)return {indices,palette}
 }
}
function enlarge(indices,width,scale){
 const height=indices.length/width,wide=width*scale
 const output=new Uint8Array(indices.length*scale*scale)
 for(let y=0;y<height;y++){
   const start=y*scale*wide
   for(let x=0;x<width;x++)output.fill(indices[y*width+x],start+x*scale,start+(x+1)*scale)
   for(let copy=1;copy<scale;copy++)output.copyWithin(start+copy*wide,start,start+wide)
 }
 return output
}
const lzwTable=new Uint16Array(4096*256)
function compressIndices(indices,depth){
 const clear=1<<depth,output=[depth]
 let block=[],bits=0,held=0,width=depth+1,next=clear+2
 function emit(code){
   held|=code<<bits
   bits+=width
   while(bits>=8){
     block.push(held&255)
     held>>>=8
     bits-=8
     if(block.length===255)flush()
   }
 }
 function flush(){
   if(!block.length)return
   output.push(block.length)
   for(const byte of block)output.push(byte)
   block=[]
 }
 lzwTable.fill(0)
 emit(clear)
 let prefix=indices[0]
 for(let i=1;i<indices.length;i++){
   const slot=prefix*256+indices[i]
   if(lzwTable[slot]){
     prefix=lzwTable[slot]
     continue
   }
   emit(prefix)
   if(next<4096){
     if(next===1<<width)width++
     lzwTable[slot]=next++
   }else{
     emit(clear)
     lzwTable.fill(0)
     width=depth+1
     next=clear+2
   }
   prefix=indices[i]
 }
 emit(prefix)
 if(next===1<<width&&width<12)width++
 emit(clear+1)
 if(bits)block.push(held&255)
 flush()
 output.push(0)
 return Uint8Array.from(output)
}
function gifFrame(indices,palette,width,height,delay,transparent){
 let depth=2
 while(1<<depth<palette.length/3)depth++
 const table=new Uint8Array(3<<depth)
 table.set(palette)
 const word=value=>[value&255,value>>8]
 return [
   Uint8Array.from([0x21,0xf9,4,transparent?9:4,...word(delay),0,0]),
   Uint8Array.from([0x2c,0,0,0,0,...word(width),...word(height),0x80|depth-1]),
   table,compressIndices(indices,depth)
 ]
}
// Returns null when the window closes before the GIF is finished.
async function makeGif(scale,back,progress){
 const job=++pictureJob
 const count=customLoop()?.length||48
 const width=54*scale,height=42*scale
 const canvas=document.createElement('canvas')
 const poses=[]
 let clock=0
 for(let i=0;i<count;i++){
   const frame=pictureFrame(i)
   // Pixel art is indexed at its own size, then enlarged.
   const data=paintPicture(canvas,frame.canvas?1:scale,back,frame).getImageData(0,0,canvas.width,canvas.height).data
   const last=poses.at(-1)
   // Round the running time, not each frame, so the speed stays true.
   const begin=Math.round(clock/10)
   clock+=frame.ms
   const delay=Math.max(2,Math.round(clock/10)-begin)
   const packed=indexColors(data)
   if(last&&last.palette.join()===packed.palette.join()&&last.indices.every((value,j)=>value===packed.indices[j])&&last.delay+delay<65536){
     last.delay+=delay
   }else{
     packed.source=canvas.width
     packed.delay=delay
     poses.push(packed)
   }
   if(i%8===7){
     progress(.3*(i+1)/count)
     await new Promise(done=>setTimeout(done))
     if(job!==pictureJob)return null
   }
 }
 const word=value=>[value&255,value>>8]
 const text=value=>[...value].map(letter=>letter.charCodeAt(0))
 const parts=[Uint8Array.from([...text('GIF89a'),...word(width),...word(height),0,0,0,0x21,0xff,11,...text('NETSCAPE2.0'),3,1,0,0,0])]
 for(let i=0;i<poses.length;i++){
   const {indices,palette,source,delay}=poses[i]
   const full=source===width?indices:enlarge(indices,source,width/source)
   parts.push(...gifFrame(full,palette,width,height,delay,!back))
   progress(.3+.7*(i+1)/poses.length)
   await new Promise(done=>setTimeout(done))
   if(job!==pictureJob)return null
 }
 parts.push(Uint8Array.of(0x3b))
 return new Blob(parts,{type:'image/gif'})
}
function showPicture(){
 clearTimeout(pictureTimer)
 if(!picture.open)return
 const index=pictureGif?pictureTick%(customLoop()?.length||48):pictureStill
 const frame=pictureFrame(index)
 paintPicture(get('pictureView'),8,get('pictureBack').value,frame)
 if(pictureGif){
   pictureTick=index+1
   pictureTimer=setTimeout(showPicture,Math.round(frame.ms))
 }
}
let pictureStill=0
function setPictureType(gif){
 pictureJob++
 pictureGif=gif
 pictureTick=0
 get('stillType').setAttribute('aria-pressed',!gif)
 get('gifType').setAttribute('aria-pressed',gif)
 get('savePicture').disabled=false
 get('savePicture').lastElementChild.textContent=gif?'Download GIF':'Download PNG'
 get('pictureNote').textContent=''
 showPicture()
}
get('openPicture').onclick=()=>{
 pictureStill=tick
 picture.showModal()
 setPictureType(false)
}
get('stillType').onclick=()=>setPictureType(false)
get('gifType').onclick=()=>setPictureType(true)
get('pictureBack').onchange=get('pictureSize').onchange=()=>setPictureType(pictureGif)
get('closePicture').onclick=()=>picture.close()
picture.onclose=()=>{
 pictureJob++
 clearTimeout(pictureTimer)
}
get('savePicture').onclick=async()=>{
 const scale=Number(get('pictureSize').value),back=get('pictureBack').value
 const button=get('savePicture'),note=get('pictureNote'),stem=fileStem(buddyName()||'Buddy')
 button.disabled=true
 try{
   let blob
   if(pictureGif){
     blob=await makeGif(scale,back,part=>note.textContent='Making your GIF… '+Math.round(part*100)+'%')
     if(!blob)return
   }else{
     const canvas=document.createElement('canvas')
     paintPicture(canvas,scale,back,pictureFrame(pictureStill))
     blob=await new Promise(done=>canvas.toBlob(done,'image/png'))
     if(!blob)throw Error('No image')
   }
   downloadFile(blob,stem+(blob.type==='image/gif'?'.gif':'.png'))
   note.textContent='Saved '+stem+(blob.type==='image/gif'?'.gif':'.png')+' · '+Math.max(1,Math.round(blob.size/1024))+' KB'
 }catch{
   note.textContent='Could not make this picture. Try a smaller size.'
 }
 button.disabled=false
}
