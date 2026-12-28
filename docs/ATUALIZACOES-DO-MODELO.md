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

## 09/12/2026 (versão do app 09/12 22:00)
- `site/index.html` reflete o Adintus Saúde até 09/12 (sem o Workspace). Depois de copiar, rodou-se `python3 scripts/aplicar-especialidades.py` e `python3 test/run_test.py` (tudo certo).
- **Financeiro:** abas **Contas** (fixas, só neste mês e parceladas; dia útil do mês; valor que muda todo mês; forma e dia do pagamento; parcelamentos antigos; categorias que abrem), **Cartão** (importação da fatura em PDF, compras por categoria, fatura vira uma conta), **Resultado** (receita menos taxas, repasses e contas = lucro) e **Metas** (zero a zero, lucro desejado, sugestão do sistema, plano da equipe).
- **Pacotes e acompanhamentos:** repasse por sessão feita (pacote fica com a clínica), regras (parcelas sem juros, máximo, validade, bloqueios), pedido de liberação ao administrador e cartões menores, 2 por linha.
- **Pagamento por link da maquininha:** entra no Financeiro conforme as parcelas caem (prazo e taxas configuráveis em Cadastros › Pagamentos e taxas).
- **Agenda:** lista de espera por especialidade ao lado dos aniversariantes; dia com paciente em horário bloqueado pulsa no calendário; limite de retornos por dia por profissional; botão **Cartilhas** (mesversário de 1 a 12 meses e cuidados gerais todo dia 15, para o acompanhamento pediátrico).
- **Check-in** exige endereço; nomes de pacientes aparecem com iniciais maiúsculas; aba **Metas** para administrador e recepção; **Suporte** no lugar de Ajuda; **Guia interativo** por perfil.
- **SQL novo:** `supabase/sql/adintus-espera-metas-supabase.sql` (lista de espera e plano de metas). Em clínica que já tem o SQL do Workspace do Adintus não precisa.
- Contas, Cartão, Metas e pagamentos guardam dados dentro das coleções existentes (`repasses`, `config`, `packages`): não há outra mudança de banco.

## 10/12/2026 (versão do app 10/12 09:30)
- Metas: a recepção não vê mais a meta da clínica nem o zero a zero; vê só as metas dela. O administrador continua vendo tudo.

## 15/12/2026 · Sincronizado com o Adintus Saúde (versão 15/12 14:00)
- Remarcar pelo menu da agenda, salas emprestadas, modo celular (barra inferior), login com poeira em círculo, cartilhas, repasse por sessão de pacote (a partir de 01/01/2027), contas a pagar e cartão no Financeiro, e-mails de preparação e confirmação com um clique (função adintus-confirma + página c.html).
- A aba WhatsApp (fase 1) vem no código, mas desligada (WA_PAUSADO=true), porque as funções adintus-wa-* e as tabelas dela são de outro chat e não foram copiadas para o modelo.

## 28/12/2026 · Sincronizado com o Adintus Saúde (versão 28/12 15:00)
- Traz tudo desde 15/12: contas a pagar e cartão, aviso vermelho de conta vencida, cartilhas, idade em anos/meses/dias, chat da equipe com emojis e reações, login de festa corrigido, retorno sem trava para o administrador e escolha de sala ocupada ao abrir a agenda (só administrador).
- O CRM Switch (antiga aba WhatsApp) vem no código, mas desligado (WA_PAUSADO=true): as funções adintus-wa-*/adintus-ig-* e as tabelas dele são de outro chat e não foram copiadas.
- Reaplicados `aplicar-especialidades.py` e `aplicar-mensalidade.py` (o encaixe do selo Pix no menu foi ajustado para o menu com CRM Switch). Testes `run_test.py` e `run_mensalidade.py` sem falhas.
