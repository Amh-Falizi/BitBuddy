// Clicking outside a pop-up closes it. A drag that only ends outside, such as selecting text, does not.
let pressedOutside=false
function isOutside(dialog,event){
 const box=dialog.getBoundingClientRect()
 return event.target===dialog&&(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)
}
document.querySelectorAll('dialog').forEach(dialog=>{
 dialog.addEventListener('pointerdown',event=>pressedOutside=isOutside(dialog,event))
 dialog.addEventListener('click',event=>{
   const leave=pressedOutside&&isOutside(dialog,event)
   pressedOutside=false
   if(!leave)return
   // The studio asks before it throws away changes.
   if(dialog===studio)leaveStudio()
   else dialog.close()
 })
})
