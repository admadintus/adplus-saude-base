"""Teste da mensalidade Ad+ (faixa no Financeiro com QR Code Pix no dia 17 e conta automática) e do login sempre claro. Uso: python3 test/run_mensalidade.py"""
import json, threading, http.server, socketserver, os, functools, datetime
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST=os.environ.get('SITE_DIR') or os.path.join(ROOT,'site')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=socketserver.TCPServer(('127.0.0.1',0),functools.partial(Q,directory=DIST)); port=srv.server_address[1]
threading.Thread(target=srv.serve_forever,daemon=True).start()
mock=open(os.path.join(ROOT,'test','mock-supabase.js')).read()
fails=[];errs=[]
def check(c,msg):
    print(('OK   ' if c else 'FAIL ')+msg)
    if not c: fails.append(msg)
def abrir(b,dia,contas=None,ctx=None,papel='admin'):
    ctx=ctx or b.new_context(viewport={'width':1280,'height':900},locale='pt-BR')
    pg=ctx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.clock.install(time=datetime.datetime(2026,12,dia,9,0,0))
    def route(r):
        u=r.request.url
        if 'supabase' in u: r.fulfill(body='/*mock*/',content_type='application/javascript')
        elif 'jspdf' in u: r.fulfill(body='window.jspdf={jsPDF:function(){}};',content_type='application/javascript')
        elif u.startswith('http://127.0.0.1'): r.continue_()
        else: r.abort()
    ctx.route('**/*',route)
    seed={'specialties':[],'professionals':[],'patients':[],'appointments':[]}
    if contas is not None: seed['repasses']=[{'id':'contas','data':contas}]
    pg.add_init_script("try{if(!localStorage.getItem('adintus-tema')&&!localStorage.getItem('adplus-tema')){localStorage.setItem('adintus-tema','light');localStorage.setItem('adplus-tema','light')}localStorage.setItem('adintus-tour-u1','1');localStorage.setItem('adplus-tour-u1','1')}catch(e){}")
    pg.add_init_script('window.__SEED='+json.dumps(seed)+';\n'+mock+'\nwindow.__DB.profiles[0].role='+json.dumps(papel)+';')
    pg.goto('http://127.0.0.1:%d/index.html'%port)
    pg.wait_for_selector('#nav button, #nav a',timeout=15000)
    pg.clock.run_for(4000); pg.wait_for_timeout(600)
    pg.evaluate("var d=document.getElementById('novdlg');if(d&&d.open)d.close()")  # 'Novidades do sistema' (só existe em alguns apps)
    return ctx,pg
