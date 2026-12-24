addPet({
 name:'Turtle',color:4,family:'Ocean',move:'Shell tuck',
 fit:{cape:[11,0],collar:5},
 face:{gap:5,level:-1,eye:'.xx/xwx/.xx',mouth:['wide','flat','skew','grin','smile','gasp'],
   paint({box}){for(const a of [-7,6])box(a,1,2,1,pink)}},
 draw({box,round,stamp,main,dark,phase,sleeping,sink}){
   const shell='#9A6A3F',rim='#6E4628',light='#C4925A'
   round(-13,-5,27,14,6,rim)
   round(-12,-5,25,12,5,shell)
   // Shell plates show around the head.
   for(const side of [false,true]){
     const plate=['..ll','.lll','lll.','ll..','....','.lll','llll','lll.']
     stamp(side?9:-12,-3,side?flip(plate):plate,{l:light})
   }
   for(const a of [-11,7])round(a,7,5,4,1,dark)
   round(-7,3,15,7,2,dark)
   round(-6,3,13,6,2,cream)
   box(-6,6,13,1,'#E8CFA6')
   for(const a of [-7,3])round(a,9,5,2,1,main)
   // The head sinks into the shell and pops back out.
   sink(sleeping?3:[0,0,1,3,3,1,0,0][phase])
   round(-8,-6,17,11,4,dark)
   round(-8,-6,17,10,4,main)
   box(-5,-5,4,1,cream)
   for(const [a,b] of [[2,-5],[4,-4],[1,-4]])box(a,b,1,1,dark)
 },
 evolutions:{
   2:{back({art,both,beat}){both(8,-8,'..LL.../.LlLL../LlLlLL./LLlLLlL/.LLLlLL/...LLLL');art(10,-13-beat,'..r../.rwr./rrrrr/..w../..w..');art(-14,-11-beat,'.p./pyp/.p./.L./.L.')},
     front({art,both}){art(-4,-8,'..l.l../.lLlLl./lLlLlLl');both(6,8,'.L/Ll');art(-3,4,'l.l.l.l/.L.L.L.')}},
   3:{back({art,both,dot,phase,beat}){
       // An island with palm trees and a volcano rides on the shell.
       art(-9,-16,'......y..y.y......./.......yrfry......./.....nnfyfrNN....../.....nnnfynNN....../....nnnnfnnNNN...../...nnNnnynnnNNN..../...nnnnnnnnnNNN..../..nnnnnNnnnnNNNN.../.nnnnnnnnnNnnNNNN../nnnnnnnnnnnnnNNNNN.')
       both(9,-13-beat,'.LL.LLL./LllLllLL/L.LllL.L/..LnnL../..nn..../.nn...../.nn...../nn....../nn......')
       for(let i=0;i<4;i++)dot(-2+i*2-(phase>>2),-17+((i+phase)%3),1,1,'y')
     },
     front({art,both,dot,phase}){art(-4,4,'g.g.g.g.g/.gcgwgcg./..g.g.g..');for(let i=0;i<5;i++)dot(-17+8*i+(phase>>1)%3,10,3,1,'c');both(6,8,'gg')}}
 },
 ascii:{head:' .---. ',eyeGap:3,faces:['o \\_/ o','- ___ -','o \\_. O','^ \\U/ ^','B-\\_/-B','O (_) O'],
   draw({line,sides,up}){line(-1,up?'/#|___|#\\':'/##___##\\');line(0,'(_/"-"\\_)');sides(-2,up?'':'/',up?'':'\\')},
   evolutions:[[[-4,',v,v,','L'],[-3,'.@|@.','L'],[-1,',|,','L']],[[-5,'/^\\','I'],[-4,'/   \\','I'],[-4,'\\Y/|\\Y/','L'],[-3,'||/|\\||','n'],[-2,'.:|:.','y'],[-1,'(::|::)','y'],[0,'~~~|~~~','c']]]},
 small:{head:'▟███▙',feet:'▀▄▄▄▀'}
})
