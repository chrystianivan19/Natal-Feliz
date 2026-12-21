"use client";

import { useEffect, useRef, useState } from "react";
import { avisarMusica, type Musica } from "@/lib/musicas";

type Player = { destroy(): void };
type YT = {
  Player: new (
    el: HTMLElement,
    opcoes: {
      videoId: string;
      host: string;
      width: string;
      height: string;
      playerVars: Record<string, number>;
      events: { onStateChange: (e: { data: number }) => void };
    },
  ) => Player;
  PlayerState: { PLAYING: number; ENDED: number };
};
declare global {
  interface Window { YT?: YT; onYouTubeIframeAPIReady?: () => void }
}

let api: Promise<YT> | null = null;
function carregarApi(): Promise<YT> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  api ??= new Promise((resolve, reject) => {
    const antes = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { antes?.(); resolve(window.YT!); };
    const s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api";
    s.onerror = () => { api = null; reject(new Error("YouTube não carregou")); };
    document.head.append(s);
  });
  return api;
}

/** Player da música da cartinha. Começa sozinho se a pessoa já tocou na página (o navegador só deixa assim). */
export function MusicaDaCartinha({ musica }: { musica: Musica }) {
  // Quem chegou clicando numa cartinha já interagiu com o site, então o navegador deixa tocar com som.
  // Numa página aberta direto pelo link isso é sempre falso, igual ao HTML do servidor.
  const [aberto, setAberto] = useState(() => typeof navigator !== "undefined" && navigator.userActivation?.hasBeenActive === true);
  const [erro, setErro] = useState(false);
  const lugar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    avisarMusica("pronta");
    return () => avisarMusica(null);
  }, []);

  useEffect(() => {
    if (!aberto || !lugar.current) return;
    let player: Player | null = null;
    let vivo = true;
    carregarApi()
      .then((yt) => {
        if (!vivo || !lugar.current) return;
        player = new yt.Player(lugar.current, {
          videoId: musica.youtube,
          host: "https://www.youtube-nocookie.com",
          width: "100%",
          height: "100%",
          playerVars: { autoplay: 1, playsinline: 1, rel: 0 },
          events: {
            onStateChange: (e) => avisarMusica(e.data === yt.PlayerState.PLAYING ? "tocando" : "parada"),
          },
        });
      })
      .catch(() => setErro(true));
    return () => {
      vivo = false;
      player?.destroy();
    };
  }, [aberto, musica.youtube]);

  return (
    <section aria-label={`Música: ${musica.titulo}, de ${musica.artista}`} className="flex flex-col gap-3 rounded-2xl border border-dourado/40 bg-papel p-4">
      <p className="font-semibold">
        🎵 Trilha desta cartinha: <span className="text-vermelho">{musica.titulo}</span>, de {musica.artista}
      </p>
      {aberto ? (
        <div className="aspect-video w-full overflow-hidden rounded-xl bg-tinta">
          <div ref={lugar} className="size-full" />
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setAberto(true)}
          className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-full bg-vermelho px-5 font-semibold text-papel hover:bg-vermelho-escuro"
        >
          ▶ Tocar a música
        </button>
      )}
      {erro && <p className="text-sm text-tinta-suave">Não deu para carregar o YouTube agora.</p>}
    </section>
  );
}
