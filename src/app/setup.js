const get = id => document.getElementById(id)
const icons = {
 apple:'M12 7C3 2 1 14 7 21c2 2 3-1 5-1s3 3 5 1c6-7 4-19-5-14ZM12 7q0-5 5-5M12 6 9 3',
 heart:'M12 21 4 13C-3 6 7-1 12 6c5-7 15 0 8 7Z',
 ball:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM5 5q10 1 10 16M9 3q-1 12 12 12',
 moon:'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
 shuffle:'M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3',
 download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
 expand:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
 reset:'M4 4v6h6M4 10a8 8 0 1 1 1 7',
 body:'M3 13V5l5 3h8l5-3v10q0 6-9 6t-9-8ZM9 13v1m6-1v1',
 face:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM9 10v1m6-1v1m-6 4q3 3 6 0',
 hat:'M2 16q10-4 20 0l-1 3H3ZM6 14l2-9h8l2 9',
 terminal:'m4 5 7 7-7 7m9 0h7',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9 9a3 3 0 1 1 5 2q-2 1-2 3m0 3h.01',
 close:'M5 5l14 14M19 5 5 19',pause:'M9 6v12m6-12v12',play:'M7 4v16l13-8Z'
}
function icon(name){
 return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[name]+'"/></svg>'
}
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)))
