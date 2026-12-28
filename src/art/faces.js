// Eye patterns run from the outer corner toward the nose and mirror on the right.
// Each mouth row follows the first six choices in the Face tab. The last four are the same for everyone.
const features={
 Cat:{gap:4,eye:'xgx/xgx/.x.',mouth:['w','pout','dot','grin','w','gasp']},
 Bunny:{gap:3,eye:'.wx/.xx/.xx',mouth:['teeth','nip','nip','teeth','nip','gasp']},
 Frog:{gap:5,level:-5,eye:'www/wxx/wxx',mouth:['wide','flat','skew','laugh','wide','gasp']},
 Bear:{gap:4,eye:'.../.xx/.xx',mouth:['w','pout','dot','grin','flat','gasp']},
 Ghost:{gap:3,eye:'xxx/xxx/.xx',mouth:['squiggle','drop','dot','grin','skew','howl']},
 Penguin:{gap:4,eye:'.xx/.xx/...',mouth:['beak','bill','bill','chirp','beak','chirp']},
 Dragon:{gap:5,level:-2,eye:'xxx/xwx/xgx',mouth:['dragonSmile','pout','skew','dragonGrin','flat','gasp']},
 Slime:{gap:5,eye:'.../.x./...',mouth:['squiggle','dot','drop','laugh','skew','howl']},
 Robot:{gap:4,eye:'ccc/c.c/ccc',mouth:['led','dash','scan','power','dash','port']},
 Mushroom:{gap:3,level:0,eye:'.../.x./.x.',mouth:['smile','dot','drop','grin','flat','gasp']},
 Octopus:{gap:5,eye:'.x./xwx/.x.',mouth:['ring','drop','tube','ring','tube','howl']},
 Bat:{gap:4,eye:'xxx/xrx/.x.',mouth:['fang','bite','bite','fang','bite','howl']},
 Fox:{gap:4,eye:'x../.xx/..x',mouth:['skew','flat','dot','smile','skew','drop']},
 Dog:{gap:4,eye:'.xx/xwx/xxx',mouth:['tongue','pout','tilt','tongue','tilt','gasp']},
 Axolotl:{gap:6,eye:'.../.xx/.xx',mouth:['wide','smile','skew','laugh','wide','gasp']},
 Cactus:{gap:4,eye:'.x./xxx/.x.',mouth:['curl','pout','curl','curl','curl','gasp']},
 Jellyfish:{gap:4,eye:'.c./xcx/.x.',mouth:['drop','dot','dot','smile','squiggle','gasp']}
}
const mouths={
 w:'x.x.x/.x.x.',pout:'xxx',dot:'x',grin:'xxxxx/.xrx./..r..',gasp:'.x./xrx/.x.',
 teeth:'xxxxx/.wxw./.wxw.',nip:'xxx/.w.',wide:'x.....x/.xxxxx.',flat:'xxxxx',skew:'....x/.xxx.',
 laugh:'xxxxxxx/.xxxxx./..rrr..',squiggle:'.x..x../x.xx.xx',drop:'.x./.x.',howl:'.xxx./.xrx./.xxx.',
 beak:'ooooo/.ooo./..o..',bill:'ooooo',chirp:'.ooo./oxxxo/.ooo.',
 fang:'xxxxxxx/.w.x.w.',bite:'xxxxx/w...w',smile:'x.x/.x.',
 dragonSmile:'x...x/.xxx.',dragonGrin:'xxxxx/.xrx./..r..',
 led:'c...c/.ccc.',dash:'ccccc',scan:'..c../cc...',power:'ccccc/.ccc.',port:'ccc/c.c/ccc',
 ring:'.rrr./.rxr./.rrr.',tube:'rrrx/rrrx',
 tongue:'xxxxx/.xrr./..rr.',tilt:'xxxr./...r.',
 curl:'x.....x/xx.x.xx/.xx.xx.'
}
// In love, crying, dizzy and starry. Dark circles behind the hearts and stars keep them clear on any color.
const newEyes=['.KKK./KRKRK/KRRRK/.KRK./..K..','...../.xxx./x.T.x/..T../..H..','...../.x.x./..x../.x.x./.....','.KKK./KKSKK/KSSSK/KKSKK/.KKK.']
const eyeColors={K:'#141522',R:'#FF5378',S:'#FFD84D',T:'#46AEFF',H:'#D5F0FF'}
const sadMouth='.xxx./x...x',wavyMouth='.x.x./x.x.x'
// Beaks and carved mouths keep their own shapes.
function newMouth(pet,mood){
 const own=features[pet].mouth.map(name=>mouths[name])
 if(mood===6)return own[0]
 if(mood===9)return own[3]
 return own[0].includes('o')||pet==='Pumpkin'?own[1]:mood===7?sadMouth:wavyMouth
}
// Simpler faces for the small terminal buddy, in the order of the Face tab.
const smallEyes=['wx/xx','.../xxx','wx/xx','.x./x.x','xx./.xx','xwx/xxx','R.R/RRR/.R.','xxx/.T.','x.x/.x./x.x','KSK/SSS/KSK']
const smallMouths=['x.x/.x.','xxx','xx','xxxxx/.rrr.','xxxxx','xx/xx','x.x/.x.','.xx./x..x','.x.x/x.x.','xxxxx/.rrr.']
function drawSmallFace(mood,blink,gap,level,lip,palette,beak,stampSmall){
 // Hearts have no dark circle here, so they use a deeper red.
 palette={...palette,...eyeColors,R:'#E0143C'}
 for(const side of [-1,1]){
   let pattern=smallEyes[blink?1:mood]
   if(mood===2&&side<0&&!blink)pattern='.../xxx'
   const rows=pattern.split('/')
   const left=Math.round(side*gap-rows[0].length/2+(side<0?0:.01))
   stampSmall(left,level-1,side<0?rows:rows.map(row=>[...row].reverse().join('')),palette)
 }
 const mouth=(beak?([3,5,9].includes(mood)?'ooo/oxo':[1,7,8].includes(mood)?'ooo':'ooo/.o.'):smallMouths[mood]).split('/')
 stampSmall(-Math.floor(mouth[0].length/2),Math.max(lip,level+1),mouth,palette)
}
function drawExpression(pet,mood,blink,box,round,stamp,phase=0,stampSmall=null){
 if(pet==='Coffee Cup'&&stampSmall){
   box(-6,1,2,1,pink)
   box(5,1,2,1,pink)
   drawSmallFace(mood,blink,3.5,-1,1,{x:ink,w:'#fff',r:'#FF5378'},false,stampSmall)
   return
 }
 if(pet==='Coffee Cup'){
   for(const a of [-4,3]){
     if(mood>5&&!blink)stamp(a<0?-6:2,-3,newEyes[mood-6].split('/'),{x:ink,...eyeColors})
     else if(blink||mood===1)box(a,-1,2,1,ink)
     else if(mood===3)stamp(a-1,-2,['.xx.','x..x'],{x:ink})
     else if(mood===4){
       round(a-1,-2,4,3,1,ink)
       box(-6,-2,13,1,ink)
     }else{
       box(a,-2,2,3,ink)
       if(mood===2||mood===5)box(a,-2,1,1,'#fff')
     }
   }
   box(-6,1,2,1,pink)
   box(5,1,2,1,pink)
   if(mood===5)box(0,1,1,2,ink)
   else if(mood===2)box(-1,2,3,1,ink)
   else if(mood===7||mood===8)stamp(-2,1,(mood===7?sadMouth:wavyMouth).split('/'),{x:ink})
   else stamp(-2,1,['x.x.x','.x.x.'],{x:ink})
   return
 }
 const feature=features[pet]
 const gap=feature.gap,level=feature.level??-1
 const palette={x:ink,w:cream,g:'#ACFF67',r:'#FF5378',o:'#FF902C',c:'#80FFFF'}
 let lip=1
 switch(pet){
   case 'Cat':
     for(const side of [-1,1]){
       box(side*7-1,1,3,1,cream)
       box(side*8-1,3,3,1,cream)
     }
     box(-1,0,3,1,palette.r)
     break
   case 'Bunny':
     round(-3,0,7,4,1,'#FFB3B8')
     palette.w='#FFFFFF'
     box(-1,0,3,1,palette.r)
     box(0,1,1,1,palette.r)
     lip=2
     break
   case 'Frog':
     for(const side of [-1,1])round(side*gap-2,-7,5,5,2,cream)
     box(-1,-2,1,1,ink)
     box(1,-2,1,1,ink)
     break
   case 'Bear':
     round(-3,-1,7,5,2,'#F6DCBB')
     stamp(-1,-1,['xxx','.x.'],palette)
     break
   case 'Ghost':
     box(-4,1,1,2,palette.c)
     box(4,1,1,1,palette.c)
     break
   case 'Penguin':lip=1;break
   case 'Dragon':
     for(const side of [-1,1]){
       box(side*2,0,1,1,'#845732')
       box(side*6-1,1,3,1,'#FF9585')
       if(mood===0||mood===3)box(side*2,3,1,1,'#FFFFFF')
     }
     lip=2
     break
   case 'Slime':
     box(-6,1,2,1,'#B5F8F1')
     box(5,1,2,1,'#B5F8F1')
     break
   case 'Robot':
     round(-7,-4,15,8,1,'#102333')
     palette.x=palette.c
     break
   case 'Mushroom':
     lip=2
     for(const a of [-5,4])box(a,2,2,1,pink)
     break
   case 'Bat':
     stamp(-1,0,['rrr','.r.'],palette)
     break
   case 'Fox':
     round(-2,-1,5,4,1,cream)
     stamp(-1,-1,['xxx','.x.'],palette)
     break
   case 'Dog':
     stamp(-1,0,['xxx','.x.'],palette)
     lip=2
     break
   case 'Axolotl':
     for(const a of [-7,5])box(a,1,3,1,palette.r)
     break
   case 'Cactus':
     box(-1,0,3,1,'#E69752')
     lip=1
     break
   case 'Jellyfish':
     for(const a of [-6,5])box(a,1,2,1,'#EAC1FF')
     lip=0
     break
   default:
     lip=feature.lip??1
     feature.paint?.({box,round,stamp,palette,mood,blink,phase})
 }
 if(stampSmall){
   const eye=feature.eye
   const mouth=mouths[feature.mouth[0]]
   // Keep each buddy's own eye color.
   const tint=['g','r','c'].find(key=>eye.includes(key))
   drawSmallFace(mood,blink,feature.gap,level,lip,{...palette,w:palette.x===ink?palette[tint]||cream:palette.x},mouth.includes('o'),stampSmall)
   return
 }
 for(const side of [-1,1]){
   if(mood>5&&!blink){
     stamp(side*gap-2,level-2,newEyes[mood-6].split('/'),{...palette,...eyeColors})
     continue
   }
   let pattern=feature.eye
   const sharp=pet==='Fox'||pet==='Bat'
   const tiny=pet==='Slime'||pet==='Mushroom'||pet==='Axolotl'
   if(mood===2&&side===1)pattern='xxx/xwx/xxx'
   if(mood===2&&side===-1)box(-gap-1,level-2,2,1,palette.x)
   if(mood===3)pattern=sharp?'x../.xx/x..':'.../.x./x.x'
   if(mood===4)pattern=sharp?'xxx/.xx/..x':'xxx/xwx/.xx'
   if(mood===5)pattern=tiny?'.x./x.x/.x.':'xxx/xwx/xxx'
   if(pet==='Robot'&&mood>=3)pattern=['c.c/.c./c.c','ccc/c.c/ccc','ccc/c.c/ccc'][mood-3]
   if(blink||mood===1)pattern=tiny?'.../.xx/...':'.../xxx/...'
   if(mood===1&&sharp)pattern='.../x../.xx'
   const rows=pattern.split('/')
   stamp(side*gap-1,level-1,side<0?rows:rows.map(row=>[...row].reverse().join('')),palette)
 }
 if(mood===4&&!blink)box(-gap+1,level-1,2*gap-1,1,palette.x)
 const mouth=(mood>5?newMouth(pet,mood):mouths[feature.mouth[mood]]).split('/')
 stamp(-Math.floor(mouth[0].length/2),lip,mouth,palette)
}
