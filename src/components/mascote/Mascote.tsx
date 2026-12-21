"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import { EVENTO_OBRIGADA, falaDaCarta, falaDeObrigada, falasDaMascote, type CartaNaTela, type Fala } from "@/lib/mascote-falas";
import { EVENTO_MUSICA, MUSICAS, estadoDaMusica, type EstadoMusica, type Musica } from "@/lib/musicas";
import { CartinhaViva } from "./CartinhaViva";
import { Rena } from "./Rena";

const ESCONDIDA = "mascote-escondida";
const JA_FALOU = "mascote-ja-falou";
const ALCANCE_OLHO = 2.8;
const LARGURA_BALAO = 240;

// Física, em px e segundos
const GRAVIDADE = 2400;
const ARREMESSO_PARA_CIMA = -750; // daqui para mais forte, ela some no céu e volta de rena
const SUBIDA_MINIMA = -1500;
const TEMPO_DA_RENA = 2800;

// Comentários espontâneos, sem virar incômodo
const INTERVALO_COMENTARIOS = 12000;
const MAX_COMENTARIOS = 6;

type Modo = "parada" | "andando" | "segurada" | "voando" | "fora" | "rena" | "pousou" | "embora";
type Balao = { caminho: string; fala: Fala; desloca: number; bico: number };
type Particula = { id: number; simbolo: string; x: number; y: number; giro: number; cor: string };
type Toque = { id: number; dx: number; dy: number; x0: number; y0: number; arrastou: boolean; rastro: { t: number; x: number; y: number }[] };

// Navegação privada pode bloquear o sessionStorage: aí a mascote só esquece, sem quebrar.
function lembrar(chave: string) {
  try { sessionStorage.setItem(chave, "1"); } catch {}
}
function lembra(chave: string) {
  try { return sessionStorage.getItem(chave) === "1"; } catch { return false; }
}
const semMovimento = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const larguraTela = () => document.documentElement.clientWidth;
const limitar = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

/** A cartinha mais perto do meio da tela (ignora as escondidas pelos filtros). */
function cartaNaTela(): CartaNaTela | null {
  let melhor: HTMLElement | null = null;
  let menor = Infinity;
  for (const el of Array.from(document.querySelectorAll<HTMLElement>("main [data-codigo][data-pedido]"))) {
    const r = el.getBoundingClientRect();
    if (!r.width || r.bottom < 80 || r.top > window.innerHeight - 140) continue;
    const d = Math.hypot(r.left + r.width / 2 - larguraTela() / 2, r.top + r.height / 2 - window.innerHeight / 2);
    if (d < menor) { menor = d; melhor = el; }
  }
  if (!melhor) return null;
  const { codigo = "", nome = "", pedido = "", status = "" } = melhor.dataset;
  return { codigo, nome, pedido, status };
}

/** A música da cartinha aberta, se ela tiver uma. */
function musicaDaPagina(): Musica | undefined {
  const codigo = window.location.pathname.match(/^\/cartinhas\/([^/]+)/)?.[1];
  return codigo ? MUSICAS[decodeURIComponent(codigo).toUpperCase()] : undefined;
}
const sortear = (lista: string[]) => lista[Math.floor(Math.random() * lista.length)];

function criarParticulas(): Particula[] {
  return Array.from({ length: 12 }, (_, i) => ({
    id: Date.now() + i,
    simbolo: i % 2 ? "❄" : "♥",
    x: (Math.random() - 0.5) * 130,
    y: -50 - Math.random() * 70,
    giro: (Math.random() - 0.5) * 220,
    cor: i % 2 ? "#5c84ba" : "var(--color-vermelho)",
  }));
}

