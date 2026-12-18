/* Ad+ · a tela de login fica sempre no tema claro (cartão branco), mesmo com o tema escuro ligado; ao entrar, volta o tema que estava */
(function(){
  var au=document.getElementById('auth'),R=document.documentElement,on=false,prev=null;if(!au)return;
  function sync(){var vis=!au.hidden;
    if(vis&&!on){prev=R.getAttribute('data-theme');on=true;R.setAttribute('data-theme','light')}
    else if(!vis&&on){on=false;if(prev)R.setAttribute('data-theme',prev);else R.removeAttribute('data-theme')}}
  new MutationObserver(sync).observe(au,{attributes:true,attributeFilter:['hidden']});sync();
})();
