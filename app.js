(function(){
var lb=document.getElementById('lb'),im=lb.querySelector('img');
document.querySelectorAll('.g').forEach(function(b){b.addEventListener('click',function(){im.src=b.dataset.full;lb.hidden=false;});});
lb.addEventListener('click',function(){lb.hidden=true;im.src='';});
document.addEventListener('keydown',function(e){if(e.key==='Escape')lb.hidden=true;});
// pause other videos when one plays
var vs=document.querySelectorAll('video');
vs.forEach(function(v){v.addEventListener('play',function(){vs.forEach(function(o){if(o!==v)o.pause();});});});
})();
