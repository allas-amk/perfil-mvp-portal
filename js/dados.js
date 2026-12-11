// js/dados.js
export const PERFIS_VISITANTE = Object.freeze([
  {
    id: "comercio_servicos",
    titulo: "Comércio, Encomendas ou Serviços",
    descricao:
      "Foco em fluxo de caixa, estoque, encomendas, agenda ou ordens de serviço.",
    mvpDestaque:
      "Gestão de Caixa & Pró-Labore, Estoque Curva ABC e Gerador de Ordem",
  },
  {
    id: "contabilidade_financas",
    titulo: "Contabilidade ou Gestão Financeira",
    descricao:
      "Foco em custos, margem, ponto de equilíbrio, precificação e DRE gerencial.",
    mvpDestaque:
      "Cálculo de Custos/Margem/Equilíbrio, Simulador de Preços e DRE Gerencial",
  },
  {
    id: "estudante_area",
    titulo: "Estudante de Contábeis, Gestão ou TI",
    descricao:
      "Exploração prática de conceitos financeiros, contábeis, estoque e projetos.",
    mvpDestaque:
      "Diagnóstico Rápido & Mini DRE, Controle de Estoque e Controle de Projetos",
  },
  {
    id: "projeto_sob_medida",
    titulo: "Negócio ou Projeto Sob Medida",
    descricao:
      "Busca por ferramentas leves, offline ou sistemas personalizados para operação.",
    mvpDestaque:
      "Controle de Caixa PF/PJ, Controle de Projetos e MVPs Modulares",
  },
]);

// Dica: se os arquivos estiverem em uma subpasta (ex.: "mvps"), altere "./" para "./mvps/"
const PASTA_MVPS = "./";

export const OBJETIVOS_MVP = Object.freeze([
  {
    id: "caixa_prolabore",
    rotulo: "Organizar Caixa, Ciclo Operacional e Pró-Labore",
    mvp: "Gestão de Caixa, Ciclo Operacional e Pró-Labore",
    url: `${PASTA_MVPS}gest_caixa_ciclo_opera_pre_labore_sust.html`,
    xp: 20,
  },
  {
    id: "precos_margem",
    rotulo: "Calcular Custos, Margem, Equilíbrio e Preços",
    mvp: "Cálculo de Custos, Margem, Equilíbrio e Precificação",
    url: `${PASTA_MVPS}cal_custos_marg_equi_preci.html`,
    xp: 20,
  },
  {
    id: "estoque_abc",
    rotulo: "Controlar Estoque por Curva ABC e Reposição",
    mvp: "Sistema de Gestão de Estoque por Curva ABC",
    url: `${PASTA_MVPS}sist_gest_esto_curva_ABC.html`,
    xp: 20,
  },
  {
    id: "encomendas_agenda_os",
    rotulo: "Gerir Encomendas, Agenda e Ordens de Serviço",
    mvp: "Gestor de Encomendas",
    url: `${PASTA_MVPS}gestor_de_encomendas.html`,
    xp: 20,
  },
  {
    id: "dre_diagnostico",
    rotulo: "Analisar Saúde Financeira e DRE Gerencial",
    mvp: "Diagnóstico Rápido de Saúde Financeira e Mini DRE",
    url: `${PASTA_MVPS}diag_rap_saude_finan_e_mini_dre_geren.html`,
    xp: 20,
  },
  {
    id: "projetos_caixa_pf_pj",
    rotulo: "Acompanhar Projetos e Caixa PF/PJ",
    mvp: "Controle de Projetos",
    url: `${PASTA_MVPS}controle_de_projetos.html`,
    xp: 20,
  },
]);
