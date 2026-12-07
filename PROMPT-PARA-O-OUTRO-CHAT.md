# Texto para colar no chat que vai montar o prontuário da nova clínica

Quero montar o prontuário e a agenda da clínica **[NOME DA CLÍNICA]** a partir do modelo base Ad+ Saúde (esta pasta/zip). Funções padrões apenas.

**PRIMEIRA COISA, antes de qualquer outra: me pergunte quais especialidades a clínica atende e quais eu quero no modelo de teste.** Use esta lista (eu marco as necessárias e posso digitar outras):
- Medicina (prontuário médico com receita, atestado e exames)
- Nutrição
- Fonoaudiologia
- Terapia ocupacional
- Psicologia infantil
- Psicologia de adulto
- Psicopedagogia
- Neuropsicologia
- Neuropsicopedagogia
- Outra especialidade (atendimento com anotações padrão)
Só monte o modelo de teste (profissionais e especialidades de exemplo) com as que eu escolher; as demais ficam desligadas. Se eu escolher uma que o modelo ainda não tem, avise e me proponha o que criar, mostrando antes. As especialidades de psicologia, fono, TO, psicopedagogia e neuro vêm de `scripts/aplicar-especialidades.py` (já aplicado em `site/index.html`); cada uma só aparece quando o nome da especialidade cadastrada casa com ela (ex.: "Psicologia infantil", "Psicologia", "Fonoaudiologia"). Medicina e nutrição já fazem parte do app.

Regras:
- Um projeto Supabase e um projeto Cloudflare Pages NOVOS para esta clínica. Nunca reutilizar dados, chaves ou projeto de outra clínica.
- Siga `docs/CONFIGURAR-NOVA-CLINICA.md`. Rode `scripts/achar-dados-da-clinica.sh` para achar tudo que ainda é da Adintus e troque pelos dados da nova clínica (nome, logo, cores, domínio, e-mails, ícones, papel timbrado).
- Não ativar Eventos, API de assistente nem Suporte agora (opcionais).
- Eu (administrador, não programador) executo SQL, crio segredos e subo o zip; você me guia passo a passo e prepara tudo pronto para colar.
- Não coloque senhas, chaves ou dados de pacientes em chat nem no código.
- Antes de aplicar qualquer função nova, mostre uma demonstração.
- Troque também o que é só da Adintus: botão "Importar do Feegow", plano/clube Interlife, e-mail SIGB. O `scripts/achar-dados-da-clinica.sh` ajuda a achar; remova ou troque o que não vale para a nova clínica.
- Rode `python3 test/run_test.py` antes de entregar (precisa de Playwright); deve terminar sem FALHAS.
- Falta no modelo: o SQL das tabelas e regras base (`docs`, `profiles`, `doc_merge`, regras de acesso). Peça o arquivo `adintus-base-supabase.sql` que acompanha este pacote, se existir; senão, avise e pare antes do passo 3.

Funções padrões incluídas: agenda por profissional e sala, pacientes, check-in, prontuário e evolução, receitas/atestados/exames com papel timbrado (medicina), prontuários de especialidades (fono, TO, psicologia infantil e de adulto, psicopedagogia, neuropsicologia, neuropsicopedagogia) conforme as escolhidas, pacotes de sessões, caixa e financeiro, link do paciente, e-mail da agenda (opcional), perfis administrador, recepção e profissional.

Dados que vou fornecer: nome e logo da clínica, cores, domínio, e-mail do administrador, profissionais (nome, especialidade, registro, e-mail), salas, horários, procedimentos e valores.
