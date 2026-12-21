"use client";

import { useEffect, useRef, useState } from "react";
import { avisarMusica, type Musica } from "@/lib/musicas";

type Player = { destroy(): void; unMute(): void; playVideo(): void; isMuted(): boolean; getPlayerState(): number };
type YT = {
  Player: new (
    el: HTMLElement,
    opcoes: {
      videoId: string;
      host: string;
      width: string;
      height: string;
      playerVars: Record<string, number>;
      events: { onReady?: () => void; onStateChange: (e: { data: number }) => void };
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

// Gestos que o navegador aceita para liberar o som (rolar a tela não conta).
const GESTOS = ["pointerdown", "keydown", "touchend"] as const;

/**
 * Player da música da cartinha. Começa sozinho ao abrir a página.
 * Os navegadores só deixam tocar com som depois que a pessoa toca na página: quem chegou clicando
 * numa cartinha já tocou, então ouve na hora; quem abriu pelo link começa sem som, e o som liga
 * no primeiro toque em qualquer lugar.
 */
export function MusicaDaCartinha({ musica }: { musica: Musica }) {
  // Numa página aberta direto pelo link isso é sempre verdadeiro, igual ao HTML do servidor.
  const [mudo, setMudo] = useState(() => typeof navigator === "undefined" || navigator.userActivation?.hasBeenActive !== true);
  const [erro, setErro] = useState(false);
  const lugar = useRef<HTMLDivElement>(null);
  const comecouMudo = useRef(mudo);

  useEffect(() => {
    avisarMusica("pronta");
    return () => avisarMusica(null);
  }, []);

  useEffect(() => {
    if (!lugar.current) return;
    let player: Player | null = null;
    let vivo = true;
    const tocando = () => player?.getPlayerState() === window.YT?.PlayerState.PLAYING;
    const ligarSom = () => {
      GESTOS.forEach((g) => window.removeEventListener(g, ligarSom, true));
      if (!player) return;
      player.unMute();
      player.playVideo();
      setMudo(false);
      if (tocando()) avisarMusica("tocando");
    };
    carregarApi()
      .then((yt) => {
        if (!vivo || !lugar.current) return;
        player = new yt.Player(lugar.current, {
          videoId: musica.youtube,
          host: "https://www.youtube-nocookie.com",
          width: "100%",
          height: "100%",
          playerVars: { autoplay: 1, mute: comecouMudo.current ? 1 : 0, playsinline: 1, rel: 0 },
          events: {
            onReady: () => {
              if (comecouMudo.current) GESTOS.forEach((g) => window.addEventListener(g, ligarSom, { capture: true, passive: true }));
            },
            onStateChange: (e) => {
              if (e.data !== yt.PlayerState.PLAYING) return avisarMusica("parada");
              avisarMusica(player?.isMuted() ? "muda" : "tocando");
            },
          },
        });
      })
      .catch(() => setErro(true));
    return () => {
      vivo = false;
      GESTOS.forEach((g) => window.removeEventListener(g, ligarSom, true));
      player?.destroy();
    };
  }, [musica.youtube]);

  return (
    <section aria-label={`Música: ${musica.titulo}, de ${musica.artista}`} className="flex flex-col gap-3 rounded-2xl border border-dourado/40 bg-papel p-4">
      <p className="font-semibold">
        🎵 Trilha desta cartinha: <span className="text-vermelho">{musica.titulo}</span>, de {musica.artista}
      </p>
      <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-tinta">
        <div ref={lugar} className="size-full" />
        {mudo && (
          // O toque em si já liga o som (pelo ouvinte da página); o botão só mostra onde tocar.
          <button
            type="button"
            className="absolute inset-x-0 bottom-0 flex min-h-12 items-center justify-center gap-2 bg-vermelho/95 font-semibold text-papel"
          >
            🔊 Toque para ouvir
          </button>
        )}
      </div>
      {erro && <p className="text-sm text-tinta-suave">Não deu para carregar o YouTube agora.</p>}
    </section>
  );
}