contas=lambda pg:pg.evaluate("(window.__DB.docs.filter(d=>d.coll==='repasses'&&d.id==='contas')[0]||{}).data||null")
aviso=lambda pg:pg.evaluate("!!document.querySelector('.mn-ban')")
selo=lambda pg:pg.evaluate("[...document.querySelectorAll('#nav button')].some(b=>b.dataset.page==='fin'&&/Pix/.test(b.textContent))")
fin=lambda pg:(pg.click('#nav button[data-page=fin]'),pg.wait_for_timeout(400))
conta=lambda d:[c for c in (d or {}).get('list',[]) if c['id']=='adplus-mensal']
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    # 1. dia 17, sem contas: faixa no Financeiro (sem janela por cima), selo no menu; conta criada já paga
    ctx,pg=abrir(b,17)
    check(pg.evaluate("!document.querySelector('dialog[open]')"),'dia 17: nenhuma janela abre sozinha')
    check(selo(pg),'dia 17: selo "Pix" no menu Financeiro')
    fin(pg)
    check(aviso(pg),'dia 17: faixa de aviso no alto do Financeiro')
    t=pg.inner_text('.mn-ban').replace('\xa0',' ')
    check('R$ 497,00' in t,'faixa mostra o valor')
    pg.screenshot(path='/tmp/mn-faixa.png')
    pg.click('.mn-ban [data-mn=qr]'); pg.wait_for_timeout(300)
    t=pg.inner_text('#mndlg').replace('\xa0',' ')
    check('70.284.529/0001-60' in t,'"Ver QR Code" abre o QR com a chave')
    code=pg.input_value('#mnCode'); check(code.startswith('000201') and '0114'+'70284529000160' in code and '5406497.00' in code,'código Pix com chave e valor')
    check(pg.evaluate("!!document.querySelector('#mndlg svg path')"),'QR Code desenhado')
    pg.screenshot(path='/tmp/mn-aviso.png')
    pg.click('#mndlg [data-mn=close]'); pg.wait_for_timeout(200)
    d=contas(pg); c=conta(d)
    check(len(c)==1 and c[0]['v']==497 and c[0]['dia']==17 and c[0]['cat']=='sof','conta fixa criada em Sistemas e software')
    check(c and c[0]['over'].get('2026-12',{}).get('pago') is True and c[0]['over']['2026-12']['forma']=='Pix','dezembro marcado como pago (Pix)')
    pg.click('.mn-ban [data-mn=ok]'); pg.wait_for_timeout(300)
    check(not aviso(pg) and not selo(pg),'"Ok, já vi" esconde a faixa e o selo')
    pg.reload(); pg.wait_for_selector('#nav button, #nav a'); pg.clock.run_for(4000); pg.wait_for_timeout(500); pg.evaluate("var d=document.getElementById('novdlg');if(d&&d.open)d.close()"); fin(pg)
    check(not aviso(pg),'não volta no mesmo dia')
    try:
        pg.click('button[data-ftab=contas]'); pg.wait_for_timeout(500)
        check('Sistema Ad+ (mensalidade)' in pg.inner_text('main'),'conta aparece em Financeiro › Contas')
    except Exception as e: check(False,'abrir Contas: '+str(e)[:80])
    ctx.close()
    # 1b. login sempre claro, mesmo com tema escuro
    ctx=b.new_context(viewport={'width':1280,'height':900},locale='pt-BR',color_scheme='dark')
    ctx.add_init_script("try{localStorage.setItem('adintus-tema','dark');localStorage.setItem('adplus-tema','dark')}catch(e){}")
    ctx,pg=abrir(b,17,ctx=ctx)
    check(pg.evaluate("document.documentElement.getAttribute('data-theme')")=='dark','app logado segue no tema escuro')
    pg.evaluate("document.getElementById('auth').hidden=false"); pg.wait_for_timeout(300)
    bg=pg.evaluate("getComputedStyle(document.querySelector('.au-card')).backgroundColor")
    check(bg=='rgb(255, 255, 255)','login com cartão branco no tema escuro ('+bg+')')
    pg.screenshot(path='/tmp/login-claro.png')
    pg.evaluate("document.getElementById('auth').hidden=true"); pg.wait_for_timeout(200)
    check(pg.evaluate("document.documentElement.getAttribute('data-theme')")=='dark','ao sair do login, volta o tema escuro')
    ctx.close()
    # 2. dia 10: sem aviso; conta criada, mês ainda não pago
    ctx,pg=abrir(b,10); fin(pg)
    check(not aviso(pg) and not selo(pg),'dia 10: sem aviso')
    c=conta(contas(pg)); check(len(c)==1 and '2026-12' not in c[0].get('over',{}),'dia 10: conta criada, dezembro ainda não marcado')
    ctx.close()
    # 3. pagamento desfeito pelo administrador é respeitado; outras contas são mantidas
    base={'list':[{'id':'x1','t':'fixa','d':'Aluguel','cat':'alu','v':1500,'dia':5,'ini':'2026-01','fim':'','over':{}},
                  {'id':'adplus-mensal','t':'fixa','d':'Sistema Ad+ (mensalidade)','cat':'sof','v':497,'dia':17,'ini':'2026-12','fim':'','over':{'2026-12':{'pago':False,'forma':'','em':''}}}],
          'mnAuto':{'ini':'2026-12','at':1}}
    ctx,pg=abrir(b,18,base); d=contas(pg)
    check(conta(d)[0]['over']['2026-12']['pago'] is False,'pagamento desfeito não é remarcado')
    check(any(c['id']=='x1' for c in d['list']),'outras contas continuam lá')
    fin(pg); check(not aviso(pg),'dia 18: sem aviso')
    ctx.close()
    # 4. conta apagada pelo administrador não volta
    ctx,pg=abrir(b,17,{'list':[base['list'][0]],'mnAuto':{'ini':'2026-11','at':1}})
    check(conta(contas(pg))==[],'conta apagada não é recriada')
    ctx.close()
    # 5. profissional não vê o aviso nem mexe nas contas
    ctx,pg=abrir(b,17,papel='profissional')
    check(not aviso(pg) and not selo(pg),'profissional: sem aviso no dia 17')
    check(contas(pg) is None,'profissional: contas não alteradas')
    ctx.close()
    b.close()
check(not errs,'sem erros de página '+(str(errs[:2]) if errs else ''))
print('\n%d falha(s)'%len(fails)); raise SystemExit(1 if fails else 0)
