// js/app.js
import { OBJETIVOS_MVP, PERFIS_VISITANTE } from "./dados.js";
import {
  baixarArquivoJsonPerfil,
  copiarResumoParaAreaTransferencia,
  enviarParaEndpointExterno,
} from "./envio.js";
import {
  calcularGamificacao,
  carregarEstadoPerfil,
  limparEstadoPerfil,
  salvarEstadoPerfil,
} from "./gamificacao.js";
import {
  limparEstadoIdade,
  obterEstadoIdade,
  validarESalvarIdade,
} from "./idade.js";

// Elementos da Etapa 1 (Idade)
const gateIdade = document.getElementById("gate-idade");
const formIdade = document.getElementById("form-idade");
const erroIdade = document.getElementById("erro-idade");
const bloqueioIdade = document.getElementById("bloqueio-idade");
const btnAlterarIdade = document.getElementById("btn-alterar-idade");
const btnRevisarIdade = document.getElementById("btn-revisar-idade");
const statusSessao = document.getElementById("status-sessao");

// Elementos da Etapa 2 (Perfil & Gamificação)
const fluxoPerfil = document.getElementById("fluxo-perfil");
const campoApelido = document.getElementById("campo-apelido");
const listaPerfis = document.getElementById("lista-perfis");
const listaObjetivos = document.getElementById("lista-objetivos");

const nivelPerfilEl = document.getElementById("nivel-perfil");
const xpAtualEl = document.getElementById("xp-atual");
const barraXpAcessivel = document.getElementById("barra-xp-acessivel");
const barraXpPreenchimento = document.getElementById("barra-xp-preenchimento");

const cartaoFaixa = document.getElementById("cartao-faixa");
const cartaoTitulo = document.getElementById("cartao-titulo");
const cartaoSubtitulo = document.getElementById("cartao-subtitulo");
const cartaoObjetivos = document.getElementById("cartao-objetivos");
const cartaoRecomendacao = document.getElementById("cartao-recomendacao");
const cartaoLinksMvp = document.getElementById("cartao-links-mvp");

const btnCopiarResumo = document.getElementById("btn-copiar-resumo");
const btnBaixarJson = document.getElementById("btn-baixar-json");
const btnLimparPerfil = document.getElementById("btn-limpar-perfil");
const feedbackAcao = document.getElementById("feedback-acao");

let estadoPerfil = carregarEstadoPerfil();
let faixaAtualLabel = "18 anos ou mais";
let feedbackTimer = null;

function atualizarStatusTopo(texto) {
  if (!statusSessao) return;
  const spans = statusSessao.querySelectorAll("span");
  if (spans.length > 1) {
    spans[1].textContent = texto;
  }
}

function mostrarFeedback(mensagem) {
  if (!feedbackAcao) return;
  feedbackAcao.textContent = mensagem;
  window.clearTimeout(feedbackTimer);
  feedbackTimer = window.setTimeout(() => {
    feedbackAcao.textContent = "";
  }, 4000);
}

function renderizarOpcoesPerfil() {
  if (!listaPerfis) return;
  listaPerfis.innerHTML = "";

  PERFIS_VISITANTE.forEach((perfil) => {
    const selecionado = estadoPerfil.perfilId === perfil.id;

    const item = document.createElement("label");
    item.className = `cartao-escolha${selecionado ? " ativo" : ""}`;

    const input = document.createElement("input");
    input.type = "radio";
    input.name = "tipoPerfil";
    input.value = perfil.id;
    input.checked = selecionado;

    const titulo = document.createElement("strong");
    titulo.textContent = perfil.titulo;

    const descricao = document.createElement("p");
    descricao.textContent = perfil.descricao;
    descricao.style.margin = "6px 0 0";
    descricao.style.fontSize = "0.88rem";
    descricao.style.color = "var(--texto-secundario)";

    input.addEventListener("change", (e) => {
      estadoPerfil.perfilId = e.target.value;
      salvarEstadoPerfil(estadoPerfil);
      renderizarOpcoesPerfil();
      atualizarInterfaceGamificada();
    });

    item.append(input, titulo, descricao);
    listaPerfis.appendChild(item);
  });
}

