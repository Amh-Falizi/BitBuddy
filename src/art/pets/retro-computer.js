addPet({
 name:'Retro Computer',color:7,family:'Tech',move:'Typing',
 fit:{hat:-9,collar:5,cape:[11,0],headphones:[3,2]},
 face:{gap:4,level:-3,lip:0,eye:'.x./xxx/xxx',mouth:['led2','dash2','scan2','grin2','dash2','port2'],
   paint({box,round,palette,phase}){
     round(-9,-7,19,11,2,'#12251C')
     palette.x=palette.w='#7DFFA0'
     palette.r='#2E8F55'
     for(const row of [-6,2])box(-7,row,15,1,'#183326')
     if(phase<4)box(6,2,2,1,'#7DFFA0')
   }},
 mouths:{led2:'x.....x/.xxxxx.',dash2:'xxxxx',scan2:'...xx/xxx..',grin2:'xxxxxxx/.xrrrx./..xxx..',port2:'xxx/x.x/xxx'},
 draw({box,round,stamp,main,dark,beat,phase,sleeping}){
   const deep=shade(main,.6)
   round(-11,-9,23,15,2,deep)
   round(-11,-9,23,14,2,main)
   box(-9,4,8,1,deep)
   box(7,4,1,1,'#FF6D80')
   box(9,4,1,1,phase<4?'#7DFFA0':deep)
   box(-5,6,11,1,dark)
   // Keys press one after another.
   round(-12,7,25,4,1,deep)
   box(-12,7,25,2,dark)
   for(let i=0;i<8;i++){
     const down=!sleeping&&i===(phase*3)%8
     box(-11+3*i,down?8:7,2,1,down?'#7DFFA0':cream)
     box(-10+3*i,9,2,1,!sleeping&&i===(phase*5+2)%8?'#7DFFA0':cream)
   }
 },
 evolutions:{
   2:{back({art,trail,beat}){trail(10,4,19,8,-4,.8,.8,'k');trail(10,4,19,8,-4,.4,.4,'r');trail(-10,4,-19,8,4,.4,.4,'b')
       art(14,-6-beat,'BBwwwBB/BBwIwBB/BBwwwBB/BBBBBBB/BwwwwwB/BrrrrrB/BwwwwwB');art(-20,-3-beat,'RRwwwRR/RRwIwRR/RRwwwRR/RRRRRRR/RwwwwwR/RbbbbbR/RwwwwwR')},
     front({art,dot}){dot(-11,-10,23,2,'v');for(let i=0;i<7;i++)dot(-9+3*i,-10,1,1,'y')}},
   3:{back({dot,art,phase,beat}){
       // Holographic panels hover on both sides.
       const lit=phase<4?'c':'b'
       art(13,-13-beat,`ccccccccccc/cB.B.B.B.Bc/c.........c/c..${lit}....${lit}c/c.${lit}${lit}..${lit}${lit}.c/c${lit}..${lit}${lit}...c/c.........c/ccccccccccc`)
       art(-23,-11+beat,`ccccccccccc/cB.B.B.B.Bc/c.${lit}${lit}${lit}${lit}...c/c.........c/c.${lit}${lit}${lit}${lit}${lit}${lit}.c/c.........c/c.${lit}${lit}${lit}....c/ccccccccccc`)
       for(let i=0;i<5;i++){dot(13-i,0+i-beat,1,1,'b');dot(-13+i,1+i,1,1,'b')}
       for(let x=-16;x<=16;x+=2)dot(x,12-Math.round(Math.sqrt(256-x*x)/8),1,1,lit)},
     front({art,dot,phase}){const lit=phase<4?'c':'w';dot(-11,-9,23,1,'c');dot(-11,-9,1,14,'c');dot(11,-9,1,14,'c');art(-3,-15,`...${lit}.../..${lit}b${lit}../.${lit}bbb${lit}./..${lit}b${lit}../...${lit}...`)}}
 },
 ascii:{head:'._____.',eyeGap:3,faces:['0 \\_/ 0','- ___ -','0 _/  0','^ \\_/ ^','B-\\_/-B','0 [_] 0'],
   draw({line,sides,phase,sleeping}){
     line(-1,"'-------'")
     const keys=[...'[:::::::]']
     if(!sleeping)keys[1+(phase*3)%7]='#'
     line(0,keys.join(''))
     sides(-2,'|','|')
   },
   evolutions:[[[-4,'=======','v'],[-2,'[o]|[o]','r'],[-1,'[_]|[_]','r'],[0,'~|~','b']],[[-5,'<*>','c'],[-4,'.---. | .---.','c'],[-3,'!/\\/!  |  !===!','c'],[-2,"'---'|'---'",'c'],[-1,'\\|/','b'],[1,'. - ~ = ~ - .','b']]]},
 small:{head:'▛▀▀▀▜',feet:'▄▄▄▄▄'}
})
