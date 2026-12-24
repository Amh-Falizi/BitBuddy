addPet({
 name:'Owl',color:7,family:'Animals',move:'Head turn',
 fit:{hat:-5,ownWings:true},
 face:{gap:4,level:-1,lip:1,eye:'yyy/yxx/yxx',mouth:['owlBeak','owlBeak','owlTilt','owlOpen','owlBeak','owlOpen'],
   paint({box,round,palette}){
     palette.y='#FFC83D'
     for(const side of [-1,1]){
       round(side*4-3,-4,7,7,2,cream)
       box(side*7,2,1,1,'#E8CFA6')
     }
     box(0,-3,1,3,cream)
   }},
 mouths:{owlBeak:'.o./ooo/.o.',owlTilt:'oo./.oo/.o.',owlOpen:'.o./ooo/xrx/.o.'},
 draw({box,round,stamp,pair,main,dark,phase,sleeping,wearBack,look}){
   const deep=shade(main,.6)
   // Wings hug the body and lift a little as it breathes.
   const lift=!sleeping&&phase>3?1:0
   for(const side of [-1,1]){
     const wing=['.ddd.','ddddd','sddds','ddsdd','sddds','.dsd.','..d..']
     stamp(side<0?-10:6,2-lift,side<0?wing:flip(wing),{d:dark,s:deep})
   }
   wearBack()
   round(-6,1,13,10,3,dark)
   round(-5,2,11,8,3,main)
   round(-4,3,9,7,2,cream)
   stamp(-3,5,['d.d.d.d','.d.d.d.','d.d.d.d'],{d:dark})
   for(const a of [-4,2])stamp(a,10,['ooo'],{o:'#FFA83D'})
   // The head turns to one side, waits, then checks the other.
   const head=sleeping?0:[0,0,1,1,0,0,-1,-1][phase]
   look(head,head)
   for(const side of [-1,1])stamp(side<0?-9:6,-10,side<0?['d...','dd..','dmm.','mmmm','mmmm']:['...d','..dd','.mmd','mmmm','mmmm'],{d:deep,m:main})
   round(-8,-6,17,11,4,dark)
   round(-8,-6,17,10,4,main)
   stamp(-2,-6,['d.d.d','.d.d.'],{d:dark})
 },
 evolutions:{
   2:{back({art,both,beat}){both(6,-13-beat,'....I/...II/..IiI/.IiI./IiiI./IiI..');
       art(11,3,'RRRR.RRRR/RwwwRwwwR/RwIwRwIwR/RwwwRwwwR/RwIwRwIwR/RwwwRwwwR/.RRRRRRR.')},
     front({both,art}){both(5,-6,'.w/ww');art(-5,3,'BBBBBBBBBBB/.bBbBgBbBb./....ggg..../.....g.....')}},
   3:{back({both,dot,beat,phase}){
       // Wings that carry a map of the night sky.
       both(6,-14-beat,royalWing.replaceAll('d','V').replaceAll('s','v'))
       const stars=[[10,-4],[13,-6],[16,-9],[19,-8],[12,-1],[17,-5]]
       stars.forEach(([a,b],i)=>{for(const side of [-1,1])dot(side*a,b-beat,1,1,(phase+i)%8<5?'w':'y')})
       both(6,-13-beat,'....a/...aa/..agg/.agg./aggg./agg..')},
     front({art,both,phase}){const glow=phase<4?'w':'c';art(-3,-10,'..yy...../.yy....../.yy..y.../..yyy....');both(5,-6,'g');art(-5,3,`ggggggggggg/.VvVgygVvV./..Vgy${glow}ygV../...Vgygv.../....VgV....`)}}
 },
 ascii:{head:'/\\,_,/\\',eyeGap:3,
   faces:['O  v  O','-  v  -','O  v  o','^  v  ^','B--v--B','@  o  @'],
   draw({line,sides,put,base,center,up}){
     line(-1,up?'/)#:#(\\':'(/#:#\\)')
     line(0,'-"-"-')
   },
   evolutions:[[[-4,'\\\\   //'],[-1,'|[=|=]','r'],[-2,'|']],[[-5,'(*','y'],[-4,'\\\\   //','g'],[-4,'/^.|.^\\','v'],[-3,'/^*^|^*^\\','v'],[-2,'/^.^*|*^.^\\','v'],[-1,'\\*^/|\\^*/','v'],[0,'v|v','g']]]},
 small:{head:'▟▄ ▄▙',feet:' ▝ ▘ '}
})
