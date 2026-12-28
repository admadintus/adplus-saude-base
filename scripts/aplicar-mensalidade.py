#!/usr/bin/env python3
"""Liga (ou religa) no index.html:
- mensalidade do sistema Ad+: faixa de aviso no alto do Financeiro e selo "Pix" no menu, no dia do pagamento,
  só para o administrador (não interrompe o uso), com QR Code Pix; e conta automática em Financeiro › Contas,
  marcada como paga a partir desse dia;
- login sempre no tema claro, com a poeira em círculo do Ad+ (acrescenta se o app ainda não tiver).
Idempotente. Uso: python3 scripts/aplicar-mensalidade.py [caminho/do/index.html]
Valores por clínica: window.ADPLUS.mensalidade={chave,valor,dia,nome,cidade}; false desliga."""
import re,sys,os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P=sys.argv[1] if len(sys.argv)>1 else os.path.join(R,'site','index.html')
s=open(P,encoding='utf8').read()
rd=lambda f:open(os.path.join(R,'site-src',f),encoding='utf8').read().rstrip()
for b,e in [('/*MN_BEGIN*/','/*MN_END*/'),('/*MNCSS_BEGIN*/','/*MNCSS_END*/'),('/*LOGINCLARO_BEGIN*/','/*LOGINCLARO_END*/')]:
    s=re.sub(re.escape(b)+r'.*?'+re.escape(e)+r'\n?','',s,flags=re.S)
s=s.replace('<script>/*LOGINCLARO_SCRIPT*/</script>\n','')
def ins(a,b):
    global s
    if s.count(a)!=1: sys.exit('Âncora não encontrada (%d vezes): %s\nO app foi alterado; ajuste este script.'%(s.count(a),a[:80]))
    s=s.replace(a,b)
def once(a,b,done):
    if done not in s: ins(a,b)
ins("function ctDueTitle(L){","/*MN_BEGIN*/\n"+rd('mensalidade.js')+"\n/*MN_END*/\nfunction ctDueTitle(L){")
ins("</style></head><body><header class=\"top\">","/*MNCSS_BEGIN*/\n"+rd("mensalidade.css")+"\n/*MNCSS_END*/\n</style></head><body><header class=\"top\">")
once("CT.cats=d.cats&&d.cats.length?d.cats:null;sched()","CT.cats=d.cats&&d.cats.length?d.cats:null;sched();mnContas()","sched();mnContas()")
once("var head='<div class=\"toolbar fin-head\">","var head=mnBanner()+'<div class=\"toolbar fin-head\">","var head=mnBanner()+")
_pix="(i[0]==='fin'&&mnDue()?' <span class=\"badge\" title=\"Mensalidade do sistema Ad+ vence hoje\">Pix</span>':'')"
_a1="(i[0]==='espera'&&wn?' <span class=\"badge\">'+wn+'</span>':'')+'</button>'"
_a2="(i[0]==='wa'&&typeof waNavBadge==='function'?waNavBadge():'')+'</button>'"
if "i[0]==='fin'&&mnDue()" not in s:
    if s.count(_a2)==1: s=s.replace(_a2,_a2[:-len("+'</button>'")]+"+"+_pix+"+'</button>'")  # menu com CRM Switch
    else: ins(_a1,_a1[:-len("+'</button>'")]+"+"+_pix+"+'</button>'")
s=s.replace("mnStart();setInterval(","setInterval(")  # versão anterior (janela) não é mais usada
if 'id="auDust"' not in s:
    m=re.search(r'<(\w+) id="auth"[^>]*>',s)
    if not m: sys.exit('Tela de login (id="auth") não encontrada.')
    s=s[:m.end()]+'<canvas id="auDust" class="au-dust" aria-hidden="true"></canvas>'+s[m.end():]
    ins("</style></head><body><header class=\"top\">",".au{background:#0B4347}.au-dust{position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none}.au-card{position:relative;z-index:1}\n</style></head><body><header class=\"top\">")
    k=s.find('<script src="https://cdn.jsdelivr.net/npm/@supabase')
    if k<0: sys.exit('Ponto para a poeira não encontrado.')
    s=s[:k]+'<script>'+rd('poeira-login.js')+'\n</script>\n'+s[k:]
a=s.find('id="auDust"');k=s.find('</script>',s.find('poeira em círculo na tela de login'))+len('</script>')
if a<0 or k<len('</script>'): sys.exit('Tela de login com poeira não encontrada.')
s=s[:k]+'\n<script>/*LOGINCLARO_BEGIN*/\n'+rd('login-claro.js')+'\n/*LOGINCLARO_END*/</script>'+s[k:]
open(P,'w',encoding='utf8').write(s)
print('Mensalidade Ad+ e login claro aplicados em',P)
