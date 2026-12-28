// A short scene for each buddy, shown once in a while on the page. Every scene has a line, faces by
// time, sometimes a motion, and props. A prop is [art, letters for ASCII, color, path].
// Art is one sprite, or several that take turns. A path lists [time, x, y] with time from 0 to 1 and
// the middle of the buddy at 0,0. The prop shows from its first time to its last.
const propColors={r:'#FF5378',o:'#FF9A3C',y:'#FFD84D',g:'#7FD47F',G:'#3F9A52',c:'#80E8FF',b:'#4F8DFF',w:'#FFFFFF',k:'#141522',
 p:'#FF9FC4',v:'#B48CFF',n:'#9A6238',s:'#C4CAD9',d:'#6E7390'}
const specialTime=3600
const bubbleArt='.cc./cw.c/c..c/.cc.',beeArt=['.ww../.ykyk/.ykyk','...../wykyk/.ykyk'],pearlArt='.nn./nknn/nnnn/.nn.'
const specials={
 Cat:{name:'Yarn chase',line:'A ball! Mine!',faces:[[0,2],[.35,3]],motion:1,props:[
   [['.rrr./rprrr/rrrpr/rprrr/.rrr.','.rrr./rrprr/rprrr/rrrpr/.rrr.'],'@','r',[[0,-27,7],[.35,-14,7],[.6,8,-19],[.8,18,7],[1,25,7]]]]},
 Bunny:{name:'Carrot snack',line:'Crunch, crunch!',faces:[[0,5],[.35,3]],props:[
   ['G.ooooo./GGoooooo/G.ooooo.','>==','o',[[0,-27,3],[.35,-10,3],[.5,-10,3]]],
   ['G.ooo/GGooo/G.ooo','>=','o',[[.5,-8,3],[.7,-8,3]]],['G./GG/G.','>','g',[[.7,-6,3],[.9,-6,3]]]]},
 Frog:{name:'Fly catch',line:'Slurp!',faces:[[0,2],[.55,5],[.75,3]],props:[
   ['rrrrrrrrrrrrrr/rrrrrrrrrrrrrr','-----','r',[[.55,1,2],[.65,1,2]]],['rrrrrrr/rrrrrrr','--','r',[[.65,1,2],[.72,1,2]]],
   [['s.s/kkk/.k.','.../kkk/sks'],'%','s',[[0,25,-16],[.15,17,-8],[.3,22,-15],[.5,14,1],[.65,14,1],[.75,2,1]]]]},
 Bear:{name:'Honey break',line:'Mmm, honey!',faces:[[0,2],[.3,6]],props:[
   ['.nnnnn./yyyyyyy/nyynyyn/nnnynnn/nnnnnnn/.nnnnn.','[~]','y',[[0,-27,5],[.3,-17,5],[1,-17,5]]],
   [beeArt,'8<','y',[[.2,26,-16],[.45,12,-13],[.65,2,-20],[1,-22,-8]]]]},
 Ghost:{name:'Vanishing act',line:'Now you see me...',faces:[[0,2],[.6,5]],fade:[[0,1],[.3,.08],[.6,.08],[.7,1],[1,1]],props:[
   ['w.w.w/.www./wwwww/.www./w.w.w','*','w',[[.62,12,-14],[.8,14,-16]]],['w.w/.w./w.w','*','w',[[.62,-15,-6],[.8,-17,-8]]]]},
 Penguin:{name:'Fish catch',line:'Got one!',faces:[[0,2],[.3,5],[.6,3]],props:[
   ['b.bbb./bbbbkb/b.bbb.','><>','b',[[0,-27,10],[.2,-20,-8],[.35,-12,-18],[.6,-3,1]]]]},
 Dragon:{name:'Marshmallow roast',line:'Perfectly toasted!',faces:[[0,0],[.65,3]],props:[
   ['nnnnnnn','--','n',[[0,27,1],[.2,19,1],[1,19,1]]],['wwww/wwsw/wwww/wwww','#','w',[[0,24,-1],[.2,16,-1],[.5,16,-1]]],
   ['nonn/onnn/nnno/nonn','#','o',[[.5,16,-1],[1,16,-1]]],[['.rooy./rooyyw/.rooy.','..roy./.rooyw/..roy.'],'~~','o',[[.25,9,-1],[.55,9,-1]]]]},
 Slime:{name:'Mini me',line:'Meet mini me!',faces:[[0,1],[.2,3]],props:[
   [['.MMM./MMMMM/MkMkM/MMMMM','...../.MMM./MkMkM/MMMMM'],'(")','M',[[.15,8,7],[.3,14,-3],[.45,18,7],[.6,20,1],[.72,18,7],[.85,13,-2],[1,8,7]]]]},
 Robot:{name:'Software update',line:'Updating... done!',faces:[[0,1],[.75,9]],props:[
   ['sssssssssssss/s...........s/sssssssssssss','[    ]','s',[[0,-6,-21],[1,-6,-21]]],
   ['ccc','=','c',[[.1,-5,-20],[.3,-5,-20]]],['cccccc','==','c',[[.3,-5,-20],[.55,-5,-20]]],['ggggggggggg','====','g',[[.55,-5,-20],[1,-5,-20]]]]},
 Mushroom:{name:'New sprout',line:'A tiny friend!',faces:[[0,2],[.5,6]],props:[
   ['.r./rwr','n','r',[[.1,15,9],[.3,15,9]]],['.rrr./rrwrr/..w..','n','r',[[.3,14,8],[.55,14,8]]],
   ['..rrr../.rwrrr./rrrrwrr/..www../..wkw../..www..','(")','r',[[.55,13,5],[1,13,5]]]]},
 Octopus:{name:'Juggling',line:'Eight arms, three balls!',faces:[[0,2],[.3,3]],props:[0,.12,.24].map((at,i)=>
   [['rrr/rwr/rrr','yyy/ywy/yyy','ccc/cwc/ccc'][i],'o','ryc'[i],[[at,-18,4],[at+.12,-9,-17],[at+.24,7,-17],[at+.36,16,4],[at+.48,7,-17],[at+.6,-9,-17],[at+.72,-18,4]]])},
 Bat:{name:'Moonrise',line:'My kind of night!',faces:[[0,2],[.4,3]],motion:1,props:[
   ['..yyy./.yyy../yyy.../yyy.../.yyy../..yyy.','C','y',[[0,20,12],[.5,17,-19],[1,17,-19]]],
   ['.w./www/.w.','*','w',[[.5,-20,-16],[1,-20,-16]]],['w','.','w',[[.6,-12,-20],[1,-12,-20]]]]},
 'Coffee Cup':{name:'Two sugars',line:'Two sugars, please!',faces:[[0,2],[.35,5],[.75,3]],props:[
   ['wwww/wssw/wssw/wwww','#','w',[[0,-5,-23],[.3,-5,-9]]],['n..n..n/.n.n.n.',"'.'",'n',[[.3,-7,-13],[.42,-7,-15]]],
   ['wwww/wssw/wssw/wwww','#','w',[[.4,1,-23],[.7,1,-9]]],['n..n..n/.n.n.n.',"'.'",'n',[[.7,-1,-13],[.82,-1,-15]]]]},
 Fox:{name:'Leaf pounce',line:'Gotcha, leaf!',faces:[[0,2],[.7,3]],props:[
   [['..oo/.ooo/oyo./n...','oo../ooo./.oyo/...n'],'%','o',[[0,-12,-23],[.2,-20,-16],[.4,-10,-10],[.6,-20,-3],[.8,-13,7],[1,-13,7]]]]},
 Dog:{name:'Fetch',line:'I got it! I got it!',faces:[[0,2],[.3,5],[.6,3]],motion:1,props:[
   ['w...w/wwwww/w...w','8=8','w',[[0,-27,-4],[.25,-4,-20],[.5,20,7],[.62,20,7],[.85,-2,4],[1,-2,4]]]]},
 Axolotl:{name:'Bubble blowing',line:'Blub blub blub!',faces:[[0,5],[.7,3]],props:[
   [bubbleArt,'o','c',[[0,0,2],[.2,9,-10],[.5,13,-23]]],[bubbleArt,'O','c',[[.2,0,2],[.4,-10,-10],[.7,-14,-23]]],[bubbleArt,'o','c',[[.45,0,2],[.65,7,-12],[1,5,-23]]]]},
 Cactus:{name:'Rain day',line:'Finally, rain!',faces:[[0,2],[.3,3]],motion:2,props:[
   ['...sss...../.sssssss.../sssssssssss/sssssssssss','(~~~)','s',[[0,-27,-23],[.25,-5,-23],[.85,-5,-23],[1,24,-23]]],
   ...[-13,-6,5,13].map((x,i)=>['c/c',"'",'c',[[.25+i*.09,x,-19],[.45+i*.09,x,8]]]),...[-10,9].map((x,i)=>['c/c',"'",'c',[[.5+i*.1,x,-19],[.72+i*.1,x,8]]])]},
 Jellyfish:{name:'Light show',line:'Party lights on!',faces:[[0,1],[.15,9]],motion:2,props:[[-20,-14],[17,-16],[-22,4],[19,5],[-3,-21]].map(([x,y],i)=>
   [['.r./rrr/.r.','.y./yyy/.y.','.c./ccc/.c.','.v./vvv/.v.'].map((_,k,all)=>all[(k+i)%4]),'*','rycvr'[i],[[.1+i*.04,x,y],[1,x,y]]])},
 'Rubber Duck':{name:'Squeak squad',line:'Squeak squad, go!',faces:[[0,2],[.3,3]],props:[0,.14,.28].map(at=>
   [['..yy./..yko/yyyy./.yyy.','...../..yy./..yko/yyyyy'],'<")','y',[[at,-27,8],[at+.7,25,8]]])},
 Owl:{name:'Story time',line:'Shh. This is the good part.',faces:[[0,2],[.5,1],[.7,5]],props:[
   [['rrrrrrrrrrr/rwwwwkwwwwr/rwsswkwsswr/rwwwwkwwwwr/rwsswkwsswr/rrrrrkrrrrr'],'[=|=]','r',[[0,-5,14],[.15,-5,6],[1,-5,6]]]]},
 Turtle:{name:'Slow race',line:'Hey! Wait for me!',faces:[[0,2],[.6,5]],props:[
   [['...nn..k/..nyyn.g/..nyyngg/gggggggg','..nn..k./.nyyn.g./.nyyngg./.ggggggg'],'@_"','n',[[0,-27,8],[1,25,8]]]]},
 Unicorn:{name:'Rainbow',line:'Make a wish!',faces:[[0,2],[.3,9]],props:[...'royGbv'].map((key,i)=>
   [`${key}${key}/${key}${key}`,'*',key,[[.05*i,-25,8],[.05*i+.16,-18,-12],[.05*i+.33,-1,-22],[.05*i+.5,16,-12],[.05*i+.68,24,8]]])},
 Pumpkin:{name:'Trick or treat',line:'Trick or treat!',faces:[[0,2],[.3,3]],props:[[-19,'r',0],[15,'v',.15],[-14,'y',.3],[18,'c',.45]].map(([x,key,at])=>
   [`${key}.${key}${key}.${key}/.${key}ww${key}./${key}.${key}${key}.${key}`,'>o<',key,[[at,x,-23],[at+.35,x,8],[1,x,8]]])},
 'Boba Tea':{name:'Extra pearls',line:'Extra pearls, please!',faces:[[0,2],[.3,3]],props:[[-8,0],[-2,.14],[-7,.28],[-1,.42]].map(([x,at])=>
   [pearlArt,'o','n',[[at,x,-23],[at+.3,x,-10]]])},
 Capybara:{name:'Bird friend',line:'Everyone is welcome.',faces:[[0,0],[.45,1],[.8,3]],props:[
   [['.cc.../kccccc/occccb/..cc..','..c.../kcccc./occcbb/.c.c..'],"<'v",'c',[[0,27,-20],[.2,20,-22],[.4,3,-12],[1,3,-12]]]]},
 Phoenix:{name:'Spark shower',line:'Feel the warmth!',faces:[[0,1],[.2,9]],motion:1,props:[[-22,-18],[22,-18],[-24,2],[24,2],[-10,-22],[10,-22]].map(([x,y],i)=>
   [['.y./yoy/.y.','.o./oyo/.o.'],'*','yo'[i%2],[[.15+i*.06,Math.sign(x)*9,-2],[.6+i*.06,x,y]]])},
 'Retro Computer':{name:'Pong',line:'New high score!',faces:[[0,2],[.8,9]],props:[
   ['w/w/w/w','|','w',[[0,-14,-6],[.4,-14,-10],[.8,-14,-8],[1,-14,-5]]],['w/w/w/w','|','w',[[0,14,-8],[.2,14,-1],[.6,14,-3],[1,14,-4]]],
   ['yy/yy','o','y',[[0,-12,-5],[.2,12,0],[.4,-12,-9],[.6,12,-2],[.8,-12,-7],[1,12,-3]]]]},
 Astronaut:{name:'Flag planting',line:'One small hop for me!',faces:[[0,2],[.4,3]],motion:1,props:[
   ['srrrrr/srwwrr/srrrrr/s...../s...../s...../s...../s.....','|>','r',[[0,16,-22],[.35,16,4],[1,16,4]]],
   ['w..../.yy../..yyy/..yyy','*','y',[[.45,-24,-23],[.75,-14,-12]]]]},
 Sunflower:{name:'Bee visit',line:'Hello, little bee!',faces:[[0,2],[.45,6]],props:[
   [beeArt,'8<','y',[[0,26,-10],[.2,16,-18],[.4,-2,-21],[.55,-20,-12],[.7,-17,0],[.85,-22,-10],[1,-27,-18]]]]},
 Sushi:{name:'Chopstick escape',line:'Not today, chopsticks!',faces:[[0,2],[.3,5],[.7,4]],motion:2,props:[
   ['.......nn/......nn./.....nn../....nn.../...nn..../..nn...../.nn....../nn.......','//','n',[[0,24,-23],[.35,7,-17],[.5,9,-19],[.6,7,-17],[.85,26,-23]]],
   ['....nn/...nn./..nn../.nn.../nn....','/','o',[[0,27,-18],[.35,13,-11],[.5,15,-13],[.6,13,-11],[.85,27,-18]]]]}
}
const specialOf=body=>body===customBody?null:specials[parts[0][body]]
// The value at a time from a list of [time, ...values], in straight lines between them.
function between(path,time){
 const next=Math.max(1,path.findIndex(point=>point[0]>=time)),a=path[next-1],b=path[next]||a
 const part=b[0]===a[0]?1:Math.min(1,Math.max(0,(time-a[0])/(b[0]-a[0])))
 return a.slice(1).map((value,i)=>value+(b[i+1]-value)*part)
}
function specialFace(special,time){
 return special.faces.filter(([from])=>from<=time).pop()?.[1]
}
function shownProps({props},time){
 return props.filter(([,,,path])=>time>=path[0][0]&&time<path[path.length-1][0])
   .map(([art,letters,key,path])=>[Array.isArray(art)?art[Math.floor(time*24)%art.length]:art,letters,key,...between(path,time).map(Math.round)])
}
function drawSpecial(canvas,special,time,main){
 const ctx=canvas.getContext('2d')
 if(special.fade){
   ctx.save()
   ctx.globalCompositeOperation='destination-in'
   ctx.globalAlpha=between(special.fade,time)[0]
   ctx.fillRect(0,0,54,42)
   ctx.restore()
 }
 for(const [art,,,x,y] of shownProps(special,time))art.split('/').forEach((row,j)=>[...row].forEach((key,i)=>{
   if(key==='.')return
   ctx.fillStyle=key==='M'?main:propColors[key]
   ctx.fillRect(27+x+i,23+y+j,1,1)
 }))
}
// The same scene in letters, on the 25 by 14 grid.
function asciiSpecial(frame,special,time,main){
 const hidden=special.fade&&between(special.fade,time)[0]<.5
 const rows=fixedText(frame.art).split('\n').map(row=>hidden?Array(25).fill(' '):[...row]),tints={...frame.tints}
 for(const [art,letters,key,x,y] of shownProps(special,time)){
   const lines=art.split('/')
   const left=Math.round((27+x+lines[0].length/2)*25/54-letters.length/2),top=Math.min(13,Math.max(0,Math.floor((23+y+lines.length/2)/3)))
   ;[...letters].forEach((char,i)=>{
     if(left+i<0||left+i>24||char===' ')return
     rows[top][left+i]=char
     tints[top*25+left+i]=key==='M'?main:propColors[key]
   })
 }
 return {...frame,art:rows.map(row=>row.join('')).join('\n'),tints}
}
