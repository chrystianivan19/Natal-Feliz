import { CardVidro } from "@/components/vidro/CardVidro";
import { CONFERIDO_EM, type OndeComprar } from "@/lib/lojas";
import { PRAZO_ENTREGA } from "@/lib/prazo";

/** Lojas que têm o presente a tempo: retirada ou loja física no DF e entorno. */
export function OndeComprarPresente({ sugestao }: { sugestao: OndeComprar }) {
  const temLojas = sugestao.ofertas.length > 0;
  return (
    <CardVidro data-testid="onde-comprar">
      <h2 className="text-3xl">Onde comprar</h2>
      {temLojas && <p className="mt-1 text-sm text-tinta-suave">Lojas do DF e entorno, para o presente chegar até {PRAZO_ENTREGA}.</p>}
      {sugestao.dica && <p className="mt-3">{sugestao.dica}</p>}
      {temLojas && <ul className="mt-3 divide-y divide-tinta/10">
        {sugestao.ofertas.map((o) => (
          <li key={o.url} className="py-3">
            <a
              href={o.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center font-semibold text-vermelho underline underline-offset-4"
            >
              <span>
                {o.produto}
                <span className="sr-only"> (abre em outra aba)</span>
              </span>
            </a>
            <p className="font-semibold">
              {o.loja}
              {o.preco && ` · ${o.preco}`}
            </p>
            <p className="text-sm text-tinta-suave">{o.onde}</p>
          </li>
        ))}
      </ul>}
      {temLojas && <p className="mt-2 text-sm text-tinta-suave">
        Preços e lojas conferidos em {CONFERIDO_EM}. O estoque muda rápido: confirme com a loja antes de ir.
      </p>}
    </CardVidro>
  );
}
