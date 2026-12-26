"use server";

import { refresh } from "next/cache";
import { exigirVoluntario } from "./sessao";

export async function marcarEntrega(id: string, entregue: boolean): Promise<{ ok: boolean; mensagem: string }> {
  const { supabase } = await exigirVoluntario();
  const { data, error } = await supabase.rpc("marcar_entrega", { p_adocao_id: id, p_entregue: entregue });
  if (error) return { ok: false, mensagem: "Não foi possível salvar. Tente de novo." };
  refresh();
  if (data !== "ok") return { ok: false, mensagem: "Essa adoção não está mais ativa. A lista foi atualizada." };
  return { ok: true, mensagem: entregue ? "Presente marcado como entregue." : "Marcação desfeita." };
}
