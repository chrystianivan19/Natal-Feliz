/** Música que toca na página de uma cartinha, pelo player oficial do YouTube (o vídeo permite incorporar). */
export type Musica = { youtube: string; titulo: string; artista: string; convite: string; cantando: string[] };

export const MUSICAS: Record<string, Musica> = {
  C109: {
    youtube: "DyQ3McP4Two", // clipe oficial, canal Ana Castela
    titulo: "Boiadeira",
    artista: "Ana Castela",
    convite: "Toca na tela que eu canto junto! 🤠🔊",
    cantando: ["Ê, boiadeira! 🤠🎶", "Essa é pra Isabela! 💃", "Quem adota a cartinha dela? 🎵"],
  },
};

/** "pronta": há música na página; "tocando", "muda" (tocando sem som) ou "parada": estado do player. */
export type EstadoMusica = "pronta" | "tocando" | "muda" | "parada";
export const EVENTO_MUSICA = "mascote-musica";

let atual: EstadoMusica | null = null;
/** Último estado avisado, para a mascote que montou depois do player. */
export const estadoDaMusica = () => atual;

export function avisarMusica(estado: EstadoMusica | null) {
  atual = estado;
  window.dispatchEvent(new CustomEvent<EstadoMusica | null>(EVENTO_MUSICA, { detail: estado }));
}
