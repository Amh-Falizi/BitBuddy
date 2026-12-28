// Bash and Zsh versions of the companion and the animation. Both shells read $'...' text the same way.
function shellText(text){
 return "$'"+text.replaceAll('\\','\\\\').replaceAll("'","\\'").replaceAll('\x1b','\\e').replaceAll('\r\n','\\n').replaceAll('\n','\\n')
   .replace(/[\x00-\x1f\x7f-\x9f]/g,'')+"'"
}
function fillShell(template,values){
 return template.replace(/@([A-Z]+)@/g,(match,name)=>name in values?values[name]:match)
}
// The nearest of the 256 colors every modern terminal has.
function nearestColor(rgb){
 const value=rgb.split(';').map(Number),steps=[0,95,135,175,215,255]
 const closest=(list,x)=>list.reduce((best,step,i)=>Math.abs(step-x)<Math.abs(list[best]-x)?i:best,0)
 const cube=value.map(x=>closest(steps,x))
 const grays=Array.from({length:24},(_,i)=>8+10*i),gray=closest(grays,(value[0]+value[1]+value[2])/3)
 const distance=other=>other.reduce((sum,x,i)=>sum+(x-value[i])**2,0)
 return distance(Array(3).fill(grays[gray]))<distance(cube.map(i=>steps[i]))?232+gray:16+36*cube[0]+6*cube[1]+cube[2]
}
// A sed script that swaps each full color used in the text for its nearest match.
function shellPalette(text){
 const used=new Set(Array.from(text.matchAll(/(?<=8;2;)\d+;\d+;\d+/g),match=>match[0]))
 return Array.from(used,rgb=>'s/8;2;'+rgb+'\\([;m]\\)/8;5;'+nearestColor(rgb)+'\\1/g').join('\n')
}
function shellCompanion(){
 const {poses,messages,name,color}=companionData()
 const progress=rested(stats)
 const rgb=color.slice(1).match(/../g).map(hex=>parseInt(hex,16)).join(';')
 const seen=new Map(),tracks=[],first=[],count=[],widths=[],heights=[],delays=[],shown=[],left=[],up=[],sides=[],lifts=[],frames=[]
 for(const loop of promptLoops()){
   // Reactions that look the same share one copy.
   const look=JSON.stringify(loop)
   if(!seen.has(look)){
     const track=promptFrames(loop)
     seen.set(look,seen.size)
     first.push(shown.length)
     count.push(track.frames.length)
     widths.push(track.width)
     heights.push(track.rows)
     sides.push(track.side)
     lifts.push(track.lift)
     left.push(...track.moves.map(move=>move[0]))
     up.push(...track.moves.map(move=>move[1]))
     for(const frame of track.frames){
       if(!frames.includes(frame))frames.push(frame)
       shown.push(frames.indexOf(frame))
     }
     delays.push(...promptTiming(loop).map(ms=>Math.round(ms)))
   }
   tracks.push(seen.get(look))
 }
 const imported=Object.entries(progress.imports||{}).filter(([key])=>/^[a-f0-9]{32}$/.test(key))
   .map(([key,entry])=>"'"+[key,Number(entry.xp),...validCounts(entry.counts)].join(' ')+"'")
 const badges=achievements.filter(entry=>entry.key),earned=validBadges(progress.badges)
 return fillShell({{terminal/companion.template.sh}},{
   ID:progress.id.replace(/[^a-f0-9-]/g,''),
   NAME:shellText(name),
   NAMEWIDTH:textWidth(name),
   POSES:poses.map(shellText).join(' '),
   MESSAGES:messages.flat().map(shellText).join('\n'),
   SAYS:lineStarts(messages).join(' '),
   CHOICES:messages.map(lines=>lines.length).join(' '),
   RGB:rgb,
   TRACKS:tracks.join(' '),
   FIRST:first.join(' '),
   COUNT:count.join(' '),
   WIDTH:widths.join(' '),
   ROWS:heights.join(' '),
   DELAYS:delays.join(' '),
   SHOWN:shown.join(' '),
   LEFT:left.join(' '),
   UP:up.join(' '),
   SIDE:sides.join(' '),
   LIFT:lifts.join(' '),
   FRAMES:frames.map(shellText).join('\n'),
   PALETTE:shellPalette(frames.join('')+'8;2;'+rgb+'m'),
   IMPORTED:['-',...imported].join(' '),
   KEYS:countKeys.join(', '),
   STREAK:countKeys.indexOf('streak'),
   BASECOUNTS:validCounts(progress.counts).join(' '),
   BADGES:badges.map(entry=>"'"+entry.name+"'").join(' '),
   BADGEKEYS:badges.map(entry=>countKeys.indexOf(entry.key)).join(' '),
   BADGEGOALS:badges.map(entry=>entry.goal).join(' '),
   BADGEEARNED:badges.map(entry=>Number(earned.includes(entry.id))).join(' '),
   BADGEXP:badgeXP,
   BASEXP:Number(progress.xp),
   ENERGY:Number(progress.energy),
   JOY:Number(progress.happiness),
   UPDATED:Number(progress.updated),
   ACTIVE:Number(progress.cared)||0
 })
}
function shellAnimation(){
 const {frames,order,delays}=animationFrames()
 const rgb=colors[state[3]].slice(1).match(/../g).map(value=>parseInt(value,16)).join(';')
 const drawn=frames.map(frame=>asciiMode?'\x1b[38;2;'+rgb+'m'+atob(frame)+'\x1b[0m':
   frame.replaceAll('~','\x1b').replaceAll('^','▀').replaceAll('_','▄').replaceAll('|','\n'))
 return fillShell({{terminal/animation.template.sh}},{
   NAME:shellText(buddyName()||'Buddy'),
   LINES:trait().lines.map(shellText).join(' '),
   ORDER:order.join(' '),
   DELAYS:delays.map(ms=>(ms/1000).toFixed(3)).join(' '),
   FRAMES:drawn.map(shellText).join('\n'),
   PALETTE:shellPalette(drawn.join(''))
 })
}
