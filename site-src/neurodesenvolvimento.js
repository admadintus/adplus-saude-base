// ---------- Ad+ · prontuários de especialidades (fonoaudiologia, TO, psicologia infantil e de adulto, psicopedagogia, neuropsicologia, neuropsicopedagogia) ----------
// Liga por especialidade: só aparece para quem tem o nome da especialidade casando com PROF_DEFAULT (ou window.ADPLUS.profissoes). Demais especialidades seguem com o prontuário padrão.
// Registros novos em data/users/<uid>: fanam, faval, fmeta, fsess, finst, fcaa, frel (mesmas regras de versão e conclusão dos demais)
var FN_TABS=[['dados','Dados'],['anam','Anamnese'],['aval','Avaliação'],['meta','Plano e metas'],['sess','Sessão'],['inst','Instrumentos'],['caa','Comunicação e vocabulário'],['evo','Evolução'],['rel','Relatório']];
var FN_TYPES={anam:['fanam'],aval:['faval'],meta:['fmeta'],sess:['fsess'],inst:['finst'],caa:['fcaa'],rel:['frel']};
var FN_LBL={fanam:'Anamnese do desenvolvimento',faval:'Avaliação',fmeta:'Plano terapêutico e metas',fsess:'Registro da sessão',finst:'Instrumento aplicado',fcaa:'Comunicação e vocabulário',frel:'Relatório'};
var FN_AREAS={
 fono:['Linguagem receptiva','Linguagem expressiva','Fala e fonologia','Pragmática e interação social','Motricidade orofacial','Alimentação e deglutição','Voz','Audição e processamento auditivo','Comunicação alternativa (CAA)','Leitura e escrita'],
 to:['Atividades de vida diária','Motricidade fina','Motricidade global e coordenação','Integração sensorial','Brincar','Autonomia e alimentação','Grafomotricidade','Atenção e organização','Participação escolar'],
 psi_inf:['Regulação emocional','Comportamento','Habilidades sociais','Ansiedade e medos','Humor','Autonomia','Brincar e simbolização','Vínculo e família','Escola e aprendizagem','Sono e rotina'],
 psi_adu:['Humor','Ansiedade','Sono','Relacionamentos','Trabalho e estudo','Autoestima e autoimagem','Regulação emocional','Luto e perdas','Uso de substâncias','Autocuidado e saúde'],
 psp:['Vínculo com a aprendizagem','Leitura','Escrita','Matemática','Atenção','Memória e funções executivas','Organização e estudo','Consciência fonológica'],
 neuropsi:['Inteligência e raciocínio','Atenção sustentada','Atenção seletiva e alternada','Memória de trabalho','Memória verbal','Memória visual','Funções executivas','Linguagem','Habilidades visuoespaciais','Velocidade de processamento','Aprendizagem escolar','Aspectos emocionais e comportamentais','Cognição social'],
 neuropsp:['Leitura','Escrita','Matemática','Consciência fonológica','Atenção','Memória','Funções executivas','Raciocínio lógico','Organização e estudo','Vínculo com a aprendizagem'],
 terapia:['Comunicação','Interação social','Regulação sensorial','Motricidade','Comportamento','Autonomia','Aprendizagem','Alimentação']};
var FN_NIV=['Adequado','Em desenvolvimento','Alterado','Não avaliado'];
var FN_NIV_NP=['Acima do esperado','Dentro do esperado','Limítrofe','Abaixo do esperado','Muito abaixo do esperado','Não avaliado'];
var FN_ALL_TABS=['dados','anam','aval','meta','sess','inst','caa','evo','rel'];
// configuração por profissão: abas, instrumentos (só registra aplicação e resultado), rótulos
var FN_PROF={
 fono:{titulo:'Prontuário de fonoaudiologia',imp:'Impressão fonoaudiológica',caa:1,
  inst:['M-CHAT-R/F','ABFW','PROC','ADOS-2','Vineland-3','Perfil Sensorial 2','CARS-2','Protocolo do frênulo lingual','Outro']},
 to:{titulo:'Prontuário de terapia ocupacional',imp:'Impressão da terapia ocupacional',
  inst:['Perfil Sensorial 2','PEDI-CAT','Vineland-3','M-ABC-2','Denver II','Bayley-4','Outro']},
 psi_inf:{titulo:'Prontuário de psicologia infantil',imp:'Impressão psicológica (hipótese e formulação do caso)',
  anam:[['queixa','Queixa dos responsáveis e motivo da busca','ta',{wide:1}],['queixaC','Queixa da criança ou do adolescente (com as palavras dela)','ta'],['gest','Gestação, parto e desenvolvimento','ta'],['fam','Quem mora com a criança, rotina e dinâmica familiar','ta'],['sep','Separação dos pais, guarda, perdas e mudanças recentes','ta'],['escola','Escola: série, desempenho, relação com colegas e professores, bullying','ta'],['brincar','Brincar: do que gosta, como brinca, com quem','ta'],['sono','Sono e alimentação','ta'],['medos','Medos, ansiedade e comportamentos que preocupam','ta'],['saude','Saúde, medicação e outros acompanhamentos (informados pela família)','ta'],['trat','Terapias anteriores','ta'],['exp','Expectativas dos responsáveis com a terapia','ta',{wide:1}]],
  sess:[['tema','Tema ou material da sessão (brincar livre, jogo, desenho, história)','ta'],['brinc','Como brincou: simbolização, organização, afeto, temas que se repetiram','ta'],['vinc','Vínculo e relação com o terapeuta','ta'],['pais','Contato ou orientação aos responsáveis','ta'],['risco','Sinais de risco ou proteção (violência, autolesão, abuso): se houver, descreva e registre o encaminhamento','ta',{wide:1}]],
  inst:['SDQ','CBCL','SNAP-IV','SCARED','CDI','M-CHAT-R/F','CARS-2','WISC-V','Desenho da Família','HTP','Teste das Fábulas','CAT','Outro']},
 psi_adu:{titulo:'Prontuário de psicologia',imp:'Impressão psicológica (hipótese e formulação do caso)',auto:1,
  anam:[['queixa','Queixa principal e motivo da busca','ta',{wide:1}],['hist','História da queixa: início, gatilhos, o que piora ou melhora','ta'],['vida','História de vida e família de origem','ta'],['rel','Relacionamentos, rede de apoio e vida afetiva','ta'],['trab','Trabalho, estudo e situação financeira','ta'],['sono','Sono, alimentação e atividade física','ta'],['subs','Uso de álcool, tabaco e outras substâncias','ta'],['saude','Saúde, medicação em uso (informada pelo paciente) e outros acompanhamentos','ta'],['trat','Psicoterapia ou tratamentos anteriores','ta'],['risco','Risco: ideação suicida, autolesão, violência. Se houver, registre a avaliação e o encaminhamento','ta',{wide:1}],['obj','Objetivos do paciente com a terapia','ta',{wide:1}]],
  sess:[['tema','Tema central da sessão','ta'],['interv','Intervenções e técnicas usadas','ta'],['humor','Humor do paciente de 0 a 10 (0 muito mal, 10 muito bem)','num'],['tarefa','Tarefa ou combinado para a próxima sessão','ta'],['risco','Risco: ideação suicida, autolesão ou violência. Se houver, descreva e registre o encaminhamento','ta',{wide:1}]],
  inst:['PHQ-9','GAD-7','BDI-II','BAI','DASS-21','EBADEP-A','AUDIT','PCL-5','Escala de Hamilton','Outro']},
 psp:{titulo:'Prontuário de psicopedagogia',imp:'Impressão psicopedagógica',
  inst:['EOCA','TDE-II','CONFIAS','PROLEC','Provas operatórias','Outro']},
 neuropsi:{titulo:'Prontuário de neuropsicologia',imp:'Hipótese e impressão neuropsicológica',niv:1,
  inst:['WISC-V','WISC-IV','WASI','SON-R','Raven','BPA-2','FDT','Torre de Londres','RAVLT','Figuras complexas de Rey','NEPSY-II','WCST','BRIEF-2','TDE-II','SNAP-IV','Outro']},
 neuropsp:{titulo:'Prontuário de neuropsicopedagogia',imp:'Impressão neuropsicopedagógica',
  inst:['TDE-II','CONFIAS','PROLEC','Provas operatórias','Raven','BPA-2','FDT','Torre de Londres','SNAP-IV','Outro']},
 terapia:{titulo:'Prontuário de neurodesenvolvimento',imp:'Impressão terapêutica',caa:1}};
