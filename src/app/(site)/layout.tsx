import { Suspense } from "react";
import { MargemCaderno, Folha } from "@/components/papel/Caderno";
import { MenuInferior } from "@/components/navegacao/MenuInferior";
import { BotaoAjuda } from "@/components/navegacao/BotaoAjuda";
import { Mascote } from "@/components/mascote/Mascote";
import { obterContador } from "@/lib/dados/contador";

async function MascoteDoSite() {
  const { total, faltam } = await obterContador();
  return total > 0 ? <Mascote faltam={faltam} /> : null;
}

export default function LayoutSite({ children }: { children: React.ReactNode }) {
  return (
    <>
      <MargemCaderno />
      <MenuInferior />
      <BotaoAjuda />
      <Folha>
        <main>{children}</main>
      </Folha>
      <Suspense fallback={null}>
        <MascoteDoSite />
      </Suspense>
    </>
  );
}
