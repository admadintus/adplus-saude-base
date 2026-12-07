-- Adintus Saúde · corrige "Sem permissão" ao enviar o link do paciente (recepção e profissionais)
-- Causa: a função adintus-link (usa a chave service_role) não tinha permissão de LEITURA na tabela public.profiles,
-- então não reconhecia o papel de ninguém e só deixava passar o administrador pelo e-mail.
-- Esta linha dá leitura só das 4 colunas necessárias (nome, papel, ativo e id). Não expõe e-mail nem dados clínicos.
grant select (id, name, role, active) on public.profiles to service_role;
