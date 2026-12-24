addPet({
 name:'Capybara',color:0,family:'Animals',move:'Orange balance',
 fit:{collar:6,cape:[9,1]},
 face:{gap:6,level:-3,lip:3,eye:'.../xxx/.xx',mouth:['smile','flat','tilt','grin','flat','gasp'],
   paint({box,round}){
     // A long, square snout.
     round(-5,-2,11,7,2,'#A5653F')
     round(-4,-2,9,3,1,'#6E4028')
     box(-3,-1,2,1,ink)
     box(2,-1,2,1,ink)
     for(const a of [-8,6])box(a,0,3,1,pink)
   }},
 draw({box,round,stamp,main,dark,beat,phase,sleeping,hatted}){
   round(-10,2,21,9,4,dark)
   round(-9,2,19,8,4,main)
   for(const a of [-8,3])round(a,9,6,2,1,'#6E4028')
   for(const side of [-1,1]){
     round(side*7-2,-9,4,4,1,dark)
     box(side*7-1,-8,2,2,'#6E4028')
   }
   round(-9,-7,19,12,4,dark)
   round(-9,-7,19,11,4,main)
   for(const a of [-5,-1,4])box(a,-6,2,1,dark)
   // The orange tips one way, then the other, but never falls.
   if(!hatted){
     const tilt=sleeping?0:[0,1,1,0,0,-1,-1,0][phase]
     stamp(-3+tilt,-13,['..ooo..','.owooo.','oooooo.','ooooooq','.ooooq.','..qqq..'],{o:'#FFA02E',w:'#FFE0A0',q:'#D9731A'})
     stamp(tilt*2,-15,['l..','lll','.b.'],{l:'#8FDC92',b:'#5F8F45'})
   }
 },
 evolutions:{
   2:{back({dot,phase}){for(const [a,t] of [[-16,0],[15,3],[-13,5],[18,6]]){const rise=(phase+t)%8;for(let i=0;i<4;i++)dot(a+((i+rise)>>1)%2,4-rise-i*2,1,2,'i')}},
     front({art}){art(-9,4,'wwwwwwwwwwwwwwwwwww/wbbwwwbbwwwbbwwwbbw/.wwwwwwwwwwwwwwwww./...........wbbw..../...........wwww..../...........wbbw..../...........w.w.....')}},
   3:{back({art,both,dot,phase,beat}){
       // Lanterns light a steaming mountain spring.
       both(14,-14+beat,'...n..../..NNN.../.rrrrr../rryyyrr./rywwyrr./rryyyrr./.rrrrr../..NNN.../...g..../...g....')
       for(const [a,t] of [[-12,0],[12,4],[-9,6],[10,2]]){const rise=(phase+t)%8;for(let i=0;i<4;i++)dot(a+((i+rise)>>1)%2,-4-rise-i*2,1,2,'i')}
       dot(-21,4,43,6,'b')},
     front({art,dot,phase}){
       dot(-21,6,43,5,'b')
       for(let i=0;i<7;i++)dot(-20+6*i+(phase>>1)%4,7+i%3,3,1,'c')
       art(-23,5,'..IIII..../.IiiiIII../IiiiIIIoo./IIIIIIooo./.IIIoooo../..........');art(14,5,'...IIII.../.IIiiiII../IIiiiIIIo./.IIIIIooo./..IIoooo..')
       dot(-19,10,39,2,'B');art(-6,4,'wwwwwwwwwwwww/.wbbwwbwwbbw.')}}
 },
 ascii:{head:'n_____n',eyeGap:3,faces:['o [:] o','- [:] -','o [.] O','^ [v] ^','B-[:]-B','O [o] O'],
   draw({line,sides,put,base,center,phase,sleeping}){
     put(base-4,center+(sleeping?0:[0,1,1,0,0,-1,-1,0][phase])-1,'(@)')
     line(-1,'/       \\')
     line(0,'(uu___uu)')
   },
   evolutions:[[[-4,'(  ~  )','w'],[-2,'~|~','w'],[-1,'=|=','w']],[[-5,'~  ~  ~','w'],[-4,'[#]   |   [#]','r'],[-3,'[#] |[#]','r'],[-1,'~~|~~','b'],[0,'(@~|~@)','b'],[1,'~^~^~^~^~^~^~^~','b']]]},
 small:{head:'▄▄●▄▄',feet:'▀▀ ▀▀'}
})
