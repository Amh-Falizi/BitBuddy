const systemTheme=matchMedia('(prefers-color-scheme: dark)')
let preference
try{preference=localStorage.getItem('bitbuddy-theme')}catch{}
document.documentElement.classList.toggle('dark',preference ? preference==='dark' : systemTheme.matches)
