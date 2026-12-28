// Small terminal buddies are about the size of Claude Code's. Large ones match the one in the
// app, and medium ones are about halfway between.
// Small and medium buddies have a simpler face that stays clear at that size.
const terminalMode=()=>terminalSize==='large'?'reaction':'terminal'
const mediumScale=.7
// Each terminal cell shows four quarters, using at most two colors.
const quarters=' ▘▝▀▖▌▞▛▗▚▐▜▄▙▟█'
function colorGap(a,b){
 if(!a||!b)return a===b?0:90000
 return (a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2
}
function isDark(color){
 return !!color&&.3*color[0]+.59*color[1]+.11*color[2]<60
}
// Small buddies are 5 lines tall, or 6 with something on the head.
function smallLimit(){
 return equipped('Headwear')===none?5:6
}
const widestSmall=16
// Read one frame as rows of quarters. Each covers the pixels under it, keeping the one that stands out.
function readQuarters(bytes,{left,top,width,height},columns,rows){
 const pixel=(x,y)=>{
   const at=(y*54+x)*4
   return x>=0&&y>=0&&x<54&&y<42&&bytes[at+3]?[bytes[at],bytes[at+1],bytes[at+2]]:null
 }
 const span=(start,size,i,count)=>{
   const from=start+Math.round(i*size/count)
   return [from,Math.max(from+1,start+Math.round((i+1)*size/count))]
 }
 return Array.from({length:rows},(_,row)=>Array.from({length:columns},(_,column)=>{
   const [x0,x1]=span(left,width,column,columns),[y0,y1]=span(top,height,row,rows)
   const under=[],around=[]
   for(let y=y0;y<y1;y++){
     for(let x=x0;x<x1;x++)under.push(pixel(x,y))
     around.push(pixel(x0-1,y),pixel(x1,y))
   }
   const seen=under.filter(Boolean)
   if(seen.length*2<under.length)return null
   const dark=seen.filter(isDark)
   if(dark.length*2>=seen.length)return dark[0]
   // The color most like the others wins, and ties go to the one that differs from its neighbors.
   const sum=(color,others)=>others.reduce((total,other)=>total+(other?colorGap(color,other):0),0)
   let best=null
   for(const color of seen){
     const score=sum(color,seen)*4-sum(color,around)
     if(!best||score<best.score)best={score,color}
   }
   return best.color
 }))
}
// Put the face back at full size, with its parts moved closer together to fit the smaller body.
function stampFace(sheet,face,{left,top,width,height},columns,rows){
 const across=columns/width,down=rows/height
 let below=0
 for(const part of face){
   const middle=(part.left+part.rows[0].length/2-left)*across
   const x0=Math.round(middle-part.rows[0].length/2)
   let y0=Math.floor((part.top-top)*down+.01)
   // The mouth is the last part and never touches the eyes.
   if(part===face[face.length-1])y0=Math.max(y0,below)
   else below=Math.max(below,y0+part.rows.length)
   part.rows.forEach((row,y)=>row.forEach((color,x)=>{
     if(color&&sheet[y0+y]&&x0+x>=0&&x0+x<columns)sheet[y0+y][x0+x]=hexColor(longHex(color))
   }))
 }
}
function longHex(color){
 return color.length===4?'#'+Array.from(color.slice(1),digit=>digit+digit).join(''):color
}
function hexColor(color){
 return color.slice(1).match(/../g).map(part=>parseInt(part,16))
}
// The two colors that change a cell the least. Dark details count more, so faces stay clear.
function twoColors(cell){
 let best=null
 for(const a of cell)for(const b of cell){
   const error=cell.reduce((sum,color)=>sum+Math.min(colorGap(color,a),colorGap(color,b))*(isDark(color)?4:1),0)
   if(!best||error<best.error)best={error,a,b}
 }
 return best
}
// Returns every frame as rows of {bits,front,back} cells, cropped alike so motion stays aligned.
// Images are {bytes,face}. Small buddies are shrunk to fit the limit.
function smallFrames(images){
 const limit=smallLimit()
 let left=54,right=-1,top=42,bottom=-1
 for(const {bytes} of images)for(let y=0;y<42;y++)for(let x=0;x<54;x++)if(bytes[(y*54+x)*4+3]){
   left=Math.min(left,x);right=Math.max(right,x)
   top=Math.min(top,y);bottom=Math.max(bottom,y)
 }
 if(right<0)left=right=top=bottom=0
 // Two pixels make one quarter downward, so start on an even row.
 top-=top%2
 const area={left,top,width:right-left+1,height:2*Math.ceil((bottom-top+1)/2)}
 if(terminalSize!=='small'){
   const scale=terminalSize==='large'?1:mediumScale
   return pairedFrames(images,area,Math.max(1,Math.round(area.width*scale)),2*Math.ceil(area.height*scale/2))
 }
 const down=Math.min(1,limit*4/area.height)
 const across=Math.min((1+down)/2,widestSmall*2/area.width)
 const quarterRows=Math.round(area.height/2*down),quarterColumns=Math.max(1,Math.round(area.width*across))
 const sheets=images.map(({bytes,face})=>{
   const sheet=readQuarters(bytes,area,quarterColumns,quarterRows)
   if(face)stampFace(sheet,face,area,quarterColumns,quarterRows)
   return sheet
 })
 left=top=0
 right=quarterColumns-1
 bottom=quarterRows-1
 let best=null
 // Try each way to line the art up with the cells and keep the most faithful one.
 for(const shiftX of [0,1])for(const shiftY of [0,1]){
   const x0=left-shiftX,y0=top-shiftY
   const width=Math.ceil((right-x0+1)/2),rows=Math.ceil((bottom-y0+1)/2)
   let error=0
   const frames=sheets.map((sheet,step)=>Array.from({length:rows},(_,row)=>Array.from({length:width},(_,column)=>{
     const x=x0+2*column,y=y0+2*row
     const cell=[[x,y],[x+1,y],[x,y+1],[x+1,y+1]].map(([a,b])=>sheet[b]?.[a]||null)
     const pick=twoColors(cell)
     // The first frame decides, and the others only break ties.
     error+=pick.error*(step?.001:1)
     const front=pick.a||pick.b,back=pick.a?pick.b:null
     let bits=0
     cell.forEach((color,i)=>{
       if(front&&colorGap(color,front)<=colorGap(color,back))bits|=1<<i
     })
     return {bits,front,back:bits===15?null:back}
   })))
   const score=error+rows*60000+(rows>limit?1e9:0)
   if(!best||score<best.score)best={score,frames,width,rows}
 }
 return best
}
// Medium and large cells are one square pixel across and two down.
function pairedFrames(images,area,width,height){
 const rows=height/2
 return {width,rows,frames:images.map(({bytes,face})=>{
   const sheet=readQuarters(bytes,area,width,height)
   if(face)stampFace(sheet,face,area,width,height)
   return Array.from({length:rows},(_,row)=>sheet[2*row].map((upper,column)=>{
     const lower=sheet[2*row+1][column]
     if(!upper&&!lower)return {bits:0,front:null,back:null}
     if(!upper)return {bits:12,front:lower,back:null}
     if(!lower)return {bits:3,front:upper,back:null}
     return colorGap(upper,lower)?{bits:3,front:upper,back:lower}:{bits:15,front:upper,back:null}
   }))
 })}
}
function smallText(rows){
 return rows.map(row=>{
   let previous='',line=''
   for(const {bits,front,back} of row){
     const style=bits||back?'\x1b[38;2;'+front.join(';')+(back?';48;2;'+back.join(';'):';49')+'m':'\x1b[0m'
     if(style!==previous)line+=style
     previous=style
     line+=quarters[bits]
   }
   return line+'\x1b[0m'
 }).join('\r\n')
}
// Draw the same cells on a canvas for the preview.
function drawSmall(canvas,rows){
 canvas.width=rows[0].length*2
 canvas.height=rows.length*2
 // Terminal cells are twice as tall as they are wide.
 canvas.style.width=rows[0].length*5+'px'
 canvas.style.height=rows.length*10+'px'
 const context=canvas.getContext('2d')
 rows.forEach((row,y)=>row.forEach(({bits,front,back},x)=>{
   for(let i=0;i<4;i++){
     const color=bits>>i&1?front:back
     if(!color)continue
     context.fillStyle='rgb('+color.join(',')+')'
     context.fillRect(2*x+i%2,2*y+(i>>1),1,1)
   }
 }))
}
