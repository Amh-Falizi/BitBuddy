addPet({
 name:'Phoenix',color:0,family:'Fantasy',move:'Flame burst',
 fit:{ownWings:true},
 face:{gap:4,level:-1,lip:1,eye:'xxx/xwx/.xx',mouth:['beak','bill','bill','chirp','beak','chirp'],
   paint({box,round}){
     round(-6,-2,13,6,2,'#FFE9B0')
     for(const a of [-7,5])box(a,2,3,1,'#FF7A5C')
   }},
 draw({box,round,stamp,main,dark,beat,phase,sleeping,hatted,wearBack,stage}){
   const red='#E0452F',yellow='#FFD34E',flare=sleeping?0:beat
   // Tail plumes hang behind the feet.
   for(const side of [-1,1])for(let i=0;i<7;i++)box(side*(5+i)-1,6+Math.floor(i*.6),3,2,i>4?yellow:red)
   const wing=['......r.','....rrr.','..rrmmr.','.rmmmmrr','rmmmyymr','mmmyyymr','mmyyymr.','.myymr..','..mrr...']
   const palette={r:red,m:main,y:yellow}
   stamp(5,-1-flare,wing,palette)
   stamp(-12,-1-flare,flip(wing),palette)
   wearBack()
   round(-6,2,13,9,4,dark)
   round(-5,2,11,8,4,main)
   stamp(-3,4,['yyyyyyy','.yyyyy.','..yyy..','...y...'],{y:yellow})
   for(const a of [-4,2])box(a,10,3,1,'#FFB342')
   if(!hatted)stamp(-4,-11-(phase>>2),['....r....','.r..rr...','.rr.ryr.r','rryrryyrr','.ryyyyyr.','..rryrr..'],{r:red,y:yellow})
   round(-8,-6,17,11,4,dark)
   round(-8,-6,17,10,4,main)
   // Sparks leap up when the wings are highest.
   if(flare>1&&stage<2)for(const side of [-1,1]){
     box(side*13,-5-flare,1,2,yellow)
     box(side*10,-9-flare,1,1,red)
     box(side*15,-1-flare,1,1,cream)
   }
 },
 evolutions:{
   2:{back({trail,blob,dot,beat}){
       // Long plumes fan out behind, each with an eye at the tip.
       for(const side of [-1,1])for(const [a,b,bend] of [[20,3,2],[20,-6,3],[14,-13,3]]){
         trail(side*3,6,side*a,b-beat,side*bend,1.6,2.3,'R');trail(side*3,6,side*a,b-beat,side*bend,.8,1.3,'f')
         blob(side*a,b-beat,2.6,'a');blob(side*a,b-beat,1.8,'y');blob(side*a,b-beat,1,'B')}},
     front({art,both}){art(-1,-5,'.y./ywy/.y.');both(5,3,'g./gg/.g')}},
   3:{back({both,dot,trail,beat,phase}){
       // Blazing wings, brightest at the shoulder.
       both(5,-14-Math.min(beat,1),'............R..../.........R..RR.../........RR.RfR..R/......RRfRRffR.RR/.....RffffffyfRfR/...RRfffffyyffffR/..RffffyfyyyfffR./.RfffyyyyyyffffRR/RfffyyywyyyfyffR./RffyywwwyyffffR../RfyywwwyyyffRR.../RfyywwyyyffffR.../.RfyyyyffRRfR..../..RfffffR..RR..../...RRRRR.........')
       for(const [a,b,t] of [[-21,6,0],[21,3,3],[-9,-15,5],[10,-15,2]])dot(a,Math.max(-16,b-((phase+t)%8>>1)),1,2,(phase+t)%4<2?'y':'f')},
     front({art,both}){art(-4,-8,'B...B...B/iB.BcB.Bi/.iiBwBii.');art(-4,4,'g.g.g.g.g/.ggBcBgg./...gBg...')}}
 },
 ascii:{head:' ,/^\\, ',eyeGap:3,faces:['o <v> o','- <v> -','o <.> O','^ <V> ^','B-<v>-B','O <O> O'],
   draw({line,sides,up,phase,sleeping}){
     sides(-2,up?'':'\\\\',up?'':'//');sides(-1,up?'//':' ',up?'\\\\':' ')
     line(-1,'/ vvv \\');line(0,'~^U^U^~')
     if(!sleeping&&phase>2&&phase<6)sides(-3,"*'","'*")
   },
   evolutions:[[[-1,'~|~','f'],[0,'o~~|~~o','g'],[1,'o~~     ~~o','g']],[[-5,'* ^ * ^ *','y'],[-4,'\\\\\\ | ///','r'],[-3,'\\\\\\|///','r'],[-2,'\\\\\\\\|////','f'],[-1,'\\\\|//','f'],[0,'~~|~~','y'],[1,'*~  ~^~  ~*','y']]]},
 small:{head:'◥▟▲▙◤',feet:'≈▀ ▀≈'}
})
