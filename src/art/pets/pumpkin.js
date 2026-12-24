addPet({
 name:'Pumpkin',color:0,family:'Spooky',move:'Candle flicker',
 fit:{hat:-6,collar:6,cape:[12,-1],headphones:[3,1]},
 face:{gap:5,level:-1,lip:2,eye:'..x/.xx/xyx',mouth:['carved','carvedFlat','carvedFlat','carvedGrin','carved','carvedGasp'],
   paint({box,palette,phase}){
     palette.y=palette.w=[0,3,4,6].includes(phase)?'#FFF0A0':'#FFD03E'
     palette.r='#FFB02E'
     box(0,0,1,1,ink)
     for(const a of [-9,8])box(a,2,2,1,'#FF7A5C')
   }},
 mouths:{carved:'x.......x/xyx.x.xyx/.xyyxyyx./..xxxxx..',carvedFlat:'x.x.x.x/xxxxxxx',carvedGrin:'xxxxxxxxx/xyxyyyxyx/.xyyyyyx./..xxxxx..',carvedGasp:'.xxx./xyyyx/xyyyx/.xxx.'},
 draw({box,round,stamp,main,dark,beat,phase}){
   const deep=shade(main,.62)
   for(const a of [-6,2])round(a,8,5,3,1,deep)
   round(-12,-5,25,14,5,deep)
   round(-12,-5,25,13,5,dark)
   round(-9,-6,19,14,5,main)
   round(-11,-4,5,11,2,main)
   round(7,-4,5,11,2,main)
   for(const a of [-7,7]){
     box(a,-3,1,8,dark)
     box(a-Math.sign(a),-5,1,2,dark)
   }
   box(-2,-6,1,2,dark)
   box(3,-6,1,2,dark)
   box(-9,-2,1,3,cream)
   // A curly stem sways above a leaf.
   const sway=beat>1?1:0
   stamp(-2,-10,['..ss.','.ss..','.sss.','sssss'],{s:'#5F8F45'})
   stamp(2+sway,-9,['.ll..','lllll','.lll.'],{l:'#8FDC92'})
 },
 evolutions:{
   2:{back({both,beat}){both(11,-6-beat,'...LLL../..L...L./.....LL./..LLL.../.L..lll./L..lllll/L...lll./.L...l../..LLL...')},
     front({art,both}){art(-8,-8,'.lL.........Ll./lllL..lLl..Llll/.lL..lllll..Ll.');both(8,4,'.l./lLl/.L.');art(-4,7,'L.lLlLl.L/.LLLLLLL.')}},
   3:{back({both,art,blob,dot,beat,phase}){
       // Small lanterns and bats float around the haunted crown.
       for(const [side,lift] of [[-1,beat],[1,1-beat]]){
         const a=side*18,b=-1-lift
         blob(a,b,3.4,'f');blob(a,b,2.4,'#FF995C')
         dot(a-2,b-1,1,1,'y');dot(a+1,b-1,1,1,'y');dot(a-1,b+1,3,1,'y');dot(a,b-5,1,2,'L')
       }
       both(11,-14+beat,beat?'v.....v/vv.v.vv/.vvvvv./..v.v..':'......./.vv.vv./vvvvvvv/v..v..v')
     },
     front({art,both,phase}){const flame=phase%4<2?'y':'w';art(-7,-13,`..${flame}....${flame}....${flame}../..f....f....f../..w...www...w../g.w..gwwwg..w.g/gggg.ggggg.gggg/ggggggrvrgggggg/.aaaaaaaaaaaaa.`);both(8,5,'.g/gg');art(-4,7,'gvgvgvgvg/.g.g.g.g.')}}
 },
 ascii:{head:' ._Y_. ',eyeGap:3,faces:['^ vVv ^','- vvv -','^ v.v O','^ VVV ^','B-vVv-B','O (V) O'],
   draw({line,sides,up}){sides(-2,'(',')');line(-1,'((| | |))');line(0,up?"'=\"==\"='":"'=\"~~\"='")},
   evolutions:[[[-4,'~S@S~','L'],[-2,'S|S','L'],[-1,'@|@','L'],[0,'~|~','L']],[[-5,"' ' '",'y'],[-4,'|WWW|','g'],[-4,'^v^|^v^','v'],[-2,'(^)|(^)','f'],[-1,'~|~','v'],[0,'~~|~~','v']]]},
 small:{head:'▄▄▚▄▄',feet:'▀▀▀▀▀'}
})