function renderizarOpcoesObjetivos() {
  if (!listaObjetivos) return;
  listaObjetivos.innerHTML = "";

  OBJETIVOS_MVP.forEach((objetivo) => {
    const marcado = estadoPerfil.objetivosIds.includes(objetivo.id);

    const label = document.createElement("label");
    label.className = "opcao";

    const input = document.createElement("input");
    input.type = "checkbox";
    input.value = objetivo.id;
    input.checked = marcado;

    const spanTexto = document.createElement("span");
    spanTexto.className = "opcao-texto";

    const titulo = document.createElement("strong");
    titulo.textContent = objetivo.rotulo;

    const detalhe = document.createElement("small");
    detalhe.textContent = `+${objetivo.xp} XP • MVP relacionado: ${objetivo.mvp}`;

    spanTexto.append(titulo, detalhe);

    input.addEventListener("change", (e) => {
      if (e.target.checked) {
        if (!estadoPerfil.objetivosIds.includes(objetivo.id)) {
          estadoPerfil.objetivosIds.push(objetivo.id);
        }
      } else {
        estadoPerfil.objetivosIds = estadoPerfil.objetivosIds.filter(
          (id) => id !== objetivo.id,
        );
      }
      salvarEstadoPerfil(estadoPerfil);
      atualizarInterfaceGamificada();
    });

    label.append(input, spanTexto);
    listaObjetivos.appendChild(label);
  });
}

function atualizarInterfaceGamificada() {
  const resultado = calcularGamificacao(estadoPerfil);

  if (nivelPerfilEl) nivelPerfilEl.textContent = resultado.nivel;
  if (xpAtualEl) xpAtualEl.textContent = String(resultado.xp);
  if (barraXpPreenchimento)
    barraXpPreenchimento.style.width = `${resultado.xp}%`;
  if (barraXpAcessivel)
    barraXpAcessivel.setAttribute("aria-valuenow", String(resultado.xp));

  if (cartaoTitulo) cartaoTitulo.textContent = resultado.apelidoExibicao;
  if (cartaoSubtitulo) {
    cartaoSubtitulo.textContent = resultado.perfil
      ? `${resultado.perfil.titulo} — ${resultado.nivel}`
      : "Selecione um perfil e objetivos para desbloquear sua recomendação.";
  }

  if (cartaoObjetivos) {
    cartaoObjetivos.innerHTML = "";
    if (resultado.objetivos.length === 0) {
      const li = document.createElement("li");
      li.textContent = "Nenhum objetivo selecionado ainda.";
      cartaoObjetivos.appendChild(li);
    } else {
      resultado.objetivos.forEach((obj) => {
        const li = document.createElement("li");
        li.textContent = `${obj.rotulo} (${obj.mvp})`;
        cartaoObjetivos.appendChild(li);
      });
    }
  }

  if (cartaoRecomendacao) {
    cartaoRecomendacao.textContent = resultado.recomendacao;
  }

  if (cartaoLinksMvp) {
    cartaoLinksMvp.innerHTML = "";
    const objetivosComLink = resultado.objetivos.filter(
      (obj) => typeof obj.url === "string" && obj.url.trim().length > 0,
    );

    objetivosComLink.forEach((obj) => {
      const link = document.createElement("a");
      link.href = obj.url.trim();
      link.className = "btn btn-secundario";
      link.textContent = `Abrir ${obj.mvp}`;
      cartaoLinksMvp.appendChild(link);
    });
  }
}

function exibirEtapaIdade(mostrarBloqueio = false) {
  if (gateIdade) gateIdade.hidden = false;
  if (fluxoPerfil) fluxoPerfil.hidden = true;
  if (erroIdade) erroIdade.hidden = true;
  if (bloqueioIdade) bloqueioIdade.hidden = !mostrarBloqueio;

  atualizarStatusTopo(
    mostrarBloqueio
      ? "Acesso restrito por faixa etária"
      : "Etapa 1 • Faixa etária",
  );
}

