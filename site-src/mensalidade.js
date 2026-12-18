// ---------- Mensalidade do sistema Ad+ (só administrador) ----------
// 1) No dia de pagamento, mostra ao administrador um aviso com QR Code Pix e "copia e cola" (Pix estático, valor fixo).
// 2) Cria em Financeiro › Contas a conta fixa "Sistema Ad+ (mensalidade)" e, a partir do dia de pagamento,
//    marca o mês como pago (Pix). Se o administrador apagar a conta ou desmarcar um mês, o app respeita.
// Configuração por clínica: window.ADPLUS.mensalidade = {chave, valor, dia, nome, cidade, ref}
var MN_CFG=(function(){var d={chave:'70284529000160',valor:497,dia:17,nome:'AD PLUS SISTEMAS',cidade:'BRASILIA',ref:'ADPLUS',desc:'Sistema Ad+ (mensalidade)'};
  try{var c=window.ADPLUS&&window.ADPLUS.mensalidade;if(c===false)return null;if(c)for(var k in c)d[k]=c[k]}catch(e){}return d})();
var MN_ID='adplus-mensal';
function mnYm(){return today().slice(0,7)}
function mnDay(){return +today().slice(8,10)}
function mnNorm(s,n){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^A-Za-z0-9 ]/g,'').toUpperCase().trim().slice(0,n)}
// --- BR Code (Pix estático) ---
function mnF(id,v){v=String(v);return id+('0'+v.length).slice(-2)+v}
function mnCrc(s){var c=0xFFFF;for(var i=0;i<s.length;i++){c^=s.charCodeAt(i)<<8;for(var j=0;j<8;j++)c=c&0x8000?(c<<1)^0x1021:c<<1;c&=0xFFFF}return ('000'+c.toString(16).toUpperCase()).slice(-4)}
function mnPayload(ym){var C=MN_CFG,tx=mnNorm(C.ref+ym.replace('-',''),25).replace(/ /g,'')||'***';
  var p=mnF('00','01')+mnF('01','11')+mnF('26',mnF('00','br.gov.bcb.pix')+mnF('01',C.chave))+mnF('52','0000')+mnF('53','986')+
    mnF('54',(+C.valor).toFixed(2))+mnF('58','BR')+mnF('59',mnNorm(C.nome,25))+mnF('60',mnNorm(C.cidade,15))+mnF('62',mnF('05',tx))+'6304';
  return p+mnCrc(p)}