function fnCfg(p){return FN_PROF[fnProfId(p)]||FN_PROF.terapia}
function fnNivL(p){return fnCfg(p).niv?FN_NIV_NP:FN_NIV}
function fnTabsFor(p){var c=fnCfg(p);return FN_TABS.filter(function(t){return t[0]!=='caa'||c.caa})}
function fnInstFor(p){return fnCfg(p).inst||FN_INST}
var FN_SUP=['Independente','Dica verbal','Dica gestual','Modelo','Apoio físico'];
var FN_SUP_V={'Independente':1,'Dica verbal':.75,'Dica gestual':.6,'Modelo':.4,'Apoio físico':.25};
var FN_DIAG=['TEA','TDAH','Deficiência intelectual','Síndrome de Down','Atraso global do desenvolvimento','Transtorno do desenvolvimento da linguagem','Apraxia de fala na infância','Paralisia cerebral','Deficiência auditiva','Dislexia','Epilepsia','Em investigação'];
var FN_SENS=['Sons altos','Texturas','Luz','Toque','Movimento','Cheiros','Sabores','Busca de pressão','Busca de movimento'];
var FN_FUNC=['Pedir','Recusar','Chamar atenção','Comentar','Perguntar','Cumprimentar','Responder','Protestar','Compartilhar'];
var FN_MOD=['Fala','Gestos','Figuras ou PECS','Pranchas de comunicação','Aplicativo no tablet','Língua de sinais'];
var FN_REG=['Calmo','Agitado','Ansioso','Cansado','Irritado','Animado'];
var FN_INST=['M-CHAT-R/F','ABFW','PROC','ADOS-2','ADI-R','Vineland-3','Perfil Sensorial 2','Bayley-4','Denver II','CARS-2','PEDI-CAT','SNAP-IV','Protocolo do frênulo lingual','Outro'];
var FN_COLORS=['#E97403','#2E8F9B','#6C9A2F','#B5471B','#5C9EAD','#8A6D3B'];
var PROF_DEFAULT=[{id:'fono',match:'fonoaudi'},{id:'to',match:'terapia ocupacional|terapeuta ocupacional'},{id:'psi_inf',match:'psic[oó]log\\w*\\s+(infant|da crian|infanto)|ludoterap'},{id:'psi_adu',match:'psic[oó]log'},{id:'neuropsp',match:'neuropsicopedag'},{id:'neuropsi',match:'neuropsic'},{id:'psp',match:'psicopedag'}];
function fnProfList(){return (window.ADPLUS&&ADPLUS.profissoes)||PROF_DEFAULT}
function fnProfRaw(p){var nm=(specOf(p).name||'')+'',pr=fnProfList();for(var i=0;i<pr.length;i++){try{if(new RegExp(pr[i].match,'i').test(nm))return pr[i].id}catch(e){}}return ''}
function fnProfId(p){var id=fnProfRaw(p)||'terapia';
  if(id==='psi'||id==='psi_adu'){var pt=null;try{pt=att&&att.pid?ptById(att.pid):null}catch(e){}var a=pt&&pt.nasc?ptAgeYears(pt):null;if(a!=null&&a<18&&!/adult/i.test((specOf(p).name||'')))return 'psi_inf';return 'psi_adu'}
  return id}
