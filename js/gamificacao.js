// js/gamificacao.js
import { PERFIS_VISITANTE, OBJETIVOS_MVP } from "./dados.js";

export const PERFIL_STORAGE_KEY = "allas_meu_perfil_estado_v1";

const NIVEIS = Object.freeze([
  { minXp: 0, titulo: "Nível 1 • Explorador" },
  { minXp: 35, titulo: "Nível 2 • Perfil em Construção" },
  { minXp: 70, titulo: "Nível 3 • Diagnóstico Prático" },
  { minXp: 100, titulo: "Nível 4 • Perfil Completo" },
]);

export function criarEstadoInicialPerfil() {
  return {
    apelido: "",
    perfilId: "",
    objetivosIds: [],
  };
}

export function carregarEstadoPerfil() {
  try {
    const salvo = sessionStorage.getItem(PERFIL_STORAGE_KEY);
    if (!salvo) return criarEstadoInicialPerfil();

    const parsed = JSON.parse(salvo);
    return {
      apelido:
        typeof parsed?.apelido === "string" ? parsed.apelido.slice(0, 60) : "",
      perfilId: typeof parsed?.perfilId === "string" ? parsed.perfilId : "",
      objetivosIds: Array.isArray(parsed?.objetivosIds)
        ? parsed.objetivosIds.filter((id) => typeof id === "string")
        : [],
    };
  } catch {
    return criarEstadoInicialPerfil();
  }
}

export function salvarEstadoPerfil(estado) {
  try {
    sessionStorage.setItem(PERFIL_STORAGE_KEY, JSON.stringify(estado));
  } catch {
    // Ignora falha de armazenamento em contexto restrito do navegador
  }
}

export function limparEstadoPerfil() {
  try {
    sessionStorage.removeItem(PERFIL_STORAGE_KEY);
  } catch {
    // Ignora falha de armazenamento em contexto restrito do navegador
  }
  return criarEstadoInicialPerfil();
}

export function calcularGamificacao(estado) {
  const estadoSeguro = estado || criarEstadoInicialPerfil();
  const apelidoLimpo =
    typeof estadoSeguro.apelido === "string"
      ? estadoSeguro.apelido.trim().slice(0, 60)
      : "";

  const perfilSelecionado =
    PERFIS_VISITANTE.find((p) => p.id === estadoSeguro.perfilId) || null;

  const idsValidos = Array.isArray(estadoSeguro.objetivosIds)
    ? estadoSeguro.objetivosIds
    : [];

  const objetivosSelecionados = OBJETIVOS_MVP.filter((obj) =>
    idsValidos.includes(obj.id),
  );

  // Cálculo de XP: 10 XP pelo apelido + 30 XP pelo perfil + até 80 XP pelos objetivos (teto 100 XP)
  let xp = 0;
  if (apelidoLimpo.length > 0) xp += 10;
  if (perfilSelecionado) xp += 30;

  const xpObjetivos = objetivosSelecionados.reduce(
    (soma, item) => soma + Math.max(0, Number(item.xp) || 0),
    0,
  );
  xp += Math.min(xpObjetivos, 80);

  const xpFinal = Math.min(xp, 100);

  let nivelAtual = NIVEIS[0].titulo;
  for (const nivel of NIVEIS) {
    if (xpFinal >= nivel.minXp) {
      nivelAtual = nivel.titulo;
    }
  }

  const recomendacao = montarRecomendacao(
    perfilSelecionado,
    objetivosSelecionados,
  );

  return {
    xp: xpFinal,
    nivel: nivelAtual,
    apelidoExibicao: apelidoLimpo || "Visitante",
    perfil: perfilSelecionado,
    objetivos: objetivosSelecionados,
    recomendacao,
  };
}

function montarRecomendacao(perfil, objetivos) {
  if (!perfil && objetivos.length === 0) {
    return "Escolha seu perfil e pelo menos um objetivo acima para liberar a trilha de MVPs recomendada.";
  }

  const listaMvps = new Set();
  if (perfil?.mvpDestaque) {
    listaMvps.add(perfil.mvpDestaque);
  }
  objetivos.forEach((obj) => listaMvps.add(obj.mvp));

  return `Trilha recomendada: ${Array.from(listaMvps).join(" • ")}.`;
}

export function gerarResumoTexto(
  resultadoGamificacao,
  faixaLabel = "18 anos ou mais",
) {
  const linhas = [
    `=== MEU PERFIL (${resultadoGamificacao.apelidoExibicao}) ===`,
    `Faixa etária verificada: ${faixaLabel}`,
    `Nível alcançado: ${resultadoGamificacao.nivel} (${resultadoGamificacao.xp}/100 XP)`,
    `Perfil: ${resultadoGamificacao.perfil ? resultadoGamificacao.perfil.titulo : "Não selecionado"}`,
    "Objetivos selecionados:",
  ];

  if (resultadoGamificacao.objetivos.length === 0) {
    linhas.push("- Nenhum objetivo marcado ainda");
  } else {
    resultadoGamificacao.objetivos.forEach((obj) => {
      linhas.push(`- ${obj.rotulo}`);
    });
  }

  linhas.push(resultadoGamificacao.recomendacao);
  return linhas.join("\n");
}

export function gerarPayloadExportacao(
  estado,
  resultadoGamificacao,
  faixaLabel = "18 anos ou mais",
) {
  return {
    projeto: "Meu Perfil & Diagnóstico",
    versaoSchema: "1.0",
    geradoEm: new Date().toISOString(),
    conformidadeLgpd: "Sem coleta de CPF, RG ou documentos pessoais",
    faixaEtaria: faixaLabel,
    perfil: {
      identificacao: resultadoGamificacao.apelidoExibicao,
      categoriaId: estado?.perfilId || null,
      categoriaTitulo: resultadoGamificacao.perfil
        ? resultadoGamificacao.perfil.titulo
        : null,
      objetivos: resultadoGamificacao.objetivos.map((o) => ({
        id: o.id,
        rotulo: o.rotulo,
        mvpSugerido: o.mvp,
      })),
    },
    gamificacao: {
      xp: resultadoGamificacao.xp,
      nivel: resultadoGamificacao.nivel,
      recomendacao: resultadoGamificacao.recomendacao,
    },
  };
}
