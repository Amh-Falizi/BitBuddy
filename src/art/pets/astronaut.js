addPet({
 name:'Astronaut',color:5,family:'Space',move:'Zero gravity',
 fit:{hat:-9,collar:5,headphones:[2,1]},
 face:{gap:3,level:-2,lip:1,eye:'.x./xwx/xxx',mouth:['smile','pout','dot','grin','flat','gasp'],
   paint({box,round,stamp}){
     // A face behind a dark visor with a bright reflection.
     round(-8,-7,17,11,3,'#1F2C55')
     round(-6,-5,13,9,3,'#FFD9B8')
     stamp(-6,-6,['.www','ww..','w...'],{w:'#FFFFFF'})
     for(const a of [-5,4])box(a,1,2,1,pink)
   }},
 draw({box,round,stamp,main,dark,beat,phase,sleeping,sink,hatted}){
   // The whole suit drifts up and down.
   sink(sleeping||hatted?0:-[0,0,1,2,2,2,1,0][phase])
   const white='#F2F5FF',grey='#AEB8D0'
   round(-9,0,19,9,2,'#6A7596')
   for(const side of [-1,1]){
     round(side*9-2,3+(side*(beat-1)>0?1:0),5,5,2,grey)
     round(side*9-2,3+(side*(beat-1)>0?1:0),4,4,1,white)
     box(side*9-1,7,3,2,main)
     round(side*4-2,7,5,4,1,white)
     box(side*4-2,9,5,2,main)
   }
   round(-7,2,15,7,2,white)
   box(-7,7,15,1,main)
   round(-3,4,7,3,1,dark)
   box(-2,5,1,1,'#FF6D80');box(0,5,1,1,'#FFD34E');box(2,5,1,1,'#8FDC92')
   round(-10,-9,21,15,5,grey)
   round(-10,-9,21,14,5,white)
   round(-11,-4,3,5,1,main)
   round(9,-4,3,5,1,main)
   box(9,-12,1,4,grey)
   box(8,-13,3,1,phase<4?'#FF6D80':'#FFD34E')
 },
 evolutions:{
   2:{back({both,beat}){both(11,-5,'IIII.../wiiiII./wiiiiII/wrrriII/wrrriII/wiiiiII/wiiiiII/wiiiiII/wiiiII./NNNNN../.NNN...');both(12,6,beat?'ffff/fyyf/.yw./.yy./..y.':'ffff/fyyf/.yw./..y.')},
     front({art,dot}){dot(-10,-8,3,1,'g');dot(8,-8,3,1,'g');art(3,2,'BBBB/BywB/BBBB');dot(-7,7,15,1,'g')}},
   3:{back({blob,dot,phase}){
       // Planets circle on a dotted orbit.
       for(let i=0;i<28;i++){const angle=i*Math.PI/14;dot(Math.round(20*Math.cos(angle)),Math.round(-2+11*Math.sin(angle)),1,1,'I')}
       const place=t=>{const angle=(phase/48+t)*2*Math.PI;return [20*Math.cos(angle),-2+11*Math.sin(angle)]}
       const [a,b]=place(.62);blob(a,b,3.6,'a');blob(a-.6,b-.6,2.4,'g');dot(Math.round(a)-6,Math.round(b),13,1,'w')
       const [c,d]=place(.92);blob(c,d,2.5,'R');blob(c,d,1.6,'r')
       const [e,f]=place(.3);blob(e,f,2.6,'L');dot(Math.round(e)-1,Math.round(f)-1,2,1,'l');dot(Math.round(e),Math.round(f)+1,2,1,'b')
       for(const [x,y,t] of [[-14,-15,0],[15,-16,4],[-22,8,2],[22,9,6]])if((phase+t)%8<5)dot(x,y,1,1,'w')},
     front({art,both,dot}){art(-4,-12,'....g..../..g.g.g../.gg.r.gg./.ggggggg.');dot(-10,-5,2,7,'g');dot(9,-5,2,7,'g');art(-4,3,'ggggggggg/g.gVVVg.g/..gVyVg../...ggg...')}}
 },
 ascii:{head:'.-"""-.',eyeGap:3,faces:['o  u  o','-  -  -','o  .  O','^  U  ^','B--u--B','O  o  O'],
   draw({line,sides,up}){line(-1,'/[ooo]\\');line(0,'d|_|_|b');sides(-2,'[',']');if(!up)sides(-1,'',' .')},
   evolutions:[[[-1,'[]|[]','I'],[0,'V|V','f'],[1,'*|*','y']],[[-5,'.  * .   .','w'],[-4,'(_)   |   o','g'],[-3,'. |.','I'],[-2,'.  |  .','I'],[-1,'.  | (O)','r'],[0,'* . | . ','w'],[1,". ' - ' .",'I']]]},
 small:{head:'▟▀▀▀▙',feet:'▘▀ ▀▝'}
})