function fnOn(p){if(!p||isMedP(p)||isNutriP(p))return false;if(window.ADPLUS&&ADPLUS.features&&ADPLUS.features.prontuarioEspecialidade===false)return false;if(window.ADPLUS&&ADPLUS.profissoes)return true;return !!fnProfRaw(p)}
function fnAreas(p){return FN_AREAS[fnProfId(p)]||FN_AREAS.terapia}
function isFonoP(p){return !!(p&&!isNutriP(p)&&!isMedP(p))}
function fnUid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function fnND(){if(!att.fd)att.fd={f:{},dirty:{},tab:'anam'};return att.fd}
function fnAnyDirty(){return !!(att&&att.fd&&Object.keys(att.fd.dirty).some(function(k){return att.fd.dirty[k]}))}
function fnCopy(o){return JSON.parse(JSON.stringify(o))}
function fnLast(pid,type){var l=(notes[pid]||[]).filter(function(n){return n.type===type&&!n.off}).sort(function(a,b){return a.date<b.date?1:a.date>b.date?-1:(b.at||0)-(a.at||0)});return l[0]||null}
function fnAll(pid,type){return (notes[pid]||[]).filter(function(n){return n.type===type&&!n.off}).sort(function(a,b){return a.date<b.date?-1:a.date>b.date?1:(a.at||0)-(b.at||0)})}
function fnInit(tab,pt){
  var tdy=att.date,last,ex;
  if(tab==='anam'&&fnCfg(attProf()).anam){last=fnLast(pt.id,'fanam');if(last&&last.data)return fnCopy(last.data);var oa={};fnCfg(attProf()).anam.forEach(function(c){oa[c[0]]=''});return oa}
  if(tab==='anam'){last=fnLast(pt.id,'fanam');return last&&last.data?fnCopy(last.data):{queixa:'',gest:'',marcos:'',diag:[],suporte:'',comun:'',alim:'',sono:'',sens:[],escola:'',terapias:'',med:'',fam:'',aud:''}}
  if(tab==='aval'){last=fnLast(pt.id,'faval');if(last&&last.data)return fnCopy(last.data);var o={areas:{},imp:'',conduta:''};fnAreas(attProf()).forEach(function(a){o.areas[a]={niv:'Não avaliado',obs:''}});return o}
  if(tab==='meta'){last=fnLast(pt.id,'fmeta');return last&&last.data?fnCopy(last.data):{freq:'',periodo:'',estrat:'',list:[],novo:null}}
  if(tab==='sess'){ex=clFind(pt.id,tdy,'fsess');if(ex&&ex.data)return fnCopy(ex.data);var os={g:{},humor:'',reg:[],estrat:'',casa:'',obs:'',eng:''};(fnCfg(attProf()).sess||[]).forEach(function(c){os[c[0]]=''});return os}
  if(tab==='inst')return {inst:'M-CHAT-R/F',outro:'',data:tdy,score:'',classe:'',obs:''};
  if(tab==='caa'){ex=clFind(pt.id,tdy,'fcaa');last=ex||fnLast(pt.id,'fcaa');var b=last&&last.data?fnCopy(last.data):{mod:[],func:[],comp:'',prod:'',mlu:'',obs:''};return b}
  if(tab==='rel')return {fim:'Família',per:'',resumo:'',orient:'',gerado:false};
  return {}}
