addPet({
 name:'Unicorn',color:7,family:'Fantasy',move:'Horn glow',
 fit:{collar:5},
 face:{gap:5,level:-2,lip:2,eye:'.xx/xwx/xxx',mouth:['smile','pout','tilt','grin','smile','gasp'],
   paint({box,round}){
     round(-4,0,9,5,2,'#FFD3DE')
     for(const a of [-2,2])box(a,1,1,1,'#C77F95')
     for(const a of [-7,6])box(a,1,2,1,pink)
   }},
 draw({box,round,stamp,main,dark,beat,phase,sleeping,hatted}){
   const mane={r:'#FF7FAE',v:'#A98BFF',b:'#6FCBFF'}
   // The tail swishes behind the body.
   stamp(6,2-(beat>1?1:0),['..rr...','.rrvv..','.rvvbb.','..vvbb.','...vbb.','....bb.','...bb..'],mane)
   round(-6,2,13,9,3,dark)
   round(-5,3,11,7,2,main)
   for(const a of [-6,2]){
     round(a,8,5,3,1,main)
     box(a,10,5,1,'#B699FF')
   }
   for(const side of [-1,1]){
     box(side*7-(side<0?0:1),-9,2,4,main)
     box(side*7,-10,1,1,main)
     box(side*7-(side<0?0:0),-8,1,2,'#FFB3C8')
   }
   round(-8,-6,17,11,3,dark)
   round(-8,-6,17,10,3,main)
   stamp(-11,-7,['..rrrr.','.rrrvvr','rrvvvb.','rvvvb..','rvvbb..','.vvb...','.vbb...','..vb...','..b....'],mane)
   stamp(-3,-8,['.rrvv..','rrvvbb.','.rvvbb.','..v.b..'],mane)
   if(!hatted){
     const shine=!sleeping&&beat>1
     stamp(-1,-15,['..g','.gg','.ga','ggg','gag','ggg','agg'],{g:shine?'#FFF3B8':'#FFD75E',a:'#E0A32E'})
     if(shine)for(const [a,b] of [[-4,-14],[5,-12],[3,-16]])box(a,b,1,1,(phase&1)?cream:'#FFE27A')
   }
 },
 evolutions:{
   2:{back({both,beat}){both(8,-6-beat,'...rr.../..rvvr../.rvbbvr./.rvbbvr./..rvvr../...yy.../..rvvr../.rvbbvr./..rvvr../...rr...')},
     front({art,both,pair}){art(-7,-7,'.p.......p./pyp..r..pyp/.p..ryr..p./.....r.....'.split('/').map(row=>'..'+row+'..').join('/'));pair(3,10,4,1,'g');art(-4,4,'g.g.g.g.g/.g.gcg.g.')}},
   3:{back({both,dot,beat,phase}){
       // A rainbow arches over white wings.
       const bands=['#D94A62','#E08A32','#4E9E63','#3F6FD8']
       for(let y=-16;y<=8;y++)for(let x=-21;x<=21;x++){
         const band=Math.floor(20.6-Math.hypot(x,(y-4)*1.02))
         if(band>=0&&band<4)dot(x,y,1,1,bands[band])
       }
       both(7,-6-beat,'........wwww/......wwwwiw/....wwwwiiww/..wwwwiiwwww/.wwwiiwwwwi./wwwiiwwwwiw./wwiiwwwiiww./wwiwwwiwww../.wwwiiwww.../..wwwww.....')
       for(const [a,b,t] of [[-22,-8,0],[22,-10,3],[21,4,5],[-22,6,2]])if((phase+t)%8<4){dot(a-1,b,3,1,'y');dot(a,b-1,1,3,'y')}},
     front({art,both,pair}){art(-5,-8,'g....g....g/gg..gcg..gg/.ggggwgggg.');pair(3,10,4,1,'g');art(-4,4,'ggggggggg/.gpgcgpg./..ggcgg../....g....')}}
 },
 ascii:{head:'/\\_|_/\\',eyeGap:3,faces:['o . . o','- . . -','o . . O','^ \'u\' ^','B-.-.-B','O .o. O'],
   draw({line,sides,put,base,center,up,phase,sleeping}){
     put(base-4,center,'/');line(-1,'\\\\ (_) /');line(0,'(")_(")')
     sides(-1,'',up?' ~S':' ~Z')
     if(!sleeping&&phase>2&&phase<6)put(base-4,center+2,'*')
   },
   evolutions:[[[-3,'S|S','r'],[-2,'S|S','v'],[-1,'S|','b'],[0,'*|*','g']],[[-5,'.-~=~=~-.','r'],[-4,'(/ \\)','g'],[-4,'(/|\\)','y'],[-3,'((/|\\))','b'],[-2,'/==|==\\','w'],[-1,'<==|==>','w'],[0,'*|*','g']]]},
 small:{head:'▙ ▲ ▟',feet:'▀ ▀ ≈'}
})
