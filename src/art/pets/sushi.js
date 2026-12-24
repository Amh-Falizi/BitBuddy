addPet({
 name:'Sushi',color:1,family:'Food',move:'Soy dip',
 fit:{hat:-9,collar:6,cape:[11,1],headphones:[4,2]},
 face:{gap:4,level:-1,lip:1,eye:'.xx/xwx/xxx',mouth:['smile','pout','dot','grin','flat','gasp'],
   paint({box}){for(const a of [-7,5])box(a,2,3,1,'#FF9AA8')}},
 draw({box,round,stamp,main,dark,beat,phase,sleeping,sink,stage}){
   // A little dish of soy sauce waits below, and the sushi dips into it.
   if(stage<3){
     round(-14,8,29,3,1,'#3F6FD8')
     round(-13,8,27,2,1,'#8FB4FF')
     box(-11,8,23,1,'#3A1F1A')
   }
   const dip=sleeping?1:[0,0,1,2,2,1,0,0][phase]
   if(dip===2&&stage<3)for(const side of [-1,1]){
     box(side*14,5,1,2,'#6B3A2A')
     box(side*16,3,1,1,'#6B3A2A')
   }
   sink(dip-2)
   round(-10,-4,21,14,4,'#D9CDB8')
   round(-10,-4,21,13,4,'#FFFDF5')
   for(const [a,b] of [[-8,4],[-5,7],[6,6],[8,1],[-9,0],[3,8],[-2,6]])box(a,b,2,1,'#E8DFCC')
   // Salmon drapes over the rice.
   round(-12,-9,25,8,3,dark)
   round(-12,-9,25,6,3,main)
   for(let i=0;i<4;i++)stamp(-10+6*i,-9,['..ww','.ww.','.ww.','ww..','w...'],{w:'#FFE3D6'})
   box(-11,-3,2,2,main)
   box(10,-3,2,2,main)
 },
 evolutions:{
   2:{back({art,beat}){art(-20,3,'..lll../.lllll./llLlll./lllllL./.LLLL..');art(14,2,'...ppp./.pprrpp/pprpprp/.pprrpp/..pppp.')},
     front({art,phase}){const shine=phase<4?'w':'y';art(-8,-12,`...${shine}ff..ff${shine}...f./.ffff${shine}fffff${shine}fff/fffyffffyffffffyf/.aa.aaa.aaa.aaa..`);art(4,-15,'.L/lLL/.LL')}},
   3:{back({art,dot,phase,beat}){
       // A wooden boat with a sail carries it across the waves.
       // The mast stands behind on the right, clear of the sushi.
       dot(16,-16,1,22,'N');dot(17,-16,1,22,'n')
       art(18,-15,'w...../ww..../www.../wrrw../wrrrw./wrrrww/wrrwww/wwwwww/wwwwww')
       art(11,-13,'....w/...ww/..www/.wwww/wwwww/wwwww/wwwww')
       art(-22,-7+beat,'.rrr./rrrrr/ryyyr/rywyr/ryyyr/rrrrr/.rrr./..a..');dot(-20,1,1,6,'n')
       art(-23,2,'NN....../NnN...../NnnN..../.NnnnNNN/..Nnnnnn');art(16,2,'......NN/.....NnN/....NnnN/NNNnnnN./nnnnnN..')},
     front({art,dot,phase}){
       dot(-20,7,41,1,'a');dot(-19,8,39,2,'n');dot(-17,10,35,1,'N')
       for(let i=0;i<6;i++)dot(-15+6*i,9,2,1,'N')
       for(let i=0;i<8;i++)dot(-23+6*i+(phase>>1)%3,11,4,1,i%2?'c':'b')
       art(-6,-10,'ff.fff.ff.fff/fyffyfffyffyf')}}
 },
 ascii:{head:'/=/=/=\\',eyeGap:3,faces:['o  u  o','-  -  -','o  .  O','^  U  ^','B--u--B','O  o  O'],
   draw({line,sides,put,base,center,up,phase,sleeping}){
     put(base-3,center-4,'(');put(base-3,center+4,')')
     line(-1,'(_______)')
     line(0,'\\=======/')
     if(!sleeping&&(phase===3||phase===4))sides(-1," '","' ")
   },
   evolutions:[[[-4,'o0Oo0Oo','f'],[-1,'(@|@)','L'],[0,'~|~','p']],[[-6,'!\\','w'],[-5,'!##\\','w'],[-4,'!###\\','w'],[-1,'\\\\|//','n'],[0,'\\_|_/','n'],[1,'~^~^~^~^~^~^~^~','b']]]},
 small:{head:'▟███▙',feet:'▀▀▀▀▀'}
})
