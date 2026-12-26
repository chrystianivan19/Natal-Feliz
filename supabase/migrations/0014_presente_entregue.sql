-- Aba "Entregues" do painel (pedido do usuário em 26/12/2026): marcar o presente que o padrinho já entregou.
-- Fica na adoção: se ela for cancelada, a próxima adoção da mesma cartinha começa sem a marcação.

alter table public.adocoes
  add column entregue_em timestamptz,
  add column entregue_por text;

-- Retorna 'ok' | 'estado_invalido'. Repetir a mesma marcação não muda nada nem duplica o histórico.
-- Roda com as permissões de quem chama: a RLS de adocoes e historico já limita a voluntários.
create or replace function public.marcar_entrega(p_adocao_id uuid, p_entregue boolean) returns text
language plpgsql security invoker set search_path = '' as $$
declare
  v_email text := lower(coalesce(auth.jwt() ->> 'email', ''));
  v_adocao public.adocoes%rowtype;
begin
  if not privado.eh_voluntario() then
    raise exception 'apenas voluntarios' using errcode = '42501';
  end if;
  if p_entregue is null then
    raise exception 'entregue_invalido' using errcode = '22023';
  end if;

  select * into v_adocao from public.adocoes where id = p_adocao_id for update;
  if not found or v_adocao.status <> 'aprovada' then
    return 'estado_invalido';
  end if;
  if (v_adocao.entregue_em is not null) = p_entregue then
    return 'ok';
  end if;

  update public.adocoes
     set entregue_em = case when p_entregue then now() end,
         entregue_por = case when p_entregue then v_email end
   where id = v_adocao.id;
  insert into public.historico (adocao_id, acao, voluntario_email)
    values (v_adocao.id, case when p_entregue then 'presente_entregue' else 'entrega_desmarcada' end, v_email);
  return 'ok';
end $$;
revoke all on function public.marcar_entrega(uuid, boolean) from public, anon;
grant execute on function public.marcar_entrega(uuid, boolean) to authenticated;
