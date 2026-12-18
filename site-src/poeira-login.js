/* Ad+ · poeira em círculo na tela de login (mesmo desenho do adplus.app.br; pausa fora da tela, parada com "reduzir movimento") */
(function(){
  var au=document.getElementById('auth'),cv=document.getElementById('auDust');if(!au||!cv||!cv.getContext)return;
  var x=cv.getContext('2d'),P=[],S=0,VW=0,VH=0,raf=0,reduz=false;
  try{reduz=matchMedia('(prefers-reduced-motion:reduce)').matches}catch(e){}
  var a=11>>>0;function rnd(){a=(a+0x6D2B79F5)|0;var t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}
  function g(){var u=0;while(u===0)u=rnd();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*rnd())}
  var cores=['255,255,255','217,237,242','117,179,206','117,179,206'];
  [[315,0.36,0.018,1],[225,0.355,0.045,-0.65],[160,0.37,0.11,0.4]].forEach(function(l){for(var i=0;i<l[0];i++)P.push({th:rnd()*Math.PI*2,r:l[1]+g()*l[2],s:0.8+rnd()*rnd()*3.2,o:0.2+rnd()*0.8,c:cores[Math.floor(rnd()*4)],v:l[3]})});
  function tam(){var d=Math.min(devicePixelRatio||1,2);VW=innerWidth;VH=innerHeight;cv.width=Math.round(VW*d);cv.height=Math.round(VH*d);S=Math.max(760,Math.min(1100,Math.max(VW,VH)*.95));x.setTransform(d,0,0,d,0,0)}
  function desenha(t){raf=0;if(au.hidden||document.hidden)return;if(!S)tam();
    x.clearRect(0,0,VW,VH);var cx=VW/2,cy=VH/2,esc=S/700,resp=1+0.03*Math.sin(t/1100),giro=t/14000;
    var gr=x.createRadialGradient(cx,cy,0,cx,cy,S*0.36);gr.addColorStop(0,'rgba(117,179,206,0.14)');gr.addColorStop(0.6,'rgba(117,179,206,0.04)');gr.addColorStop(1,'rgba(117,179,206,0)');
    x.fillStyle=gr;x.beginPath();x.arc(cx,cy,S*0.36,0,Math.PI*2);x.fill();
    for(var i=0;i<P.length;i++){var p=P[i],th=p.th+giro*p.v,r=p.r*S*resp;x.fillStyle='rgba('+p.c+','+p.o+')';x.beginPath();x.arc(cx+Math.cos(th)*r,cy+Math.sin(th)*r,p.s*esc,0,Math.PI*2);x.fill()}
    if(!reduz&&!document.documentElement.classList.contains('noanim'))raf=requestAnimationFrame(desenha)}
  function go(){if(raf||au.hidden)return;if(!S)tam();raf=requestAnimationFrame(desenha)}
  new MutationObserver(function(){if(!au.hidden)go()}).observe(au,{attributes:true,attributeFilter:['hidden']});
  document.addEventListener('visibilitychange',function(){if(!document.hidden)go()});
  var rt=0;addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){if(!au.hidden){tam();go()}},150)});
  if(!au.hidden)go();
})();
