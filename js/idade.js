// js/idade.js
export const IDADE_STORAGE_KEY = "allas_perfil_faixa_etaria_v1";

export const FAIXAS_ETARIAS = Object.freeze({
  "18_mais": Object.freeze({
    id: "18_mais",
    label: "18 anos ou mais",
    permitido: true,
  }),
  "16_17": Object.freeze({
    id: "16_17",
    label: "16 a 17 anos",
    permitido: false,
  }),
  menor_16: Object.freeze({
    id: "menor_16",
    label: "Abaixo de 16 anos",
    permitido: false,
  }),
});

function obterFaixaSegura(faixaId) {
  if (typeof faixaId !== "string") return null;
  if (!Object.hasOwn(FAIXAS_ETARIAS, faixaId)) return null;
  return FAIXAS_ETARIAS[faixaId];
}

export function validarESalvarIdade(faixaId) {
  const faixa = obterFaixaSegura(faixaId);

  if (!faixa) {
    return {
      valido: false,
      permitido: false,
      faixa: null,
    };
  }

  try {
    // Salva apenas a faixa etária selecionada na sessão atual (sem documentos ou dados sensíveis)
    sessionStorage.setItem(
      IDADE_STORAGE_KEY,
      JSON.stringify({
        id: faixa.id,
        label: faixa.label,
        permitido: faixa.permitido,
      }),
    );
  } catch {
    // Ignora falha de armazenamento em contexto restrito do navegador
  }

  return {
    valido: true,
    permitido: faixa.permitido,
    faixa,
  };
}

export function obterEstadoIdade() {
  try {
    const salvo = sessionStorage.getItem(IDADE_STORAGE_KEY);
    if (!salvo) return null;

    const dados = JSON.parse(salvo);
    return obterFaixaSegura(dados?.id);
  } catch {
    return null;
  }
}

export function limparEstadoIdade() {
  try {
    sessionStorage.removeItem(IDADE_STORAGE_KEY);
  } catch {
    // Ignora falha de armazenamento em contexto restrito do navegador
  }
}