function liberarFluxoPerfil(faixa) {
  if (gateIdade) gateIdade.hidden = true;
  if (bloqueioIdade) bloqueioIdade.hidden = true;
  if (erroIdade) erroIdade.hidden = true;
  if (fluxoPerfil) fluxoPerfil.hidden = false;

  faixaAtualLabel = faixa?.label || "18 anos ou mais";
  if (cartaoFaixa) {
    cartaoFaixa.textContent = faixaAtualLabel;
  }

  if (campoApelido) {
    campoApelido.value = estadoPerfil.apelido;
  }

  renderizarOpcoesPerfil();
  renderizarOpcoesObjetivos();
  atualizarInterfaceGamificada();

  atualizarStatusTopo("Etapa 2 • Montando perfil");
}

function inicializar() {
  const estadoSalvoIdade = obterEstadoIdade();

  if (estadoSalvoIdade) {
    const radio = formIdade?.querySelector(
      `input[name="faixaIdade"][value="${estadoSalvoIdade.id}"]`,
    );
    if (radio) radio.checked = true;

    if (estadoSalvoIdade.permitido) {
      liberarFluxoPerfil(estadoSalvoIdade);
    } else {
      exibirEtapaIdade(true);
    }
  } else {
    exibirEtapaIdade(false);
  }

  formIdade?.addEventListener("submit", (evento) => {
    evento.preventDefault();
    const selecionado = formIdade.querySelector(
      'input[name="faixaIdade"]:checked',
    );
    const resultado = validarESalvarIdade(selecionado ? selecionado.value : "");

    if (!resultado.valido) {
      if (erroIdade) erroIdade.hidden = false;
      if (bloqueioIdade) bloqueioIdade.hidden = true;
      return;
    }

    if (erroIdade) erroIdade.hidden = true;
    if (resultado.permitido) {
      liberarFluxoPerfil(resultado.faixa);
    } else {
      exibirEtapaIdade(true);
    }
  });

  btnAlterarIdade?.addEventListener("click", () => {
    limparEstadoIdade();
    formIdade?.reset();
    exibirEtapaIdade(false);
  });

  btnRevisarIdade?.addEventListener("click", () => {
    exibirEtapaIdade(false);
  });

  campoApelido?.addEventListener("input", (e) => {
    estadoPerfil.apelido = e.target.value;
    salvarEstadoPerfil(estadoPerfil);
    atualizarInterfaceGamificada();
  });

  btnCopiarResumo?.addEventListener("click", async () => {
    const resultado = calcularGamificacao(estadoPerfil);
    try {
      await copiarResumoParaAreaTransferencia(resultado, faixaAtualLabel);
      mostrarFeedback("Resumo do perfil copiado para a área de transferência!");
    } catch {
      mostrarFeedback(
        "Não foi possível copiar automaticamente. Use a opção Baixar perfil (.JSON).",
      );
    }
  });

  btnBaixarJson?.addEventListener("click", async () => {
    const resultado = calcularGamificacao(estadoPerfil);
    baixarArquivoJsonPerfil(estadoPerfil, resultado, faixaAtualLabel);

    try {
      const statusExterno = await enviarParaEndpointExterno(
        estadoPerfil,
        resultado,
        faixaAtualLabel,
      );
      if (statusExterno.enviado) {
        mostrarFeedback(
          "Arquivo .JSON baixado e perfil registrado com sucesso!",
        );
        return;
      }
      mostrarFeedback(
        "Arquivo meu-perfil-diagnostico.json gerado com sucesso!",
      );
    } catch (erro) {
      console.warn("Falha no envio externo:", erro);
      mostrarFeedback(
        "Arquivo .JSON baixado, mas o envio externo não pôde ser concluído.",
      );
    }
  });

  btnLimparPerfil?.addEventListener("click", () => {
    estadoPerfil = limparEstadoPerfil();
    if (campoApelido) campoApelido.value = "";
    renderizarOpcoesPerfil();
    renderizarOpcoesObjetivos();
    atualizarInterfaceGamificada();
    mostrarFeedback("Dados do perfil limpos.");
  });
}

document.addEventListener("DOMContentLoaded", inicializar);
