(function(){
// pause other videos when one plays
var vs=document.querySelectorAll('video');
vs.forEach(function(v){v.addEventListener('play',function(){vs.forEach(function(o){if(o!==v)o.pause();});});});
})();
