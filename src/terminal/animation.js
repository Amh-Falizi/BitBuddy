// One terminal cell holds two vertical pixels using ANSI foreground and background.
function encodeFrame(canvas,x=0,y=0,width=canvas.width,height=canvas.height){
 const pixels=canvas.getContext('2d').getImageData(x,y,width,height).data
 function pixel(col,row){
   const index=(row*width+col)*4
   return row<height&&pixels[index+3]?pixels.slice(index,index+3).join(';'):''
 }
 let output=''
 for(let row=0;row<height;row+=2){
   let previous=''
   for(let col=0;col<width;col++){
     const upper=pixel(col,row),lower=pixel(col,row+1)
     const style=upper?'~[38;2;'+upper+';'+(lower?'48;2;'+lower:'49')+'m':
       lower?'~[38;2;'+lower+';49m':'~[0m'
     if(style!==previous)output+=style
     output+=upper?'^':lower?'_':' '
     previous=style
   }
   output+='~[0m'
   if(row+2<height)output+='|'
 }
 return output
}
// Every frame of the full-size animation once, with the order and timing to play them.
function animationFrames(){
 const canvas=document.createElement('canvas')
 canvas.width=54
 canvas.height=42
 const frames=[],order=[],delays=[]
 const loop=customLoop()
 for(let i=0;i<(loop?.length||48);i++){
   const source=loop?.[i]
   let frame
   if(asciiMode){
     frame=btoa(terminalText(source||asciiFrame(i)))
   }else{
     if(source)renderPixels(canvas,source.art)
     else draw(canvas,currentPose(),i,actionAt(i))
     frame=encodeFrame(canvas)
   }
   delays.push(Math.round((source?.ms||145)/Number(speed.value)))
   if(!frames.includes(frame))frames.push(frame)
   order.push(frames.indexOf(frame))
 }
 return {frames,order,delays}
}
function script(){
 const {frames,order,delays}=animationFrames()
 const encodedName=btoa(String.fromCharCode(...new TextEncoder().encode(buddyName()||'Buddy')))
 const rgb=colors[state[3]].slice(1).match(/../g).map(value=>parseInt(value,16)).join(';')
 return [
   '& {',
   '    # Made with BitBuddy. Copyright (c) 2026 Amh-Falizi. MIT License: https://github.com/Amh-Falizi/BitBuddy',
   '    $esc = [char]27',
   "    $buddyName = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String('"+encodedName+"'))",
   "    $lines = @('"+trait().lines.map(line=>line.replaceAll("'","''")).join("','")+"')",
   '    $frames = @(',
   ...frames.map(frame=>"        '"+frame+"'"),
   '    )',
   '    $order = @('+order.join(',')+')',
   '    $delays = @('+delays.join(',')+')',
   '    for ($i = 0; $i -lt $frames.Count; $i++) {',
   asciiMode
     ? '        $frames[$i] = "$esc[38;2;'+rgb+'m" + [Text.Encoding]::ASCII.GetString([Convert]::FromBase64String($frames[$i])) + "$esc[0m"'
     : "        $frames[$i] = $frames[$i].Replace('~', [string]$esc).Replace('^', [string][char]9600).Replace('_', [string][char]9604).Replace('|', [Environment]::NewLine)",
   '    }',
   '    $oldEncoding = [Console]::OutputEncoding',
   '    try {',
   '        [Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)',
   '        [Console]::Write("$esc[?1049h$esc[?25l")',
   '        $beat = 0',
   '        while ($true) {',
   '            $step = 0',
   '            foreach ($index in $order) {',
   '                $message = $lines[([Math]::Floor($beat / 16) % $lines.Count)]',
   '                [Console]::Write("$esc[H" + $frames[$index] + [Environment]::NewLine + "$esc[2K$buddyName > $message")',
   '                Start-Sleep -Milliseconds $delays[$step]',
   '                $step++',
   '                $beat++',
   '            }',
   '        }',
   '    } finally {',
   '        [Console]::Write("$esc[0m$esc[?25h$esc[?1049l")',
   '        [Console]::OutputEncoding = $oldEncoding',
   '    }',
   '}'
 ].join('\r\n')
}
