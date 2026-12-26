// The terminal buddy is half the size of the one in the app. Each terminal cell shows a block of
// 2 by 4 pixels as four quarters, using at most two colors.
const quarters=' ▘▝▀▖▌▞▛▗▚▐▜▄▙▟█'
function colorGap(a,b){
 if(!a||!b)return a===b?0:90000
 return (a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2
}
function isDark(color){
 return !!color&&.3*color[0]+.59*color[1]+.11*color[2]<60
}
// Read frames as rows of quarters. Two pixels become one, keeping the one that stands out.
function readQuarters(bytes){
 const pixel=(x,y)=>{
   const at=(y*54+x)*4
   return x>=0&&y>=0&&x<54&&y<42&&bytes[at+3]?[bytes[at],bytes[at+1],bytes[at+2]]:null
 }
 return Array.from({length:21},(_,y)=>Array.from({length:54},(_,x)=>{
   const a=pixel(x,2*y),b=pixel(x,2*y+1)
   if(!a||!b||!colorGap(a,b))return a||b
   if(isDark(a)!==isDark(b))return isDark(a)?a:b
   const around=[pixel(x-1,2*y),pixel(x+1,2*y),pixel(x-1,2*y+1),pixel(x+1,2*y+1)].filter(Boolean)
   const contrast=color=>around.reduce((sum,other)=>sum+colorGap(color,other),0)
   return contrast(a)>=contrast(b)?a:b
 }))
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
function smallFrames(images){
 const sheets=images.map(readQuarters)
 let left=54,right=0,top=21,bottom=0
 for(const sheet of sheets)sheet.forEach((row,y)=>row.forEach((color,x)=>{
   if(!color)return
   left=Math.min(left,x);right=Math.max(right,x)
   top=Math.min(top,y);bottom=Math.max(bottom,y)
 }))
 if(left>right)left=right=top=bottom=0
 let best=null
 // Try each way to line the art up with the cells and keep the most faithful one.
 for(const shiftX of [0,1])for(const shiftY of [0,1]){
   const x0=left-shiftX,y0=top-shiftY
   const width=Math.ceil((right-x0+1)/2),rows=Math.ceil((bottom-y0+1)/2)
   let error=0
   const frames=sheets.map(sheet=>Array.from({length:rows},(_,row)=>Array.from({length:width},(_,column)=>{
     const x=x0+2*column,y=y0+2*row
     const cell=[[x,y],[x+1,y],[x,y+1],[x+1,y+1]].map(([a,b])=>sheet[b]?.[a]||null)
     const pick=twoColors(cell)
     error+=pick.error
     const front=pick.a||pick.b,back=pick.a?pick.b:null
     let bits=0
     cell.forEach((color,i)=>{
       if(front&&colorGap(color,front)<=colorGap(color,back))bits|=1<<i
     })
     return {bits,front,back:bits===15?null:back}
   })))
   const score=error/sheets.length+rows*60000
   if(!best||score<best.score)best={score,frames,width,rows}
 }
 return best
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
 canvas.style.width=rows[0].length*7+'px'
 canvas.style.height=rows.length*14+'px'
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
