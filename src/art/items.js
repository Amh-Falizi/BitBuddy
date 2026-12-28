const parts=[['Cat','Bunny','Frog','Bear','Ghost','Penguin'],['Happy','Sleepy','Curious','Joyful','Cool','Surprised','In love','Crying','Dizzy','Starry']]
const colors=['#FF995C','#FF819B','#FFC953','#8FDC92','#61D6C4','#72B9FF','#B699FF','#DDDCE6','#595A70']
const species=[
 ['Dragon',3,'Fantasy','Fire breath'],
 ['Slime',4,'Fantasy','Squish'],
 ['Robot',5,'Tech','Signal blink'],
 ['Mushroom',1,'Nature','Floating spores'],
 ['Octopus',6,'Ocean','Tentacle wave'],
 ['Bat',6,'Spooky','Wing flap'],
 ['Coffee Cup',7,'Food','Rising steam'],
 ['Fox',0,'Animals','Tail sweep'],
 ['Dog',2,'Animals','Ear flop'],
 ['Axolotl',1,'Ocean','Fluttering gills'],
 ['Cactus',3,'Nature','Flower bloom'],
 ['Jellyfish',5,'Ocean','Bell pulse']
]
const firstNew=parts[0].length
parts[0].push(...species.map(pet=>pet[0]))
const natural=[0,1,3,2,6,5,...species.map(pet=>pet[1])]
const families=['Animals','Animals','Animals','Animals','Spooky','Ocean']
// Saves and shared files store buddies by number, so a number must never change meaning.
// 18 always means a custom drawing. Buddies added later start at 19 (see art/pets.js).
const customBody=18
parts[0][customBody]='Custom drawing'
const petNumbers=()=>parts[0].map((_,i)=>i).filter(i=>i!==customBody)
const familyOf=body=>species[body-firstNew]?.[2]||families[body]
let artwork=null
const defaults=[0,0,1,0]
let state=defaults.slice(),tab=0,tick=0,playing=true
const motion=get('motion'),speed=get('speed')
const ink='#141522',cream='#FFF1D4',pink='#FF6D80'
// Rows use the selected color (x), shade (d), cream (w), ink (k) and gold (g).
// An optional alternate color replaces the default when it would blend into the body.
function item(name,color,sprite,text,level=1,alternate=null){
 return {name,color,sprite:sprite.split('/'),text,level,alternate}
}
const none=item('None','#88889A','..kkkkk./.kk...kk/kk...kkk/k...kk.k/k..kk..k/kkk...kk/.kk..kk./..kkkk..',['(/)'])
const wardrobe={
 Headwear:[none,
   item('Sprout','#89E98F','.....xxx/xxx.xxxx/xxxx.xx./.xxxx.../....d.../....d...',['\\_/\\_/','  |  ']),
   item('Crown','#FFDA50','x...x...x/xx.xxx.xx/xxxxxxxxx/xxddxddxx/xxxxxxxxx',['\\^_^/','[===]']),
   item('Bow','#F95875','xx...xx/xxx.xxx/xxxgxxx/xxx.xxx/xx...xx',['><o><']),
   item('Beanie','#F95875','....ww..../...wwww.../..xxxxxx../.xxxxxxxx./xxxxxxxxxx/wwwwwwwwww/wwwwwwwwww',['  o  ',' /~\\ ','[===]']),
   item('Wizard','#9276EE','.....xxx.../....xx...../...xxgx..../...xxxx..../..xxxxxgx../.xxxgxxxx../ggggggggggg/xxxxxxxxxxx',['   /\\  ','  / *\\ ',' /____\\','=======']),
   item('Cowboy','#C98A52','....xxx.xxx..../...xxxxxxxxx.../...xxxxxxxxx.../x..dddgggddd..x/xxxxxxxxxxxxxxx/.ddddddddddddd.',[' _n_n_ ','\\_===_/']),
   item('Headphones','#FFD05B','....xxxxxxxxxxx..../..xxx.........xxx../.xx.............xx./.x...............x./.x...............x./.x...............x./xxd.............dxx/xxd.............dxx/xxd.............dxx/xxd.............dxx/.xd.............dx.',['.-------.','[       ]'],1,'#FF5D73'),
   item('Halo','#FFDB65','..xxxxxxxxx../xx.........xx/..xxxxxxxxx..',['(=======)']),
   item('Pirate','#525374','....xxxxxxx..../..xxxxwwwxxxx../.xxxxxwkwxxxxx./xxxxxxwwwxxxxxx/.ddddddwdddddd.',[' /_x_\\ ','/_____\\']),
   item('Flower crown','#FF80A3','..x...x...x../.xgx.xgx.xgx./x.x.xxx.x.x.x/xx..xx.xx..xx/..ddddddddd..',['*o*o*o*'],1,'#FFF1D4'),
   item('Golden crown','#FFBB30','......w....../g.....x.....g/x..g.xxx.g..x/xx.xxxxxxx.xx/xxxxxxxxxxxxx/xxwxxxwxxxwxx/ddddddddddddd',['*  +  *','\\^/W\\^/','[o===o]'],10),
   item('Party hat','#5CC8FF','....g..../...ggg.../....x..../...xxx.../...xwx.../..xxxxx../..xwxxw../.xxxxxxx./wwwwwwwww',['  *  ',' /o\\ ','/_o_\\'],3),
   item('Viking helmet','#AEB8D0','.w.........w./ww.........ww/ww..xxxxx..ww/.wwxxxxxxxww./..xxxxxxxxx../..xxxgggxxx../..ddddddddd..',['(\\_^_/)','[__#__]'],17)
 ],
 Eyewear:[none,
   item('Sunglasses','#474061','xxxxxxxxxxxxx/xxxxxx.xxxxxx/xwwxxx.xwwxxx/.xxxx...xxxx.',['[##]-[##]']),
   item('Monocle','#FFCE6B','.xxx./x...x/x...x/x...x/.xxx./....d/....d',['(o):'],1,'#F4F6FF'),
   item('Eye patch','#423C54','......xx/....xx../.xxxxx../xxxxxxxx/.xxxx.../..xx....',['[x]/']),
   item('Round glasses','#70D5FF','.xxx.....xxx./x...x...x...x/x...xxxxx...x/x...x...x...x/.xxx.....xxx.',['(o)-(o)'],2,'#FFD75E'),
   item('Star shades','#FFD75E','..x.......x../..x.......x../xxxxx...xxxxx/.xxx.....xxx./.x.x.....x.x.',['<*>-<*>'],8,'#FF5FB8')
 ],
 Neckwear:[none,
   item('Scarf','#B799FF','xxxxxxxxxxxxx/ddddddddddddd/..xxx......../..xwx......../..xxx........',['=~~~='],1,'#FF6F91'),
   item('Bow tie','#FF7795','xx.....xx/xxxx.xxxx/xxxdxdxxx/xxxx.xxxx/xx.....xx',['><o><'],1,'#6C7BFF'),
   item('Bandana','#FF695C','xxxxxxxxxxxxx/..xxxxxxxxx../....xxxxx..../.....xxx...../......d......',['\\===/']),
   item('Necklace','#FFCA5E','x.........x/.x.......x./..xx...xx../....xxx..../....xwx..../.....d.....',['\\_o_/'],1,'#FF5D73'),
   item('Medal','#6C7BFF','x.........x/.x.......x./..x.....x../...xgggx.../...ggwgg.../...gwggg.../....ggg....',['\\(*)/'],7,'#FF5D73')
 ],
 Handheld:[none,
   item('Sword','#9AE0FF','...x.../..wxd../..wxd../..wxd../..wxd../..wxd../..wxd../ggggggg/...d.../...d.../...g...',[' /','+|',' |']),
   item('Coffee mug','#EE9659','..w.w..../.w.w...../..w.w..../wwwwww.../xxxxxxdd./xxwwxx..d/xxxxxxdd./.dddd....',['~~','|_|)']),
   item('Flower','#FF86B4','..xxx../.xxxxx./.xxgxx./.xxxxx./..xxx../...d.../.d.d.d./..ddd../...d...',['(@)','\\|/']),
   item('Tiny laptop','#86C7FF','xxxxxxxxxxx/xkkkkkkkkkx/xkwkkkkkkkx/xkkwkkkkkkx/xkwkkwwwkkx/xxxxxxxxxxx/ddddddddddd',['[>_]','/===\\']),
   item('Magic wand','#BE8EFF','...x.../..xxx../xxwwwxx/.xwwwx./..xxx../.x.g.x./...g.../...d.../...x.../...d...',['\\*/',' | ',' | '],5),
   item('Balloon','#FF5D73','..xxx../.xwxxx./.wxxxx./xxxxxxx/.xxxxx./..xxx../...d.../...w.../..w..../...w.../...w...',['(\')','\\ /',' | '],4)
 ],
 Back:[none,
   item('Wings','#B18DFF','......xx/....xxx./..xxdxx./xxxdxxxx/xxdxxx.x/xddx..../xd......',['/^^','/v/'],1,'#FF9BC8'),
   item('Backpack','#EF9354','..ddd../.xxxxx./xxxxxxx/xxxxxxx/dddggdd/dxxxxxd/dxxxxxd/.ddddd.',['[=]','[_]'],1,'#5C9DFF'),
   item('Cape','#ED556B','xx....../xxx...../xxxx..../xxxx..../xxxxx.../dxxxxx../ddxxxxx./dddxxxxx',['/|','/ |']),
   item('Angel wings','#FFE5AD','........x/......xxx/....xxxxx/..xxxwwx./xxxwwwxx./xxwwxxx../xwwxxx.../xxxx.....',['/))','/))'],15),
   item('Butterfly wings','#5CC8FF','.....xxx/...xxxxx/..xxwxxx/.xxxggxx/xxxxxxx./.xxxxxx./..xxwxx./...xxx..',['/8)','/8)'],12,'#FFC259')
 ],
 Effects:[none,
   item('Hearts','#FF749E','.xx.xx./xxxxxxx/xxxxxxx/.xxxxx./..xxx../...x...',['<3']),
   item('Sparkles','#FFC259','..x../..x../xxwxx/..x../..x..',['+']),
   item('Fireflies','#F8EE81','.x./xwx/.x.',['.']),
   item('Snowflakes','#8FDFFF','x.x.x/.xxx./xxxxx/.xxx./x.x.x',['*']),
   item('Glowing aura','#8AF7FF','..xxx../.x...x./x..w..x/x.....x/.x...x./..xxx..',['~*~'],20),
   item('Music notes','#B699FF','.xxxxx/.x...x/.x...x/xx..xx/xx..xx',['d'],13)
 ]
}
const slots=Object.keys(wardrobe)
const rewards=Object.values(wardrobe).flat().filter(entry=>entry.level>1).sort((a,b)=>a.level-b.level)
let slot='Headwear',outfit={},dyes={}
function equipped(category,hat=state[2],items=outfit){
 const index=category==='Headwear'?hat:items[category]||0
 return wardrobe[category][index]||none
}
function dye(entry,palette=dyes,buddy=state){
 if(palette[entry.name])return palette[entry.name]
 const blends=entry.alternate&&buddy[0]!==customBody&&colorDistance(entry.color,colors[buddy[3]])<45
 return blends?entry.alternate:entry.color
}
function colorDistance(a,b){
 const [first,second]=[a,b].map(color=>color.slice(1).match(/../g).map(hex=>parseInt(hex,16)))
 return Math.hypot(...first.map((value,i)=>value-second[i]))
}
function spriteColors(entry,palette=dyes,buddy=state){
 const x=dye(entry,palette,buddy)
 return {x,d:shade(x,.68),w:cream,k:ink,g:'#FFDA55'}
}
// Widen the band by `spread` columns per side and lengthen its arms by `rise` rows.
function fitHeadphones(rows,spread,rise){
 const middle=Math.floor(rows[0].length/2)
 const wide=rows.map(row=>row.slice(0,middle)+row[middle].repeat(2*spread+1)+row.slice(middle+1))
 return [...wide.slice(0,3),...Array(rise).fill(wide[3]),...wide.slice(3)]
}
function flip(rows){
 return rows.map(row=>[...row].reverse().join(''))
}
function shade(color,factor){
 return '#'+color.slice(1).match(/../g).map(s=>Math.round(parseInt(s,16)*factor).toString(16).padStart(2,'0')).join('')
}