/** Mascote flutuante: olha, anda, comenta os presentes e pode ser arrastada e jogada. */
export function Mascote({ faltam }: { faltam: number }) {
  const caminho = usePathname();
  const naCarta = /^\/cartinhas\/.+/.test(caminho);
  const [visivel, setVisivel] = useState(false);
  const [modo, setModo] = useState<Modo>("parada");
  const [direcao, setDirecao] = useState<1 | -1>(1);
  const [balao, setBalao] = useState<Balao | null>(null);
  const [feliz, setFeliz] = useState(false);
  const [pulo, setPulo] = useState(0);
  const [particulas, setParticulas] = useState<Particula[]>([]);
  // O player avisa o estado da música; a mascote pode montar depois dele.
  const [musica, setMusica] = useState<EstadoMusica | null>(() => (typeof window === "undefined" ? null : estadoDaMusica()));
  // Sem som ela dança do mesmo jeito, chamando a pessoa para tocar na tela.
  const cantando = musica === "tocando" || musica === "muda";

  const caixa = useRef<HTMLDivElement>(null);
  const desenho = useRef<SVGSVGElement>(null);
  // Posição: x a partir da esquerda; y a partir do chão (negativo = para cima).
  const pos = useRef({ x: 0, y: 0, vx: 0, vy: 0, casa: 0 });
  const toque = useRef<Toque | null>(null);
  const ignorarClique = useRef(false);
  const quadro = useRef(0);
  const esperas = useRef(new Set<ReturnType<typeof setTimeout>>());
  const proxima = useRef(0);
  const comentadas = useRef(new Set<string>());
  const ultimoComentario = useRef(0);
  const falouDaMusica = useRef("");

  function depois(ms: number, fn: () => void) {
    const t = setTimeout(() => { esperas.current.delete(t); fn(); }, ms);
    esperas.current.add(t);
  }

  function desenhar(giro = 0) {
    const el = caixa.current;
    if (!el) return;
    el.style.transform = `translate3d(${pos.current.x}px, ${pos.current.y}px, 0)`;
    el.style.setProperty("--giro", `${giro}deg`);
  }

  function limites() {
    const largura = caixa.current?.offsetWidth ?? 72;
    // No computador, o canto direito é do botão Ajuda.
    const folga = larguraTela() >= 768 ? 150 : 8;
    return { min: 8, max: larguraTela() - largura - folga };
  }

  function dizer(fala: Fala) {
    const largura = caixa.current?.offsetWidth ?? 72;
    const { x } = pos.current;
    const esquerda = limitar(x + largura / 2 - LARGURA_BALAO / 2, 8, larguraTela() - LARGURA_BALAO - 8);
    setBalao({ caminho: window.location.pathname, fala, desloca: esquerda - x, bico: x + largura / 2 - esquerda });
  }

  function soltarParticulas() {
    if (!semMovimento()) setParticulas(criarParticulas());
  }

  function comentar(carta: CartaNaTela) {
    comentadas.current.add(carta.codigo);
    ultimoComentario.current = Date.now();
    dizer(falaDaCarta(carta, /^\/cartinhas\/.+/.test(window.location.pathname)));
  }

  /** Roda `passo` a cada quadro até ele devolver false. */
  function animar(passo: (dt: number, total: number) => boolean) {
    cancelAnimationFrame(quadro.current);
    const inicio = performance.now();
    let antes = inicio;
    const rodar = (agora: number) => {
      const dt = limitar((agora - antes) / 1000, 0, 0.032);
      antes = agora;
      if (passo(dt, Math.max(0, agora - inicio))) quadro.current = requestAnimationFrame(rodar);
    };
    quadro.current = requestAnimationFrame(rodar);
  }

  function pousar() {
    pos.current.y = 0;
    pos.current.casa = pos.current.x;
    desenhar();
    setModo("parada");
  }

  function voltarDeRena() {
    const { min, max } = limites();
    const alvo = limitar(pos.current.x, min, max);
    const dir = alvo < larguraTela() / 2 ? -1 : 1;
    const inicio = dir === 1 ? -220 : larguraTela() + 120;
    const altura = window.innerHeight * 0.6;
    setDirecao(dir);
    setModo("rena");
    animar((_, total) => {
      const t = Math.min(1, total / TEMPO_DA_RENA);
      const desce = t * t * (3 - 2 * t);
      pos.current.x = inicio + (alvo - inicio) * (1 - (1 - t) ** 2);
      pos.current.y = -altura * (1 - desce) + Math.sin(t * Math.PI * 7) * 12 * (1 - t);
      desenhar(dir * 8 * (1 - t));
      if (t < 1) return true;
      pousar();
      setModo("pousou");
      depois(900, () => {
        setModo("embora");
        dizer({ texto: "Voltei de rena! Joga de novo?" });
        depois(1100, () => setModo((m) => (m === "embora" ? "parada" : m)));
      });
      return false;
    });
  }

  function arremessar(vx: number, vy: number) {
    const p = pos.current;
    if (semMovimento()) {
      const { min, max } = limites();
      p.x = limitar(p.x, min, max);
      pousar();
      return;
    }
    const sobe = vy < ARREMESSO_PARA_CIMA;
    p.vx = limitar(vx, -1800, 1800);
    p.vy = sobe ? Math.min(vy, SUBIDA_MINIMA) : vy;
    setModo("voando");
    let giro = 0;
    animar((dt) => {
      const { min, max } = limites();
      if (!sobe) p.vy += GRAVIDADE * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      giro += p.vx * dt * 0.5 + (sobe ? 540 * dt : 0);
      if (p.x < min || p.x > max) {
        p.x = limitar(p.x, min, max);
        p.vx *= -0.6;
      }
      if (sobe && p.y < -window.innerHeight - 40) {
        setModo("fora");
        depois(650, voltarDeRena);
        return false;
      }
      if (p.y >= 0) {
        p.y = 0;
        giro = 0;
        if (p.vy < 260) {
          pousar();
          return false;
        }
        p.vy *= -0.45;
        p.vx *= 0.6;
      }
      desenhar(giro);
      return true;
    });
  }

  function andar() {
    const { min, max } = limites();
    const p = pos.current;
    const alvo = limitar(p.casa + (Math.random() - 0.5) * 220, min, max);
    if (Math.abs(alvo - p.x) < 24) return;
    const dir = Math.sign(alvo - p.x);
    setModo("andando");
    animar((dt) => {
      p.x += dir * 46 * dt;
      const chegou = dir > 0 ? p.x >= alvo : p.x <= alvo;
      desenhar();
      if (chegou) setModo("parada");
      return !chegou;
    });
  }

  // ---------- Ponteiro: segurar, arrastar e jogar ----------
  function segurar(e: React.PointerEvent) {
    ignorarClique.current = false;
    if (e.button !== 0 || toque.current || !["parada", "andando", "voando"].includes(modo)) return;
    cancelAnimationFrame(quadro.current);
    if (modo === "andando") setModo("parada");
    // Falha se o dedo já saiu da tela; sem captura, o arraste só fica menos preciso.
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
    const p = pos.current;
    toque.current = { id: e.pointerId, dx: e.clientX - p.x, dy: e.clientY - p.y, x0: e.clientX, y0: e.clientY, arrastou: modo === "voando", rastro: [] };
  }

  function arrastar(e: React.PointerEvent) {
    const t = toque.current;
    if (!t || t.id !== e.pointerId) return;
    if (!t.arrastou) {
      if (Math.hypot(e.clientX - t.x0, e.clientY - t.y0) < 7) return;
      t.arrastou = true;
      setBalao(null);
    }
    if (modo !== "segurada") setModo("segurada");
    const antes = t.rastro.at(-1);
    t.rastro.push({ t: e.timeStamp, x: e.clientX, y: e.clientY });
    if (t.rastro.length > 12) t.rastro.shift();
    pos.current.x = e.clientX - t.dx;
    pos.current.y = Math.min(0, e.clientY - t.dy);
    desenhar(limitar((e.clientX - (antes?.x ?? e.clientX)) * 2, -28, 28));
  }

  function largar(e: React.PointerEvent) {
    const t = toque.current;
    if (!t || t.id !== e.pointerId) return;
    toque.current = null;
    if (!t.arrastou) return;
    ignorarClique.current = true;
    // Velocidade dos últimos 100 ms: parar a mão antes de soltar não é arremesso.
    const recentes = t.rastro.filter((r) => e.timeStamp - r.t < 100);
    const a = recentes[0];
    const b = recentes.at(-1);
    const dt = a && b ? (b.t - a.t) / 1000 : 0;
    if (a && b && dt > 0.004) arremessar((b.x - a.x) / dt, (b.y - a.y) / dt);
    else arremessar(0, 0);
  }

  function tocar() {
    if (ignorarClique.current) {
      ignorarClique.current = false;
      return;
    }
    if (modo !== "parada") return;
    const carta = cartaNaTela();
    const vez = proxima.current++;
    if (carta && vez % 2 === 0) comentar(carta);
    else {
      const falas = falasDaMascote(caminho, faltam);
      dizer(falas[(carta ? Math.floor(vez / 2) : vez) % falas.length]);
    }
    setPulo((n) => n + 1);
    soltarParticulas();
  }

  function esconder() {
    lembrar(ESCONDIDA);
    setVisivel(false);
  }

  // ---------- Vida própria ----------
  const apresentar = useEffectEvent(() => {
    if (lembra(JA_FALOU) || modo !== "parada" || naCarta) return;
    lembrar(JA_FALOU);
    proxima.current = 1;
    dizer(falasDaMascote(caminho, faltam)[0]);
  });
  const aoPararDeRolar = useEffectEvent(() => {
    if (!visivel || modo !== "parada" || balao?.caminho === caminho || toque.current || document.querySelector("dialog[open]")) return;
    const trilha = musicaDaPagina();
    if (trilha && musica && falouDaMusica.current !== caminho) {
      falouDaMusica.current = caminho;
      dizer({ texto: musica === "tocando" ? sortear(trilha.cantando) : trilha.convite });
      return;
    }
    const recente = Date.now() - ultimoComentario.current < INTERVALO_COMENTARIOS;
    if ((recente && !naCarta) || comentadas.current.size >= MAX_COMENTARIOS) return;
    const carta = cartaNaTela();
    if (carta && !comentadas.current.has(carta.codigo)) comentar(carta);
  });
  const passear = useEffectEvent(() => {
    if (!cantando && modo === "parada" && !balao && !toque.current && !document.hidden && !semMovimento()) andar();
  });
  const agradecer = useEffectEvent((nome: string) => {
    setFeliz(true);
    if (modo === "parada") dizer(falaDeObrigada(nome));
    soltarParticulas();
    depois(7000, () => setFeliz(false));
  });
  const ouvirMusica = useEffectEvent((estado: EstadoMusica | null) => {
    setMusica(estado);
    const trilha = musicaDaPagina();
    if (estado !== "tocando" || !trilha || !visivel || modo !== "parada" || toque.current) return;
    falouDaMusica.current = caminho;
    dizer({ texto: sortear(trilha.cantando) });
  });
  const ajustar = useEffectEvent(() => {
    if (toque.current || !["parada", "andando"].includes(modo)) return;
    const { min, max } = limites();
    pos.current.x = limitar(pos.current.x, min, max);
    pos.current.casa = pos.current.x;
    setBalao(null);
    desenhar();
  });
  const chegar = useEffectEvent(() => {
    const { min, max } = limites();
    pos.current.x = pos.current.casa = larguraTela() >= 768 ? min + 16 : max;
    desenhar();
  });

  useEffect(() => {
    if (lembra(ESCONDIDA)) return;
    const entrar = setTimeout(() => setVisivel(true), 700);
    const falar = setTimeout(() => apresentar(), 2600);
    return () => { clearTimeout(entrar); clearTimeout(falar); };
  }, []);

  useEffect(() => {
    const ouvir = (e: Event) => ouvirMusica((e as CustomEvent<EstadoMusica | null>).detail);
    window.addEventListener(EVENTO_MUSICA, ouvir);
    return () => window.removeEventListener(EVENTO_MUSICA, ouvir);
  }, []);

  useLayoutEffect(() => {
    if (visivel) chegar();
  }, [visivel]);

  useEffect(() => {
    const timers = esperas.current;
    return () => {
      cancelAnimationFrame(quadro.current);
      timers.forEach(clearTimeout);
      timers.clear();
    };
  }, []);

  useEffect(() => {
    if (!balao) return;
    const t = setTimeout(() => setBalao(null), 9000);
    return () => clearTimeout(t);
  }, [balao]);

  useEffect(() => {
    if (!particulas.length) return;
    const t = setTimeout(() => setParticulas([]), 1300);
    return () => clearTimeout(t);
  }, [particulas]);

  // Comenta o presente quando a pessoa para de rolar ou abre uma cartinha.
  useEffect(() => {
    let t = setTimeout(() => aoPararDeRolar(), 3200);
    const rolou = () => {
      clearTimeout(t);
      t = setTimeout(() => aoPararDeRolar(), 1300);
    };
    window.addEventListener("scroll", rolou, { passive: true });
    return () => { clearTimeout(t); window.removeEventListener("scroll", rolou); };
  }, [caminho]);

  useEffect(() => {
    if (!visivel) return;
    const passeio = setInterval(() => passear(), 13000);
    const obrigada = (e: Event) => agradecer((e as CustomEvent<string>).detail);
    const mudouTela = () => ajustar();
    window.addEventListener(EVENTO_OBRIGADA, obrigada);
    window.addEventListener("resize", mudouTela);
    return () => {
      clearInterval(passeio);
      window.removeEventListener(EVENTO_OBRIGADA, obrigada);
      window.removeEventListener("resize", mudouTela);
    };
  }, [visivel]);

  useEffect(() => {
    if (!visivel || semMovimento()) return;
    let q = 0;
    const olhar = (e: PointerEvent) => {
      cancelAnimationFrame(q);
      q = requestAnimationFrame(() => {
        const el = desenho.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height * 0.62);
        const d = Math.hypot(dx, dy) || 1;
        const forca = Math.min(1, d / 60) * ALCANCE_OLHO;
        el.style.setProperty("--olho-x", `${(dx / d) * forca}px`);
        el.style.setProperty("--olho-y", `${(dy / d) * forca}px`);
      });
    };
    window.addEventListener("pointermove", olhar, { passive: true });
    window.addEventListener("pointerdown", olhar, { passive: true });
    return () => {
      cancelAnimationFrame(q);
      window.removeEventListener("pointermove", olhar);
      window.removeEventListener("pointerdown", olhar);
    };
  }, [visivel]);

  if (!visivel) return null;

  // Fala de outra página some ao navegar.
  const fala = balao && balao.caminho === caminho && (modo === "parada" || modo === "embora") ? balao.fala : null;
  const comRena = modo === "rena" || modo === "pousou" || modo === "embora";

  return (
    <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden">
      <div
        ref={caixa}
        data-testid="mascote"
        data-modo={modo}
        className={`mascote mascote-${modo} absolute left-0 w-[4.5rem] md:w-24 ${modo === "fora" ? "invisible" : ""} ${naCarta ? "mascote-na-carta" : ""} ${cantando ? "mascote-cantando" : ""}`}
      >
        <div role="status" className="absolute bottom-full mb-2 w-60" style={{ left: balao?.desloca ?? 0 }}>
          {fala && balao && (
            <div
              className="mascote-balao pointer-events-auto relative rounded-2xl border border-dourado/40 bg-white p-3 pr-11 text-base leading-snug shadow-[var(--shadow-elevado)]"
              style={{ "--bico": `${balao.bico}px` } as React.CSSProperties}
            >
              <p>{fala.texto}</p>
              <div className="-mb-2 flex items-center gap-4">
                {fala.link && (
                  <Link href={fala.link.href} className="inline-flex min-h-11 items-center whitespace-nowrap font-semibold text-vermelho underline underline-offset-4">
                    {fala.link.rotulo}
                  </Link>
                )}
                <button type="button" onClick={esconder} className="min-h-11 text-sm text-tinta-suave hover:text-tinta">
                  Esconder
                </button>
              </div>
              <button
                type="button"
                onClick={() => setBalao(null)}
                aria-label="Fechar a dica"
                className="absolute top-0 right-0 flex size-11 items-center justify-center text-xl text-tinta-suave hover:text-tinta"
              >
                ×
              </button>
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={tocar}
          onPointerDown={segurar}
          onPointerMove={arrastar}
          onPointerUp={largar}
          onPointerCancel={largar}
          aria-label="Cartinha, a mascote. Toque para ouvir uma dica"
          className="mascote-botao pointer-events-auto relative block w-full"
        >
          <span className="mascote-giro">
            <span key={pulo} className={`block ${pulo ? "mascote-pulo" : ""}`}>
              <CartinhaViva ref={desenho} feliz={feliz || modo === "rena"} className="block w-full" />
            </span>
          </span>
          {cantando && (
            <span aria-hidden className="mascote-notas">
              <span>♪</span>
              <span>♫</span>
              <span>♬</span>
            </span>
          )}
          {comRena && <Rena direcao={direcao} indoEmbora={modo === "embora"} />}
          {particulas.map((p) => (
            <span
              key={p.id}
              aria-hidden
              className="mascote-particula"
              style={{ "--px": `${p.x}px`, "--py": `${p.y}px`, "--pg": `${p.giro}deg`, color: p.cor } as React.CSSProperties}
            >
              {p.simbolo}
            </span>
          ))}
        </button>
      </div>
    </div>
  );
}
