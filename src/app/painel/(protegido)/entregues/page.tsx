import type { Metadata } from "next";
import { ListaEntregues } from "@/components/painel/ListaEntregues";
import { listarPresentes } from "@/lib/painel/entregues";
import { exigirVoluntario } from "@/lib/painel/sessao";

export const metadata: Metadata = { title: "Entregues · Painel" };
export const instant = false;

export default async function PaginaEntregues() {
  const { supabase } = await exigirVoluntario();
  const presentes = await listarPresentes(supabase);
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-4xl">Presentes entregues</h1>
      <ListaEntregues presentes={presentes} />
    </div>
  );
}
