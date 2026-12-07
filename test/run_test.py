"""Teste do modelo base: prontuários de especialidades. Uso: python3 test/run_test.py"""
import sys, json, threading, http.server, socketserver, os, functools, time
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST=os.environ.get('SITE_DIR') or os.path.join(ROOT,'site')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=socketserver.TCPServer(('127.0.0.1',0),functools.partial(Q,directory=DIST)); port=srv.server_address[1]
threading.Thread(target=srv.serve_forever,daemon=True).start()
today=time.strftime('%Y-%m-%d')
sched={str(d):[[480,720],[780,1080]] for d in range(0,7)}
mock=open(os.path.join(ROOT,'test','mock-supabase.js')).read()
errs=[]; fails=[]
def check(c,msg):
    print(('OK   ' if c else 'FAIL ')+msg)
    if not c: fails.append(msg)
def seed(spec,nasc):
    return {
 'specialties':[{'id':'sp1','data':{'name':spec,'procs':[{'n':'Sessão','d':45,'v':0}],'retDias':0}}],
 'professionals':[{'id':'pr1','data':{'name':'Dra. Teste','spec':'sp1','reg':'CRP 1-12345','sexo':'F','slot':15,'sched':sched,'days':list(range(7)),'from':480,'to':1080,'lunch':[720,780],'rt':'pct','rv':50,'active':True,'kind':'','local':'Sala','createdAt':1}}],
 'patients':[{'id':'pa1','data':{'name':'Paciente Teste','cel':'61999990000','nasc':nasc,'sexo':'M','pront':1,'createdAt':1}}],
 'appointments':[{'id':'ap1','data':{'prof':'pr1','date':today,'start':600,'dur':45,'proc':'Sessão','val':0,'conv':'Particular','status':2,'startedAt':int(time.time()*1000)-60000,'pid':'pa1','pac':'Paciente Teste','createdAt':1}}]}
def abrir(b,spec,nasc):
    ctx=b.new_context(viewport={'width':1280,'height':900},locale='pt-BR'); pg=ctx.new_page()
    pg.on('pageerror',lambda e:errs.append(spec+' pageerror: '+str(e)))
    def route(r):
        u=r.request.url
        if 'supabase-js' in u or 'supabase.js' in u: r.fulfill(body='/*mock*/',content_type='application/javascript')
        elif 'jspdf' in u: r.fulfill(body='window.jspdf={jsPDF:function(){}};',content_type='application/javascript')
        elif u.startswith('http://127.0.0.1'): r.continue_()
        else: r.abort()
    ctx.route('**/*',route)
    pg.add_init_script("try{localStorage.setItem('adintus-tema','light');localStorage.setItem('adintus-tour-u1','1')}catch(e){}")
    pg.add_init_script('window.__SEED='+json.dumps(seed(spec,nasc))+';\n'+mock)
    pg.goto('http://127.0.0.1:%d/index.html'%port)
    pg.wait_for_selector('#nav button, #nav a',timeout=15000)
    pg.click('#nav >> text=Atendimento'); pg.wait_for_timeout(500); pg.click('button:has-text("Retornar ao atendimento"), [data-att]'); pg.wait_for_timeout(700)
    return pg
