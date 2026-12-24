addPet({
 name:'Boba Tea',color:1,family:'Food',move:'Bouncing pearls',
 fit:{hat:-8,collar:4,headphones:[1,1]},
 face:{gap:4,level:-1,eye:'.x./xwx/xxx',mouth:['smile','pout','dot','grin','flat','gasp'],
   paint({box}){for(const a of [-7,5])box(a,1,3,1,'#FF9A9A')}},
 draw({box,round,stamp,main,dark,beat,phase,sleeping,stage}){
   const glass='#EAF3FF',edge='#A9BAD6'
   // The straw leans out of the lid.
   if(stage<3)for(let i=0;i<9;i++)box(4+Math.floor(i/4),-8-i,2,1,i%3?'#FFF1D4':'#FF6D80')
   round(-7,8,15,3,1,edge)
   for(let i=0;i<14;i++){
     const half=8-Math.floor(i/5)
     box(-half-1,-4+i,2*half+3,1,edge)
     box(-half,-4+i,2*half+1,1,i<2?cream:main)
     box(half-1,-4+i,1,1,dark)
   }
   box(-7,-2,1,7,glass)
   round(-10,-8,21,4,1,edge)
   round(-9,-7,19,2,1,glass)
   // Pearls hop at the bottom, one after another.
   for(let i=0;i<5;i++){
     const hop=sleeping?0:[0,1,2,1,0,0,0,0][(phase+i*3)%8]
     box(-5+i*2+(i>2?1:0),8-hop,2,2,'#4A2B32')
     box(-5+i*2+(i>2?1:0),8-hop,1,1,'#8A5A63')
   }
   box(-4,5,1,1,dark)
   box(3,6,1,1,dark)
 },
 evolutions:{
   2:{back({art,beat}){art(-16,-12,'..yyyy../.yffffy./yfwfwffy/yffwfffy/yfwfwffy/.yffffy./..yyyy..');art(12,-2-beat,'.rr./rrrr/rwrr/rrrr/.rr.')},
     front({art,both}){art(-9,-10,'...wwwww..www...../.wwwwwwwwwwwwww.../wwwiwwwwiwwwwwwww./wwwwwwwwwwwwwwwwww/.ww..www...ww..ww.');art(-4,4,'r.r.r.r.r/.rrwgwrr.')}},
   3:{back({art,dot,blob,phase,beat}){
       // A paper parasol shades the cup while pearls glow around it.
       for(let y=0;y<7;y++){const half=[4,9,13,16,18,19,20][y];for(let x=-half;x<=half;x++)dot(x,-17+y,1,1,Math.floor((x+21)/6)%2?'b':'w')}
       for(let x=-20;x<=20;x+=5)dot(x,-10,1,1,'g')
       dot(0,-10,1,3,'n')
       for(let i=0;i<6;i++){
         const angle=(i/6+phase/48)*2*Math.PI,a=Math.round(17*Math.cos(angle)),b=Math.round(4+6*Math.sin(angle))
         blob(a,b,2,'V');dot(a,b-1,1,1,'c');dot(a-1,b,1,1,'v')
       }},
     front({art,both,dot,phase}){const glow=phase<4?'c':'w';art(-10,-8,'ggggggggggggggggggggg');dot(-9,-5,19,1,'g');art(-4,4,`g.g.${glow}.g.g/.gg${glow}w${glow}gg./...g${glow}g...`);for(let i=0;i<5;i++)dot(-5+i*2+(i>2?1:0),8,1,1,glow)}}
 },
 ascii:{head:'[=====]',eyeGap:3,faces:['o  u  o','-  -  -','o  .  O','^  U  ^','B--u--B','O  o  O'],
   draw({line,put,base,center,phase,sleeping}){
     put(base-4,center+2,'//')
     line(-1,sleeping?'\\       /':['\\ o   o /','\\   o   /','\\ o   o /','\\  o o  /'][phase>>1])
     line(0,'\\ooooo/')
   },
   evolutions:[[[-4,'(~~)','w'],[-3,'(%)|','f'],[-2,'|.@','r'],[-1,'|@','r']],[[-6,'.-^-.','r'],[-5,'.-/_/_\\_\\-.','r'],[-4,'/_/_|_\\_\\','r'],[-3,'||','n'],[-2,'o|o','c'],[-1,'o|o','c'],[0,'*|*','c']]]},
 small:{head:'▄▄▄▌▄',feet:'▚●●●▞'}
})
