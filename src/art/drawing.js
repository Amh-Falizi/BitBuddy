// Custom bodies keep their original canvases. Only the display copy is centered.
const drawingCache=new WeakMap()
function inkBounds(occupied,width,height){
 let left=width,right=-1,top=height,bottom=-1
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
   if(!occupied(x,y))continue
   left=Math.min(left,x)
   right=Math.max(right,x)
   top=Math.min(top,y)
   bottom=Math.max(bottom,y)
 }
 if(right<0)return null
 return {left,top,width:right-left+1,height:bottom-top+1}
}
function pixelSource(data){
 const canvas=document.createElement('canvas')
 canvas.width=54
 canvas.height=42
 renderPixels(canvas,data)
 const pixels=canvas.getContext('2d').getImageData(0,0,54,42).data
 const bounds=inkBounds((x,y)=>pixels[(y*54+x)*4+3],54,42)
 return {canvas,pixels,bounds}
}
function customPixels(art){
 if(!drawingCache.has(art))drawingCache.set(art,pixelSource(art.pixel))
 return drawingCache.get(art)
}
function asciiRows(text){
 const rows=text.split('\n')
 const bounds=inkBounds((x,y)=>rows[y]?.[x]&&rows[y][x]!==' ',25,14)
 if(!bounds)return []
 const {left,top,width,height}=bounds
 return rows.slice(top,top+height).map(line=>line.slice(left,left+width).padEnd(width))
}
function positionOnGrid(center,size,limit){
 return Math.max(0,Math.min(limit-size,Math.round(center-size/2)))
}
function paintCustom(ctx,source,x,y){
 const {canvas,bounds}=source
 if(!bounds)return
 const {left,top,width,height}=bounds
 ctx.drawImage(canvas,left,top,width,height,positionOnGrid(x,width,54),positionOnGrid(y,height,42),width,height)
}
function pixelToText(data){
 const {pixels,bounds}=pixelSource(data)
 if(!bounds)return ''
 const {left,top,width,height}=bounds
 const step=Math.max(1,Math.ceil(width/25),Math.ceil(height/28))
 const rows=[]
 for(let y=top;y<top+height;y+=2*step){
   let row=''
   for(let x=left;x<left+width;x+=step){
     let count=0,light=0
     for(let j=y;j<Math.min(y+step*2,top+height);j++){
       for(let i=x;i<Math.min(x+step,left+width);i++){
         const p=(j*54+i)*4
         if(pixels[p+3]){
           light+=pixels[p]+pixels[p+1]+pixels[p+2]
           count++
         }
       }
     }
     const shades='@#*+=:'
     row+=count?shades[Math.min(5,Math.floor(light/count/128))]:' '
   }
   rows.push(row.trimEnd())
 }
 return rows.join('\n')
}
function textToPixels(text,color){
 const rows=asciiRows(text)
 if(!rows.length)return ''
 const canvas=document.createElement('canvas')
 canvas.width=54
 canvas.height=42
 const ctx=canvas.getContext('2d')
 const size=Math.min(5,Math.floor(54/rows[0].length),Math.floor(84/(rows.length*3)))
 const line=Math.floor(size*1.5)
 const left=positionOnGrid(27,rows[0].length*size,54)
 const top=positionOnGrid(21,rows.length*line,42)
 ctx.fillStyle=color
 ctx.font='bold '+line+'px monospace'
 ctx.textBaseline='middle'
 rows.forEach((row,y)=>[...row].forEach((ch,x)=>{
   if(ch===' ')return
   const a=left+x*size,b=top+y*line
   if(size<4||ch==='#'||ch==='@')ctx.fillRect(a,b,size,line)
   else ctx.fillText(ch,a,b+line/2,size)
 }))
 const bytes=ctx.getImageData(0,0,54,42).data
 for(let i=3;i<bytes.length;i+=4)bytes[i]=bytes[i]>48?255:0
 if(!bytes.some((byte,i)=>i%4===3&&byte))ctx.fillRect(27,21,1,1)
 else return btoa(String.fromCharCode(...bytes))
 return btoa(String.fromCharCode(...ctx.getImageData(0,0,54,42).data))
}
// Evolved buddies are painted here first, so their edges can be outlined against the art behind.
let bodyLayer=null
function separate(target,layer,color){
 const under=target.getImageData(0,0,54,42).data
 const over=layer.getImageData(0,0,54,42).data
 const solid=(x,y)=>x>=0&&x<54&&y>=0&&y<42&&over[(y*54+x)*4+3]
 for(let y=0;y<42;y++)for(let x=0;x<54;x++){
   const at=(y*54+x)*4
   // Leave the ground shadow (#111222) alone.
   if(solid(x,y)||!under[at+3]||under[at]===17&&under[at+1]===18&&under[at+2]===34)continue
   if(!solid(x-1,y)&&!solid(x+1,y)&&!solid(x,y-1)&&!solid(x,y+1))continue
   target.fillStyle=color
   target.fillRect(x,y,1,1)
 }
 target.drawImage(layer.canvas,0,0)
}
// The terminal face is drawn after shrinking, so draw() can list its parts instead of painting them.
let faceParts=null
function draw(canvas,[body,face,hat,color,stage=1],frame,action,mode='preview',items=outfit,palette=dyes,art=artwork){
 const worn=category=>equipped(category,hat,items)
 let ctx=canvas.getContext('2d')
 ctx.clearRect(0,0,canvas.width,canvas.height)
 const buddy=[body,face,hat,color]
 const main=colors[color],dark=shade(main,.78)
 const phase=frame%8
 const sleepy=action===3
 const lift=[Math.floor(phase/4),[0,1,3,5,6,5,3,1][phase],phase%4<2?0:2,Math.floor(frame%16/8)][action]
 const sway=action===2?[0,1,2,1,0,-1,-2,-1][phase]:0
 // The terminal joins rows in pairs, so there the buddy only moves by even steps.
 const small=mode==='terminal'
 let x=27+sway,y=small?22-2*Math.floor(lift/2):23-lift
 const source=body===customBody?customPixels(art):null
 const fit=addedPets[parts[0][body]]?.fit||{}
 let turn=0,gaze=0
 function box(a,b,w,h,c){
   ctx.fillStyle=c
   ctx.fillRect(x+a,y+b,w,h)
 }
 function round(a,b,w,h,r,c){
   box(a+r,b,w-2*r,h,c)
   box(a,b+r,w,h-2*r,c)
   if(r>1)box(a+1,b+1,w-2,h-2,c)
   if(r>2)box(a+2,b+2,w-4,h-4,c)
 }
 function stamp(a,b,rows,palette){
   rows.forEach((row,j)=>[...row].forEach((key,i)=>{
     if(palette[key])box(a+i,b+j,1,1,palette[key])
   }))
 }
 // Each letter covers one pixel across and two down, in step with the terminal's rows.
 function stampSmall(a,b,rows,palette){
   const top=2*Math.ceil((y+b)/2)-y
   if(faceParts){
     faceParts.push({left:x+a,top:y+top,rows:rows.map(row=>Array.from(row,key=>palette[key]||null))})
     return
   }
   rows.forEach((row,j)=>[...row].forEach((key,i)=>{
     if(palette[key])box(a+i,top+2*j,1,2,palette[key])
   }))
 }
 if(mode==='preview'){
   x=27;y=23
   if(!source)round(-11,11,23,2,1,'#111222')
   // Evolved looks bring their own decorations.
   const stars=!source&&stage===1&&worn('Effects')===none?[[-16,-8,0],[15,-11,3],[18,1,6],[-18,5,4]]:[]
   for(const [a,b,t] of stars){
     const c=(frame+t)%8<4?'#ffce7c':'#8886ac'
     box(a,b,1,1,c)
     if((frame+t)%8<4){box(a-1,b,3,1,c);box(a,b-1,1,3,c)}
   }
   x+=sway;y-=lift
 }
 if(mode==='portrait'){x=11;y=10}
 if(mode==='body'){x=15;y=16}
 if(mode==='logo'){x=7;y=7}
 const dressed=mode==='preview'||mode==='reaction'||small
 function evolve(layer){
   if(dressed&&!source&&stage>1)drawEvolution(parts[0][body],stage,layer,main,phase,sleepy,box,stamp)
 }
 function wear(entry,a,b,rows=entry.sprite){
   if(entry!==none)stamp(a,b,rows,spriteColors(entry,palette,buddy))
 }
 function wearBack(){
   if(!dressed)return
   const back=worn('Back')
   const wing=back.name.toLowerCase().includes('wings')
   const rise=wing&&phase<4?2:0
   if(back.name==='Backpack')wear(back,-13,0)
   else if(back!==none){
     // Wide bodies push the cape outward so it stays visible.
     const [capeAt,capeRow]={7:[9,3],12:[9,-1]}[body]||fit.cape||[5,4]
     const distance=wing?8:capeAt
     const row=wing?(body===15?1:-3)-rise:capeRow
     wear(back,distance,row)
     wear(back,1-distance-back.sprite[0].length,row,flip(back.sprite))
   }
 }
 evolve('back')
 // The dragon, bat and axolotl wear back items in front of their own wings, tail or gills.
 if(![6,11,15].includes(body)&&!fit.ownWings)wearBack()
 if(dressed){
   const effect=worn('Effects')
   if(effect.name==='Glowing aura'){
     for(let i=0;i<48;i++){
       const angle=(i+phase/8)*Math.PI/24
       const a=Math.round(19*Math.cos(angle))
       const b=Math.round(14*Math.sin(angle))
       box(a,b,i%4===0?2:1,1,i%3===0?cream:dye(effect,palette))
     }
   }else if(effect!==none){
     for(const [side,offset] of [[-1,0],[1,4],[-1,6],[1,2]]){
       const t=(phase+offset)%8
       const fall=effect.name==='Snowflakes'
       const row=(offset>=4?6:-6)+(fall?t-4:3-t)
       const column=side*(20+(t%2))-Math.floor(effect.sprite[0].length/2)
       wear(effect,column,row)
     }
   }
 }
 function drawSpecies(){
   const pet=parts[0][body]
   const beat=sleepy?0:[0,1,2,3,3,2,1,0][phase]
   const gold='#FFCE55',rose='#F95985',light='#A3FBFF'
   const sides=[-1,1]
   function pair(distance,b,w,h,c){
     for(const sign of sides)box(sign*distance-Math.floor(w/2),b,w,h,c)
   }
   function paws(){
     round(-6,1,13,10,2,dark)
     round(-5,2,11,8,2,main)
     round(-3,3,7,7,2,cream)
     for(const a of [-6,2])round(a,9,5,2,1,main)
   }
   switch(pet){
     case 'Dragon': {
       const outline=shade(main,.56)
       const wing=['......ddd','....dddd.','..dddaadd','.ddaaadaa','ddaaadaaa','daaadd..a','daadd....','dad......','dd.......']
       const flap=beat>1?1:0
       const scales={d:outline,a:dark}
       stamp(6,-2-flap,wing,scales)
       stamp(-14,-2-flap,wing.map(row=>[...row].reverse().join('')),scales)
       stamp(-14,4,['.g......','mg..g...','mm..g...','.mmg..g.','.mmmmmmg','..dmmmmm','...ddddd'],{m:main,g:gold,d:dark})
       wearBack()
       round(-6,2,13,9,3,outline)
       round(-5,3,11,8,2,main)
       round(-3,4,7,7,2,'#FFE8A9')
       box(-2,7,5,1,'#EFC67D')
       for(const sign of sides){
         const foot=sign*5-2
         round(foot,8,5,3,1,dark)
         box(foot+1,10,1,1,cream)
         box(foot+3,10,1,1,cream)
         box(sign*7,-11,1,2,cream)
         box(sign<0?-7:6,-9,2,2,gold)
         box(sign*6-1,-8,3,4,'#FFB444')
       }
       round(-8,-6,17,11,3,dark)
       round(-8,-6,17,10,3,main)
       pair(2,-4,1,1,dark)
       round(-4,-1,9,7,2,outline)
       round(-4,-1,9,6,2,'#F2D48C')
       break
     }
     case 'Slime': {
       const squash=beat-1
       y+=squash
       round(-9-squash,-5,19+2*squash,16-squash,4,dark)
       round(-9-squash,-5,19+2*squash,14-squash,4,main)
       round(-11-squash,7-squash,23+2*squash,4,2,main)
       box(-6,-4,4,1,cream)
       box(-7,-3,1,2,cream)
       round(4,5,3,3,1,light)
       box(2,4,1,1,cream)
       break
     }
     case 'Robot':
       pair(9,-2,3,5,dark)
       box(-8,-5,17,10,dark)
       box(-8,-5,17,9,main)
       box(-6,-9,1,5,cream)
       round(-7,-11,3,3,1,beat>1?gold:rose)
       if(beat>1){box(-10,-10,2,1,gold);box(-6,-14,1,2,gold)}
       box(-5,5,11,5,main)
       pair(7,5,2,4,dark)
       pair(3,10,4,1,cream)
       box(-3,6,7,2,ink)
       box(-2,6,beat+1,1,light)
       break
     case 'Mushroom':
       round(-7,-4,15,14,4,cream)
       pair(4,9,5,2,'#FFD398')
       round(-10,-8,21,6,2,dark)
       round(-9,-11,19,8,3,main)
       round(-6,-12,13,6,2,main)
       round(-2,-10,5,4,1,cream)
       pair(7,-7,3,3,cream)
       if(!sleepy)for(const sign of sides){
         const rise=(phase+(sign>0?4:0))%8
         box(sign*(10+rise%3),-6-rise,2,2,gold)
         box(sign*13,-9-rise,1,1,cream)
       }
       break
     case 'Octopus':
       for(let i=0;i<8;i++){
         const a=-10+3*i
         const curl=sleepy?0:Math.round(2*Math.sin((phase+i)*Math.PI/4))
         box(a,2,2,6+curl,dark)
         box(a+(i<4?-1:0),7+curl,3,2,main)
         box(a,7+curl,1,1,cream)
       }
       round(-10,-5,21,11,4,main)
       box(-6,-4,4,1,cream)
       break
     case 'Bat':
       for(const sign of sides){
         for(let i=0;i<9;i++){
           const tip=Math.round((beat-1)*i/3)
           const edge=sign*(7+i)
           box(edge,-2-tip,1,8-i%3,dark)
           box(edge,-1-tip,1,5-i%3,main)
         }
         for(let i=0;i<5;i++)box(sign<0?-8:8-i,-9+i,1+i,1,main)
       }
       wearBack()
       round(-5,2,11,7,2,dark)
       pair(2,9,2,2,cream)
       round(-8,-5,17,10,3,main)
       break
     case 'Coffee Cup':
       round(5,-2,9,9,2,dark)
       ctx.clearRect(x+8,y,4,5)
       round(-11,8,23,3,1,dark)
       round(-8,-5,17,14,3,main)
       box(-9,-5,19,3,cream)
       box(-7,-5,15,1,'#874C35')
       for(const sign of sides){
         for(let i=0;i<6;i++)box(sign*6+Math.round(Math.sin((i+phase)*.9)),-7-i,1,1,'#B2C1DA')
         box(sign*6,-13-phase%3,1,1,cream)
       }
       stamp(-2,4,['r.r','rrr','.r.'],{r:rose})
       break
     case 'Fox':
       round(2,5,11,5,2,dark)
       round(8,1-beat,6,8+beat,2,main)
       round(9,-beat,5,4,1,cream)
       paws()
       for(let i=0;i<7;i++)pair(7-Math.floor(i/2),-11+i,1+i,1,i<2?'#6B3A2A':main)
       round(-8,-5,17,10,3,main)
       for(let i=0;i<4;i++)pair(6-i,1+i,5,1,cream)
       break
     case 'Dog':
       paws()
       round(-8,-5,17,10,3,main)
       for(const sign of sides){
         round(sign*(8+Math.floor(beat/2))-2,-6-beat,5,9,2,'#A86646')
       }
       round(-3,0,7,5,2,cream)
       break
     case 'Axolotl':
       for(const sign of sides){
         for(const slope of [-1,0,1]){
           for(let i=0;i<6;i++){
             const row=Math.round(slope*i*(.6+beat*.18))
             box(sign*(8+i),row-1,1,2,rose)
             if(i%2===1)box(sign*(8+i),row-2,1,1,'#FFC1D4')
           }
         }
       }
       wearBack()
       round(-7,3,15,7,3,main)
       pair(5,9,4,2,cream)
       round(-9,-5,19,11,4,main)
       pair(6,3,2,1,cream)
       break
     case 'Cactus':
       round(-7,-5,15,13,3,main)
       for(const sign of sides){
         round(sign*10-2,-2,5,7,2,main)
         box(sign*8-1,2,3,3,main)
         box(sign*10,-3,1,2,cream)
       }
       pair(6,-2,1,6,dark)
       box(-8,6,17,2,'#FFAF72')
       box(-6,8,13,3,'#CD7046')
       for(const sign of sides){
         box(-6+sign*beat-1,-8,3,3,rose)
         box(-7,-7+sign*beat,3,2,pink)
       }
       box(-6,-7,2,2,gold)
       break
     case 'Jellyfish':
       for(let i=-3;i<=3;i++){
         for(let j=0;j<7;j++){
           const wave=Math.round(Math.sin((phase+j+i)*.8))
           box(i*3+wave,3+j,1,2,i%2?light:main)
         }
       }
       round(-10+beat,-5,21-2*beat,10,4,main)
       box(-5,-4,4,1,cream)
       for(let i=-2;i<=2;i++)round(i*4-2,2,5,3,1,dark)
       break
     default:
       addedPets[pet].draw({box,round,stamp,pair,main,dark,beat,phase,sleeping:sleepy,hatted:!!hat,stage,wearBack,
         sink(rows){y+=rows},
         look(head,eyes){turn=head;gaze=eyes;x+=head}})
   }
 }
 function drawClassic(){
   if(body===0){
     const wag=phase<4?1:0
     round(4,6,9,4,1,dark)
     round(10,3-wag,4,6+wag,1,main)
     round(10+wag,2-wag,4,3,1,cream)
     for(let i=0;i<5;i++){
       box(-7,-8+i,1+i,1,main);box(7-i,-8+i,1+i,1,main)
     }
     box(-6,-6,1,2,pink);box(6,-6,1,2,pink)
   }
   if(body===1){
     for(const a of [-6,3]){
       round(a,-13,4,10,1,main);box(a+1,-11,2,6,'#FFBCD0')
     }
   }
   if(body===2||body===3){
     for(const a of [-8,3]){
       round(a,-8,6,6,2,main)
       round(a+1,-7,4,4,1,body===2?main:dark)
     }
   }
   if(body===4){
     round(-7,0,15,9,2,main)
     for(let i=-7;i<8;i+=5)round(i,6,4,5,1,main)
   }else{
     round(-6,2,13,9,2,dark)
     round(-5,3,11,7,2,main)
     round(-3,4,7,6,2,cream)
     for(const a of [-6,2]){
       round(a,9,5,2,1,body===5?'#FFB342':main)
       round(a<0?-6:4,4,3,4,1,dark)
       box(a<0?-6:4,4,3,3,main)
     }
   }
   round(-8,-5,17,10,3,dark)
   round(-8,-5,17,9,3,main)
   if(body===5){
     round(-6,-3,6,7,2,cream);round(1,-3,6,7,2,cream);box(-2,0,5,4,cream)
   }
   if(body===0){
     for(const a of [-2,0,2])box(a,-5,1,a===0?3:2,dark)
     box(-8,0,2,1,dark);box(7,0,2,1,dark)
   }
 }
 if(source){
   paintCustom(ctx,source,x,y-2)
 }else{
   const target=ctx,layered=dressed&&stage>1
   if(layered){
     if(!bodyLayer){
       const sheet=document.createElement('canvas')
       sheet.width=54
       sheet.height=42
       bodyLayer=sheet.getContext('2d',{willReadFrequently:true})
     }
     ctx=bodyLayer
     ctx.clearRect(0,0,54,42)
   }
   if(body>=firstNew)drawSpecies()
   else drawClassic()
   if(layered){
     ctx=target
     separate(ctx,bodyLayer,shade(main,.32))
   }
   x+=gaze
   drawExpression(parts[0][body],sleepy?1:face,frame%24===20,box,round,stamp,phase,small?stampSmall:null)
   x-=gaze+turn
   evolve('front')
   x+=turn
 }
 if(mode!=='portrait'&&hat){
   const entry=worn('Headwear')
   let top=body===9?Math.max(-11,8-y):body===6?-6:fit.hat??-5
   if(source)top=Math.max(entry.sprite.length-y,-2-Math.floor(source.bounds.height/2))
   const left=hat===3?1:-Math.floor(entry.sprite[0].length/2)
   // Rest hats on top of the frog's raised eyes.
   if(body===2&&entry.name!=='Sprout'&&entry.name!=='Halo')top=-8
   if(entry.name==='Headphones'){
     const [spread,rise]=body===9?[2,5]:body===15?[2,0]:fit.headphones||[0,0]
     wear(entry,-9-spread,-8-rise,fitHeadphones(entry.sprite,spread,rise))
   }else{
     const gap=entry.name==='Halo'?4:0
     wear(entry,left,top-entry.sprite.length+1-gap)
   }
 }
 if(dressed){
   const eyes=worn('Eyewear')
   const feature=features[parts[0][body]]
   const level=source?-2:feature?.level??-1
   const gap=source?Math.max(2,Math.min(7,Math.round(source.bounds.width/4))):feature?.gap??4
   if(['Round glasses','Sunglasses','Star shades'].includes(eyes.name)){
     const lens=eyes.sprite.map(row=>row.slice(0,5))
     const offset=eyes.name==='Sunglasses'?1:2
     box(-gap+2,level,2*gap-3,1,dye(eyes,palette,buddy))
     wear(eyes,-gap-2,level-offset,lens)
     wear(eyes,gap-2,level-offset,flip(lens))
   }else if(eyes.name==='Monocle')wear(eyes,gap-2,level-2)
   else if(eyes.name==='Eye patch')wear(eyes,-gap-3,level-3)
   x-=turn
   const pack=worn('Back')
   if(pack.name==='Backpack'){
     const strap=spriteColors(pack,palette,buddy)
     for(const a of [-5,5]){
       box(a,4,1,5,strap.x)
       box(a,7,1,1,strap.g)
     }
   }
   const neck=worn('Neckwear')
   const collar=source?Math.floor(source.bounds.height/4)-2:body===6||body===14||body===12?5:fit.collar??4
   wear(neck,-Math.floor(neck.sprite[0].length/2),collar)
   const hand=worn('Handheld')
   if(hand!==none){
     const column=-11-Math.floor(hand.sprite[0].length/2)
     const row=10-hand.sprite.length-(action===2?1:0)
     const cap=body===9
     box(-10,6,5,2,cap?'#FFD398':dark)
     wear(hand,column,row)
     round(-10,6,3,3,1,cap?cream:main)
   }
 }
 if(body===6&&mode!=='portrait'&&breathesFire(frame,face,sleepy)){
   const length=[0,0,3,6,11,14,10,4][phase]
   const flame=['..........r...','........rrr..r','.......ryyrrr.','.....rrywwyrr.','..rrrywwwyyrrr','yyywwwyyyrr...','.....rrrr.....']
   stamp(2,-2,flame.map(line=>line.slice(0,length)),{r:'#FF5427',y:'#FFB632',w:cream})
 }
}
function breathesFire(frame,face,sleeping){
 const beat=frame%24
 return !sleeping&&face!==1&&beat>=2&&beat<8
}
