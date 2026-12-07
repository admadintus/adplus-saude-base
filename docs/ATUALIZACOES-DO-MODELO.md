# Atualizações do modelo base

## 07/12/2026 (versão do app 07/12 16:30)
- `site/index.html` reflete o Adintus Saúde até 07/12 (sem o Workspace): fluxo de autorização de retorno com notificação para a recepção e uso único, bloqueio de agenda que respeita pacientes marcados e aberturas, correção ao encerrar atendimento concluído (retificação), cronômetro flutuante que não cobre dados do paciente, registro "Paciente abriu pelo link".
- **Prontuários de especialidades** (vindos da Clínica Semear): fonoaudiologia, terapia ocupacional, psicopedagogia, neuropsicologia, neuropsicopedagogia e, novos, **psicologia infantil** e **psicologia de adulto**. Abas: dados, anamnese, avaliação, plano e metas, sessão, instrumentos, comunicação e vocabulário (fono e neurodesenvolvimento), evolução com gráficos e relatório. Só aparecem se o nome da especialidade casar; as demais seguem com o prontuário padrão.
  - Psicologia infantil: anamnese com escola, brincar e família; sessão com "como brincou", vínculo e orientação aos responsáveis; instrumentos SDQ, CBCL, SCARED, CDI, WISC-V e outros.
  - Psicologia de adulto: anamnese com risco, substâncias e rede de apoio; sessão com tema, intervenções, humor de 0 a 10 (gráfico) e tarefa; instrumentos PHQ-9, GAD-7, BDI-II, BAI, DASS-21 e outros.
  - "Psicologia" sem a palavra infantil usa o perfil infantil se o paciente tem menos de 18 anos.
- Código do módulo em `site-src/` e aplicado por `python3 scripts/aplicar-especialidades.py` (pode rodar de novo, não duplica). **Depois de copiar um `index.html` novo do Adintus, rode esse script.**
- Teste automático: `python3 test/run_test.py`.
- O prompt `PROMPT-PARA-O-OUTRO-CHAT.md` agora começa perguntando quais especialidades montar no modelo de teste.

## 17/11/2026 (versão do app 16/11 16:00)
Em relação ao modelo de 15/11 (app 14/11 19:30), o `site/index.html` agora traz tudo do Adintus Saúde até 16/11, SEM o Workspace (aba interna de administração e recepção, que é específica da Adintus):
- Redução de tráfego do Supabase (menos consultas quando a aba está escondida; atualização a cada 120 s).
- Correção do erro "pv is not a function" ao escolher procedimento no novo agendamento.
- Pacotes em vigor, editar pacote, histórico do pacote e proteção contra pacote duplicado.
- Suporte e vigilância (botão Ajuda, menu Suporte, erros de tela, resumo diário e conferência a cada 10 min).
- Transcrição com diagnóstico, Abrir agenda com sala e motivo, e demais ajustes de 11 a 15/11.
Itens opcionais que a clínica nova pode desligar ou não ativar: Eventos (`site-eventos/` e funções de inscrição), API para assistente de WhatsApp (`adintus-api`), Suporte (`adintus-suporte`).
Continua pendente: SQL das tabelas e regras base (ver CONFIGURAR-NOVA-CLINICA.md, seção 3, passo 1).
