// Evolved looks: stage 2 from level 6 and stage 3 from level 14.
// Each buddy keeps its usual body and face. `back` is painted behind it and `front` on top.
// Coordinates are relative to the buddy: the head spans -8 to 8 and the feet end at row 10.
// Stay between columns -24 and 24 and below row -17 so jumps and dances are never cut off.
const evolutionLevels=[1,6,14]
const evolutions=[{name:'Stage 2 look',level:6,stage:2},{name:'Stage 3 look',level:14,stage:3}]
function evolutionOf(stats){
 return evolutionLevels.filter(level=>levelOf(stats)>=level).length
}
// The chosen look can be an earlier stage, but never one the buddy has not reached.
let look=0
function lookOf(stats,chosen){
 return chosen?Math.min(chosen,evolutionOf(stats)):evolutionOf(stats)
}
function posed(parts,stats,chosen,face=parts[1]){
 return [parts[0],face,parts[2],parts[3],lookOf(stats,chosen)]
}
function currentPose(face){
 return posed(state,stats,look,face)
}
function blend(first,second,amount){
 const [a,b]=[first,second].map(color=>color.slice(1).match(/../g).map(hex=>parseInt(hex,16)))
 return '#'+a.map((value,i)=>Math.round(value+(b[i]-value)*amount).toString(16).padStart(2,'0')).join('')
}
function drawEvolution(pet,stage,layer,main,phase,sleeping,box,stamp){
 const paint=evolutionArt[pet]?.[stage]?.[layer]
 if(!paint)return
 const beat=sleeping?0:[0,0,1,1,1,1,0,0][phase]
 // Parts behind the body are darker than it, or lighter for a charcoal buddy, so they never blend in.
 const tones=layer==='front'?[1,.78,.66,.5]:main==='#595A70'?[1.55,1.3,1.15,.8]:[.84,.66,.55,.4]
 const [m,d,s,o]=tones.map(tone=>shade(main,tone))
 const colors={m,d,s,o,w:cream,k:ink,g:'#FFCE55',a:'#D9962B',
   r:'#F95985',R:'#C73A5E',c:'#A3FBFF',b:'#4FC3F7',B:'#3F6FD8',p:'#FFB3CB',v:'#8E6BE0',V:'#5A3FA8',l:'#8FDC92',L:'#4E9E63',f:'#FF7A2E',y:'#FFE27A',i:'#D8E4F5',I:'#8FA0C4',n:'#A5653F',N:'#6E4028'}
 const art=(a,b,rows)=>stamp(a,b,rows.split('/'),colors)
 // Mirrored on both sides. Write the right-hand version.
 const both=(a,b,rows)=>{
   const split=rows.split('/'),width=Math.max(...split.map(row=>row.length))
   const lines=split.map(row=>row.padEnd(width,'.'))
   stamp(a,b,lines,colors)
   stamp(1-a-lines[0].length,b,flip(lines),colors)
 }
 const dot=(a,b,w,h,key)=>box(a,b,w,h,colors[key]||key)
 const pair=(a,b,w,h,key)=>{dot(a,b,w,h,key);dot(1-a-w,b,w,h,key)}
 function blob(a,b,r,key){
   for(let j=-Math.ceil(r);j<=r;j++){
     const reach=r*r+.3-j*j
     const half=Math.floor(Math.sqrt(Math.max(0,reach)))
     if(reach>=0)dot(Math.round(a)-half,Math.round(b)+j,2*half+1,1,key)
   }
 }
 // A tapering trail from one point to another, bent sideways by `bend`.
 function trail(x1,y1,x2,y2,bend,wide,narrow,key,tipKey=key,tipAt=.72){
   const steps=18
   for(let i=0;i<=steps;i++){
     const t=i/steps,arc=Math.sin(Math.PI*t)*bend
     const length=Math.hypot(x2-x1,y2-y1)||1
     blob(x1+(x2-x1)*t-(y2-y1)/length*arc,y1+(y2-y1)*t+(x2-x1)/length*arc,wide+(narrow-wide)*t,t>tipAt?tipKey:key)
   }
 }
 paint({main,art,both,dot,pair,blob,trail,beat,phase:sleeping?0:phase})
}
// Wings are written for the right side.
const smallWing='.........oo/......oooso/....oossoso/..oosssosso/.osssssosso/osssssossso/osssossso.o/ossoosso.../osoosso..../ooso....../.oo........'
const royalWing='............aa./..........aasa./........aaddsa./......aadddssa./....aaddddsdsa./..aadddddsddssa/.addddddsdddssa/adddddddsdddddsa/adddddsddddsdda/addddsddddaaaaa/adddsddaaa..a../addsddda......./adsddaa......../asddda........./.aaaa..........'
const evolutionArt={
 Cat:{
   2:{back({art,beat}){art(9,-7-beat,'...mmm../..mmmmm./.mmoommm/.mmmmmmm/mmoommm./mmmmmm../moommm../mmmmm.../mmmm..../mmm.....');art(12,-9-beat,'.ww./wwww')},
     front({both,art}){both(6,-10,'.o/oo');both(6,2,'oo');both(5,-3,'..s/.ss');art(-4,4,'w.www.www/.wwwwwww./..wwwww../...www...')}},
   3:{back({main,art,dot,trail,beat}){
       const mane=[.86,.62,.36].map(amount=>shade(blend(main,'#C22A1A',amount),.62+.3*(1-amount)))
       for(let y=-15;y<=9;y++)for(let x=-17;x<=17;x++){
         const angle=Math.atan2(y,x),r=Math.hypot(x*.92,y),edge=13+beat*.5+1.7*Math.cos(12*angle)
         if(r<edge)dot(x,y-1,1,1,mane[r>edge-2.2?0:r>edge-5?1:2])
       }
       trail(8,8,17,1,-2,2,1.5,'m');art(14,-6-beat,'...f.../..ff.../..fff.f/.ffyfff/.fyyyff/.fywyf./..fwf..')},
     front({art,pair}){art(-2,-5,'g.g.g/.ggg./..g..');pair(5,2,2,1,'g');art(-4,4,'ggggggggg/.wwwgwww./..wgcgw../...wgw...')}}
 },
 Bunny:{
   2:{back({blob}){blob(9,7,3,'d');blob(9,6,2.4,'w')},
     front({art,both,pair}){art(-8,-7,'..p...r.r...p.../.pyp.LryrL.pyp../LLpLLLrLrLLLpLL.');both(3,-13,'.mm./mmmm');pair(3,-9,4,1,'g');art(-4,5,'.wwwwwww./wwwwwwwww/.wwwwwww./...www...')}},
   3:{back({blob,dot,beat,phase}){
       // A crescent moon with drifting stars.
       for(let y=-16;y<=9;y++)for(let x=-17;x<=17;x++){
         const outside=Math.hypot(x,y+3),inside=Math.hypot(x-5,y+6)
         if(outside<=13.4&&inside>12)dot(x,y,1,1,outside>12.2?'a':'y')
       }
       for(const [a,b,t] of [[15,-10,0],[19,-3,3],[13,-14,5]])if((phase+t)%8<5){dot(a,b,1,1,'w');if((phase+t)%8<3){dot(a-1,b,3,1,'y');dot(a,b-1,1,3,'y')}}
       blob(10,7-beat,3,'d');blob(10,6-beat,2.4,'w')},
     front({art,both,pair}){both(3,-14,'.ww./wwww/mwwm');pair(3,-8,4,1,'g');pair(3,-6,4,1,'g');art(-2,-6,'..y../.yyy./yywyy/.yyy./..y..');art(-5,5,'wwww...wwww/.wwwwgwwww./..wwgcgww../....wgw....');both(5,4,'ww/.w')}}
 },
 Frog:{
   2:{back({dot}){dot(-14,10,29,2,'L');dot(-12,9,25,1,'l');dot(-12,12,25,1,'L')},
     front({art,pair,both}){pair(6,-1,2,1,'f');pair(1,-5,1,1,'d');art(-1,-5,'d.d');art(-3,-9,'...p.../.p.p.p./.ppwpp./..ppp..');art(-7,3,'LLLLLLLLLLLLLLL/.LlLLlLLLlLLlL./..L..L.L.L..L..');both(6,1,'ff')}},
   3:{back({art,both,dot,beat}){dot(-16,10,33,2,'L');dot(-14,9,29,1,'l');dot(-14,12,29,1,'L');both(5,1,'RRRR...../rrRRRR.../rrrrRRRR./rrrrrRRRR/rrrrrRRRR/rrrrrrRRR/rrrrrrRRR/ggggggggg');both(12,5-beat,'..p../p.p.p/pppwp/.ppp.')},
     front({art,both}){art(-3,-10,'...r.../g..g..g/gg.g.gg/ggggggg/gwgrgwg');both(5,2,'wwkw/wwww/.wwk');art(-5,3,'wwwwkwwwwkw/.wkwwgwwkw./....gcg..../.....g.....')}}
 },
 Bear:{
   2:{front({art,both,pair}){art(-7,3,'LLLLLLLLLLLLLLL/lLLlLLLLLLLlLLl/.LlL..nnn..LlL./.....naaan...../......aaa....../.......a.......');both(5,-6,'.w/ww');pair(3,10,1,1,'w');pair(5,10,1,1,'w');art(-1,-5,'s.s/.s.');both(6,2,'ss/.s')}},
   3:{back({both,art}){both(6,-12,'.....c.../....cbc../..c.cbb../.cbccbb../.cbbcbbc./cbbbcbbbc/cbbBcbbbb/cbbBBcbbb/.cbBBcbbB/.cbBBBbBB/..cBBBBB./..cBBBB../...BBB...');art(-3,-13,'...c.../..cbc../..cbb../.cbbbb./.cbbbB./cbbbbBB/cbbbBBB')},
     front({art,both,pair,phase}){const glow=phase<4?'c':'b';art(-2,-5,`..${glow}../.${glow}w${glow}./..${glow}..`);pair(6,0,2,1,glow);pair(6,2,1,1,glow);art(-3,4,'c.....c/bc.w.cb/.bcwcb./..bcb../...b...');both(4,3,'.bcb./bcccb/BbbbB/.BBB.');pair(3,10,1,1,'c');pair(5,10,1,1,'c')}}
 },
 Ghost:{
   2:{back({blob,beat}){for(const [a,b] of [[-14,-3-beat],[14,1+beat]]){blob(a,b,2.6,'b');blob(a,b+1,1.4,'c');blob(a,b-3,1,'b')}},
     front({art,both}){art(-9,-8,'.......VVVVV......./....VVVVVVVVVVV..../..VVVvvvvvvvvvVVV../.VVvv.........vvVV./.VVv...........vVV./.VV.............VV./.VV.............VV./.VVV...........VVV./..VV...........VV..');both(7,1,'dd../mddd/mmmd/.mm.');art(-4,6,'.d.....d./..ddddd..')}},
   3:{back({dot,blob,phase,beat}){
       // Cold flames rise around the whole body.
       for(let x=-15;x<=15;x++){
         const edge=Math.abs(x),wave=Math.round(2.4*Math.sin((x*1.9+phase*.8)))
         const top=Math.round(-13+edge*edge/19)+wave
         dot(x,Math.max(-16,top),1,Math.max(1,11-Math.max(-16,top)-Math.floor(edge/4)),'B')
         if(edge<14)dot(x,Math.max(-14,top+3),1,Math.max(1,8-Math.max(-14,top+3)),'b')
       }
       for(const [a,b] of [[-20,-5-beat],[20,-1+beat]]){blob(a,b,2.4,'b');blob(a,b+1,1.2,'w')}},
     front({art,both,pair}){art(-5,-10,'g....g....g/gg..ggg..gg/ggggggggggg/ggwgrcrgwgg/aaaaaaaaaaa');both(7,1,'dd../mddd/mmmd/.mm.');art(-4,5,'c...c...c/.c.cwc.c./..c.c.c..')}}
 },
 Penguin:{
   2:{back({both,beat}){both(6,2-beat,'sss../dsss./.dsss/..dss/...ds')},
     front({art,both}){both(3,-5,'.ggg...../ggagggg../....aagg./.......gg');art(-7,3,'rrrrrrrrrrrrrrr/.rRrRrRrRrRrRr.');art(3,5,'rRr/rRr/wRw')}},
   3:{back({both,art,beat}){both(5,2,'VVVV...../vVVVVV.../vvVVVVVV./vvvVVVVVV/vvvVVVVVV/vvvvVVVVV/vvvvVVVVV/wwwwwwwww');both(6,1-beat,'...i/..ii/.iiI/iiI.')},
     front({art,both,pair}){art(-5,-11,'.....c...../..c..c..c../c.c.cbc.c.c/cbcbcbcbcbc/cbbbbwbbbbc/BBBBBBBBBBB');both(5,1,'.gg/ggf/gff');art(-8,3,'wwwwwwwwwwwwwwwww/.wkwwwkgwwkwwkww./......gcg......../.......g.........')}}
 },
 Dragon:{
   2:{back({both,beat}){both(7,-9-beat,smallWing.replaceAll('s','a'))},
     front({art,both}){art(-1,-10,'.f./fff/fff/.f.');art(-2,-7,'f...f');both(6,-13,'.w/ww');art(-2,5,'aaaaa/.aaa.')}},
   3:{back({both,beat}){both(7,-14-beat,royalWing)},
     front({art,both,pair}){both(6,-16,'.w../ww../wg../gg../.gg./.ggg');art(-3,-9,'...r.../..grg../g.ggg.g/ggggggg');art(-3,4,'ggggggg/grrwrrg/.grrrg./..grg../...g...');pair(6,-3,1,2,'g')}}
 },
 Slime:{
   2:{back({art,beat}){art(-17,3-beat,'..m../.mwm./mwmmm/mmmmd/.mdd.');art(14,1+beat,'.m./mwm/mmd/.d.')},
     front({art,both,blob,dot,beat}){both(4,-9,'..m./.mm./mmmm/mmmm/mmmd');art(-1,-7,'.m./mmm/mmm');dot(5,-7,1,2,'w');blob(-5,7-beat,1.4,'c');dot(-5,6-beat,1,1,'w');dot(5,7,1,1,'c');both(9,8,'mmm/mmmd')}},
   3:{back({blob,both,dot,phase}){
       // Droplets circle the slime.
       for(let i=0;i<6;i++){
         const angle=(i/6+phase/48)*2*Math.PI
         const a=Math.round(17*Math.cos(angle)),b=Math.round(-1+9*Math.sin(angle))
         blob(a,b,2,'d');blob(a,b,1,'m');dot(a,b-1,1,1,'w')
       }},
     front({art,both,dot,phase}){art(-5,-11,'.....r...../....rwr..../g...ggg...g/gg.gggg..gg/gggrggggrgg/gwgggcgggwg/aaaaaaaaaaa');const glow=phase<4?'w':'c';art(-3,5,`...c.../..c${glow}b../.c${glow}cbb./..bbB../...B...`);both(9,7,'mm../mmm./mmmm/dddd');both(5,-5,'mm./mmm')}}
 },
 Robot:{
   2:{back({dot,phase}){dot(6,-9,1,5,'w');dot(5,-11,3,1,phase<4?'g':'r');dot(6,-12,1,3,phase<4?'g':'r')},
     front({art,both,dot}){both(6,4,'.gggg./gwgggg/dddddd');art(-3,6,'kkkkkkk/kccccck/kkkkkkk');dot(-8,-6,17,1,'g')}},
   3:{back({both,dot,beat}){both(8,-9,'.......gg/.....ggII/...ggIIIo/..gIIIIoo/.gIIIoooo/gIIIIooo./gIIIooo../IIIoo..../Iooo.....');both(9,0,beat?'.ff/.yy/.yy/.y.':'.ff/.yy/.y.');dot(6,-10,1,6,'w');dot(5,-12,3,1,'c');dot(6,-13,1,3,'c')},
     front({art,both,dot,pair,phase}){const glow=phase<4?'w':'c';dot(-9,-6,19,1,'g');art(-2,-9,'..g../.gcg./ggggg');both(6,3,'.ggggg./gwggggg/ooooooo/.oo.oo.');art(-3,4,`.ggggg./ggbbbgg/gb${glow}${glow}${glow}bg/ggbbbgg/.ggggg.`);pair(4,10,2,1,'f')}}
 },
 Mushroom:{
   2:{back({both}){both(9,3,'..mmm../.mmwmm./mwmmmwm/ddddddd/..www../..www../..www..')},
     front({art,both}){art(-3,-15,'..mmm../.mmmmm./.mwmmm./mmmmwmm');both(4,-10,'w../ww.');art(-8,-3,'w.w.w.w.w.w.w.w.w');both(3,8,'.LL/LlL/.L.');art(-6,-2,'l');both(6,-1,'l/L')}},
   3:{back({both,art,dot,phase}){both(9,-1,'...mmm..../..mmwmm.../.mmmmmwm../mmwmmmmmm./dddddddddd/.c.c.c.c../...www..../...www..../..wwww..../..wwww..../.wwwww....');for(const [a,b,t] of [[-20,-6,0],[19,-9,2],[-15,-13,4],[14,-14,6]])if((phase+t)%8<5)dot(a,b-((phase+t)%8>>1),1,1,'c')},
     front({art,both,pair,phase}){const glow=phase<4?'c':'b';art(-5,-16,'...mmmmm.../..mmwwmmm../.mmmmmmmmm./mwmmmmmmwmm/ddddddddddd');art(-9,-3,`${glow}.${glow}.${glow}.${glow}.${glow}.${glow}.${glow}.${glow}.${glow}.${glow}`);pair(8,-9,1,1,glow);pair(3,-10,2,1,glow);both(4,6,'..lL/.llL/llLL/.LL.');art(-3,5,'l.lgl.l/.LlglL./...L...')}}
 },
 Octopus:{
   2:{back({both,beat}){both(6,-11-beat,'.r...r/.rr.rr/..rrr./r.rr../rrrr../..rr../..rr..')},
     front({both,art,dot}){for(const a of [-10,-4,2,8])dot(a,5,2,1,'g');both(7,-4,'d./.d');art(-1,-5,'d.d')}},
   3:{back({trail,beat}){for(const side of [-1,1]){
         trail(side*8,7,side*19,-9-beat,side*-5,3,1.4,'o');trail(side*8,7,side*19,-9-beat,side*-5,2.2,.8,'d','p',.86)
         trail(side*7,8,side*22,4+beat,side*4,2.4,1.2,'o');trail(side*7,8,side*22,4+beat,side*4,1.6,.6,'d','p',.86)
       }},
     front({art,both,dot}){for(const a of [-10,-4,2,8]){dot(a,4,2,1,'g');dot(a,6,2,1,'g')};art(-5,-11,'g....g....g/gg..ggg..gg/.g..gcg..g./.ggggggggg./.gwggrggwg./.aaaaaaaaa.');both(7,-3,'gg/.g')}}
 },
 Bat:{
   2:{back({both,beat}){both(8,-10-beat,'.....w...../....oooo.../...osdsoo../..osddsdso./.osddsdddso/osddsddddso/osdsddsddso/ossddo.oddo/osddo...oo./ooo........')},
     front({art,both}){art(-4,3,'w.www.www/wwwwwwwww/.wwwwwww./..w.w.w..');both(6,-10,'.w/mw')}},
   3:{back({both,beat}){both(7,-14-beat,'..........g..../........ooo..../......oosso..../....oosdsdoo.../..oosddsddso.../.osdddsdddsoo../osdddsddddsdso./osddsdddddsddso/osddsddddsdddso/osdsddddsddoddo/osdsdddo.do..oo/ossdddo..o...../osddoo........./.oo............');both(5,1,'..RR/.RRR/RRRR/RRRR/RRR./RR..')},
     front({art,both}){both(5,0,'...r/..rr/.rrr/rrr./rr..');art(-4,4,'rrwwwwwrr/.rwwgwwr./..wgRgw../...wgw...');art(-3,-8,'g..g..g/gg.g.gg/gggrggg');both(7,-10,'g/g')}}
 },
 'Coffee Cup':{
   2:{front({art,dot,pair}){art(-5,-10,'....ww...../...wwww..../..wwwwiw.../.wwiwwwww../wwwwwwwiww.');dot(-9,-4,19,1,'g');dot(-11,9,23,1,'g');dot(3,-13,2,7,'n');dot(3,-13,1,7,'#C98552');pair(6,4,1,3,'g')}},
   3:{back({art,phase}){const [a,b]=phase<4?['y','w']:['w','y'];art(-15,-10,`..${a}../.${a}w${a}./..${a}..`);art(11,-13,`..${b}../.${b}w${b}./..${b}..`)},
     front({art,both,dot,pair}){art(-6,-16,'......r....../.....rwr...../.....rrr...../.....www...../....wwwiw..../...wwiwwww.../...wwwwwiw.../..wiwwwwwww../.wwwwwiwwwww./.wwiwwwwwiww.');dot(-9,-5,19,2,'g');pair(4,-5,1,1,'r');dot(0,-5,1,1,'c');dot(-13,9,27,1,'g');dot(-11,10,23,1,'a');dot(-10,8,21,1,'y');both(5,3,'.g/gg/.g/gg');both(7,-3,'g/g')}}
 },
 Fox:{
   2:{back({trail,beat}){for(const [a,b,bend] of [[-17,-5-beat,4],[18,-6-beat,-4],[19,4,-3]]){trail(0,8,a,b,bend,2,3,'d');trail(0,8,a,b-1,bend,1.4,2.2,'m','w',.88)}},
     front({art,both}){art(-1,-5,'w.w/.w.');both(5,-3,'.s/ss');art(-4,3,'ww.www.ww/.wwwwwww./..wwwww..')}},
   3:{back({trail,blob,dot,beat,phase}){
       // Nine tails fan out behind the body, each lit at the tip.
       const tails=[[-21,6],[21,6],[-22,-1],[22,-1],[-19,-8],[19,-8],[-12,-13],[12,-13],[0,-14]]
       tails.forEach(([a,b],i)=>{
         const lift=(i%2?beat:1-beat)
         trail(0,6,a,b-lift,a<0?3:a>0?-3:0,2,2.6,'o');trail(0,6,a,b-lift,a<0?3:a>0?-3:0,1.2,1.8,'m','w',.9)
         if((phase+i)%8<6)dot(a,b-lift-1,1,2,'b')
       })},
     front({art,both,pair}){art(-2,-5,'b.r.b/.rrr./..r..');pair(6,-2,2,1,'r');pair(6,3,1,1,'r');art(-5,3,'rwwwwwwwwwr/.rrwwgwwrr./...rgcgr.../....rgr....');both(5,-10,'g')}}
 },
 Dog:{
   2:{back({trail,beat}){trail(6,8,15,-1-beat,-3,2.4,2.2,'d');trail(6,8,15,-2-beat,-3,1.6,1.6,'m','w')},
     front({art,both}){art(-6,3,'rrrrrrrrrrrrr/.RRRRBBBRRRR./....BbwbB..../.....BBB.....');art(-2,-6,'.m.m./mmmmm');both(6,2,'dd')}},
   3:{back({both,trail,beat}){both(5,1,'rRRR....../rrRRRRR.../rrrRRRRRR./rrrrRRRRRR/rrrrRRRRRR/rrrrrRRRRR/rrrrrRRRRR/rrrrrRRRRR/gggggggggg');trail(9,6,18,-5-beat,-3,2.4,2.4,'d');trail(9,6,18,-6-beat,-3,1.6,1.7,'m','w')},
     front({art,both,pair}){art(-5,-9,'.....r...../....rrr..../..IiiwiiI../.IiiiwiiiI./IIIIbcbIIII');both(4,3,'.iii./iiwii/IiiiI/.III.');art(-4,3,'ggggggggg/giiigiiig/.iigggii./.Iigigii./..IIiII..');pair(3,10,3,1,'g')}}
 },
 Axolotl:{
   2:{back({trail,beat}){for(const side of [-1,1])for(const [a,b] of [[14,-10],[18,-6]])trail(side*7,-1,side*a,b-beat,side*-2,1.4,.8,'r','p',.7);trail(6,8,17,8-beat,-2,2.4,1,'d');trail(6,8,17,7-beat,-2,1.6,.6,'p')},
     front({art,both,pair}){art(-3,-7,'...p.../..ppp../.prprp./mpppppm');pair(3,-4,1,1,'p');art(-2,6,'ppppp/.ppp.')}},
   3:{back({dot,trail,beat}){for(const side of [-1,1])for(const [a,b] of [[13,-15],[19,-12],[22,-6]]){trail(side*7,-1,side*a,b-beat,side*-3,2.2,1.2,'R');trail(side*7,-1,side*a,b-beat,side*-3,1.4,.5,'r','c',.78);for(const t of [.45,.65])dot(Math.round(side*(7+(a-7)*t)),Math.round(-1+(b+1)*t)-3-beat,1,2,'p')};for(const side of [-1,1]){trail(side*6,8,side*20,5-beat,side*-3,2.6,1.6,'V');trail(side*6,8,side*20,5-beat,side*-3,1.6,.8,'v','c')}},
     front({art,both,pair,phase}){const glow=phase<4?'c':'w';art(-4,-11,'....c..../..p.c.p../c.pcccp.c/ccccwcccc/.cccrccc./.bbbbbbb.');pair(8,-1,1,1,glow);pair(7,4,1,1,glow);art(-4,5,'c..c.c..c/.cbcwcbc./..cbbbc../...cbc...')}}
 },
 Cactus:{
   2:{back({both,beat}){both(9,-7,'...r./..ryr/...r./..mm./..mmd/..mmd/.mmmd/mmmd.');},
     front({art,both,pair}){art(-4,-10,'...ppp.../.pprrrpp./pprryrrpp/.pprrrpp./...ppp...');art(-6,9,'y.y.y.y.y.y.y');pair(8,5,1,1,'g');both(6,-3,'w')}},
   3:{back({both,dot,blob,beat}){
       // A giant bloom opens behind the head.
       for(let i=0;i<12;i++){const angle=i*Math.PI/6;const a=12.5*Math.cos(angle),b=-3+10.5*Math.sin(angle);if(b<7){blob(a,b,3.6,i%2?'R':'r')}}
       for(let i=0;i<12;i++){const angle=i*Math.PI/6;const a=11*Math.cos(angle),b=-3+9*Math.sin(angle);if(b<7)blob(a,b,2.2,i%2?'r':'p')}
       both(13,-4-beat,'..y./.yyy/..y./.mm./.mmd/mmmd/mmd.')},
     front({art,both,dot,pair}){art(-5,-12,'.....y...../..p.yyy.p../.ppryyyrpp./pprrryrrrpp/.pprrrrrpp./...LlllL...');dot(-9,6,19,1,'g');art(-6,8,'gbgbgbgbgbgbg/.gBgBgBgBgBg.');pair(5,-4,1,1,'w');pair(6,3,1,1,'w');both(6,7,'g')}}
 },
 Jellyfish:{
   2:{back({trail,phase}){for(const side of [-1,1]){const wave=Math.round(Math.sin(phase*.8));trail(side*8,3,side*(13+wave),14,side*-2,1.4,.5,'v','p',.82)}},
     front({art,both,pair}){art(-9,3,'p.p.p.p.p.p.p.p.p.p/.w.p.w.p.w.p.w.p.w.');art(-6,-7,'...mmmmmmm.../..mmpmmmpmm..');pair(6,-3,1,1,'c');pair(8,-1,1,1,'c');pair(3,-5,1,1,'p')}},
   3:{back({trail,dot,blob,phase}){
       const wave=Math.sin(phase*Math.PI/4)
       for(const side of [-1,1]){
         trail(side*7,2,side*(20+wave),11,side*-5,2,1,'V');trail(side*7,2,side*(20+wave),11,side*-5,1,.5,'v','c')
         trail(side*5,3,side*(13-wave),15,side*-3,2,1,'B');trail(side*5,3,side*(13-wave),15,side*-3,1,.5,'b','c')
       }
       // A ring of lights turns around the bell.
       for(let i=0;i<16;i++){
         const angle=(i+phase/8)*Math.PI/8
         const a=Math.round(17*Math.cos(angle)),b=Math.round(-6+8*Math.sin(angle))
         if(i%4===0){dot(a-1,b,3,1,'y');dot(a,b-1,1,3,'y');dot(a,b,1,1,'w')}else dot(a,b,1,1,i%2?'c':'p')
       }},
     front({art,both,pair}){art(-6,-9,'......c....../...c.cwc.c.../..cmmcccmmc../.mmmmmmmmmmm.');art(-9,3,'y.p.y.p.y.p.y.p.y.p/.c.y.c.y.c.y.c.y.c.');pair(6,-3,1,1,'w');pair(8,-1,1,1,'y');pair(3,-5,1,1,'c');pair(5,-5,1,1,'y')}}
 }
}

