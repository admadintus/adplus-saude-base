#!/usr/bin/env python3
"""Liga (ou religa) os prontuários de especialidades no site/index.html do modelo base.
Idempotente: pode rodar de novo depois de cada atualização copiada do Adintus Saúde.
Uso: python3 scripts/aplicar-especialidades.py [caminho/do/index.html]"""
import re,sys,os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P=sys.argv[1] if len(sys.argv)>1 else os.path.join(R,'site','index.html')
s=open(P,encoding='utf8').read()
js=open(os.path.join(R,'site-src','neurodesenvolvimento.js'),encoding='utf8').read()
css=open(os.path.join(R,'site-src','especialidades.css'),encoding='utf8').read()
B,E='/*ESP_BEGIN*/','/*ESP_END*/'
# remove versão anterior do módulo e do css
s=re.sub(re.escape(B)+r'.*?'+re.escape(E)+r'\n?','',s,flags=re.S)
s=re.sub(r'/\*ESPCSS_BEGIN\*/.*?/\*ESPCSS_END\*/','',s,flags=re.S)
def rep(a,b):
    global s
    if s.count(a)!=1: sys.exit('Âncora não encontrada (%d vezes): %s\nO app foi alterado; ajuste este script.'%(s.count(a),a[:80]))
    s=s.replace(a,b)
# patches idempotentes: só aplicam se ainda não aplicados
def once(a,b,done):
    global s
    if done in s: return
    rep(a,b)
anchor="return Promise.all(tabs.map(function(t){return nuSaveTab(t,true)})).then(function(){renderAtend()})}\n"
rep(anchor,anchor+B+'\n'+js.rstrip()+'\n'+E+'\n')
rep("</style></head><body><header class=\"top\">","/*ESPCSS_BEGIN*/\n"+css.rstrip()+"\n/*ESPCSS_END*/\n</style></head><body><header class=\"top\">")
once("isNutriP(p)?nuCard(pt,p,sp):'<section class=\"card\"><div class=\"page-h\"><h2 style=\"margin-right:auto\">Atendimento de hoje</h2>",
     "isNutriP(p)?nuCard(pt,p,sp):(fnOn(p)?fnCard(pt,p,sp):'')+'<section class=\"card\"><div class=\"page-h\"><h2 style=\"margin-right:auto\">'+(fnOn(p)?'Sessão: anotações e gravação':'Atendimento de hoje')+'</h2>","fnOn(p)?fnCard(pt,p,sp)")
once("if(nuAnyDirty()||pedDirty())return true;","if(nuAnyDirty()||pedDirty()||fnAnyDirty())return true;","||fnAnyDirty())return true;")
once("n:att.nd||null,pd:att.pd||null})","n:att.nd||null,pd:att.pd||null,fd:att.fd||null})","fd:att.fd||null})")
once("pd:att.pd?JSON.parse(JSON.stringify(att.pd)):null,at:Date.now()","pd:att.pd?JSON.parse(JSON.stringify(att.pd)):null,fd:att.fd?JSON.parse(JSON.stringify(att.fd)):null,at:Date.now()","fd:att.fd?JSON.parse")
once("att.nd=d.nd||null;att.pd=d.pd||null;gLast","att.nd=d.nd||null;att.pd=d.pd||null;att.fd=d.fd||null;gLast","att.fd=d.fd||null;gLast")
once("att.nd=null;att.pd=null;draftClear(pid)","att.nd=null;att.pd=null;att.fd=null;draftClear(pid)","att.fd=null;draftClear(pid)")
once("if(isNutriP(attProf()))nuSaveAll();else saveNote();","if(isNutriP(attProf()))nuSaveAll();else{if(fnOn(attProf()))fnSaveAll();if(!fnOn(attProf())||(att.text||'').trim()||(att.trans||'').trim())saveNote()}","fnOn(attProf()))fnSaveAll()")
once("var CL_ONE={'':1,evol:1,anam:1,nanam:1,","var CL_ONE={fanam:1,faval:1,fmeta:1,fsess:1,fcaa:1,'':1,evol:1,anam:1,nanam:1,","var CL_ONE={fanam:1")
once("var CL_LBL={'':'Anotação da sessão',","var CL_LBL={fanam:'Anamnese',faval:'Avaliação',fmeta:'Plano terapêutico e metas',fsess:'Registro da sessão',finst:'Instrumento aplicado',fcaa:'Comunicação e vocabulário',frel:'Relatório','':'Anotação da sessão',","var CL_LBL={fanam:")
once("LK_DOCT=['presc','atest','exame','laudo','enc']","LK_DOCT=['presc','atest','exame','laudo','enc','frel']","'laudo','enc','frel']")
open(P,'w',encoding='utf8').write(s)
print('Prontuários de especialidades aplicados em site/index.html')
