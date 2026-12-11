// js/envio.js
import { gerarResumoTexto, gerarPayloadExportacao } from "./gamificacao.js";

export const CONFIG_ENVIO = {
  // Cole aqui a URL do seu Formspree, Web3Forms ou Google Apps Script quando configurar
  endpointExterno: "",
  // Use apenas um gateway comercial ou número de atendimento (nunca seu número pessoal)
  whatsappAtendimento: "",
};

function copiarComFallback(texto) {
  const textarea = document.createElement("textarea");
  textarea.value = texto;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();

  try {
    const ok = document.execCommand("copy");
    if (!ok) {
      throw new Error("Falha no fallback de cópia.");
    }
  } finally {
    document.body.removeChild(textarea);
  }
}

export async function copiarResumoParaAreaTransferencia(
  resultadoGamificacao,
  faixaLabel,
) {
  const resumo = gerarResumoTexto(resultadoGamificacao, faixaLabel);

  if (
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === "function"
  ) {
    try {
      await navigator.clipboard.writeText(resumo);
      return resumo;
    } catch {
      copiarComFallback(resumo);
      return resumo;
    }
  }

  copiarComFallback(resumo);
  return resumo;
}

export function baixarArquivoJsonPerfil(
  estadoPerfil,
  resultadoGamificacao,
  faixaLabel,
) {
  const payload = gerarPayloadExportacao(
    estadoPerfil,
    resultadoGamificacao,
    faixaLabel,
  );
  const conteudo = JSON.stringify(payload, null, 2);
  const blob = new Blob([conteudo], { type: "application/json;charset=utf-8" });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "meu-perfil-diagnostico.json";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return payload;
}

export function gerarLinkWhatsapp(resultadoGamificacao, faixaLabel) {
  const numeroLimpo = String(CONFIG_ENVIO.whatsappAtendimento || "").replace(
    /\D/g,
    "",
  );
  if (numeroLimpo.length < 10) {
    return null;
  }

  const texto = gerarResumoTexto(resultadoGamificacao, faixaLabel);
  return `https://wa.me/${numeroLimpo}?text=${encodeURIComponent(texto)}`;
}

export async function enviarParaEndpointExterno(
  estadoPerfil,
  resultadoGamificacao,
  faixaLabel,
  timeoutMs = 8000,
) {
  const url = (CONFIG_ENVIO.endpointExterno || "").trim();
  if (!url) {
    return {
      enviado: false,
      motivo: "endpoint_nao_configurado",
    };
  }

  const payload = gerarPayloadExportacao(
    estadoPerfil,
    resultadoGamificacao,
    faixaLabel,
  );
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const resposta = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (!resposta.ok) {
      throw new Error(`Falha no envio externo (HTTP ${resposta.status}).`);
    }

    return {
      enviado: true,
      status: resposta.status,
    };
  } finally {
    window.clearTimeout(timer);
  }
}
