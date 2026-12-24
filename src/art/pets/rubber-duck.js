addPet({
 name:'Rubber Duck',color:2,family:'Tech',move:'Squeak and bob',
 fit:{collar:5,cape:[10,-1]},
 face:{gap:5,level:-2,lip:0,eye:'.xx/xwx/xxx',mouth:['duckSmile','duckFlat','duckFlat','duckGrin','duckFlat','duckGasp'],
   paint({box,palette}){
     palette.q='#D2601A'
     box(-7,1,2,1,'#FF9A6B')
     box(6,1,2,1,'#FF9A6B')
   }},
 mouths:{duckSmile:'..ooo../ooooooo/qoooooq/.qqqqq.',duckFlat:'..ooo../ooooooo/qqqqqqq',
   duckGrin:'..ooo../ooooooo/qxrrrxq/.ooooo.',duckGasp:'..ooo../.ooooo./.qxxxq./.qxrxq./..ooo..'},
 draw({box,round,stamp,main,dark,beat,phase,sleeping,sink}){
   // The body squashes on the beat, and the squeak pops out at the bottom of each bob.
   const squash=beat>1?1:0
   sink(squash)
   stamp(8,0,['....m.','..mmm.','.mmmmm','mmmmmd','mmmmd.'],{m:main,d:dark})
   round(-11-squash,3,23+2*squash,8-squash,3,dark)
   round(-11-squash,3,23+2*squash,6-squash,3,main)
   stamp(5,4,['mmmmm','dmmmd','.ddd.'],{m:main,d:dark})
   for(let i=0;i<4;i++){
     const wave=(i+Math.floor(phase/2))%2
     box(-13+7*i,10-squash-wave,5,1,'#8FDCFF')
   }
   if(beat===3&&!sleeping)for(const side of [-1,1]){
     box(side*12,-5,1,1,cream)
     box(side*13,-6,1,1,cream)
     box(side*12-(side<0?1:0),-2,2,1,cream)
   }
   round(-8,-6,17,11,4,dark)
   round(-8,-6,17,10,4,main)
   stamp(-2,-9,['..mm.','.mmm.','mmmm.'],{m:main})
   box(-5,-5,4,1,cream)
 },
 evolutions:{
   2:{back({art,beat}){
       // The bug it is helping you find.
       art(-19,3-beat,'R...R/.rrr./rRrRr/rrrrr/.rrr.')},
     front({art,dot,both}){
       // Debugging goggles pushed up on the forehead.
       dot(-9,-6,19,2,'n');art(-7,-9,'.aaaaa.aaaaa./aacccaaacccaa/acwccaaacwcca/aacccaaacccaa/.aaaaa.aaaaa.');dot(0,-7,1,1,'n')}},
   3:{back({dot,both,beat}){
       // A curling wave lifts the duck.
       both(9,-9-beat,'....wwww.../..wwccccw../.wccbbbbcw./wccbbbbbbcw/wcbb..bbbcw/.w.....bbcw/......bbbcw/.....bbbbcw/....bbbbbcw/...bbbbbbcw/..bbbbbbbbw/.bbbbbbbbb./bbbbbbbbbb./bbbbbbbbbb.')
       dot(-19,5,39,6,'b');dot(-17,11,35,2,'B')},
     front({art,both,dot,phase}){
       const shine=phase<4?'w':'y'
       art(-5,-10,'r....r....r/ww..www..ww/iwwiwbwiwwi/.BBBBBBBBB.')
       for(let i=0;i<8;i++)dot(-19+5*i+(phase>>1)%3,9-(i+(phase>>2))%2,3,1,'w')
both(9,-2,`.${shine}./${shine}w${shine}/.${shine}.`)}}
 },
 ascii:{head:' .-^-. ',eyeGap:3,
   faces:['o (=) o','- (=) -','o (=) O','^ (v) ^','B-(=)-B','O (O) O'],
   draw({line,sides,put,base,center,up,phase,sleeping}){
     line(-1,'/  ___  \\')
     sides(-1,'',up?'_/':'_>')
     line(0,'\\_______/')
     line(1,up?'~^~^~^~^~^~':'^~^~^~^~^~^')
     if(!sleeping&&(phase===3||phase===4))sides(-3,'*sq','eak*')
   },
   evolutions:[[[-4,'[O]=[O]','g'],[-1,'.|.','c']],[[-5,'* * *','g'],[-4,'\\WWW/','g'],[-3,'_/~|~\\_','c'],[-2,'/(|)\\','c'],[-1,'((|))','b'],[0,'(((|)))','b'],[1,'~~~|~~~','c']]]},
 small:{head:' ▄▟▄ ',feet:'≈▀▀▀≈'}
})