// --- QR Code (modo byte, correção M, versões 1 a 9) ---
function mnQR(text){
  var ECC=[0,10,16,26,18,24,16,18,22,22],NB=[0,1,1,1,2,2,4,4,4,5];
  var bytes=unescape(encodeURIComponent(text)).split('').map(function(c){return c.charCodeAt(0)});
  function raw(v){var r=(16*v+128)*v+64;if(v>=2){var na=Math.floor(v/7)+2;r-=(25*na-10)*na-55;if(v>=7)r-=36}return r}
  function cap(v){return Math.floor(raw(v)/8)-ECC[v]*NB[v]}
  var ver=1;while(ver<=9&&cap(ver)<Math.ceil((4+8+bytes.length*8)/8))ver++;if(ver>9)throw new Error('texto longo demais');
  var bits=[];function put(v,n){for(var i=n-1;i>=0;i--)bits.push((v>>>i)&1)}
  put(4,4);put(bytes.length,8);bytes.forEach(function(b){put(b,8)});
  var cb=cap(ver)*8;put(0,Math.min(4,cb-bits.length));put(0,(8-bits.length%8)%8);
  for(var pad=0xEC;bits.length<cb;pad^=0xEC^0x11)put(pad,8);
  var data=[];for(var i=0;i<bits.length;i+=8){var b=0;for(var j=0;j<8;j++)b=b<<1|bits[i+j];data.push(b)}
  function mul(x,y){var z=0;for(var i=7;i>=0;i--){z=(z<<1)^((z>>>7)*0x11D);z^=((y>>>i)&1)*x}return z}
  var n=ECC[ver],dv=[];for(i=0;i<n-1;i++)dv.push(0);dv.push(1);var root=1;
  for(i=0;i<n;i++){for(j=0;j<n;j++){dv[j]=mul(dv[j],root);if(j+1<n)dv[j]^=dv[j+1]}root=mul(root,2)}
  function rem(d){var r=dv.map(function(){return 0});d.forEach(function(b){var f=b^r.shift();r.push(0);for(var i=0;i<n;i++)r[i]^=mul(dv[i],f)});return r}
  var nb=NB[ver],rc=Math.floor(raw(ver)/8),ns=nb-rc%nb,sl=Math.floor(rc/nb),blocks=[],k=0;
  for(i=0;i<nb;i++){var dat=data.slice(k,k+sl-n+(i<ns?0:1));k+=dat.length;var e=rem(dat);if(i<ns)dat.push(0);blocks.push(dat.concat(e))}
  var all=[];for(i=0;i<blocks[0].length;i++)for(j=0;j<blocks.length;j++)if(i!==sl-n||j>=ns)all.push(blocks[j][i]);
  var S=ver*4+17,M=[],F=[];for(i=0;i<S;i++){M.push(new Array(S).fill(false));F.push(new Array(S).fill(false))}
  function set(x,y,v){M[y][x]=v;F[y][x]=true}
  for(i=0;i<S;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
  function finder(x,y){for(var dy=-4;dy<=4;dy++)for(var dx=-4;dx<=4;dx++){var d=Math.max(Math.abs(dx),Math.abs(dy)),xx=x+dx,yy=y+dy;if(xx>=0&&xx<S&&yy>=0&&yy<S)set(xx,yy,d!==2&&d!==4)}}
  finder(3,3);finder(S-4,3);finder(3,S-4);
  var al=[];if(ver>1){var na=Math.floor(ver/7)+2,st=Math.ceil((ver*4+4)/(na*2-2))*2;al=[6];for(var p=S-7;al.length<na;p-=st)al.splice(1,0,p)}
  al.forEach(function(a,ia){al.forEach(function(b,ib){if((ia===0&&ib===0)||(ia===0&&ib===al.length-1)||(ia===al.length-1&&ib===0))return;
    for(var dy=-2;dy<=2;dy++)for(var dx=-2;dx<=2;dx++)set(a+dx,b+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1)})});
  function fmt(mask){var d=mask,r=d;for(var i=0;i<10;i++)r=(r<<1)^((r>>>9)*0x537);var b=(d<<10|r)^0x5412,g=function(i){return ((b>>>i)&1)!==0};
    for(i=0;i<=5;i++)set(8,i,g(i));set(8,7,g(6));set(8,8,g(7));set(7,8,g(8));for(i=9;i<15;i++)set(14-i,8,g(i));
    for(i=0;i<8;i++)set(S-1-i,8,g(i));for(i=8;i<15;i++)set(8,S-15+i,g(i));set(8,S-8,true)}
  fmt(0);
  if(ver>=7){var r=ver;for(i=0;i<12;i++)r=(r<<1)^((r>>>11)*0x1F25);var vb=ver<<12|r;for(i=0;i<18;i++){var bt=((vb>>>i)&1)!==0,aa=S-11+i%3,bb=Math.floor(i/3);set(aa,bb,bt);set(bb,aa,bt)}}
  var bi=0;for(var right=S-1;right>=1;right-=2){if(right===6)right=5;for(var vt=0;vt<S;vt++)for(j=0;j<2;j++){var x=right-j,up=((right+1)&2)===0,y=up?S-1-vt:vt;
    if(!F[y][x]&&bi<all.length*8){M[y][x]=((all[bi>>>3]>>>(7-(bi&7)))&1)!==0;bi++}}}
  function pen(){var p=0,x,y,c,r;for(y=0;y<S;y++){r=1;for(x=1;x<=S;x++){if(x<S&&M[y][x]===M[y][x-1])r++;else{if(r>=5)p+=r-2;r=1}}}
    for(x=0;x<S;x++){r=1;for(y=1;y<=S;y++){if(y<S&&M[y][x]===M[y-1][x])r++;else{if(r>=5)p+=r-2;r=1}}}
    for(y=0;y<S-1;y++)for(x=0;x<S-1;x++){c=M[y][x];if(c===M[y][x+1]&&c===M[y+1][x]&&c===M[y+1][x+1])p+=3}
    var dk=0;for(y=0;y<S;y++)for(x=0;x<S;x++)if(M[y][x])dk++;return p+Math.floor(Math.abs(dk*20-S*S*10)/(S*S))*10}
  function mask(m){for(var y=0;y<S;y++)for(var x=0;x<S;x++){if(F[y][x])continue;var inv=[(x+y)%2===0,y%2===0,x%3===0,(x+y)%3===0,(Math.floor(x/3)+Math.floor(y/2))%2===0,x*y%2+x*y%3===0,(x*y%2+x*y%3)%2===0,((x+y)%2+x*y%3)%2===0][m];if(inv)M[y][x]=!M[y][x]}}
  var best=0,bp=1e9;for(var m=0;m<8;m++){mask(m);fmt(m);var pp=pen();if(pp<bp){bp=pp;best=m}mask(m)}
  mask(best);fmt(best);return M}
function mnSvg(text,px){var M=mnQR(text),S=M.length,q=4,d='';for(var y=0;y<S;y++)for(var x=0;x<S;x++)if(M[y][x])d+='M'+(x+q)+' '+(y+q)+'h1v1h-1z';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+(S+2*q)+' '+(S+2*q)+'" width="'+px+'" height="'+px+'" shape-rendering="crispEdges" role="img" aria-label="QR Code Pix"><rect width="100%" height="100%" fill="#fff"/><path d="'+d+'" fill="#000"/></svg>'}
// --- Conta automática em Financeiro › Contas ---
var MN_BUSY=false;
// Lê a versão mais recente de repasses/contas no banco antes de gravar (nunca grava em cima de uma lista não carregada).
function mnContas(){if(!MN_CFG||!OWNER||!DB||MN_BUSY)return;var ym=mnYm(),pay=mnDay()>=+MN_CFG.dia,key=ym+(pay?'p':'');if(mnContas.k===key)return;MN_BUSY=true;
  var fim=function(){MN_BUSY=false};
  DB.doc('repasses/contas').get().then(function(sn){var d=sn.exists?(sn.data()||{}):{},list=(d.list||[]).slice(),mk=d.mnAuto||null,ch=false;
    var c=list.filter(function(x){return x.id===MN_ID})[0];
    if(!c){if(mk){mnContas.k=key;return}c={id:MN_ID,t:'fixa',d:MN_CFG.desc,cat:'sof',v:+MN_CFG.valor,dia:+MN_CFG.dia,ini:ym,fim:'',over:{}};list.push(c);mk={ini:ym,at:Date.now()};ch=true}
    if(pay&&c.ini<=ym&&(!c.fim||ym<=c.fim)){var ov=Object.assign({},(c.over||{})[ym]||{});
      if(ov.pago===undefined){ov.pago=true;ov.forma='Pix';ov.em=ym+'-'+('0'+MN_CFG.dia).slice(-2);ov.auto=true;c=Object.assign({},c,{over:Object.assign({},c.over||{})});c.over[ym]=ov;
        list=list.map(function(x){return x.id===MN_ID?c:x});ch=true}}
    if(!ch){mnContas.k=key;return}
    var nd=Object.assign({},d,{list:list,mnAuto:mk,upAt:Date.now()});delete nd.id;if(!nd.cats)nd.cats=ctCats();
    return DB.doc('repasses/contas').set(nd).then(function(){mnContas.k=key})}).then(fim,fim)}
// --- Aviso do dia de pagamento (só administrador): faixa no alto do Financeiro + selo "Pix" no menu. Não interrompe o uso. ---
function mnKey(){return 'mnAviso-'+today()+'-'+(UID||'')}
function mnSeen(){try{return localStorage.getItem(mnKey())==='1'}catch(e){return !!mnSeen.m}}
function mnMarkSeen(){try{localStorage.setItem(mnKey(),'1')}catch(e){}mnSeen.m=true}
function mnDue(){try{return !!MN_CFG&&(OWNER||isAdmin())&&mnDay()===+MN_CFG.dia&&!mnSeen()}catch(e){return false}}
function mnBanner(){if(!mnDue())return '';
  return '<div class="mn-ban" role="status"><span class="mn-ic" aria-hidden="true">Pix</span><div class="mn-tx"><b>Mensalidade do sistema Ad+ vence hoje: '+brl(+MN_CFG.valor)+'</b><small>Pague pelo QR Code ou pelo código Pix. Aviso só para o administrador.</small></div>'+
    '<div class="mn-bt"><button type="button" class="btn sm primary" data-mn="qr">Ver QR Code</button><button type="button" class="btn sm" data-mn="copy">Copiar código Pix</button><button type="button" class="btn sm" data-mn="ok" title="Esconde este aviso até o próximo mês">Ok, já vi</button></div></div>'}
function mnCopy(t,msg){try{navigator.clipboard.writeText(t).then(function(){toast(msg)},function(){toast('Não foi possível copiar.')})}catch(e){toast('Não foi possível copiar.')}}
function mnShow(){if(!MN_CFG||!(OWNER||isAdmin()))return;
  var ym=mnYm(),pl=mnPayload(ym),dl=document.getElementById('mndlg');
  if(!dl){dl=document.createElement('dialog');dl.id='mndlg';dl.className='dlg-sm';dl.setAttribute('aria-labelledby','mnTitle');document.body.appendChild(dl)}
  dl.innerHTML='<div class="dlg-h"><h2 id="mnTitle">Mensalidade do sistema Ad+</h2><span>'+esc(ymLabel(ym))+' · vence dia '+(+MN_CFG.dia)+'</span></div>'+
    '<div class="dlg-b" style="display:block;text-align:center"><div style="font-size:26px;font-weight:700;margin:2px 0 10px">'+brl(+MN_CFG.valor)+'</div>'+
    '<div style="display:inline-block;padding:8px;background:#fff;border-radius:10px;border:1px solid var(--line,#ddd)">'+mnSvg(pl,210)+'</div>'+
    '<p class="sub" style="margin:10px 0 6px">Abra o app do banco, escolha Pix › Ler QR Code. Ou copie o código abaixo.</p>'+
    '<textarea readonly id="mnCode" rows="3" style="width:100%;font:12px/1.35 ui-monospace,monospace;resize:none">'+esc(pl)+'</textarea>'+
    '<p class="sub" style="margin:8px 0 0">Chave Pix (CNPJ): <b>'+esc(MN_CFG.chave.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/,'$1.$2.$3/$4-$5'))+'</b> · Ad Plus</p>'+
    '<p class="sub" style="margin:6px 0 0">A conta do mês fica lançada como paga em Financeiro › Contas.</p></div>'+
    '<div class="dlg-f"><button type="button" class="btn" data-mn="key">Copiar chave</button><button type="button" class="btn" data-mn="close">Fechar</button><button type="button" class="btn primary" data-mn="copy">Copiar código Pix</button></div>';
  if(!dl.open){try{dl.showModal()}catch(e){dl.setAttribute('open','')}}}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-mn]');if(!b||!MN_CFG)return;var a=b.getAttribute('data-mn');
  if(a==='qr')mnShow();
  else if(a==='copy')mnCopy(mnPayload(mnYm()),'Código Pix copiado. Cole no app do banco, em Pix copia e cola.');
  else if(a==='key')mnCopy(MN_CFG.chave,'Chave Pix copiada.');
  else if(a==='close'){var d=document.getElementById('mndlg');if(d)d.close()}
  else if(a==='ok'){mnMarkSeen();render()}});
