addPet({
 name:'Sunflower',color:2,family:'Nature',move:'Follows the sun',
 fit:{hat:-8,collar:7,headphones:[2,2],cape:[8,4]},
 face:{gap:3,level:-2,lip:0,eye:'.x./xwx/xxx',mouth:['smile','pout','dot','grin','flat','gasp'],
   paint({box,round}){
     round(-8,-8,17,14,4,'#7A4A2C')
     round(-7,-7,15,12,4,'#C98A52')
     for(const [a,b] of [[-4,-5],[0,-6],[4,-5],[-5,3],[5,3],[-2,4],[2,4]])box(a,b,1,1,'#7A4A2C')
     for(const a of [-5,4])box(a,0,2,1,'#FF7A6E')
   }},
 draw({box,round,stamp,main,dark,beat,phase,sleeping,look}){
   const green='#5FAF5B',deep='#3F7D46'
   box(-1,5,3,6,deep)
   box(-1,5,2,6,green)
   round(-5,10,11,1,1,'#7A4A2C')
   // The bloom turns from side to side after the light.
   const turn=sleeping?0:[-1,-1,0,1,1,1,0,-1][phase]
   look(turn,turn)
   for(let y=-13;y<=11;y++)for(let x=-13;x<=13;x++){
     const angle=Math.atan2(y,x),r=Math.hypot(x,y),petal=Math.cos(12*angle)
     if(r<10.9+1.9*petal)box(x,y-2,1,1,r<9||petal<-.45?dark:r>11.2?cream:main)
   }
   // Leaves wave in front of the lowest petals.
   box(-1,8,2,3,green)
   const leaf=['..ggg.','.ggggg','gglllg','.dggg.']
   stamp(4,7-(beat>1?1:0),leaf,{g:green,l:'#9BE08F',d:deep})
   stamp(-9,7-(beat>1?0:1),flip(leaf),{g:green,l:'#9BE08F',d:deep})
 },
 evolutions:{
   2:{back({both,trail,blob,dot,beat}){for(const side of [-1,1]){
         trail(0,9,side*17,2-beat,side*3,.9,.7,'L')
         for(let i=0;i<8;i++){const angle=i*Math.PI/4;blob(side*17+3.4*Math.cos(angle),-1-beat+3.4*Math.sin(angle),1.2,i%2?'f':'g')}
         blob(side*17,-1-beat,2.2,'N');dot(side*17-1,-2-beat,1,1,'k');dot(side*17+1,-2-beat,1,1,'k')}},
     front({art}){art(-5,8,'ffyfyfyfyff/.NnnnnnnnN./..NnnnnnN..')}},
   3:{back({dot,phase,beat}){
       // Sunbeams burst out behind the petals.
       for(let y=-17;y<=9;y++)for(let x=-22;x<=22;x++){
         const r=Math.hypot(x*.86,y+2),angle=Math.atan2(y+2,x*.86)
         // Pointed rays, alternately long and short.
         const turn=((angle/Math.PI*8)%1+1)%1,even=Math.floor(angle/Math.PI*8)%2===0
         const edge=13+(even?6:3.4)*(1-Math.abs(turn-.5)*2)+(even?beat*.5:0)
         if(r<edge)dot(x,y,1,1,r>edge-1.3?'y':r>13.2?'f':'R')
       }},
     front({art,both,dot,phase}){const lit=phase<4?'w':'y';art(-4,-13,`....${lit}..../.g..g..g./.gg.g.gg./.ggrgrgg./.aaaaaaa.`);art(-6,8,'gBgBgBgBgBgBg/.bbbbybybbbb./..BBBBBBBBB..');both(8,6,`.${lit}./${lit}${lit}${lit}/.${lit}.`)}}
 },
 ascii:{head:'\\|/|\\|/',eyeGap:3,faces:['o  u  o','-  -  -','o  .  O','^  U  ^','B--u--B','O  o  O'],
   draw({line,sides,put,base,center,up}){
     sides(-2,'=','=');line(-1,'/|\\|/|\\')
     put(base,center-4,up?' \\_)|(_/ ':' (_/|\\_) ')
   },
   evolutions:[[[-2,'(@)|(@)','f'],[-1,'\\|/','L'],[0,'\\_|_/','L'],[1,'[=======]','n']],[[-5,'\\  \\ | /  /','y'],[-4,'\\ \\WWW/ /','g'],[-3,'- -|- -','y'],[-2,'= =|= =','f'],[-1,'- -|- -','y'],[0,'/ /|\\ \\','y'],[1,'[#=#=#=#]','b']]]},
 small:{head:'✿▄▄▄✿',feet:' ◥▌◤ '}
})