function fnF(tab){var nd=fnND();if(!nd.f[tab])nd.f[tab]=fnInit(tab,ptById(att.pid));return nd.f[tab]}
function fnGet(path){var p=path.split('.'),o=fnF(p[0]);for(var i=1;i<p.length;i++)o=o[p[i]];return o}
function fnSet(path,v){var p=path.split('.'),o=fnF(p[0]);for(var i=1;i<p.length-1;i++)o=o[p[i]];o[p[p.length-1]]=v;fnND().dirty[p[0]]=true}
// ---- campos
function fnIn(path,label,opt){opt=opt||{};var v=fnGet(path);return '<div class="field"'+(opt.wide?' style="grid-column:1/-1"':'')+'><label>'+label+'</label>'+(opt.ta?'<textarea rows="'+(opt.rows||3)+'" data-fn="'+path+'" placeholder="'+esc(opt.ph||'')+'">'+esc(v)+'</textarea>':'<input type="'+(opt.type||'text')+'" data-fn="'+path+'" value="'+esc(v)+'" placeholder="'+esc(opt.ph||'')+'"'+(opt.max?' max="'+opt.max+'"':'')+(opt.min!=null?' min="'+opt.min+'"':'')+'>')+'</div>'}
function fnSel(path,label,opts,wide){var v=fnGet(path);return '<div class="field"'+(wide?' style="grid-column:1/-1"':'')+'><label>'+label+'</label><select data-fn="'+path+'" data-fnre="1">'+opts.map(function(o){return '<option value="'+esc(o)+'"'+(o===v?' selected':'')+'>'+esc(o||'—')+'</option>'}).join('')+'</select></div>'}
function fnChips(path,label,opts){var v=fnGet(path)||[];return '<div class="field" style="grid-column:1/-1"><label>'+label+'</label><div class="chips">'+opts.map(function(o){var on=v.indexOf(o)>-1;return '<button type="button" class="achip'+(on?' on':'')+'" aria-pressed="'+on+'" data-fnchip="'+path+'" data-v="'+esc(o)+'">'+esc(o)+'</button>'}).join('')+'</div></div>'}
function fnLine(a){return (a[1]&&String(a[1]).trim())?a[0]+': '+String(a[1]).trim():''}
function fnTxt(lines){return lines.filter(Boolean).join('\n')}
// ---- construção dos registros
function fnGoals(f){return (f.list||[]).filter(function(g){return g.status!=='Pausada'})}
function fnBuild(tab,pt){
  var f=fnF(tab),rec={pid:pt.id,date:att.date,prof:attProf().id,at:Date.now()},x;
  if(tab==='anam'&&fnCfg(attProf()).anam){var tt=fnTxt(fnCfg(attProf()).anam.map(function(c){return fnLine([c[1],f[c[0]]])}));if(!tt.trim())return {err:'Preencha ao menos um campo da anamnese.'};rec.type='fanam';rec.title=FN_LBL.fanam;rec.data=fnCopy(f);rec.text=tt}
  else if(tab==='anam'){var t=fnTxt([fnLine(['Queixa principal',f.queixa]),fnLine(['Gestação, parto e neonatal',f.gest]),fnLine(['Marcos do desenvolvimento',f.marcos]),f.diag.length?'Diagnósticos informados: '+f.diag.join(', '):'',fnLine(['Nível de suporte informado',f.suporte]),fnLine(['Comunicação atual',f.comun]),fnLine(['Alimentação',f.alim]),fnLine(['Sono',f.sono]),f.sens.length?'Sensorial: '+f.sens.join(', '):'',fnLine(['Escola',f.escola]),fnLine(['Outras terapias',f.terapias]),fnLine(['Medicação em uso (informada pela família)',f.med]),fnLine(['Audição e otites',f.aud]),fnLine(['Rotina e expectativas da família',f.fam])]);
    if(!t.trim())return {err:'Preencha ao menos um campo da anamnese.'};rec.type='fanam';rec.title=FN_LBL.fanam;rec.data=fnCopy(f);rec.text=t}
  else if(tab==='aval'){var ar=Object.keys(f.areas).filter(function(k){return f.areas[k].niv!=='Não avaliado'||(f.areas[k].obs||'').trim()});
    if(!ar.length&&!(f.imp||'').trim())return {err:'Avalie ao menos uma área ou escreva a impressão.'};
    rec.type='faval';rec.title=FN_LBL.faval;rec.data=fnCopy(f);rec.text=fnTxt(ar.map(function(k){return k+': '+f.areas[k].niv+((f.areas[k].obs||'').trim()?' — '+f.areas[k].obs.trim():'')}).concat([fnLine(['Impressão',f.imp]),fnLine(['Conduta',f.conduta])]))}
  else if(tab==='meta'){if(!f.list.length)return {err:'Inclua ao menos uma meta.'};
    if(f.list.some(function(g){return !(g.text||'').trim()}))return {err:'Há meta sem descrição.'};
    rec.type='fmeta';rec.title=FN_LBL.fmeta;rec.data=fnCopy(f);rec.data.novo=null;
    rec.text=fnTxt([fnLine(['Frequência',f.freq]),fnLine(['Período do plano',f.periodo]),fnLine(['Estratégias',f.estrat]),'Metas:'].concat(f.list.map(function(g,i){return (i+1)+'. ['+g.area+'] '+g.text.trim()+' · linha de base '+(g.base||0)+'% · alvo '+(g.alvo||100)+'%'+(g.prazo?' · prazo '+fmtDate(g.prazo):'')+' · '+g.status})))}
  else if(tab==='sess'){var mt=fnLast(pt.id,'fmeta'),gl=mt&&mt.data?fnGoals(mt.data):[];
    var rows=gl.filter(function(g){var r=f.g[g.id];return r&&String(r.pct).trim()!==''});
    var sx=fnCfg(attProf()).sess||[],sxOk=sx.some(function(c){return String(f[c[0]]==null?'':f[c[0]]).trim()!==''});
    if(!rows.length&&!sxOk&&!(f.obs||'').trim()&&!(f.estrat||'').trim())return {err:sx.length?'Registre ao menos um campo da sessão.':'Registre o desempenho de uma meta ou escreva uma observação.'};
    rec.type='fsess';rec.title=FN_LBL.fsess;rec.data=fnCopy(f);rec.data.goals=gl.map(function(g){return {id:g.id,text:g.text,area:g.area}});
    rec.text=fnTxt(['Metas trabalhadas:'].concat(rows.map(function(g){var r=f.g[g.id];return '• ['+g.area+'] '+g.text+' — '+r.pct+'%'+(r.sup?' ('+r.sup.toLowerCase()+')':'')})).concat([f.eng?'Engajamento: '+f.eng+'/5':'',f.reg.length?'Regulação: '+f.reg.join(', '):'',fnLine(['Estratégias e materiais',f.estrat]),fnLine(['Orientação para casa ou escola',f.casa]),fnLine(['Observações',f.obs])]).concat(sx.map(function(c){return fnLine([c[1].replace(/ \(.*$/,'').replace(/:.*$/,''),f[c[0]]])})));
    if(rows.length===0)rec.text=rec.text.replace('Metas trabalhadas:\n','')}
  else if(tab==='inst'){var nm=f.inst==='Outro'?(f.outro||'').trim():f.inst;if(!nm)return {err:'Informe o nome do instrumento.'};if(!(f.score||'').trim()&&!(f.classe||'').trim()&&!(f.obs||'').trim())return {err:'Informe o resultado da aplicação.'};
    rec.type='finst';rec.title=nm;rec.data=fnCopy(f);rec.data.nome=nm;rec.date=f.data||att.date;rec.text=fnTxt([nm+' · aplicado em '+fmtDate(rec.date),fnLine(['Pontuação ou resultado',f.score]),fnLine(['Classificação',f.classe]),fnLine(['Observações',f.obs])])}
  else if(tab==='caa'){if(!f.mod.length&&!(f.comp||'').trim()&&!(f.prod||'').trim()&&!(f.obs||'').trim())return {err:'Preencha ao menos um campo.'};
    rec.type='fcaa';rec.title=FN_LBL.fcaa;rec.data=fnCopy(f);rec.text=fnTxt([f.mod.length?'Modalidades: '+f.mod.join(', '):'',f.func.length?'Funções comunicativas: '+f.func.join(', '):'',fnLine(['Vocabulário compreendido (itens)',f.comp]),fnLine(['Vocabulário produzido (itens)',f.prod]),fnLine(['Extensão média do enunciado (palavras)',f.mlu]),fnLine(['Observações',f.obs])])}
  else if(tab==='rel'){if(!(f.resumo||'').trim())return {err:'Escreva ou gere o resumo do relatório.'};
    rec.type='frel';rec.title='Relatório · '+f.fim;rec.data=fnCopy(f);rec.text=fnTxt([fnLine(['Finalidade',f.fim]),fnLine(['Período',f.per]),'',f.resumo.trim(),f.orient.trim()?'\nOrientações:\n'+f.orient.trim():''])}
  return {rec:rec}}
function fnSaveTab(tab,quiet){
  var pt=ptById(att.pid);att.merr='';var b=fnBuild(tab,pt);
  if(b.err){if(!quiet){att.merr=b.err;renderAtend()}else fnND().dirty[tab]=false;return Promise.resolve(false)}
  if(!UID||!DB){toast('Não foi possível salvar agora.');return Promise.resolve(false)}
  var rec=b.rec;if(att.fconc&&tab==='anam'){rec.done=true;rec.doneAt=Date.now()}att.fconc=false;fnND().dirty[tab]=false;
  return clSave(rec).then(function(r){
    if(r.st==='cancel'||r.st==='same'){fnND().dirty[tab]=(r.st==='cancel');if(!quiet)clOk(r,'');return r.st==='same'}
    logAcc('doc',pt.id,rec.title||rec.type);
    if(!fnAnyDirty()&&!nuAnyDirty()&&!(att.text||'').trim())draftClear(pt.id);
    if(tab==='inst'||tab==='rel')delete fnND().f[tab];
    if(!quiet){clOk(r,'Salvo no prontuário.');if(tab==='rel')medPrint(rec);renderAtend()}else if(r.st==='upd')toast('Registro de hoje atualizado. A versão anterior continua guardada.');return true}).catch(function(x){fnND().dirty[tab]=true;dbfail(x);return false})}
function fnSaveAll(){var tabs=Object.keys(fnND().dirty).filter(function(k){return fnND().dirty[k]});return Promise.all(tabs.map(function(t){return fnSaveTab(t,true)})).then(function(){renderAtend()})}
// ---- histórico
function fnEntries(pt,tab){
  var ts=FN_TYPES[tab]||[];
  var l=(notes[pt.id]||[]).filter(function(n){return !n.off&&ts.indexOf(n.type)>-1}).sort(function(a,b){return a.date<b.date?1:a.date>b.date?-1:(b.at||0)-(a.at||0)});
  if(!l.length)return '<p class="sub">Nenhum registro ainda.</p>';
  return '<ul class="md-l">'+l.map(function(n){var op=att.mopen&&att.mopen[n.id],tx=n.text||'',long=tx.length>180||tx.indexOf('\n')>-1;
    return '<li class="md-i"><div class="md-h"><b>'+fmtDate(n.date)+'</b> <span class="tag">'+esc(n.title||FN_LBL[n.type]||'Registro')+'</span>'+clChip(n)+'</div><div class="md-tx">'+esc(op?tx:tx.slice(0,180)+(long?'…':''))+'</div><div class="md-a">'+(long?'<button type="button" class="btn sm" data-mopen="'+esc(n.id)+'">'+(op?'Recolher':'Ver completo')+'</button>':'')+'<button type="button" class="btn sm" data-mprint="'+esc(n.id)+'">Imprimir / PDF</button></div></li>'}).join('')+'</ul>'}
// ---- abas
function fnExtra(list,pre){return list.map(function(c){return c[2]==='num'?fnIn(pre+'.'+c[0],c[1],{type:'number',min:0,max:10}):fnIn(pre+'.'+c[0],c[1],Object.assign({ta:1,rows:2},c[3]||{}))}).join('')}
function fnTabAnam(){var cf=fnCfg(attProf()).anam;if(cf)return '<div class="md-row" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px">'+fnExtra(cf,'anam')+'</div>';return '<div class="md-row" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px">'+
  fnIn('anam.queixa','Queixa principal e motivo da busca',{ta:1,wide:1})+fnIn('anam.gest','Gestação, parto e período neonatal',{ta:1,rows:2})+fnIn('anam.marcos','Marcos (sustento da cabeça, engatinhar, andar, primeiras palavras e frases)',{ta:1,rows:2})+
  fnChips('anam.diag','Diagnósticos informados (laudos trazidos pela família)',FN_DIAG)+fnIn('anam.suporte','Nível de suporte informado no laudo (se houver)')+fnIn('anam.comun','Como se comunica hoje (fala, gestos, figuras, tablet)',{ta:1,rows:2})+
  fnIn('anam.alim','Alimentação: seletividade, mastigação, sialorreia',{ta:1,rows:2})+fnIn('anam.sono','Sono')+fnChips('anam.sens','Particularidades sensoriais',FN_SENS)+
  fnIn('anam.aud','Audição, otites e triagem auditiva',{ta:1,rows:2})+fnIn('anam.escola','Escola: série, mediador, adaptações',{ta:1,rows:2})+fnIn('anam.terapias','Outras terapias e profissionais',{ta:1,rows:2})+
  fnIn('anam.med','Medicação em uso (informada pela família)',{ta:1,rows:2})+fnIn('anam.fam','Rotina e expectativas da família',{ta:1,wide:1})+'</div>'}
function fnTabAval(){var f=fnF('aval'),NV=fnNivL(attProf()),IL=fnCfg(attProf()).imp;return '<div class="fn-areas">'+Object.keys(f.areas).map(function(a){var o=f.areas[a],k='aval.areas.'+a;
  return '<div class="fn-area"><b>'+esc(a)+'</b><select data-fn="'+k+'.niv" data-fnre="1">'+NV.map(function(n){return '<option'+(n===o.niv?' selected':'')+'>'+n+'</option>'}).join('')+'</select><input type="text" data-fn="'+k+'.obs" value="'+esc(o.obs)+'" placeholder="Observação" aria-label="Observação sobre '+esc(a)+'"></div>'}).join('')+'</div>'+
  '<div class="md-row" style="display:grid;gap:10px;margin-top:10px">'+fnIn('aval.imp',IL,{ta:1,rows:3})+fnIn('aval.conduta','Conduta',{ta:1,rows:2})+'</div>'}
function fnTabMeta(){var f=fnF('meta'),ar=fnAreas(attProf());
  var list=f.list.map(function(g,i){var k='meta.list.'+i;return '<div class="fn-goal"><div class="fn-gh"><span class="tag">'+esc(g.area)+'</span><select data-fn="'+k+'.status" data-fnre="1" aria-label="Situação da meta">'+['Ativa','Alcançada','Pausada'].map(function(s){return '<option'+(s===g.status?' selected':'')+'>'+s+'</option>'}).join('')+'</select><button type="button" class="btn sm danger" data-fndel="'+i+'">Remover</button></div>'+
    '<textarea rows="2" data-fn="'+k+'.text" aria-label="Descrição da meta" placeholder="Ex.: Nomear 20 figuras de objetos do cotidiano sem apoio">'+esc(g.text)+'</textarea>'+
    '<div class="fn-gn"><label>Linha de base (%)<input type="number" min="0" max="100" data-fn="'+k+'.base" value="'+esc(g.base)+'"></label><label>Alvo (%)<input type="number" min="0" max="100" data-fn="'+k+'.alvo" value="'+esc(g.alvo)+'"></label><label>Prazo<input type="date" data-fn="'+k+'.prazo" value="'+esc(g.prazo||'')+'"></label></div></div>'}).join('');
  return '<div class="md-row" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px">'+fnIn('meta.periodo','Período do plano',{ph:'Ex.: 3 meses'})+fnIn('meta.freq','Frequência',{ph:'Ex.: 2 sessões por semana'})+fnIn('meta.estrat','Abordagem e estratégias',{ta:1,wide:1,rows:2})+'</div>'+
  '<h3 class="pt-h-t">Metas</h3>'+(list||'<p class="sub">Nenhuma meta ainda.</p>')+
  '<div class="chips"><select id="fnNewArea" aria-label="Área da nova meta">'+ar.map(function(a){return '<option>'+esc(a)+'</option>'}).join('')+'</select><button type="button" class="btn" data-fnadd="1">+ Adicionar meta</button></div>'}
function fnTabSess(){var f=fnF('sess'),pt=ptById(att.pid),mt=fnLast(pt.id,'fmeta'),gl=mt&&mt.data?fnGoals(mt.data):[];
  var rows=gl.length?gl.map(function(g){var r=f.g[g.id]||(f.g[g.id]={pct:'',sup:''}),k='sess.g.'+g.id;return '<div class="fn-goal"><div class="fn-gh"><span class="tag">'+esc(g.area)+'</span><small>alvo '+esc(g.alvo||100)+'%</small></div><div>'+esc(g.text)+'</div><div class="fn-gn"><label>Acerto (%)<input type="number" min="0" max="100" data-fn="'+k+'.pct" value="'+esc(r.pct)+'"></label><label>Nível de apoio<select data-fn="'+k+'.sup"><option value="">—</option>'+FN_SUP.map(function(s){return '<option'+(s===r.sup?' selected':'')+'>'+s+'</option>'}).join('')+'</select></label></div></div>'}).join(''):(fnCfg(attProf()).sess?'':'<p class="sub">Cadastre o plano na aba “Plano e metas” para registrar o desempenho por meta em cada sessão.</p>');
  return rows+'<div class="md-row" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin-top:10px">'+
   '<div class="field"><label>Engajamento (1 a 5)</label><select data-fn="sess.eng" data-fnre="1"><option value="">—</option>'+[1,2,3,4,5].map(function(n){return '<option'+(String(n)===String(f.eng)?' selected':'')+'>'+n+'</option>'}).join('')+'</select></div>'+
   fnChips('sess.reg','Regulação durante a sessão',FN_REG)+(fnCfg(attProf()).sess?fnExtra(fnCfg(attProf()).sess,'sess'):fnIn('sess.estrat','Estratégias e materiais usados',{ta:1,rows:2,wide:1})+fnIn('sess.casa','Orientação para casa ou escola',{ta:1,rows:2,wide:1}))+fnIn('sess.obs','Observações',{ta:1,rows:2,wide:1})+'</div>'}
function fnTabInst(){var f=fnF('inst');return '<p class="sub">Registre a aplicação e o resultado. Os testes em si seguem com o material original licenciado.</p><div class="md-row" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px">'+
  fnSel('inst.inst','Instrumento',fnInstFor(attProf()))+(f.inst==='Outro'?fnIn('inst.outro','Nome do instrumento'):'')+fnIn('inst.data','Data da aplicação',{type:'date'})+fnIn('inst.score','Pontuação ou resultado')+fnIn('inst.classe','Classificação ou faixa')+fnIn('inst.obs','Observações',{ta:1,rows:2,wide:1})+'</div>'}
function fnTabCaa(){return '<div class="md-row" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px">'+fnChips('caa.mod','Modalidades que a criança usa',FN_MOD)+fnChips('caa.func','Funções comunicativas observadas',FN_FUNC)+
  fnIn('caa.comp','Vocabulário compreendido (nº de itens)',{type:'number',min:0})+fnIn('caa.prod','Vocabulário produzido (nº de itens)',{type:'number',min:0})+fnIn('caa.mlu','Extensão média do enunciado (palavras)',{type:'number',min:0})+fnIn('caa.obs','Observações',{ta:1,rows:2,wide:1})+'</div>'}
// ---- gráficos (SVG)
function fnSvgLine(series,o){o=o||{};var W=640,H=240,L=44,R=130,T=14,B=44,dates=[];
  series.forEach(function(s){s.pts.forEach(function(p){if(dates.indexOf(p[0])<0)dates.push(p[0])})});dates.sort();
  if(dates.length<1)return '';var ymax=o.ymax||Math.max.apply(null,[1].concat(series.map(function(s){return Math.max.apply(null,s.pts.map(function(p){return p[1]}))})));ymax=o.ymax||Math.ceil(ymax*1.1);
  function X(d){return L+(dates.length===1?(W-L-R)/2:(W-L-R)*dates.indexOf(d)/(dates.length-1))}function Y(v){return T+(H-T-B)*(1-v/ymax)}
  var g='',i;for(i=0;i<=4;i++){var v=ymax*i/4;g+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+Y(v)+'" y2="'+Y(v)+'" stroke="var(--line,#ddd)"/><text x="'+(L-6)+'" y="'+(Y(v)+4)+'" text-anchor="end" font-size="11" fill="var(--fg-muted,#777)">'+Math.round(v)+(o.unit||'')+'</text>'}
  var step=Math.ceil(dates.length/6);dates.forEach(function(d,j){if(j%step===0||j===dates.length-1)g+='<text x="'+X(d)+'" y="'+(H-B+16)+'" text-anchor="middle" font-size="11" fill="var(--fg-muted,#777)">'+fmtDate(d).slice(0,5)+'</text>'});
  series.forEach(function(s,k){var c=FN_COLORS[k%FN_COLORS.length],pts=s.pts.slice().sort(function(a,b){return a[0]<b[0]?-1:1});
    if(s.alvo!=null)g+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+Y(s.alvo)+'" y2="'+Y(s.alvo)+'" stroke="'+c+'" stroke-dasharray="4 4" opacity=".55"/>';
    g+='<polyline fill="none" stroke="'+c+'" stroke-width="2.2" points="'+pts.map(function(p){return X(p[0])+','+Y(p[1])}).join(' ')+'"/>'+pts.map(function(p){return '<circle cx="'+X(p[0])+'" cy="'+Y(p[1])+'" r="3.6" fill="'+c+'"><title>'+esc(s.name)+' · '+fmtDate(p[0])+' · '+p[1]+(o.unit||'')+'</title></circle>'}).join('');
    var lp=pts[pts.length-1];g+='<text x="'+(W-R+8)+'" y="'+(Y(lp[1])+4+(k%2?9:-3))+'" font-size="11" fill="'+c+'">'+esc(s.name.length>20?s.name.slice(0,19)+'…':s.name)+'</text>'});
  return '<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="'+esc(o.label||'Gráfico')+'">'+g+'</svg>'}
function fnEvoData(pt){
  var goals={},sess=fnAll(pt.id,'fsess');
  sess.forEach(function(n){var d=n.data||{},gl={};(d.goals||[]).forEach(function(g){gl[g.id]=g});Object.keys(d.g||{}).forEach(function(id){var r=d.g[id];if(r&&String(r.pct).trim()!==''){var gg=gl[id]||{text:id};(goals[id]=goals[id]||{id:id,name:(gg.text||id),pts:[]}).pts.push([n.date,+r.pct])}})});
  var mt=fnLast(pt.id,'fmeta');if(mt&&mt.data)(mt.data.list||[]).forEach(function(g){if(goals[g.id]){goals[g.id].name=g.text;goals[g.id].alvo=+g.alvo||100;goals[g.id].base=+g.base||0}});
  var caa=fnAll(pt.id,'fcaa'),comp=[],prod=[];caa.forEach(function(n){var d=n.data||{};if(String(d.comp).trim()!=='')comp.push([n.date,+d.comp]);if(String(d.prod).trim()!=='')prod.push([n.date,+d.prod])});
  var ins={};fnAll(pt.id,'finst').forEach(function(n){var d=n.data||{},v=parseFloat(String(d.score).replace(',','.'));if(!isNaN(v)){var nm=d.nome||n.title;(ins[nm]=ins[nm]||{name:nm,pts:[]}).pts.push([n.date,v])}});
  var hum=[];sess.forEach(function(n){var d=n.data||{};if(String(d.humor==null?'':d.humor).trim()!==''&&!isNaN(+d.humor))hum.push([n.date,+d.humor])});
  return {hum:hum,goals:Object.keys(goals).map(function(k){return goals[k]}),comp:comp,prod:prod,ins:Object.keys(ins).map(function(k){return ins[k]})}}
function fnEvoHtml(pt){var d=fnEvoData(pt),h='';
  var gs=d.goals.filter(function(g){return g.pts.length>=1});
  h+='<h3 class="pt-h-t">Desempenho por meta (% de acerto por sessão)</h3>'+(gs.length?fnSvgLine(gs,{ymax:100,unit:'%',label:'Desempenho por meta'})+'<ul class="fn-leg">'+gs.map(function(g,k){return '<li><i style="background:'+FN_COLORS[k%FN_COLORS.length]+'"></i>'+esc(g.name)+(g.alvo!=null?' <small>(alvo '+g.alvo+'%, linha tracejada)</small>':'')+'</li>'}).join('')+'</ul>':'<p class="sub">Aparece aqui depois que as sessões forem registradas com o desempenho das metas.</p>');
  if((fnCfg(attProf()).sess||[]).some(function(c){return c[0]==='humor'}))h+='<h3 class="pt-h-t">Humor por sessão (0 a 10)</h3>'+(d.hum.length?fnSvgLine([{name:'Humor',pts:d.hum}],{ymax:10,label:'Humor por sessão'}):'<p class="sub">Registre o humor na aba “Sessão”.</p>');
  var vs=[];if(d.comp.length)vs.push({name:'Compreendido',pts:d.comp});if(d.prod.length)vs.push({name:'Produzido',pts:d.prod});
  if(fnCfg(attProf()).caa)h+='<h3 class="pt-h-t">Vocabulário (nº de itens)</h3>'+(vs.length?fnSvgLine(vs,{label:'Curva de vocabulário'}):'<p class="sub">Registre o vocabulário na aba “Comunicação e vocabulário”.</p>');
  h+='<h3 class="pt-h-t">Instrumentos com pontuação numérica</h3>'+(d.ins.length?d.ins.map(function(s){return '<h4 style="margin:10px 0 2px">'+esc(s.name)+'</h4>'+fnSvgLine([s],{label:s.name})}).join(''):'<p class="sub">Aparece quando houver instrumentos com pontuação numérica.</p>');
  return h+'<div class="chips"><button type="button" class="btn" data-fnprint="1">Imprimir evolução</button></div>'}
function fnEvoPrint(){
  var pt=ptById(att.pid),p=attProf();
  var h='<!doctype html><html><head><meta charset="utf-8"><title>Evolução</title><style>body{font-family:Georgia,serif;margin:0;color:#222}.pg{margin:36px 48px}.hd{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #C25A08;padding-bottom:10px}h2{font-size:18px;margin:18px 0 6px}svg{max-width:100%}ul{padding-left:0;list-style:none;font-size:13px}li i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px}.sg{margin-top:36px;font-size:13px}@media print{.pg{margin:20px 30px}}</style></head><body><section class="pg"><div class="hd"><img src="'+DOC_LOGO_W+'" alt="" style="height:44px"><small>'+docStamp()+'</small></div><h2 style="font-size:20px">Evolução terapêutica · '+esc(pt.name)+'</h2>'+fnEvoHtml(pt).replace(/<div class="chips">.*<\/div>$/,'').replace(/var\(--[a-z-]+,(#[0-9a-f]+)\)/g,'$1')+'<div class="sg">'+esc(docTitle(p)+p.name)+'<br><small>'+esc(docReg(p))+'</small></div></section><script>setTimeout(function(){print()},400)<\/script></body></html>';
  var w=window.open('','_blank');if(!w){toast('Libere pop-ups para imprimir.');return}w.document.write(h);w.document.close()}
// ---- relatório
function fnRelGerar(){var pt=ptById(att.pid),f=fnF('rel'),d=fnEvoData(pt),mt=fnLast(pt.id,'fmeta'),av=fnLast(pt.id,'faval'),L=[];
  L.push('Paciente em acompanhamento'+(pt.nasc?' ('+ptAgeTxt(pt)+')':'')+'.');
  if(av&&av.text)L.push('Última avaliação ('+fmtDate(av.date)+'):\n'+av.text);
  if(mt&&mt.data){var gl=mt.data.list||[];if(gl.length){L.push('Metas do plano terapêutico e situação atual:');gl.forEach(function(g){var s=d.goals.filter(function(x){return x.id===g.id})[0],ult=s&&s.pts.length?s.pts.slice().sort(function(a,b){return a[0]<b[0]?-1:1})[s.pts.length-1]:null;L.push('• '+g.text+' — '+(ult?'último registro '+ult[1]+'% em '+fmtDate(ult[0]):'sem registro de sessão')+' (linha de base '+(g.base||0)+'%, alvo '+(g.alvo||100)+'%) · '+g.status)})}}
  if(d.prod.length){var u=d.prod[d.prod.length-1],p0=d.prod[0];L.push('Vocabulário produzido: '+p0[1]+' itens em '+fmtDate(p0[0])+(d.prod.length>1?' e '+u[1]+' itens em '+fmtDate(u[0]):'')+'.')}
  f.resumo=L.join('\n\n');fnND().dirty.rel=true;renderAtend()}
function fnTabRel(){return '<div class="md-row" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px">'+fnSel('rel.fim','Finalidade',['Família','Escola','Médico assistente','Outro profissional','Outra'])+fnIn('rel.per','Período avaliado',{ph:'Ex.: março a junho'})+
  '<div class="field" style="grid-column:1/-1"><button type="button" class="btn" data-fngen="1">Montar resumo com os dados do prontuário</button> <small class="sub">Você revisa e edita o texto antes de salvar.</small></div>'+fnIn('rel.resumo','Resumo',{ta:1,rows:9,wide:1})+fnIn('rel.orient','Orientações',{ta:1,rows:4,wide:1})+'</div>'}
// ---- cartão do atendimento
function fnCard(pt,p,sp){
  var nd=fnND(),tab=nd.tab||'anam';
  var tabs=fnTabsFor(p).map(function(t){return '<button type="button" data-fntab="'+t[0]+'" aria-pressed="'+(tab===t[0])+'">'+t[1]+(nd.dirty[t[0]]?' •':'')+'</button>'}).join('');
  var body,bar='';
  if(tab==='dados')body=medDados(pt);
  else if(tab==='evo')body='<div class="md-form">'+fnEvoHtml(pt)+'</div>';
  else{var f={anam:fnTabAnam,aval:fnTabAval,meta:fnTabMeta,sess:fnTabSess,inst:fnTabInst,caa:fnTabCaa,rel:fnTabRel}[tab],tp={anam:'fanam',aval:'faval',meta:'fmeta',sess:'fsess',inst:'',caa:'fcaa',rel:''}[tab];
    var ex=tp?clFind(pt.id,att.date,tp):null,lock=ex&&ex.done;
    bar=(att.merr?'<p class="err" role="alert">'+esc(att.merr)+'</p>':'')+'<div class="chips"><button type="button" class="btn primary" data-fnsave="'+tab+'">'+(tab==='rel'?'Salvar e imprimir':'Salvar')+'</button>'+(tab==='anam'?'<button type="button" class="btn" data-fnsave="anam" data-conc="1">Salvar e concluir</button>':'')+'</div>';
    body='<div class="md-form">'+(tp?clBanHtml(tp):'')+f()+bar+'</div><h3 class="pt-h-t">Registros anteriores</h3>'+fnEntries(pt,tab)}
  return '<section class="card nu fn"><div class="page-h"><h2 style="margin-right:auto">'+esc(fnCfg(p).titulo)+'</h2><span class="tag">'+esc(sp.name)+'</span></div><div class="md-tabs" role="group" aria-label="Seções do prontuário">'+tabs+'</div>'+body+'</section>'}
// ---- eventos
document.addEventListener('click',function(e){
  if(!att||state.page!=='atend')return;var t=e.target,c;
  if((c=t.closest('[data-fntab]'))){fnND().tab=c.getAttribute('data-fntab');att.merr='';renderAtend();return}
  if((c=t.closest('[data-fnchip]'))){var pa=c.getAttribute('data-fnchip'),v=c.getAttribute('data-v'),arr=fnGet(pa),ix=arr.indexOf(v);if(ix>-1)arr.splice(ix,1);else arr.push(v);fnND().dirty[pa.split('.')[0]]=true;renderAtend();return}
  if((c=t.closest('[data-fnsave]'))){if(c.getAttribute('data-conc')&&!confirm0('Concluir a anamnese? Depois de concluída, ela não poderá mais ser alterada.'))return;att.fconc=!!c.getAttribute('data-conc');fnSaveTab(c.getAttribute('data-fnsave'));return}
  if(t.closest('[data-fnadd]')){var f=fnF('meta'),sel=document.getElementById('fnNewArea');f.list.push({id:fnUid(),area:sel?sel.value:fnAreas(attProf())[0],text:'',base:0,alvo:100,prazo:'',status:'Ativa'});fnND().dirty.meta=true;renderAtend();return}
  if((c=t.closest('[data-fndel]'))){if(confirm0('Remover esta meta do plano? O histórico de sessões já salvo continua guardado.')){fnF('meta').list.splice(+c.getAttribute('data-fndel'),1);fnND().dirty.meta=true;renderAtend()}return}
  if(t.closest('[data-fngen]')){fnRelGerar();return}
  if(t.closest('[data-fnprint]')){fnEvoPrint();return}
});
document.addEventListener('input',function(e){
  if(!att)return;var t=e.target,pa=t&&t.getAttribute&&t.getAttribute('data-fn');if(!pa)return;
  fnSet(pa,t.value);if(t.getAttribute('data-fnre')){renderAtend()}});
document.addEventListener('change',function(e){
  if(!att)return;var t=e.target,pa=t&&t.getAttribute&&t.getAttribute('data-fn');if(!pa)return;
  fnSet(pa,t.value);if(t.getAttribute('data-fnre'))renderAtend()});
