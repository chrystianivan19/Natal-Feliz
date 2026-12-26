"use client";

import { useState, useTransition } from "react";
import { formatarWhatsapp } from "@/lib/adocao/normalizar";
import { filtrarPresentes, type Presente, type SituacaoEntrega } from "@/lib/entrega/filtrar";
import { marcarEntrega } from "@/lib/painel/acoes-entregues";

const quando = (iso: string) =>
  new Date(iso).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

export function ListaEntregues({ presentes }: { presentes: Presente[] }) {
  const [situacao, setSituacao] = useState<SituacaoEntrega>("faltam");
  const [busca, setBusca] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; mensagem: string } | null>(null);

  const total = presentes.length;
  const entregues = presentes.filter((p) => p.entregueEm).length;
  const lista = filtrarPresentes(presentes, situacao, busca);
  const filtros: [SituacaoEntrega, string][] = [
    ["faltam", `Faltam (${total - entregues})`],
    ["entregues", `Entregues (${entregues})`],
    ["todos", `Todos (${total})`],
  ];

  return (
    <>
      <div>
        <p className="text-tinta-suave">{entregues} de {total} presentes entregues</p>
        <progress
          value={entregues}
          max={total || 1}
          aria-label="Presentes entregues"
          className="mt-1 h-3 w-full appearance-none overflow-hidden rounded-full [&::-moz-progress-bar]:bg-pinheiro [&::-webkit-progress-bar]:bg-tinta/10 [&::-webkit-progress-value]:bg-pinheiro"
        />
      </div>
      <input
        type="search"
        value={busca}
        onChange={(e) => setBusca(e.target.value)}
        placeholder="Código, criança, padrinho ou WhatsApp"
        aria-label="Buscar presente"
        className="min-h-11 rounded-xl border border-tinta/25 bg-white px-3"
      />
      <div role="group" aria-label="Filtrar por situação" className="flex gap-2 overflow-x-auto [scrollbar-width:none]">
        {filtros.map(([valor, rotulo]) => (
          <button
            key={valor}
            type="button"
            aria-pressed={situacao === valor}
            onClick={() => setSituacao(valor)}
            className={`inline-flex min-h-11 shrink-0 items-center rounded-full border px-4 text-sm font-semibold ${situacao === valor ? "border-pinheiro bg-pinheiro text-papel" : "border-tinta/20 bg-white hover:border-pinheiro"}`}
          >
            {rotulo}
          </button>
        ))}
      </div>
      <p role="status" className={`font-semibold empty:hidden ${msg?.ok ? "text-pinheiro" : "text-vermelho"}`}>{msg?.mensagem}</p>
      {lista.length === 0 ? (
        <p className="rounded-2xl border border-tinta/10 bg-white p-4">
          {busca.trim() ? "Nada encontrado nesta situação. Confira a busca ou toque em “Todos”." : situacao === "entregues" ? "Nenhum presente marcado ainda." : "Tudo entregue!"}
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {lista.map((p) => <Item key={p.id} presente={p} aoSalvar={setMsg} />)}
        </ul>
      )}
    </>
  );
}

function Item({ presente: p, aoSalvar }: { presente: Presente; aoSalvar: (r: { ok: boolean; mensagem: string }) => void }) {
  const [salvando, iniciar] = useTransition();
  const entregue = Boolean(p.entregueEm);

  function alternar() {
    if (entregue && !window.confirm(`Desfazer a entrega da ${p.codigo}? Ela volta para a lista dos que faltam.`)) return;
    iniciar(async () => {
      try {
        const r = await marcarEntrega(p.id, !entregue);
        aoSalvar({ ...r, mensagem: `${p.codigo} · ${p.crianca}: ${r.mensagem}` });
      } catch {
        aoSalvar({ ok: false, mensagem: `${p.codigo}: sem conexão. Confira a internet e tente de novo.` });
      }
    });
  }

  return (
    <li className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-tinta/10 bg-white p-4">
      <div className="min-w-0 flex-1 basis-60">
        <p className="font-semibold">{p.codigo} · {p.crianca} · {p.pedido}</p>
        <p className="text-sm">
          {p.padrinho} ·{" "}
          <a className="underline" href={`https://wa.me/55${p.whatsapp}`} target="_blank" rel="noopener">{formatarWhatsapp(p.whatsapp)}</a>
        </p>
        <p className="text-sm text-tinta-suave">
          {p.entregueEm ? `Entregue em ${quando(p.entregueEm)}${p.entreguePor ? ` · marcado por ${p.entreguePor}` : ""}` : (p.reserva ?? "Sem horário marcado")}
        </p>
      </div>
      <button
        type="button"
        onClick={alternar}
        disabled={salvando}
        aria-label={`${entregue ? "Desfazer entrega" : "Marcar como entregue"}: ${p.codigo}`}
        className={`min-h-11 rounded-full px-5 font-semibold disabled:opacity-50 ${entregue ? "border border-tinta/25" : "bg-pinheiro text-papel"}`}
      >
        {salvando ? "Salvando…" : entregue ? "Desfazer" : "Marcar entregue"}
      </button>
    </li>
  );
}