st=lambda pg,t:[d for d in pg.evaluate('window.__DB.docs') if d['coll'].startswith('data/users/') and d['data'].get('type')==t]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    # 1. especialidade sem módulo mantém o prontuário padrão
    pg=abrir(b,'Dermatologia','1990-01-01')
    check(pg.evaluate("!document.querySelector('.fn')"),'Dermatologia: sem prontuário de especialidade')
    check('Atendimento de hoje' in pg.inner_text('main'),'Dermatologia: cartão padrão "Atendimento de hoje"')
    # 2. psicologia infantil
    pg=abrir(b,'Psicologia infantil','2016-03-02')
    check(pg.evaluate("!!document.querySelector('.fn')"),'Psicologia infantil: módulo ligado')
    check('psicologia infantil' in pg.inner_text('.fn h2').lower(),'título: '+pg.inner_text('.fn h2'))
    pg.fill('textarea[data-fn="anam.queixa"]','Briga muito na escola'); pg.fill('textarea[data-fn="anam.brincar"]','Gosta de dinossauros')
    pg.click('[data-fnsave="anam"]:not([data-conc])'); pg.wait_for_timeout(500)
    check(len(st(pg,'fanam'))==1 and 'Gosta de dinossauros' in st(pg,'fanam')[0]['data']['text'],'psi infantil: anamnese própria salva')
    pg.click('[data-fntab="sess"]'); check(pg.evaluate("!!document.querySelector('textarea[data-fn=\"sess.brinc\"]')"),'psi infantil: campo "Como brincou" na sessão')
    pg.fill('textarea[data-fn="sess.brinc"]','Brincou de casinha, cena de briga repetida'); pg.fill('textarea[data-fn="sess.pais"]','Orientada a mãe sobre rotina')
    pg.click('[data-fnsave="sess"]'); pg.wait_for_timeout(500)
    check(len(st(pg,'fsess'))==1 and 'casinha' in st(pg,'fsess')[0]['data']['text'],'psi infantil: sessão sem metas salva')
    pg.click('[data-fntab="inst"]'); check('SDQ' in pg.inner_html('select[data-fn="inst.inst"]'),'psi infantil: lista de instrumentos (SDQ)')
    pg.click('[data-fntab="aval"]'); check(pg.evaluate("!!document.querySelector('select[data-fn=\"aval.areas.Brincar e simbolização.niv\"]')"),'psi infantil: áreas de avaliação próprias')
    pg.click('[data-fntab="caa"]') if pg.query_selector('[data-fntab="caa"]') else None
    check(pg.query_selector('[data-fntab="caa"]') is None,'psi infantil: sem aba de CAA')
    # 3. psicologia adulto
    pg=abrir(b,'Psicologia','1988-07-07')
    check('Prontuário de psicologia' == pg.inner_text('.fn h2').strip(),'psi adulto: título '+pg.inner_text('.fn h2'))
    check(pg.evaluate("!!document.querySelector('textarea[data-fn=\"anam.risco\"]')"),'psi adulto: anamnese com campo de risco')
    pg.fill('textarea[data-fn="anam.queixa"]','Ansiedade no trabalho'); pg.click('[data-fnsave="anam"]:not([data-conc])'); pg.wait_for_timeout(500)
    check(len(st(pg,'fanam'))==1,'psi adulto: anamnese salva')
    pg.click('[data-fntab="sess"]'); pg.fill('textarea[data-fn="sess.tema"]','Limites no trabalho'); pg.fill('input[data-fn="sess.humor"]','4')
    pg.click('[data-fnsave="sess"]'); pg.wait_for_timeout(500)
    check(len(st(pg,'fsess'))==1 and 'Humor' in st(pg,'fsess')[0]['data']['text'],'psi adulto: sessão com humor salva')
    pg.click('[data-fntab="inst"]'); pg.select_option('select[data-fn="inst.inst"]','PHQ-9'); pg.fill('input[data-fn="inst.score"]','12'); pg.fill('input[data-fn="inst.classe"]','Moderado'); pg.click('[data-fnsave="inst"]'); pg.wait_for_timeout(500)
    check(len(st(pg,'finst'))==1,'psi adulto: PHQ-9 salvo')
    pg.click('[data-fntab="evo"]'); pg.wait_for_timeout(200)
    check(pg.evaluate("document.querySelectorAll('.fn svg').length")>=2,'psi adulto: gráficos (humor e PHQ-9)')
    pg.click('[data-fntab="rel"]'); pg.click('[data-fngen]'); pg.wait_for_timeout(200)
    check(len(pg.input_value('textarea[data-fn="rel.resumo"]'))>10,'psi adulto: relatório montado')
    # 4. psicologia sem "infantil" com paciente criança -> perfil infantil
    pg=abrir(b,'Psicologia','2017-01-01')
    check('infantil' in pg.inner_text('.fn h2').lower(),'psicologia + paciente criança: perfil infantil automático')
    # 5. fono
    pg=abrir(b,'Fonoaudiologia','2021-05-10')
    check(pg.query_selector('[data-fntab="caa"]') is not None,'fono: aba de comunicação e vocabulário')
    b.close()
print('\nERROS:',errs[:10]); print('FALHAS:',fails)
sys.exit(1 if fails or errs else 0)