// ASCII extras fill only empty cells, so the buddy itself is never covered.
// Each entry is [row, text, color]. Rows count from the feet. `|` splits a left and right part
// placed beside the body, and rows above the head are left out when a hat is worn.
const evolutionText={
 Cat:[[[-3,' | ,)'],[-2,'|//']],[[-5,'\\\\|||//','a'],[-4,'\\\\  *  //','a'],[-3,'==|==','a'],[-2,'<=|=>','a'],[-1,'//|','a'],[0,'//|\\\\','a']]],
 Bunny:[[[-4,'*o*o*','p'],[0,'|()']],[[-6,'()   ()'],[-5,'||   ||'],[-4,'*','g'],[-4,'(| *','y'],[-3,'((|','y'],[-2,'((|','y'],[-1,'((| *','y'],[0,'(|()','y']]],
 Frog:[[[1,'(=============)','L'],[-2,'=|=','f']],[[-5,'\\|/','g'],[-4,'WWW','g'],[-1,'//|\\\\','r'],[0,'///|\\\\\\','r'],[1,'(=============)','L']]],
 Bear:[[[-2,'{|}'],[-1,'{{|}}']],[[-5,'/\\','c'],[-4,'/\\ /\\ /\\','c'],[-3,'/\\|/\\','c'],[-2,'<>|<>','b'],[-1,'\\/|\\/','b']]],
 Ghost:[[[-3,'(*)|','c'],[-1,'|(*)','c']],[[-5,')  )(  (','v'],[-4,'(\\MWM/)','c'],[-3,')((|))(','v'],[-2,'(((|)))','v'],[-1,')((|))(','v'],[0,'((|))','v']]],
 Penguin:[[[-3,'~=|=~','g'],[-1,'<|>']],[[-5,'^ ^ ^','c'],[-4,'\\WWW/','c'],[-2,'=|=','g'],[-1,'//|\\\\','b'],[0,'///|\\\\\\','b']]],
 Dragon:[[[-4,'^','f'],[-3,'/^|^\\'],[-2,'/^/|\\^\\']],[[-5,'Y  *  Y','g'],[-4,'\\www/','g'],[-4,'/^^|^^\\','g'],[-3,'/^/^|^\\^\\'],[-2,'/^/^/|\\^\\^\\'],[-1,'//|\\\\']]],
 Slime:[[[-4,'^   ^'],[-3,'|o'],[-2,'o|']],[[-5,'* * *','r'],[-4,'\\WWW/','g'],[-3,'o|','c'],[-2,'|o','c'],[-1,'o|o','c']]],
 Robot:[[[-4,'=====','g'],[-2,'<|>','g'],[-1,'[=|=]','g']],[[-5,'*','c'],[-4,'\\=#=/','g'],[-3,'/=|=\\','I'],[-2,'/==|==\\','I'],[-1,'[#|#]','g'],[0,'"|"','f']]],
 Mushroom:[[[-1,'.n.|.n.','r'],[0,'I|I','w']],[[-5,'.-o-.'],[-4,'(_o_O_)'],[-2,'.-.|.-.','r'],[-1,'(_o)|(o_)','r'],[0,'I|I','w']]],
 Octopus:[[[-5,'Y     Y','r'],[-4,'\\     /','r'],[-2,'=|=','g']],[[-5,'* * *','g'],[-4,'\\WWW/','g'],[-4,'S__|__S'],[-3,'\\\\|//'],[-1,'~\\\\|//~'],[0,'(~~|~~)']]],
 Bat:[[[-3,'/^|^\\'],[-4,'^|^'],[-1,'v|v']],[[-5,'/^|^\\'],[-4,'/^^^|^^^\\'],[-4,'WWW','g'],[-3,'/^/^|^\\^\\'],[-2,'<|>','r'],[-1,'\\/\\|/\\/','r'],[0,'v|v']]],
 'Coffee Cup':[[[-5,'.o.','w'],[-4,'(OoO)','w'],[-1,'=|=','g']],[[-6,'@','r'],[-5,'(o)','w'],[-4,'(oOoOo)','w'],[-3,'//|\\\\','n'],[-2,'*|  *','g'],[-1,'=|=','g']]],
 Fox:[[[-2,'(~|~)'],[-1,'(~~|~~)']],[[-5,'(^)(^)(^)'],[-4,'*~|~*','c'],[-3,'*~~|~~*','c'],[-2,'*~~~|~~~*','c'],[-1,'*~~|~~*','c'],[0,'*~|~*','c']]],
 Dog:[[[-1,'|_/)'],[-4,'mMm']],[[-5,'*','c'],[-4,'\\WWW/','g'],[-2,'[|]','I'],[-1,'//|\\\\','r'],[0,'///|\\\\\\','r']]],
 Axolotl:[[[-3,'\\\\|//','r'],[-4,'mMm'],[-1,'|~~>','p']],[[-5,'* * *','c'],[-4,'\\WWW/','c'],[-4,'\\\\|//','r'],[-3,'\\\\\\|///','r'],[-1,'<~~|~~>','v'],[0,'<~|~>','v']]],
 Cactus:[[[-4,'{*@*}','r'],[-3,'|*','r'],[-1,'=|=']],[[-5,'(@)(@)(@)','r'],[-4,'(@)|(@)','r'],[-3,'(@|@)','r'],[-2,'(@|@)','p'],[-1,'(@|@)','r'],[0,'*|*','g']]],
 Jellyfish:[[[-2,'.|.','c'],[-1,'(|)','v'],[0,'(|)','v'],[1,'*|*','p']],[[-5,'. * .','y'],[-4,'*  .|.  *','y'],[-3,'.|.','c'],[-2,'((|))','v'],[-1,'((  |  ))','v'],[0,'((|))','v'],[1,'*|*','c']]]
}
function evolutionLines(pet,stage,main){
 const palette={p:'#FFB3CB',g:'#FFCE55',y:'#FFE27A',L:'#4E9E63',f:'#FF7A2E',r:'#F95985',c:'#A3FBFF',b:'#4FC3F7',v:'#8E6BE0',I:'#8FA0C4',w:cream,n:'#C98552',a:shade(main,.72)}
 // Extras without a color of their own use a different shade, so the body stands out.
 const plain=main==='#595A70'?'#8E90AE':shade(main,.68)
 return (evolutionText[pet]?.[stage-2]||[]).map(([row,text,key])=>{
   const color=palette[key]||plain
   const split=text.indexOf('|')
   // Text with exactly one divider goes beside the body. Everything else is centered.
   return split>=0&&text.indexOf('|',split+1)<0?{row,left:text.slice(0,split),right:text.slice(split+1),color}:{row,text,color}
 })
}
