function lerLocalStorage(chave, valorPadrao) {
  try {
    const valor = JSON.parse(localStorage.getItem(chave));
    return valor ?? valorPadrao;
  } catch {
    return valorPadrao;
  }
}

let transacoes = lerLocalStorage("minhas-financas", []);
let contasFixas = lerLocalStorage("contas-fixas", []);
let meta = lerLocalStorage("minha-meta", {
  nome: "",
  objetivo: 0,
  guardado: 0,
});
if (!Array.isArray(transacoes)) transacoes = [];
else
  transacoes = transacoes
    .filter((t) => t && typeof t === "object")
    .map((t) => ({
      ...t,
      descricao: typeof t.descricao === "string" ? t.descricao : "",
      valor: Number.isFinite(Number(t.valor)) ? Number(t.valor) : 0,
      tipo: t.tipo === "entrada" ? "entrada" : "saida",
      data: typeof t.data === "string" ? t.data : "",
    }));
if (!Array.isArray(contasFixas)) contasFixas = [];
if (!meta || typeof meta !== "object" || Array.isArray(meta))
  meta = { nome: "", objetivo: 0, guardado: 0 };
if (!Number.isFinite(Number(meta.objetivo))) meta.objetivo = 0;
else meta.objetivo = Number(meta.objetivo);
if (!Number.isFinite(Number(meta.guardado))) meta.guardado = 0;
else meta.guardado = Number(meta.guardado);
if (!Array.isArray(meta.historico)) meta.historico = [];
else
  meta.historico = meta.historico
    .filter(
      (movimento) =>
        movimento &&
        typeof movimento === "object" &&
        (movimento.tipo === "deposito" || movimento.tipo === "retirada") &&
        Number.isFinite(Number(movimento.valor)) &&
        Number(movimento.valor) > 0,
    )
    .map((movimento, indice) => ({
      ...movimento,
      id: movimento.id || `${movimento.data || "historico"}-${indice}`,
      valor: Number(movimento.valor),
      saldoApos: Number.isFinite(Number(movimento.saldoApos))
        ? Number(movimento.saldoApos)
        : 0,
      data: typeof movimento.data === "string" ? movimento.data : "",
      registradoEm:
        typeof movimento.registradoEm === "string"
          ? movimento.registradoEm
          : "",
    }));
let temaEscuro = localStorage.getItem("tema") === "dark";
let somLigado = localStorage.getItem("som") !== "off";
let streak = parseInt(localStorage.getItem("streak") || "0", 10);
if (!Number.isFinite(streak) || streak < 0) streak = 0;
let ultimaDataGuardou = localStorage.getItem("ultima-data-guardou") || "";
let indiceEmEdicao = null;

const MESES_PT = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];
const hoje = new Date();
let mesSelecionado = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}`;
let mostrarTodosOsMeses = false;

const elementoSaldo = document.getElementById("saldo");
const elementoEntradas = document.getElementById("total-entradas");
const elementoSaidas = document.getElementById("total-saidas");
const listaContasFixasEl = document.getElementById("lista-contas-fixas");
const semContasFixasEl = document.getElementById("sem-contas-fixas");
const resumoContasMesEl = document.getElementById("resumo-contas-mes");
const formContaMesEl = document.getElementById("form-conta-mes");
const detalheContaMesEl = document.getElementById("detalhe-conta-mes");
const mensagemFormContaEl = document.getElementById("mensagem-form-conta");
const erroFormContaEl = document.getElementById("erro-form-conta");
const descricaoContaFixaEl = document.getElementById("descricao-conta-fixa");
const valorContaFixaEl = document.getElementById("valor-conta-fixa");
const diaContaFixaEl = document.getElementById("dia-conta-fixa");
const categoriaContaFixaEl = document.getElementById("categoria-conta-fixa");
const tipoContaFixaEl = document.getElementById("tipo-conta-fixa");
const duracaoFixaEl = document.getElementById("duracao-fixa");
const quantidadeContaEl = document.getElementById("quantidade-conta");
let contaSelecionadaId = null;
let contaSelecionadaMes = null;
const lista = document.getElementById("lista-transacoes");
const textoVazio = document.getElementById("vazio");
const campoDescricao = document.getElementById("descricao");
const campoValor = document.getElementById("valor");
const campoData = document.getElementById("data");
const campoCategoria = document.getElementById("categoria");
const campoFormaPagamento = document.getElementById("forma-pagamento");
const campoBusca = document.getElementById("busca");
const filtroCategoria = document.getElementById("filtro-categoria");
const filtroTipo = document.getElementById("filtro-tipo");
const resultadoFiltro = document.getElementById("resultado-filtro");
const resumoExtrato = document.getElementById("resumo-extrato");
const tituloResumoExtrato = document.getElementById("titulo-resumo-extrato");
const totalResumoExtrato = document.getElementById("total-resumo-extrato");
const graficoEl = document.getElementById("grafico");
const semGraficoEl = document.getElementById("sem-grafico");
const graficoPizzaEl = document.getElementById("grafico-pizza");
const legendaGraficoMesEl = document.getElementById("legenda-grafico-mes");
const semGraficoMesEl = document.getElementById("sem-grafico-mes");
const detalheCategoriaGraficoEl = document.getElementById(
  "detalhe-categoria-grafico",
);
const categoriaSelecionadaGraficoEl = document.getElementById(
  "nome-categoria-detalhe",
);
const corCategoriaDetalheEl = document.getElementById("cor-categoria-detalhe");
const totalCategoriaDetalheEl = document.getElementById(
  "total-categoria-detalhe",
);
const percentualCategoriaDetalheEl = document.getElementById(
  "percentual-categoria-detalhe",
);
const quantidadeCategoriaDetalheEl = document.getElementById(
  "quantidade-categoria-detalhe",
);
const insightCategoriaDetalheEl = document.getElementById(
  "insight-categoria-detalhe",
);
const comparacaoCategoriaDetalheEl = document.getElementById(
  "comparacao-categoria-detalhe",
);
const mediaCategoriaDetalheEl = document.getElementById(
  "media-categoria-detalhe",
);
const projecaoCategoriaDetalheEl = document.getElementById(
  "projecao-categoria-detalhe",
);
const tituloContextoCategoriaEl = document.getElementById(
  "titulo-contexto-categoria",
);
const entradasContextoCategoriaEl = document.getElementById(
  "entradas-contexto-categoria",
);
const saidasContextoCategoriaEl = document.getElementById(
  "saidas-contexto-categoria",
);
const saldoContextoCategoriaEl = document.getElementById(
  "saldo-contexto-categoria",
);
const listaLancamentosCategoriaEl = document.getElementById(
  "lista-lancamentos-categoria",
);
const btnTema = document.getElementById("btn-tema");
const streakEl = document.getElementById("streak");
const btnSom = document.getElementById("btn-som");
const btnOcultarSaldo = document.getElementById("btn-ocultar-saldo");
const campoValorCofrinho = document.getElementById("valor-cofrinho");
const resumoMetaCofrinhoEl = document.getElementById("resumo-meta-cofrinho");
const detalheMetaCofrinhoEl = document.getElementById(
  "detalhe-meta-cofrinho",
);
const mensagemCofrinhoEl = document.getElementById("mensagem-cofrinho");
const mensagemEditarMetaEl = document.getElementById("mensagem-editar-meta");
const listaHistoricoCofrinhoEl = document.getElementById(
  "lista-historico-cofrinho",
);
let saldoOculto = false;
let categoriaSelecionadaNoGrafico = null;
let setoresGraficoPizza = [];
let temporizadorAnimacaoGrafico = null;

function dataLocalHoje() {
  const hoje = new Date();
  return `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}-${String(hoje.getDate()).padStart(2, "0")}`;
}

campoData.value = dataLocalHoje();
const CORES = {
  Salário: "#00A86B",
  "Extra / Bico": "#007A4D",
  "Pix recebido": "#34D399",
  Mercado: "#e74c3c",
  "Lanche / Comida": "#f39c12",
  Transporte: "#3498db",
  "Contas da casa": "#9b59b6",
  Assinaturas: "#6c5ce7",
  "Pix enviado": "#d35400",
  Lazer: "#e84393",
  Outros: "#95a5a6",
};

function tocarMoeda() {
  if (!somLigado) return;
  try {
    let audio = new (window.AudioContext || window.webkitAudioContext)();
    let osc1 = audio.createOscillator();
    let osc2 = audio.createOscillator();
    let gain = audio.createGain();
    osc1.type = "sine";
    osc1.frequency.value = 1318;
    osc2.type = "sine";
    osc2.frequency.value = 1975;
    gain.gain.value = 0.15;
    osc1.connect(gain);
    gain.connect(audio.destination);
    osc1.start();
    setTimeout(() => {
      osc1.stop();
      osc2.connect(gain);
      osc2.start();
      setTimeout(() => osc2.stop(), 150);
    }, 90);
  } catch (e) {}
}
function tocarErro() {
  if (!somLigado) return;
  try {
    let audio = new (window.AudioContext || window.webkitAudioContext)();
    let osc = audio.createOscillator();
    let gain = audio.createGain();
    osc.type = "sawtooth";
    osc.frequency.value = 150;
    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start();
    setTimeout(() => osc.stop(), 150);
  } catch (e) {}
}
function atualizarBotaoSom() {
  btnSom.innerText = somLigado ? "Som: Ligado" : "Som: Desligado";
  btnSom.classList.toggle("ligado", somLigado);
  btnSom.classList.toggle("desligado", !somLigado);
  btnSom.setAttribute("aria-pressed", String(somLigado));
}
atualizarBotaoSom();
btnSom.addEventListener("click", () => {
  somLigado = !somLigado;
  localStorage.setItem("som", somLigado ? "on" : "off");
  atualizarBotaoSom();
  if (somLigado) tocarMoeda();
});

function aplicarTema() {
  document.body.classList.toggle("dark", temaEscuro);
  document.body.classList.toggle("light", !temaEscuro);
  btnTema.innerHTML = temaEscuro ? svgIcone("sol") : svgIcone("lua");
  btnTema.setAttribute(
    "aria-label",
    temaEscuro ? "Ativar tema claro" : "Ativar tema escuro",
  );
  localStorage.setItem("tema", temaEscuro ? "dark" : "light");
}
aplicarTema();
btnTema.addEventListener("click", () => {
  temaEscuro = !temaEscuro;
  aplicarTema();
});

function salvar() {
  localStorage.setItem("minhas-financas", JSON.stringify(transacoes));
}
function salvarContasFixas() {
  localStorage.setItem("contas-fixas", JSON.stringify(contasFixas));
}
function salvarMeta() {
  localStorage.setItem("minha-meta", JSON.stringify(meta));
}
function atualizarStreak() {
  streakEl.innerText = `Sequência: ${streak} dia${streak === 1 ? "" : "s"} guardando`;
}

function parseValorCofrinho(valor) {
  const entrada = String(valor || "").trim().replace(/\s/g, "");
  if (!entrada) return NaN;
  const normalizado = entrada.includes(",")
    ? entrada.replace(/\./g, "").replace(",", ".")
    : entrada;
  const numero = Number(normalizado);
  return Number.isFinite(numero) ? Math.round(numero * 100) / 100 : NaN;
}

function mostrarMensagemCofrinho(texto, erro = false) {
  mensagemCofrinhoEl.innerText = texto;
  mensagemCofrinhoEl.hidden = !texto;
  mensagemCofrinhoEl.classList.toggle("erro", erro);
}

function atualizarSimulacaoCofrinho() {
  const valorSemanal = parseValorCofrinho(campoValorCofrinho.value);
  const faltante = Math.max(0, meta.objetivo - meta.guardado);
  const simulacaoEl = document.getElementById("simulacao-cofrinho");
  if (faltante === 0) {
    simulacaoEl.innerText = "Meta atingida. Não há valor restante para simular.";
    return;
  }
  if (!Number.isFinite(valorSemanal) || valorSemanal <= 0) {
    simulacaoEl.innerText =
      "Digite um valor no campo para simular depósitos semanais.";
    return;
  }

  const semanas = Math.ceil(faltante / valorSemanal);
  const dataFinal = new Date();
  dataFinal.setDate(dataFinal.getDate() + semanas * 7);
  const mesFinal = new Intl.DateTimeFormat("pt-BR", {
    month: "long",
    year: "numeric",
  }).format(dataFinal);
  const mesFormatado = `${mesFinal[0].toLocaleUpperCase("pt-BR")}${mesFinal.slice(1)}`;
  simulacaoEl.innerText =
    `Guardando ${formatarMoeda(valorSemanal)} por semana, você atinge a meta ` +
    `em ${semanas} ${semanas === 1 ? "semana" : "semanas"}, por volta de ${mesFormatado}.`;
}

function atualizarDetalheMeta() {
  const historico = Array.isArray(meta.historico) ? meta.historico : [];
  const mesAtual = dataLocalHoje().slice(0, 7);
  const depositos = historico.filter(
    (movimento) => movimento.tipo === "deposito",
  );
  const depositosDoMes = depositos.filter(
    (movimento) => movimento.data.slice(0, 7) === mesAtual,
  );
  const totalDoMes = depositosDoMes.reduce(
    (total, movimento) => total + movimento.valor,
    0,
  );
  document.getElementById("total-mes-cofrinho").innerText =
    formatarMoeda(totalDoMes);
  document.getElementById("quantidade-depositos-cofrinho").innerText =
    String(depositos.length);
  document.getElementById("media-deposito-cofrinho").innerText =
    depositos.length
      ? formatarMoeda(
          depositos.reduce((total, movimento) => total + movimento.valor, 0) /
            depositos.length,
        )
      : formatarMoeda(0);
  atualizarSimulacaoCofrinho();

  listaHistoricoCofrinhoEl.innerHTML = "";
  const movimentosOrdenados = [...historico].sort(
    (a, b) =>
      String(b.registradoEm || b.data).localeCompare(
        String(a.registradoEm || a.data),
      ) || String(b.id).localeCompare(String(a.id)),
  );
  document.getElementById("sem-historico-cofrinho").hidden =
    movimentosOrdenados.length > 0;
  movimentosOrdenados.forEach((movimento) => {
    const item = document.createElement("li");
    const informacoes = document.createElement("div");
    informacoes.className = "info-historico-cofrinho";
    const tipo = document.createElement("strong");
    tipo.innerText =
      movimento.tipo === "retirada" ? "Retirado" : "Guardado";
    const data = document.createElement("span");
    data.innerText = dataComDiaDaSemana(movimento.data);
    const valores = document.createElement("div");
    valores.className = "valores-historico-cofrinho";
    const valor = document.createElement("strong");
    valor.className =
      movimento.tipo === "retirada" ? "valor-retirada-cofrinho" : "";
    valor.innerText =
      `${movimento.tipo === "retirada" ? "− " : "+ "}${formatarMoeda(movimento.valor)}`;
    const saldoApos = document.createElement("span");
    saldoApos.innerText = `Saldo ${formatarMoeda(movimento.saldoApos)}`;
    informacoes.appendChild(tipo);
    informacoes.appendChild(data);
    valores.appendChild(valor);
    valores.appendChild(saldoApos);
    item.appendChild(informacoes);
    item.appendChild(valores);
    listaHistoricoCofrinhoEl.appendChild(item);
  });
}

function atualizarCofrinho() {
  const objetivo = Number(meta.objetivo);
  const guardado = Number(meta.guardado);
  const temMeta = Number.isFinite(objetivo) && objetivo > 0;
  const formCriarMetaEl = document.getElementById("form-criar-meta");
  const acoesCofrinhoEl = document.getElementById("acoes-cofrinho");
  const metaStatusEl = document.getElementById("meta-status");
  const nomeEl = document.getElementById("meta-nome");
  const textoEl = document.getElementById("meta-texto");
  const faltaEl = document.getElementById("meta-falta");
  const barraEl = document.getElementById("barra-meta");
  const barraFundoEl = barraEl.parentElement;

  formCriarMetaEl.hidden = temMeta;
  resumoMetaCofrinhoEl.hidden = !temMeta;
  acoesCofrinhoEl.hidden = !temMeta;
  if (!temMeta) {
    detalheMetaCofrinhoEl.hidden = true;
    resumoMetaCofrinhoEl.setAttribute("aria-expanded", "false");
    barraEl.style.width = "0%";
    return;
  }

  const percentual = Math.min(100, Math.round((guardado / objetivo) * 100));
  const restante = Math.max(0, objetivo - guardado);
  nomeEl.innerText = meta.nome || "Minha meta";
  textoEl.innerText =
    `${formatarMoeda(guardado)} de ${formatarMoeda(objetivo)} · ${percentual}%`;
  faltaEl.innerText = `Faltam ${formatarMoeda(restante)}`;
  barraEl.style.width = `${percentual}%`;
  barraEl.style.setProperty("--progresso-meta", `${percentual}%`);
  barraFundoEl.setAttribute("aria-valuemin", "0");
  barraFundoEl.setAttribute("aria-valuemax", "100");
  barraFundoEl.setAttribute("aria-valuenow", String(percentual));
  barraFundoEl.setAttribute(
    "aria-valuetext",
    `${percentual}% da meta concluída`,
  );
  metaStatusEl.hidden = guardado < objetivo;
  resumoMetaCofrinhoEl.setAttribute(
    "aria-label",
    `Abrir detalhes da meta ${meta.nome || "Minha meta"}`,
  );
  const valorDigitado = parseValorCofrinho(campoValorCofrinho.value);
  document.getElementById("texto-btn-guardar").innerText =
    Number.isFinite(valorDigitado) && valorDigitado > 0
      ? `Guardar ${formatarMoeda(valorDigitado)}`
      : "Guardar";
  if (!detalheMetaCofrinhoEl.hidden) atualizarDetalheMeta();
}

function registrarDiaGuardado() {
  const hoje = new Date().toDateString();
  const ontem = new Date(Date.now() - 86400000).toDateString();
  if (ultimaDataGuardou === hoje) return;
  streak = ultimaDataGuardou === ontem ? streak + 1 : 1;
  ultimaDataGuardou = hoje;
  localStorage.setItem("streak", String(streak));
  localStorage.setItem("ultima-data-guardou", hoje);
  atualizarStreak();
}

function movimentarCofrinho(tipo, valor) {
  const diferenca = tipo === "deposito" ? valor : -valor;
  meta.guardado = Math.round((meta.guardado + diferenca) * 100) / 100;
  meta.historico.push({
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    tipo,
    valor,
    data: dataLocalHoje(),
    registradoEm: new Date().toISOString(),
    saldoApos: meta.guardado,
  });
  salvarMeta();
  atualizarCofrinho();
}

function guardarNoCofrinho() {
  const valor = parseValorCofrinho(campoValorCofrinho.value);
  if (!meta.objetivo) {
    mostrarMensagemCofrinho("Crie uma meta antes de guardar.", true);
    return;
  }
  if (!Number.isFinite(valor) || valor <= 0) {
    mostrarMensagemCofrinho("Digite um valor maior que zero.", true);
    return;
  }

  movimentarCofrinho("deposito", valor);
  registrarDiaGuardado();
  mostrarMensagemCofrinho(`${formatarMoeda(valor)} guardados com sucesso.`);
  campoValorCofrinho.value = "";
  document.getElementById("texto-btn-guardar").innerText = "Guardar";
  atualizarSimulacaoCofrinho();
  tocarMoeda();
}

function retirarDoCofrinho() {
  const valor = parseValorCofrinho(campoValorCofrinho.value);
  if (!Number.isFinite(valor) || valor <= 0) {
    mostrarMensagemCofrinho("Digite um valor maior que zero.", true);
    return;
  }
  if (valor > meta.guardado) {
    mostrarMensagemCofrinho(
      "O valor da retirada não pode ser maior que o saldo guardado.",
      true,
    );
    return;
  }
  if (!confirm(`Retirar ${formatarMoeda(valor)} do cofrinho?`)) return;

  movimentarCofrinho("retirada", valor);
  mostrarMensagemCofrinho(`${formatarMoeda(valor)} retirados do cofrinho.`);
  campoValorCofrinho.value = "";
  document.getElementById("texto-btn-guardar").innerText = "Guardar";
  atualizarSimulacaoCofrinho();
}

document.getElementById("btn-criar-meta").addEventListener("click", () => {
  const nome = document.getElementById("nome-meta").value.trim();
  const objetivo = Number(document.getElementById("valor-meta").value);
  if (!nome || !Number.isFinite(objetivo) || objetivo <= 0) {
    tocarErro();
    alert("Preencha o nome e um valor da meta maior que zero!");
    return;
  }
  meta = {
    ...meta,
    nome,
    objetivo,
    guardado: Number.isFinite(Number(meta.guardado))
      ? Number(meta.guardado)
      : 0,
    historico: Array.isArray(meta.historico) ? meta.historico : [],
  };
  salvarMeta();
  atualizarCofrinho();
  tocarMoeda();
  document.getElementById("nome-meta").value = "";
  document.getElementById("valor-meta").value = "";
});

document.getElementById("btn-guardar").addEventListener("click", guardarNoCofrinho);
document.getElementById("btn-retirar").addEventListener("click", retirarDoCofrinho);
campoValorCofrinho.addEventListener("input", () => {
  mostrarMensagemCofrinho("");
  const valor = parseValorCofrinho(campoValorCofrinho.value);
  document.getElementById("texto-btn-guardar").innerText =
    Number.isFinite(valor) && valor > 0
      ? `Guardar ${formatarMoeda(valor)}`
      : "Guardar";
  atualizarSimulacaoCofrinho();
});
document.querySelectorAll("[data-valor-cofrinho]").forEach((botao) => {
  botao.addEventListener("click", () => {
    campoValorCofrinho.value = botao.dataset.valorCofrinho;
    campoValorCofrinho.dispatchEvent(new Event("input", { bubbles: true }));
  });
});

function fecharDetalheMeta() {
  detalheMetaCofrinhoEl.hidden = true;
  resumoMetaCofrinhoEl.setAttribute("aria-expanded", "false");
  document.getElementById("acoes-meta-detalhe").hidden = false;
  document.getElementById("form-editar-meta").hidden = true;
  mensagemEditarMetaEl.hidden = true;
}

function alternarDetalheMeta() {
  if (!meta.objetivo) return;
  if (!detalheMetaCofrinhoEl.hidden) {
    fecharDetalheMeta();
    return;
  }
  atualizarDetalheMeta();
  detalheMetaCofrinhoEl.hidden = false;
  resumoMetaCofrinhoEl.setAttribute("aria-expanded", "true");
  requestAnimationFrame(() =>
    detalheMetaCofrinhoEl.scrollIntoView({
      behavior: movimentoReduzido.matches ? "auto" : "smooth",
      block: "nearest",
    }),
  );
}

resumoMetaCofrinhoEl.addEventListener("click", alternarDetalheMeta);
resumoMetaCofrinhoEl.addEventListener("keydown", (evento) => {
  if (evento.key === "Enter" || evento.key === " ") {
    evento.preventDefault();
    alternarDetalheMeta();
  }
});
document
  .getElementById("btn-fechar-detalhe-meta")
  .addEventListener("click", fecharDetalheMeta);
document.getElementById("btn-editar-meta").addEventListener("click", () => {
  document.getElementById("editar-nome-meta").value = meta.nome;
  document.getElementById("editar-valor-meta").value = String(meta.objetivo);
  mensagemEditarMetaEl.hidden = true;
  document.getElementById("acoes-meta-detalhe").hidden = true;
  document.getElementById("form-editar-meta").hidden = false;
});
document
  .getElementById("btn-cancelar-editar-meta")
  .addEventListener("click", () => {
    document.getElementById("form-editar-meta").hidden = true;
    document.getElementById("acoes-meta-detalhe").hidden = false;
    mensagemEditarMetaEl.hidden = true;
  });
document
  .getElementById("btn-salvar-editar-meta")
  .addEventListener("click", () => {
    const nome = document.getElementById("editar-nome-meta").value.trim();
    const objetivo = Number(
      document.getElementById("editar-valor-meta").value,
    );
    if (!nome || !Number.isFinite(objetivo) || objetivo <= 0) {
      mensagemEditarMetaEl.innerText =
        "Informe um nome e um objetivo maior que zero.";
      mensagemEditarMetaEl.classList.add("erro");
      mensagemEditarMetaEl.hidden = false;
      return;
    }
    meta.nome = nome;
    meta.objetivo = objetivo;
    salvarMeta();
    document.getElementById("form-editar-meta").hidden = true;
    document.getElementById("acoes-meta-detalhe").hidden = false;
    mensagemEditarMetaEl.hidden = true;
    atualizarCofrinho();
  });
document.getElementById("btn-excluir-meta").addEventListener("click", () => {
  const confirmar = confirm(
    `Excluir a meta "${meta.nome}" e apagar o saldo guardado e o histórico?`,
  );
  if (!confirmar) return;
  meta = { nome: "", objetivo: 0, guardado: 0, historico: [] };
  salvarMeta();
  campoValorCofrinho.value = "";
  mostrarMensagemCofrinho("");
  fecharDetalheMeta();
  atualizarCofrinho();
});

function atualizarRanking() {
  let rankingEl = document.getElementById("ranking");
  let semRankingEl = document.getElementById("sem-ranking");
  let saidas = getTransacoesDoPeriodo()
    .filter(
      (t) => t.tipo === "saida" && Number.isFinite(t.valor) && t.valor > 0,
    )
    .sort((a, b) => b.valor - a.valor)
    .slice(0, 3);
  rankingEl.innerHTML = "";
  if (saidas.length === 0) {
    semRankingEl.style.display = "block";
    rankingEl.style.display = "none";
    return;
  }
  semRankingEl.style.display = "none";
  rankingEl.style.display = "block";
  saidas.forEach((t, i) => {
    let li = document.createElement("li");
    const posicao = document.createElement("span");
    posicao.className = "ranking-posicao";
    posicao.innerText = String(i + 1);
    const descricao = document.createElement("span");
    descricao.className = "ranking-descricao";
    descricao.textContent = `${t.descricao} - ${t.categoria || "Outros"}`;
    const valor = document.createElement("strong");
    valor.textContent = formatarMoeda(t.valor);
    li.appendChild(posicao);
    li.appendChild(descricao);
    li.appendChild(valor);
    rankingEl.appendChild(li);
  });
}

function tipoConta(conta) {
  return ["parcelada", "fixa"].includes(conta.tipo) ? conta.tipo : "unica";
}

function mesInicioConta(conta) {
  if (/^\d{4}-(0[1-9]|1[0-2])$/.test(conta.mesInicio || ""))
    return conta.mesInicio;
  const agora = new Date();
  return `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, "0")}`;
}

function diferencaMeses(inicio, fim) {
  const [anoInicio, mesInicio] = inicio.split("-").map(Number);
  const [anoFim, mesFim] = fim.split("-").map(Number);
  return (anoFim - anoInicio) * 12 + mesFim - mesInicio;
}

function diaDoMes(chaveMes, dia) {
  const [ano, mes] = chaveMes.split("-").map(Number);
  const ultimoDia = new Date(ano, mes, 0).getDate();
  return Math.min(Math.max(Number(dia) || 1, 1), ultimoDia);
}

function obterOcorrenciaConta(conta, mes) {
  const tipo = tipoConta(conta);
  const inicio = mesInicioConta(conta);
  const numeroMes = diferencaMeses(inicio, mes);
  const quantidade = Number(conta.quantidade);
  if (numeroMes < 0 || (tipo === "unica" && numeroMes !== 0)) return null;
  if (
    tipo === "parcelada" &&
    (!Number.isInteger(quantidade) || quantidade < 1 || numeroMes >= quantidade)
  )
    return null;
  if (
    tipo === "fixa" &&
    conta.semFim !== true &&
    (!Number.isInteger(quantidade) || quantidade < 1 || numeroMes >= quantidade)
  )
    return null;

  const excecoes = conta.excluidasMeses;
  if (Array.isArray(excecoes) && excecoes.includes(mes)) return null;
  const ajustes = conta.ajustesMeses?.[mes] || {};
  const pagamentos = Array.isArray(conta.pagamentos) ? conta.pagamentos : [];
  const pagamento = conta.pagamentosDetalhes?.[mes] || null;
  const dia = diaDoMes(mes, ajustes.dia ?? conta.dia);
  const tipoRotulo =
    tipo === "parcelada"
      ? "Parcelada"
      : tipo === "fixa"
        ? conta.semFim === true
          ? "Fixa sem fim"
          : "Fixa com prazo"
        : "Única";

  return {
    conta,
    mes,
    tipo,
    descricao: ajustes.descricao ?? conta.descricao,
    valor: Number.isFinite(Number(ajustes.valor))
      ? Number(ajustes.valor)
      : Number(conta.valor),
    categoria: ajustes.categoria ?? conta.categoria ?? "Contas da casa",
    dia,
    vencimento: `${mes}-${String(dia).padStart(2, "0")}`,
    numero: numeroMes + 1,
    quantidade: tipo === "parcelada" || (tipo === "fixa" && conta.semFim !== true)
      ? quantidade
      : null,
    tipoRotulo,
    paga: pagamentos.includes(mes) || Boolean(pagamento),
    dataPaga: pagamento?.data || "",
    transacaoId: pagamento?.transacaoId || "",
  };
}

function statusOcorrencia(ocorrencia) {
  if (ocorrencia.paga) return "Paga";
  const [ano, mes, dia] = ocorrencia.vencimento.split("-").map(Number);
  const vencimento = Date.UTC(ano, mes - 1, dia);
  const agora = new Date();
  const hojeUTC = Date.UTC(agora.getFullYear(), agora.getMonth(), agora.getDate());
  const dias = Math.round((vencimento - hojeUTC) / 86400000);
  if (dias < 0) return "Atrasada";
  if (dias === 0) return "Vence hoje";
  if (dias === 1) return "Vence amanhã";
  return `Vence em ${dias} dias`;
}

function obterTransacaoVinculada(id, mes, transacaoId) {
  return transacoes.find(
    (transacao) =>
      (transacaoId && transacao.id === transacaoId) ||
      (transacao.vinculoConta?.id === id &&
        transacao.vinculoConta?.mes === mes),
  );
}

function renderizarDetalheConta() {
  const conta = contasFixas.find((item) => item.id === contaSelecionadaId);
  const ocorrencia = conta
    ? obterOcorrenciaConta(conta, contaSelecionadaMes)
    : null;
  if (!ocorrencia) {
    fecharDetalheConta();
    return;
  }

  detalheContaMesEl.hidden = false;
  document.getElementById("detalhe-conta-nome").innerText =
    ocorrencia.descricao;
  document.getElementById("detalhe-conta-valor").innerText =
    `Valor: ${formatarMoeda(ocorrencia.valor)}`;
  document.getElementById("detalhe-conta-categoria").innerText =
    `Categoria: ${ocorrencia.categoria}`;
  document.getElementById("detalhe-conta-vencimento").innerText =
    `Vencimento: ${formatarData(ocorrencia.vencimento)} (${nomeMesPorChave(ocorrencia.mes)})`;
  document.getElementById("detalhe-conta-status").innerText =
    `Status: ${statusOcorrencia(ocorrencia)}`;
  document.getElementById("detalhe-conta-tipo").innerText =
    `Tipo: ${ocorrencia.tipoRotulo}`;
  document.getElementById("detalhe-conta-parcela").innerText =
    ocorrencia.tipo === "parcelada"
      ? `Parcela ${ocorrencia.numero} de ${ocorrencia.quantidade}`
      : ocorrencia.tipo === "fixa" && ocorrencia.quantidade
        ? `Mês ${ocorrencia.numero} de ${ocorrencia.quantidade}`
        : ocorrencia.tipo === "fixa"
          ? `Mês ${ocorrencia.numero}`
          : "Conta do mês";
  const pagaEm = document.getElementById("detalhe-conta-paga-em");
  pagaEm.hidden = !ocorrencia.paga || !ocorrencia.dataPaga;
  pagaEm.innerText = ocorrencia.dataPaga
    ? `Paga em: ${formatarData(ocorrencia.dataPaga)}`
    : "";
  const linked = obterTransacaoVinculada(
    conta.id,
    ocorrencia.mes,
    ocorrencia.transacaoId,
  );
  document.getElementById("opcao-lancar-saida").hidden = ocorrencia.paga;
  document.getElementById("campo-forma-pagamento-conta").hidden =
    ocorrencia.paga;
  document.getElementById("opcao-remover-saida").hidden =
    !ocorrencia.paga || !linked;
  document.getElementById("btn-pagar-conta").innerText = ocorrencia.paga
    ? "Marcar pendente"
    : "Marcar paga";
  document.getElementById("btn-excluir-serie-conta").hidden =
    ocorrencia.tipo === "unica";

  const checkboxRemover = document.getElementById("remover-saida-conta");
  checkboxRemover.checked = Boolean(linked);
  document.getElementById("dados-detalhe-conta").hidden =
    !document.getElementById("edicao-detalhe-conta").hidden;
}

function abrirDetalheConta(id, mes) {
  contaSelecionadaId = id;
  contaSelecionadaMes = mes;
  document.getElementById("edicao-detalhe-conta").hidden = true;
  document.getElementById("dados-detalhe-conta").hidden = false;
  renderizarDetalheConta();
}

function fecharDetalheConta() {
  contaSelecionadaId = null;
  contaSelecionadaMes = null;
  detalheContaMesEl.hidden = true;
  document.getElementById("edicao-detalhe-conta").hidden = true;
  document.getElementById("dados-detalhe-conta").hidden = false;
}

function atualizarContasFixas() {
  listaContasFixasEl.innerHTML = "";
  const ocorrencias = mostrarTodosOsMeses
    ? []
    : contasFixas
        .map((conta) => obterOcorrenciaConta(conta, mesSelecionado))
        .filter(Boolean);
  const pendentes = ocorrencias.filter((ocorrencia) => !ocorrencia.paga);
  const pagos = ocorrencias.filter((ocorrencia) => ocorrencia.paga);
  const totalPendente = pendentes.reduce(
    (soma, ocorrencia) => soma + ocorrencia.valor,
    0,
  );
  const totalPago = pagos.reduce(
    (soma, ocorrencia) => soma + ocorrencia.valor,
    0,
  );
  resumoContasMesEl.innerText = mostrarTodosOsMeses
    ? "Selecione um mês para ver as contas."
    : `Pendente ${formatarMoeda(totalPendente)} em ${pendentes.length} ${pendentes.length === 1 ? "conta" : "contas"}${pagos.length ? ` · Pago ${formatarMoeda(totalPago)}` : ""}`;
  semContasFixasEl.hidden = ocorrencias.length > 0 || mostrarTodosOsMeses;
  semContasFixasEl.innerText = mostrarTodosOsMeses
    ? "Contas do mês ficam ocultas ao ver todos os meses."
    : "Nenhuma conta neste mês.";

  ocorrencias
    .sort(
      (a, b) =>
        Number(a.paga) - Number(b.paga) ||
        a.vencimento.localeCompare(b.vencimento) ||
        a.descricao.localeCompare(b.descricao, "pt-BR"),
    )
    .forEach((ocorrencia) => {
      const item = document.createElement("li");
      item.className = `conta-fixa-item${ocorrencia.paga ? " conta-paga" : ""}`;
      const abrir = document.createElement("button");
      abrir.type = "button";
      abrir.className = "conta-fixa-resumo";
      const topo = document.createElement("span");
      topo.className = "conta-fixa-topo";
      const nome = document.createElement("strong");
      nome.innerText = ocorrencia.descricao;
      const status = document.createElement("span");
      status.className = `conta-fixa-status ${ocorrencia.paga ? "paga" : "pendente"}`;
      status.innerText = statusOcorrencia(ocorrencia);
      topo.append(nome, status);
      const info = document.createElement("span");
      info.className = "conta-fixa-info";
      info.innerText =
        `${ocorrencia.categoria} · vence ${formatarData(ocorrencia.vencimento)} · ${formatarMoeda(ocorrencia.valor)}`;
      const recorrencia = document.createElement("span");
      recorrencia.className = "conta-fixa-recorrencia";
      recorrencia.innerText =
        ocorrencia.tipo === "parcelada"
          ? `Parcela ${ocorrencia.numero} de ${ocorrencia.quantidade}`
          : ocorrencia.tipo === "fixa" && ocorrencia.quantidade
            ? `Mês ${ocorrencia.numero} de ${ocorrencia.quantidade}`
            : ocorrencia.tipo === "fixa"
              ? `Mês ${ocorrencia.numero}`
              : "";
      abrir.append(topo, info, recorrencia);
      abrir.addEventListener("click", () =>
        abrirDetalheConta(ocorrencia.conta.id, ocorrencia.mes),
      );
      item.appendChild(abrir);
      listaContasFixasEl.appendChild(item);
    });

  if (contaSelecionadaId && contaSelecionadaMes === mesSelecionado)
    renderizarDetalheConta();
}

function salvarPagamentoConta(ocorrencia, transacaoId, data) {
  const conta = ocorrencia.conta;
  if (!conta.pagamentosDetalhes || typeof conta.pagamentosDetalhes !== "object")
    conta.pagamentosDetalhes = {};
  conta.pagamentosDetalhes[ocorrencia.mes] = {
    data,
    transacaoId: transacaoId || "",
  };
  const pagamentos = Array.isArray(conta.pagamentos) ? conta.pagamentos : [];
  if (!pagamentos.includes(ocorrencia.mes))
    conta.pagamentos = [...pagamentos, ocorrencia.mes];
}

function marcarContaPaga() {
  const conta = contasFixas.find((item) => item.id === contaSelecionadaId);
  const ocorrencia = conta
    ? obterOcorrenciaConta(conta, contaSelecionadaMes)
    : null;
  if (!ocorrencia) return;
  const pagamentos =
    conta.pagamentosDetalhes && typeof conta.pagamentosDetalhes === "object"
      ? conta.pagamentosDetalhes
      : {};

  if (ocorrencia.paga) {
    const linked = obterTransacaoVinculada(
      conta.id,
      ocorrencia.mes,
      ocorrencia.transacaoId,
    );
    if (
      linked &&
      document.getElementById("remover-saida-conta").checked
    ) {
      transacoes = transacoes.filter((transacao) => transacao !== linked);
      salvar();
    } else if (linked) {
      delete linked.vinculoConta;
      salvar();
    }
    delete pagamentos[ocorrencia.mes];
    conta.pagamentosDetalhes = pagamentos;
    conta.pagamentos = (conta.pagamentos || []).filter(
      (mes) => mes !== ocorrencia.mes,
    );
  } else {
    const dataPaga = dataLocalHoje();
    const registrarSaida = document.getElementById("lancar-saida-conta").checked;
    let transacao = obterTransacaoVinculada(conta.id, ocorrencia.mes, "");
    if (registrarSaida && !transacao) {
      transacao = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        descricao: ocorrencia.descricao,
        valor: ocorrencia.valor,
        tipo: "saida",
        data: dataPaga,
        categoria: ocorrencia.categoria,
        formaPagamento: document.getElementById("forma-pagamento-conta").value,
        vinculoConta: { id: conta.id, mes: ocorrencia.mes },
      };
      transacoes.push(transacao);
      salvar();
    }
    salvarPagamentoConta(
      ocorrencia,
      transacao ? transacao.id : "",
      dataPaga,
    );
  }
  salvarContasFixas();
  atualizarTela();
}

function removerTransacoesDaConta(conta, ocorrencia) {
  const pagamento = conta.pagamentosDetalhes?.[ocorrencia.mes];
  const transacaoId = pagamento?.transacaoId || "";
  transacoes = transacoes.filter(
    (transacao) =>
      transacao.id !== transacaoId &&
      !(
        transacao.vinculoConta?.id === conta.id &&
        transacao.vinculoConta?.mes === ocorrencia.mes
      ),
  );
  salvar();
}

function excluirOcorrenciaConta() {
  const conta = contasFixas.find((item) => item.id === contaSelecionadaId);
  const ocorrencia = conta
    ? obterOcorrenciaConta(conta, contaSelecionadaMes)
    : null;
  if (!conta || !ocorrencia) return;
  if (
    !confirm(
      `Excluir "${ocorrencia.descricao}" deste mês? A saída ligada também será removida.`,
    )
  )
    return;
  removerTransacoesDaConta(conta, ocorrencia);
  if (!Array.isArray(conta.excluidasMeses)) conta.excluidasMeses = [];
  conta.excluidasMeses.push(ocorrencia.mes);
  fecharDetalheConta();
  salvarContasFixas();
  atualizarTela();
}

function excluirSerieConta() {
  const conta = contasFixas.find((item) => item.id === contaSelecionadaId);
  if (!conta || tipoConta(conta) === "unica") return;
  if (
    !confirm(
      `Excluir a série "${conta.descricao}" e as saídas vinculadas a ela?`,
    )
  )
    return;
  const idsVinculados = new Set(
    Object.values(conta.pagamentosDetalhes || {})
      .map((pagamento) => pagamento?.transacaoId)
      .filter(Boolean),
  );
  transacoes = transacoes.filter(
    (transacao) =>
      !idsVinculados.has(transacao.id) &&
      transacao.vinculoConta?.id !== conta.id,
  );
  contasFixas = contasFixas.filter((item) => item.id !== conta.id);
  fecharDetalheConta();
  salvar();
  salvarContasFixas();
  atualizarTela();
}

function atualizarOpcoesTipoConta() {
  const tipo = tipoContaFixaEl.value;
  const fixa = tipo === "fixa";
  const parcelas = tipo === "parcelada";
  document.getElementById("opcoes-duracao-fixa").hidden = !fixa;
  const quantidadeVisivel =
    parcelas || (fixa && duracaoFixaEl.value === "prazo");
  document.getElementById("quantidade-parcelas").hidden = !quantidadeVisivel;
  document.getElementById("rotulo-quantidade-conta").innerText = parcelas
    ? "Número de parcelas"
    : "Quantidade de meses";
  quantidadeContaEl.required = quantidadeVisivel;
}

function abrirFormularioConta() {
  fecharDetalheConta();
  erroFormContaEl.hidden = true;
  mensagemFormContaEl.hidden = true;
  formContaMesEl.hidden = false;
  descricaoContaFixaEl.focus();
}

function fecharFormularioConta() {
  formContaMesEl.hidden = true;
  erroFormContaEl.hidden = true;
  descricaoContaFixaEl.value = "";
  valorContaFixaEl.value = "";
  diaContaFixaEl.value = "";
  quantidadeContaEl.value = "";
  tipoContaFixaEl.value = "unica";
  duracaoFixaEl.value = "sem-fim";
  atualizarOpcoesTipoConta();
}

function cadastrarConta() {
  const descricao = descricaoContaFixaEl.value.trim();
  const valor = Number(valorContaFixaEl.value);
  const dia = Number(diaContaFixaEl.value);
  const tipo = tipoContaFixaEl.value;
  const quantidade = Number(quantidadeContaEl.value);
  const precisaQuantidade =
    tipo === "parcelada" ||
    (tipo === "fixa" && duracaoFixaEl.value === "prazo");
  if (
    !descricao ||
    !Number.isFinite(valor) ||
    valor <= 0 ||
    !Number.isInteger(dia) ||
    dia < 1 ||
    dia > 31 ||
    (precisaQuantidade &&
      (!Number.isInteger(quantidade) || quantidade < 1))
  ) {
    erroFormContaEl.innerText =
      "Informe nome, valor, dia entre 1 e 31 e uma quantidade válida quando houver prazo.";
    erroFormContaEl.hidden = false;
    return;
  }

  const conta = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    descricao,
    valor,
    dia,
    categoria: categoriaContaFixaEl.value,
    tipo,
    mesInicio: mesSelecionado,
    pagamentos: [],
  };
  if (tipo === "parcelada") conta.quantidade = quantidade;
  if (tipo === "fixa") {
    conta.semFim = duracaoFixaEl.value === "sem-fim";
    if (!conta.semFim) conta.quantidade = quantidade;
  }
  contasFixas.push(conta);
  salvarContasFixas();
  fecharFormularioConta();
  atualizarTela();
}

function prepararEdicaoConta() {
  const conta = contasFixas.find((item) => item.id === contaSelecionadaId);
  const ocorrencia = conta
    ? obterOcorrenciaConta(conta, contaSelecionadaMes)
    : null;
  if (!conta || !ocorrencia) return;
  document.getElementById("editar-nome-conta").value = ocorrencia.descricao;
  document.getElementById("editar-valor-conta").value = ocorrencia.valor;
  document.getElementById("editar-dia-conta").value = ocorrencia.dia;
  const categoria = document.getElementById("editar-categoria-conta");
  if (
    !Array.from(categoria.options).some(
      (opcao) => opcao.value === ocorrencia.categoria,
    )
  ) {
    const opcao = document.createElement("option");
    opcao.value = ocorrencia.categoria;
    opcao.textContent = ocorrencia.categoria;
    categoria.appendChild(opcao);
  }
  categoria.value = ocorrencia.categoria;
  document.getElementById("escopo-edicao-conta").value = "mes";
  atualizarEscopoEdicaoConta();
  document.getElementById("dados-detalhe-conta").hidden = true;
  document.getElementById("edicao-detalhe-conta").hidden = false;
}

function atualizarEscopoEdicaoConta() {
  const conta = contasFixas.find((item) => item.id === contaSelecionadaId);
  const ocorrencia = conta
    ? obterOcorrenciaConta(conta, contaSelecionadaMes)
    : null;
  if (!ocorrencia) return;
  const nomeMudou =
    document.getElementById("editar-nome-conta").value.trim() !==
    ocorrencia.descricao;
  const categoriaMudou =
    document.getElementById("editar-categoria-conta").value !==
    ocorrencia.categoria;
  const diaMudou =
    Number(document.getElementById("editar-dia-conta").value) !==
    ocorrencia.dia;
  const precisaEscopo =
    ocorrencia.tipo !== "unica" && (nomeMudou || categoriaMudou || diaMudou);
  document.getElementById("escopo-edicao-conta-label").hidden =
    !precisaEscopo;
  document.getElementById("escopo-edicao-conta").hidden = !precisaEscopo;
}

function salvarEdicaoConta() {
  const conta = contasFixas.find((item) => item.id === contaSelecionadaId);
  const ocorrencia = conta
    ? obterOcorrenciaConta(conta, contaSelecionadaMes)
    : null;
  if (!conta || !ocorrencia) return;

  const descricao = document
    .getElementById("editar-nome-conta")
    .value.trim();
  const valor = Number(document.getElementById("editar-valor-conta").value);
  const dia = Number(document.getElementById("editar-dia-conta").value);
  const categoria = document.getElementById("editar-categoria-conta").value;
  if (
    !descricao ||
    !Number.isFinite(valor) ||
    valor <= 0 ||
    !Number.isInteger(dia) ||
    dia < 1 ||
    dia > 31
  ) {
    mensagemFormContaEl.innerText =
      "Informe nome, valor maior que zero e dia de vencimento entre 1 e 31.";
    mensagemFormContaEl.hidden = false;
    return;
  }

  const alteracoes = {
    descricao: descricao !== ocorrencia.descricao,
    categoria: categoria !== ocorrencia.categoria,
    dia: dia !== ocorrencia.dia,
    valor: valor !== ocorrencia.valor,
  };
  const escopo = document.getElementById("escopo-edicao-conta").value;
  const ajustes = { ...(conta.ajustesMeses?.[ocorrencia.mes] || {}) };
  if (alteracoes.valor) ajustes.valor = valor;

  if (escopo === "serie" && ocorrencia.tipo !== "unica") {
    for (const propriedade of ["descricao", "categoria", "dia"]) {
      if (!alteracoes[propriedade]) continue;
      conta[propriedade] =
        propriedade === "descricao"
          ? descricao
          : propriedade === "categoria"
            ? categoria
            : dia;
      Object.values(conta.ajustesMeses || {}).forEach((ajuste) => {
        delete ajuste[propriedade];
      });
      delete ajustes[propriedade];
    }
  } else {
    for (const propriedade of ["descricao", "categoria", "dia"]) {
      if (!alteracoes[propriedade]) continue;
      ajustes[propriedade] =
        propriedade === "descricao"
          ? descricao
          : propriedade === "categoria"
            ? categoria
            : dia;
    }
  }
  if (Object.keys(ajustes).length) {
    if (!conta.ajustesMeses) conta.ajustesMeses = {};
    conta.ajustesMeses[ocorrencia.mes] = ajustes;
  }

  const mesesAtualizados =
    escopo === "serie" && ocorrencia.tipo !== "unica"
      ? Object.keys(conta.pagamentosDetalhes || {})
      : [ocorrencia.mes];
  mesesAtualizados.forEach((mes) => {
    const registro = conta.pagamentosDetalhes?.[mes];
    if (!registro?.transacaoId) return;
    const transacao = transacoes.find(
      (item) => item.id === registro.transacaoId,
    );
    if (!transacao) return;
    const dadosMes = obterOcorrenciaConta(conta, mes);
    if (!dadosMes) return;
    transacao.descricao = dadosMes.descricao;
    transacao.categoria = dadosMes.categoria;
    if (mes === ocorrencia.mes && alteracoes.valor)
      transacao.valor = dadosMes.valor;
  });
  salvarContasFixas();
  salvar();
  mensagemFormContaEl.hidden = true;
  document.getElementById("edicao-detalhe-conta").hidden = true;
  document.getElementById("dados-detalhe-conta").hidden = false;
  atualizarTela();
}

function formatarData(d) {
  if (!d) return "";
  const [a, m, di] = d.split("-");
  return `${di}/${m}/${a}`;
}
function formatarMoeda(valor) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(valor);
}

function svgIcone(nome) {
  const icones = {
    olho: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>',
    olhoCortado:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 6.2A11.8 11.8 0 0 1 12 6c6.5 0 10 6 10 6a16 16 0 0 1-2.1 2.8"/><path d="M6.2 6.2C3.5 8.2 2 12 2 12s3.5 6 10 6a10 10 0 0 0 3.2-.5"/></svg>',
    lua: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z"/></svg>',
    sol: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/></svg>',
    editar:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/></svg>',
    lixeira:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V3h8v3"/><path d="M19 6l-1 15H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>',
    mais: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></svg>',
  };
  return icones[nome] || "";
}

function chaveMesDaData(data) {
  return typeof data === "string" && /^\d{4}-\d{2}/.test(data)
    ? data.slice(0, 7)
    : "";
}

function getTransacoesDoPeriodo(lista = transacoes) {
  if (mostrarTodosOsMeses) return lista;
  return lista.filter(
    (transacao) => chaveMesDaData(transacao.data) === mesSelecionado,
  );
}

function nomeMesPorChave(chave) {
  const [ano, mes] = chave.split("-").map(Number);
  if (!ano || !mes || mes < 1 || mes > 12) return "Todos os meses";
  return `${MESES_PT[mes - 1]} de ${ano}`;
}

function atualizarSeletorMes() {
  const nomeEl = document.getElementById("nome-mes-selecionado");
  const nomeGraficoEl = document.getElementById("nome-mes-grafico");
  const nomeExtratoEl = document.getElementById("nome-mes-extrato");
  const btnAnterior = document.getElementById("btn-mes-anterior");
  const btnProximo = document.getElementById("btn-proximo-mes");
  const btnAnteriorExtrato = document.getElementById(
    "btn-mes-anterior-extrato",
  );
  const btnProximoExtrato = document.getElementById(
    "btn-proximo-mes-extrato",
  );
  const btnTodos = document.getElementById("btn-todos-meses");
  const btnAtual = document.getElementById("btn-mes-atual");
  if (mostrarTodosOsMeses) {
    nomeEl.innerText = "Todos os meses";
    if (nomeGraficoEl) nomeGraficoEl.innerText = "Todos os meses";
    if (nomeExtratoEl) nomeExtratoEl.innerText = "Todos os meses";
  } else {
    nomeEl.innerText = nomeMesPorChave(mesSelecionado);
    if (nomeGraficoEl)
      nomeGraficoEl.innerText = nomeMesPorChave(mesSelecionado);
    if (nomeExtratoEl)
      nomeExtratoEl.innerText = nomeMesPorChave(mesSelecionado);
  }
  btnAnterior.disabled = mostrarTodosOsMeses;
  btnProximo.disabled = mostrarTodosOsMeses;
  if (btnAnteriorExtrato) btnAnteriorExtrato.disabled = mostrarTodosOsMeses;
  if (btnProximoExtrato) btnProximoExtrato.disabled = mostrarTodosOsMeses;
  btnTodos.classList.toggle("ativa", mostrarTodosOsMeses);
  btnAtual.classList.toggle("ativa", !mostrarTodosOsMeses);
}

function mudarMes(delta) {
  if (mostrarTodosOsMeses) mostrarTodosOsMeses = false;
  const [ano, mes] = mesSelecionado.split("-").map(Number);
  const novaData = new Date(ano, mes - 1 + delta, 1);
  mesSelecionado = `${novaData.getFullYear()}-${String(novaData.getMonth() + 1).padStart(2, "0")}`;
  fecharDetalheConta();
  fecharDetalheCategoriaGrafico();
  atualizarTela();
  animarGraficosSeVisivel();
}

function mostrarMesAtual() {
  const agora = new Date();
  mesSelecionado = `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, "0")}`;
  mostrarTodosOsMeses = false;
  fecharDetalheConta();
  fecharDetalheCategoriaGrafico();
  atualizarTela();
  animarGraficosSeVisivel();
}

function mostrarTodosMeses() {
  mostrarTodosOsMeses = true;
  fecharDetalheConta();
  fecharDetalheCategoriaGrafico();
  atualizarTela();
  animarGraficosSeVisivel();
}

function atualizarHistoricoMeses() {
  const listaEl = document.getElementById("lista-historico-meses");
  const semHistoricoEl = document.getElementById("sem-historico-meses");
  const meses = [
    ...new Set(
      transacoes
        .map((transacao) => chaveMesDaData(transacao.data))
        .filter(Boolean),
    ),
  ].sort((a, b) => b.localeCompare(a));
  listaEl.innerHTML = "";
  semHistoricoEl.style.display = meses.length ? "none" : "block";

  meses.forEach((chave) => {
    const transacoesMes = transacoes.filter(
      (transacao) => chaveMesDaData(transacao.data) === chave,
    );
    let entradas = 0;
    let saidas = 0;
    transacoesMes.forEach((transacao) => {
      if (transacao.tipo === "entrada") entradas += transacao.valor;
      else saidas += transacao.valor;
    });
    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "item-historico-mes";
    if (!mostrarTodosOsMeses && mesSelecionado === chave)
      botao.classList.add("ativa");
    const titulo = document.createElement("strong");
    titulo.innerText = nomeMesPorChave(chave);
    const resumo = document.createElement("span");
    resumo.innerText = `Entradas ${formatarMoeda(entradas)} · Saídas ${formatarMoeda(saidas)} · Saldo ${formatarMoeda(entradas - saidas)}`;
    botao.appendChild(titulo);
    botao.appendChild(resumo);
    botao.addEventListener("click", () => {
      mesSelecionado = chave;
      mostrarTodosOsMeses = false;
      atualizarTela();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    listaEl.appendChild(botao);
  });
}

function getSaldosAposLancamento() {
  const periodo = getTransacoesDoPeriodo();
  const indicesDoPeriodo = new Map(
    periodo.map((transacao) => [transacao, transacoes.indexOf(transacao)]),
  );
  const cronologicas = periodo
    .map((transacao) => ({
      transacao,
      indiceOriginal: indicesDoPeriodo.get(transacao),
    }))
    .sort(
      (a, b) =>
        (a.transacao.data || "").localeCompare(b.transacao.data || "") ||
        a.indiceOriginal - b.indiceOriginal,
    );
  const saldos = new Map();
  let saldo = 0;
  cronologicas.forEach(({ transacao, indiceOriginal }) => {
    const valor = Number.isFinite(transacao.valor) ? transacao.valor : 0;
    saldo += transacao.tipo === "entrada" ? valor : -valor;
    saldos.set(indiceOriginal, saldo);
  });
  return saldos;
}
function getFiltradas(saldosAposLancamento) {
  let busca = campoBusca.value.toLowerCase();
  return transacoes
    .map((t, i) => ({
      ...t,
      indiceOriginal: i,
      saldoAposLancamento: saldosAposLancamento.get(i),
    }))
    .filter(
      (t) => mostrarTodosOsMeses || chaveMesDaData(t.data) === mesSelecionado,
    )
    .filter(
      (t) =>
        (t.descricao || "").toLowerCase().includes(busca) &&
        (filtroCategoria.value === "todas" ||
          t.categoria === filtroCategoria.value) &&
        (filtroTipo.value === "todos" || t.tipo === filtroTipo.value),
    );
}
function tituloDataExtrato(data) {
  if (!data) return "Data não informada";
  const [ano, mes, dia] = data.split("-").map(Number);
  const dataLancamento = new Date(ano, mes - 1, dia);
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const ontem = new Date(hoje);
  ontem.setDate(ontem.getDate() - 1);
  const dataFormatada = `${String(dia).padStart(2, "0")}/${String(mes).padStart(2, "0")}`;
  if (dataLancamento.getTime() === hoje.getTime())
    return `Hoje - ${dataFormatada}`;
  if (dataLancamento.getTime() === ontem.getTime())
    return `Ontem - ${dataFormatada}`;
  return ano === hoje.getFullYear() ? dataFormatada : `${dataFormatada}/${ano}`;
}
function tituloCompletoDataExtrato(data) {
  if (!data) return "Data não informada";
  const [ano, mes, dia] = data.split("-").map(Number);
  const dataLancamento = new Date(ano, mes - 1, dia);
  const diaSemana = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
  }).format(dataLancamento);
  const dataCompleta = new Intl.DateTimeFormat("pt-BR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(dataLancamento);
  return `${diaSemana[0].toLocaleUpperCase("pt-BR")}${diaSemana.slice(1)}, ${dataCompleta}`;
}
function getTotaisSaidaPorCategoria(transacoes = getTransacoesDoPeriodo()) {
  const totais = new Map();
  transacoes.forEach((transacao) => {
    if (
      transacao.tipo === "saida" &&
      Number.isFinite(transacao.valor) &&
      transacao.valor > 0
    ) {
      const categoria = transacao.categoria || "Outros";
      totais.set(categoria, (totais.get(categoria) || 0) + transacao.valor);
    }
  });
  return totais;
}

function ativarCliquePorTeclado(elemento, acao) {
  elemento.addEventListener("keydown", (evento) => {
    if (evento.key === "Enter" || evento.key === " ") {
      evento.preventDefault();
      acao();
    }
  });
}

function atualizarDestaqueCategoriaGrafico() {
  document
    .querySelectorAll("[data-categoria-grafico]")
    .forEach((elemento) => {
      const selecionado =
        elemento.dataset.categoriaGrafico === categoriaSelecionadaNoGrafico;
      elemento.classList.toggle("selecionada", selecionado);
      elemento.classList.toggle(
        "outra-categoria",
        Boolean(categoriaSelecionadaNoGrafico) && !selecionado,
      );
      elemento.setAttribute("aria-pressed", String(selecionado));
    });
  desenharGraficoPizza();
}

function atualizarGrafico() {
  const totais = getTotaisSaidaPorCategoria();
  const total = [...totais.values()].reduce((soma, valor) => soma + valor, 0);
  graficoEl.innerHTML = "";
  if (total === 0) {
    semGraficoEl.style.display = "block";
    return;
  }
  semGraficoEl.style.display = "none";
  [...totais.entries()]
    .sort((a, b) => b[1] - a[1])
    .forEach(([categoria, valor]) => {
      const percentual = Math.round((valor / total) * 100);
      const linha = document.createElement("div");
      linha.className = "barra-linha";
      linha.dataset.categoriaGrafico = categoria;
      linha.setAttribute("role", "button");
      linha.setAttribute("tabindex", "0");
      linha.setAttribute(
        "aria-label",
        `${categoria}, ${formatarMoeda(valor)}, ${percentual}% das saídas`,
      );
      linha.addEventListener("click", () =>
        selecionarCategoriaGrafico(categoria),
      );
      ativarCliquePorTeclado(linha, () =>
        selecionarCategoriaGrafico(categoria),
      );

      const topo = document.createElement("div");
      topo.className = "barra-topo";
      const nomeCategoria = document.createElement("span");
      nomeCategoria.innerText = categoria;
      const resumo = document.createElement("strong");
      resumo.innerText = `${formatarMoeda(valor)} • ${percentual}%`;
      const fundo = document.createElement("div");
      fundo.className = "barra-fundo";
      const preenchimento = document.createElement("div");
      preenchimento.className = "barra-preenchimento";
      preenchimento.style.width = `${percentual}%`;
      topo.appendChild(nomeCategoria);
      topo.appendChild(resumo);
      fundo.appendChild(preenchimento);
      linha.appendChild(topo);
      linha.appendChild(fundo);
      graficoEl.appendChild(linha);
    });
  atualizarDestaqueCategoriaGrafico();
}

function desenharGraficoPizza() {
  const contexto = graficoPizzaEl.getContext("2d");
  const largura = graficoPizzaEl.clientWidth;
  const altura = graficoPizzaEl.clientHeight;
  if (largura <= 0 || altura <= 0) return;

  const escala = window.devicePixelRatio || 1;
  graficoPizzaEl.width = Math.round(largura * escala);
  graficoPizzaEl.height = Math.round(altura * escala);
  contexto.setTransform(escala, 0, 0, escala, 0, 0);
  const centroX = largura / 2;
  const centroY = altura / 2;
  const raio = Math.max(0, Math.min(largura, altura) / 2 - 4);

  setoresGraficoPizza.forEach((setor) => {
    const selecionado =
      setor.categoria === categoriaSelecionadaNoGrafico;
    contexto.beginPath();
    contexto.moveTo(centroX, centroY);
    contexto.arc(centroX, centroY, raio, setor.inicio, setor.fim);
    contexto.closePath();
    contexto.globalAlpha =
      !categoriaSelecionadaNoGrafico || selecionado ? 1 : 0.3;
    contexto.fillStyle = setor.cor;
    contexto.fill();
    if (selecionado) {
      contexto.globalAlpha = 1;
      contexto.lineWidth = 2;
      contexto.strokeStyle = temaEscuro ? "#ffffff" : "#111111";
      contexto.stroke();
    }
  });
  contexto.globalAlpha = 1;
}

function atualizarGraficoPizza() {
  const totais = getTotaisSaidaPorCategoria();
  const categorias = [...totais.entries()].sort((a, b) => b[1] - a[1]);
  const total = categorias.reduce((soma, [, valor]) => soma + valor, 0);
  const contexto = graficoPizzaEl.getContext("2d");
  legendaGraficoMesEl.innerHTML = "";
  setoresGraficoPizza = [];
  if (!total) {
    contexto.clearRect(0, 0, graficoPizzaEl.width, graficoPizzaEl.height);
    graficoPizzaEl.hidden = true;
    semGraficoMesEl.style.display = "block";
    return;
  }

  semGraficoMesEl.style.display = "none";
  graficoPizzaEl.hidden = false;
  let angulo = -Math.PI / 2;
  categorias.forEach(([categoria, valor]) => {
    const fim = angulo + (valor / total) * Math.PI * 2;
    const cor = CORES[categoria] || "#34495e";
    setoresGraficoPizza.push({
      categoria,
      cor,
      inicio: angulo,
      fim,
      valor,
    });

    const item = document.createElement("li");
    item.className = "categoria-legenda-grafico";
    item.dataset.categoriaGrafico = categoria;
    item.setAttribute("role", "button");
    item.setAttribute("tabindex", "0");
    item.setAttribute(
      "aria-label",
      `${categoria}, ${formatarMoeda(valor)}, ${Math.round((valor / total) * 100)}% das saídas`,
    );
    item.addEventListener("click", () =>
      selecionarCategoriaGrafico(categoria),
    );
    ativarCliquePorTeclado(item, () =>
      selecionarCategoriaGrafico(categoria),
    );

    const marcador = document.createElement("span");
    marcador.className = "legenda-cor";
    marcador.style.backgroundColor = cor;
    const texto = document.createElement("span");
    texto.innerText = `${categoria} — ${formatarMoeda(valor)} (${Math.round((valor / total) * 100)}%)`;
    item.appendChild(marcador);
    item.appendChild(texto);
    legendaGraficoMesEl.appendChild(item);
    angulo = fim;
  });

  graficoPizzaEl.setAttribute(
    "aria-label",
    `Gráfico interativo de gastos por categoria: ${categorias.map(([categoria, valor]) => `${categoria}, ${formatarMoeda(valor)}`).join("; ")}`,
  );
  atualizarDestaqueCategoriaGrafico();
}

function chaveMesAnterior(chave) {
  const [ano, mes] = chave.split("-").map(Number);
  const data = new Date(ano, mes - 2, 1);
  return `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, "0")}`;
}

function dataComDiaDaSemana(data) {
  if (!data) return "Data não informada";
  const [ano, mes, dia] = data.split("-").map(Number);
  const dataLancamento = new Date(ano, mes - 1, dia);
  const diaSemana = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
  }).format(dataLancamento);
  return `${diaSemana[0].toLocaleUpperCase("pt-BR")}${diaSemana.slice(1)}, ${formatarData(data)}`;
}

function gerarInsightCategoria(categoria, percentual) {
  if (percentual >= 70)
    return `${categoria} concentra a maior parte das saídas do período (${percentual}%).`;
  if (percentual >= 45)
    return `${categoria} concentra quase metade das saídas do período.`;
  if (percentual >= 25)
    return `${categoria} tem peso importante e representa ${percentual}% das saídas.`;
  if (percentual >= 10)
    return `${categoria} representa ${percentual}% das saídas do período.`;
  return `${categoria} responde por uma parcela pequena: ${percentual}% das saídas.`;
}

function atualizarDetalheCategoriaGrafico(categoria) {
  const transacoesPeriodo = getTransacoesDoPeriodo();
  const saidasPeriodo = transacoesPeriodo.filter(
    (transacao) =>
      transacao.tipo === "saida" &&
      Number.isFinite(transacao.valor) &&
      transacao.valor > 0,
  );
  const transacoesCategoria = transacoesPeriodo
    .map((transacao, indiceOriginal) => ({ ...transacao, indiceOriginal }))
    .filter(
      (transacao) =>
        transacao.tipo === "saida" &&
        (transacao.categoria || "Outros") === categoria &&
        Number.isFinite(transacao.valor) &&
        transacao.valor > 0,
    )
    .sort(
      (a, b) =>
        (b.data || "").localeCompare(a.data || "") ||
        b.indiceOriginal - a.indiceOriginal,
    );
  const totalCategoria = transacoesCategoria.reduce(
    (total, transacao) => total + transacao.valor,
    0,
  );
  const totalSaidas = saidasPeriodo.reduce(
    (total, transacao) => total + transacao.valor,
    0,
  );
  const percentual =
    totalSaidas > 0 ? Math.round((totalCategoria / totalSaidas) * 100) : 0;
  const cor = CORES[categoria] || "#34495e";

  categoriaSelecionadaGraficoEl.innerText = categoria;
  corCategoriaDetalheEl.style.backgroundColor = cor;
  totalCategoriaDetalheEl.innerText = formatarMoeda(totalCategoria);
  percentualCategoriaDetalheEl.innerText = `${percentual}% das saídas`;
  quantidadeCategoriaDetalheEl.innerText =
    `${transacoesCategoria.length} ` +
    (transacoesCategoria.length === 1 ? "lançamento" : "lançamentos");
  insightCategoriaDetalheEl.innerText = gerarInsightCategoria(
    categoria,
    percentual,
  );

  comparacaoCategoriaDetalheEl.className = "";
  if (mostrarTodosOsMeses) {
    comparacaoCategoriaDetalheEl.innerText =
      "Selecione um mês para comparar com o mês anterior.";
  } else {
    const mesAnterior = chaveMesAnterior(mesSelecionado);
    const gastosAnteriores =
      getTotaisSaidaPorCategoria(
        transacoes.filter(
          (transacao) => chaveMesDaData(transacao.data) === mesAnterior,
        ),
      ).get(categoria) || 0;
    if (gastosAnteriores === 0) {
      comparacaoCategoriaDetalheEl.innerText =
        "Sem gasto nesta categoria no mês anterior";
    } else if (totalCategoria === gastosAnteriores) {
      comparacaoCategoriaDetalheEl.innerText =
        "Sem variação em relação ao mês anterior.";
    } else {
      const diferenca = Math.abs(totalCategoria - gastosAnteriores);
      const variacao = Math.round((diferenca / gastosAnteriores) * 100);
      const aumentou = totalCategoria > gastosAnteriores;
      comparacaoCategoriaDetalheEl.classList.add(
        aumentou ? "comparacao-mais" : "comparacao-menos",
      );
      comparacaoCategoriaDetalheEl.innerText =
        `${formatarMoeda(diferenca)} a ${aumentou ? "mais" : "menos"} que no mês anterior (${variacao}%)`;
    }
  }

  const [ano, mes] = mesSelecionado.split("-").map(Number);
  const diasNoMes = new Date(ano, mes, 0).getDate();
  const agora = new Date();
  const chaveMesAtual = `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, "0")}`;
  const mesEmAndamento = !mostrarTodosOsMeses && mesSelecionado === chaveMesAtual;
  let diasConsiderados = mesEmAndamento
    ? Math.max(1, Math.min(agora.getDate(), diasNoMes))
    : diasNoMes;
  if (mostrarTodosOsMeses) {
    const datas = transacoesCategoria
      .map((transacao) => transacao.data)
      .filter((data) => /^\d{4}-\d{2}-\d{2}$/.test(data))
      .sort();
    if (datas.length) {
      const inicio = new Date(`${datas[0]}T00:00:00`);
      const fim = new Date(`${datas[datas.length - 1]}T00:00:00`);
      diasConsiderados =
        Math.max(1, Math.round((fim - inicio) / 86400000) + 1);
    }
  }
  mediaCategoriaDetalheEl.innerText =
    `${mostrarTodosOsMeses ? "Média diária do período" : "Média por dia"}: ` +
    formatarMoeda(totalCategoria / diasConsiderados);
  const mostrarProjecao =
    mesEmAndamento && agora.getDate() < diasNoMes;
  projecaoCategoriaDetalheEl.hidden = !mostrarProjecao;
  projecaoCategoriaDetalheEl.innerText = mostrarProjecao
    ? `Projeção de fechamento: ${formatarMoeda((totalCategoria / diasConsiderados) * diasNoMes)}`
    : "";

  let entradas = 0;
  let saidas = 0;
  transacoesPeriodo.forEach((transacao) => {
    if (transacao.tipo === "entrada") entradas += transacao.valor;
    else saidas += transacao.valor;
  });
  tituloContextoCategoriaEl.innerText = mostrarTodosOsMeses
    ? "Contexto do período"
    : `Entradas x saídas em ${nomeMesPorChave(mesSelecionado).split(" de ")[0]}`;
  entradasContextoCategoriaEl.innerText = `Entradas ${formatarMoeda(entradas)}`;
  saidasContextoCategoriaEl.innerText = `Saídas ${formatarMoeda(saidas)}`;
  saldoContextoCategoriaEl.innerText =
    `Saldo ${formatarMoeda(entradas - saidas)}`;

  listaLancamentosCategoriaEl.innerHTML = "";
  transacoesCategoria.forEach((transacao) => {
    const item = document.createElement("li");
    const informacoes = document.createElement("div");
    informacoes.className = "info-lancamento-categoria";
    const descricao = document.createElement("strong");
    descricao.innerText = transacao.descricao || "Sem descrição";
    const detalhes = document.createElement("span");
    detalhes.innerText =
      `${dataComDiaDaSemana(transacao.data)} · ${categoria} · ` +
      `${transacao.formaPagamento || "Forma não informada"}`;
    const valor = document.createElement("strong");
    valor.className = "valor-lancamento-categoria";
    valor.innerText = formatarMoeda(transacao.valor);
    informacoes.appendChild(descricao);
    informacoes.appendChild(detalhes);
    item.appendChild(informacoes);
    item.appendChild(valor);
    listaLancamentosCategoriaEl.appendChild(item);
  });

  detalheCategoriaGraficoEl.hidden = false;
}

function selecionarCategoriaGrafico(categoria) {
  if (categoriaSelecionadaNoGrafico === categoria) {
    fecharDetalheCategoriaGrafico();
    return;
  }
  categoriaSelecionadaNoGrafico = categoria;
  atualizarDetalheCategoriaGrafico(categoria);
  atualizarDestaqueCategoriaGrafico();
  requestAnimationFrame(() =>
    detalheCategoriaGraficoEl.scrollIntoView({
      behavior: movimentoReduzido.matches ? "auto" : "smooth",
      block: "nearest",
    }),
  );
}

function fecharDetalheCategoriaGrafico() {
  categoriaSelecionadaNoGrafico = null;
  detalheCategoriaGraficoEl.hidden = true;
  atualizarDestaqueCategoriaGrafico();
}

function selecionarFatiaGrafico(evento) {
  if (!setoresGraficoPizza.length) return;
  const retangulo = graficoPizzaEl.getBoundingClientRect();
  const x = evento.clientX - retangulo.left;
  const y = evento.clientY - retangulo.top;
  const centroX = retangulo.width / 2;
  const centroY = retangulo.height / 2;
  const raio = Math.min(retangulo.width, retangulo.height) / 2 - 4;
  if (Math.hypot(x - centroX, y - centroY) > raio) return;
  let angulo = Math.atan2(y - centroY, x - centroX);
  if (angulo < -Math.PI / 2) angulo += Math.PI * 2;
  const setor = setoresGraficoPizza.find(
    (item) => angulo >= item.inicio && angulo < item.fim,
  );
  if (setor) selecionarCategoriaGrafico(setor.categoria);
}
function atualizarTela() {
  lista.innerHTML = "";
  let saldo = 0,
    e = 0,
    s = 0;
  getTransacoesDoPeriodo().forEach((t) => {
    if (t.tipo === "entrada") {
      saldo += t.valor;
      e += t.valor;
    } else {
      saldo -= t.valor;
      s += t.valor;
    }
  });
  const saldosAposLancamento = getSaldosAposLancamento();
  let filtradas = getFiltradas(saldosAposLancamento);
  const transacoesDoPeriodo = getTransacoesDoPeriodo();
  const totalNoPeriodo = transacoesDoPeriodo.length;
  const tipoFiltrado = filtroTipo.value;
  const transacoesDoTipo =
    tipoFiltrado === "todos"
      ? []
      : transacoesDoPeriodo.filter(
          (transacao) => transacao.tipo === tipoFiltrado,
        );
  const totalDoTipo = transacoesDoTipo.reduce(
    (total, transacao) => total + transacao.valor,
    0,
  );

  resumoExtrato.hidden = tipoFiltrado === "todos";
  if (tipoFiltrado !== "todos") {
    const nomeTipo = tipoFiltrado === "entrada" ? "Entradas" : "Saídas";
    const nomeSingular = tipoFiltrado === "entrada" ? "entrada" : "saída";
    const nomeMes = nomeMesPorChave(mesSelecionado).split(" de ")[0];
    tituloResumoExtrato.innerText = `${nomeTipo} de ${nomeMes}`;
    totalResumoExtrato.innerText =
      `${formatarMoeda(totalDoTipo)} em ${transacoesDoTipo.length} ` +
      (transacoesDoTipo.length === 1 ? nomeSingular : `${nomeSingular}s`);
  }

  if (tipoFiltrado !== "todos" && transacoesDoTipo.length === 0) {
    textoVazio.style.display = "block";
    textoVazio.innerText =
      `Nenhuma ${tipoFiltrado === "entrada" ? "entrada" : "saída"} em ${nomeMesPorChave(mesSelecionado)}`;
  } else if (totalNoPeriodo === 0) {
    textoVazio.style.display = "block";
    textoVazio.innerText = mostrarTodosOsMeses
      ? "Nenhuma transação ainda."
      : "Nenhuma transação neste mês.";
  } else if (filtradas.length === 0) {
    textoVazio.style.display = "block";
    textoVazio.innerText = "Nenhuma transação encontrada.";
  } else textoVazio.style.display = "none";
  resultadoFiltro.innerText = `Mostrando ${filtradas.length} de ${totalNoPeriodo} transações`;
  const gruposPorData = new Map();
  const totaisPorData = new Map();
  if (tipoFiltrado !== "todos") {
    filtradas.forEach((transacao) => {
      const chaveData = transacao.data || "";
      totaisPorData.set(
        chaveData,
        (totaisPorData.get(chaveData) || 0) + transacao.valor,
      );
    });
  }
  filtradas
    .sort(
      (a, b) =>
        (b.data || "").localeCompare(a.data || "") ||
        b.indiceOriginal - a.indiceOriginal,
    )
    .forEach((t) => {
      const chaveData = t.data || "";
      if (!gruposPorData.has(chaveData)) {
        const grupo = document.createElement("li");
        grupo.className = "grupo-dia-extrato";
        const cabecalho = document.createElement("h4");
        cabecalho.className = "titulo-dia-extrato";
        if (tipoFiltrado === "todos") {
          cabecalho.innerText = tituloDataExtrato(chaveData);
        } else {
          const data = document.createElement("span");
          data.innerText = tituloCompletoDataExtrato(chaveData);
          const totalDia = document.createElement("strong");
          totalDia.className = tipoFiltrado;
          const sinal = tipoFiltrado === "entrada" ? "+" : "-";
          totalDia.innerText =
            `${sinal} ${formatarMoeda(totaisPorData.get(chaveData) || 0)}`;
          cabecalho.appendChild(data);
          cabecalho.appendChild(totalDia);
        }
        const lancamentosDoDia = document.createElement("ul");
        lancamentosDoDia.className = "lancamentos-dia-extrato";
        grupo.appendChild(cabecalho);
        grupo.appendChild(lancamentosDoDia);
        lista.appendChild(grupo);
        gruposPorData.set(chaveData, lancamentosDoDia);
      }

      const item = document.createElement("li");
      item.className = "lancamento-extrato";
      const info = document.createElement("div");
      info.className = "info-transacao";
      const descricao = document.createElement("span");
      descricao.className = "descricao-lancamento";
      descricao.innerText = t.descricao || "Sem descrição";
      const cat = document.createElement("span");
      cat.className = "categoria";
      cat.innerText = t.categoria || "Outros";
      const formaPagamento = document.createElement("span");
      formaPagamento.className = "detalhe-lancamento";
      formaPagamento.innerText = t.formaPagamento || "Forma não informada";
      const dataLancamento = document.createElement("span");
      dataLancamento.className = "data-lancamento";
      dataLancamento.innerText = formatarData(t.data) || "Data não informada";
      info.appendChild(descricao);
      info.appendChild(cat);
      info.appendChild(formaPagamento);
      info.appendChild(dataLancamento);

      const valor = document.createElement("strong");
      valor.className = `valor-lancamento ${t.tipo === "entrada" ? "entrada" : "saida"}`;
      valor.innerText = `${t.tipo === "entrada" ? "+" : "-"} ${formatarMoeda(t.valor)}`;

      const saldoLancamento = document.createElement("div");
      saldoLancamento.className = "saldo-lancamento";
      const rotuloSaldo = document.createElement("span");
      rotuloSaldo.innerText = "Saldo";
      const valorSaldo = document.createElement("strong");
      valorSaldo.innerText = formatarMoeda(t.saldoAposLancamento);
      saldoLancamento.appendChild(rotuloSaldo);
      saldoLancamento.appendChild(valorSaldo);

      const acoes = document.createElement("div");
      acoes.className = "acoes-lancamento";
      const btnEditar = document.createElement("button");
      btnEditar.type = "button";
      btnEditar.innerHTML = svgIcone("editar");
      btnEditar.className = "btn-editar";
      btnEditar.setAttribute("aria-label", `Editar ${t.descricao}`);
      btnEditar.addEventListener("click", () => {
        mostrarArea("inicio");
        campoDescricao.value = t.descricao;
        campoValor.value = t.valor;
        campoData.value = t.data;
        if (
          !Array.from(campoCategoria.options).some(
            (option) => option.value === t.categoria,
          )
        ) {
          const optionLegada = document.createElement("option");
          optionLegada.value = t.categoria || "Outros";
          optionLegada.textContent = t.categoria || "Outros";
          campoCategoria.appendChild(optionLegada);
        }
        campoCategoria.value = t.categoria || "Outros";
        if (campoFormaPagamento && t.formaPagamento)
          campoFormaPagamento.value = t.formaPagamento;
        indiceEmEdicao = t.indiceOriginal;
        document.getElementById("btn-entrada").innerText = "Salvar entrada";
        document.getElementById("btn-saida").innerText = "Salvar saída";
        setTimeout(() => {
          document
            .getElementById("nova-transacao")
            .scrollIntoView({ behavior: "smooth", block: "start" });
          campoDescricao.focus({ preventScroll: true });
        }, 50);
      });

      const btnExcluir = document.createElement("button");
      btnExcluir.type = "button";
      btnExcluir.innerHTML = svgIcone("lixeira");
      btnExcluir.className = "btn-excluir";
      btnExcluir.setAttribute("aria-label", `Excluir ${t.descricao}`);
      btnExcluir.addEventListener("click", () => {
        if (indiceEmEdicao === t.indiceOriginal) {
          indiceEmEdicao = null;
          document.getElementById("btn-entrada").innerText = "+ Entrada";
          document.getElementById("btn-saida").innerText = "- Saída";
        } else if (
          indiceEmEdicao !== null &&
          t.indiceOriginal < indiceEmEdicao
        ) {
          indiceEmEdicao--;
        }
        transacoes.splice(t.indiceOriginal, 1);
        salvar();
        atualizarTela();
      });

      item.appendChild(info);
      item.appendChild(valor);
      item.appendChild(saldoLancamento);
      acoes.appendChild(btnEditar);
      acoes.appendChild(btnExcluir);
      item.appendChild(acoes);
      gruposPorData.get(chaveData).appendChild(item);
    });
  elementoSaldo.innerText = saldoOculto ? "••••••" : formatarMoeda(saldo);
  elementoEntradas.innerText = formatarMoeda(e);
  elementoSaidas.innerText = formatarMoeda(s);
  atualizarSeletorMes();
  atualizarHistoricoMeses();
  atualizarGrafico();
  atualizarGraficoPizza();
  atualizarContasFixas();
  atualizarCofrinho();
  atualizarRanking();
  atualizarStreak();
}
function adicionarTransacao(tipo) {
  let descricao = campoDescricao.value.trim();
  let valor = Number(campoValor.value);
  let data = campoData.value;
  let categoria = campoCategoria.value;
  let formaPagamento = campoFormaPagamento.value;
  const categoriasPermitidas = [
    "Salário",
    "Extra / Bico",
    "Pix recebido",
    "Mercado",
    "Lanche / Comida",
    "Transporte",
    "Contas da casa",
    "Assinaturas",
    "Pix enviado",
    "Lazer",
    "Outros",
    "Alimentação",
    "Moradia",
    "Saúde",
    "Educação",
    "Pets",
    "Beleza",
    "Aluguel de ponto",
    "Internet",
    "Cartão",
    "Luz",
    "Água",
    "Aluguel",
    "Fatura",
    "Boletos",
    "Emergência",
    "Investimento",
  ];
  if (
    !descricao ||
    !Number.isFinite(valor) ||
    valor <= 0 ||
    !data ||
    !categoriasPermitidas.includes(categoria)
  ) {
    tocarErro();
    alert(
      "Preencha a descrição, uma data válida, uma categoria válida e um valor maior que zero!",
    );
    return;
  }
  if (tipo === "saida" && categoria === "Salário") {
    categoria = "Outros";
    campoCategoria.value = categoria;
  }
  const transacao = { descricao, valor, tipo, data, categoria, formaPagamento };
  if (indiceEmEdicao === null) transacoes.push(transacao);
  else transacoes[indiceEmEdicao] = transacao;
  indiceEmEdicao = null;
  document.getElementById("btn-entrada").innerText = "+ Entrada";
  document.getElementById("btn-saida").innerText = "- Saída";
  mesSelecionado = chaveMesDaData(data);
  mostrarTodosOsMeses = false;
  salvar();
  atualizarTela();
  tocarMoeda();
  campoDescricao.value = "";
  campoValor.value = "";
  campoData.value = dataLocalHoje();
  campoDescricao.focus();
}
function exportarCSV() {
  const transacoesExportar = getTransacoesDoPeriodo();
  if (!transacoesExportar.length) {
    alert("Nenhuma transação neste período!");
    return;
  }
  let csv = "Data;Descrição;Categoria;Forma de pagamento;Tipo;Valor\n";
  const escaparCsv = (valor) => `"${String(valor ?? "").replace(/"/g, '""')}"`;
  transacoesExportar.forEach((t) => {
    csv +=
      [
        formatarData(t.data),
        t.descricao || "",
        t.categoria || "Outros",
        t.formaPagamento || "",
        t.tipo,
        t.valor,
      ]
        .map(escaparCsv)
        .join(";") + "\n";
  });
  let blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  let link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "minhas-financas.csv";
  link.click();
}
function selecionarTipoTransacao(tipo) {
  const categoriasEntrada = [
    "Salário",
    "Extra / Bico",
    "Pix recebido",
    "Outros",
  ];
  const categoriasSaida = [
    "Mercado",
    "Lanche / Comida",
    "Transporte",
    "Contas da casa",
    "Assinaturas",
    "Pix enviado",
    "Lazer",
    "Outros",
  ];
  const categoriasAtuais =
    tipo === "entrada" ? categoriasEntrada : categoriasSaida;
  if (!categoriasAtuais.includes(campoCategoria.value)) {
    campoCategoria.innerHTML = "";
    categoriasAtuais.forEach((categoria) => {
      const option = document.createElement("option");
      option.value = categoria;
      option.textContent = categoria;
      campoCategoria.appendChild(option);
    });
    campoCategoria.value = tipo === "entrada" ? "Salário" : "Mercado";
  }
}

document.getElementById("btn-entrada").addEventListener("click", () => {
  selecionarTipoTransacao("entrada");
  adicionarTransacao("entrada");
});
document.getElementById("btn-saida").addEventListener("click", () => {
  selecionarTipoTransacao("saida");
  adicionarTransacao("saida");
});

document.querySelectorAll("[data-atalho]").forEach((botao) => {
  botao.addEventListener("click", () => {
    selecionarTipoTransacao("saida");
    campoDescricao.value = botao.dataset.descricao || "";
    campoCategoria.value = botao.dataset.atalho || "Outros";
    campoValor.focus();
  });
});
document
  .getElementById("btn-nova-conta")
  .addEventListener("click", () => {
    if (formContaMesEl.hidden) abrirFormularioConta();
    else fecharFormularioConta();
  });
document
  .getElementById("btn-cancelar-conta")
  .addEventListener("click", fecharFormularioConta);
document
  .getElementById("btn-adicionar-conta-fixa")
  .addEventListener("click", cadastrarConta);
tipoContaFixaEl.addEventListener("change", atualizarOpcoesTipoConta);
duracaoFixaEl.addEventListener("change", atualizarOpcoesTipoConta);
document
  .getElementById("btn-fechar-detalhe-conta")
  .addEventListener("click", fecharDetalheConta);
document
  .getElementById("btn-editar-conta")
  .addEventListener("click", prepararEdicaoConta);
document
  .getElementById("btn-cancelar-edicao-conta")
  .addEventListener("click", () => {
    document.getElementById("edicao-detalhe-conta").hidden = true;
    document.getElementById("dados-detalhe-conta").hidden = false;
    mensagemFormContaEl.hidden = true;
  });
document
  .getElementById("btn-salvar-edicao-conta")
  .addEventListener("click", salvarEdicaoConta);
[
  "editar-nome-conta",
  "editar-dia-conta",
  "editar-categoria-conta",
].forEach((id) =>
  document
    .getElementById(id)
    .addEventListener("input", atualizarEscopoEdicaoConta),
);
document
  .getElementById("btn-pagar-conta")
  .addEventListener("click", marcarContaPaga);
document
  .getElementById("btn-excluir-mes-conta")
  .addEventListener("click", excluirOcorrenciaConta);
document
  .getElementById("btn-excluir-serie-conta")
  .addEventListener("click", excluirSerieConta);
document.getElementById("btn-limpar").addEventListener("click", () => {
  if (confirm("Limpar todas?")) {
    transacoes = [];
    indiceEmEdicao = null;
    document.getElementById("btn-entrada").innerText = "+ Entrada";
    document.getElementById("btn-saida").innerText = "- Saída";
    salvar();
    atualizarTela();
  }
});
document.getElementById("btn-exportar").addEventListener("click", exportarCSV);
campoBusca.addEventListener("input", atualizarTela);
filtroCategoria.addEventListener("change", atualizarTela);
filtroTipo.addEventListener("change", () => {
  if (filtroTipo.value !== "todos" && mostrarTodosOsMeses)
    mostrarTodosOsMeses = false;
  atualizarTela();
});
document
  .getElementById("btn-mes-anterior")
  .addEventListener("click", () => mudarMes(-1));
document
  .getElementById("btn-proximo-mes")
  .addEventListener("click", () => mudarMes(1));
document
  .getElementById("btn-mes-anterior-extrato")
  .addEventListener("click", () => mudarMes(-1));
document
  .getElementById("btn-proximo-mes-extrato")
  .addEventListener("click", () => mudarMes(1));
document
  .getElementById("btn-mes-atual")
  .addEventListener("click", mostrarMesAtual);
document
  .getElementById("btn-todos-meses")
  .addEventListener("click", mostrarTodosMeses);
document
  .getElementById("btn-mes-anterior-grafico")
  .addEventListener("click", () => mudarMes(-1));
document
  .getElementById("btn-proximo-mes-grafico")
  .addEventListener("click", () => mudarMes(1));
graficoPizzaEl.addEventListener("click", selecionarFatiaGrafico);
document
  .getElementById("btn-fechar-detalhe-grafico")
  .addEventListener("click", fecharDetalheCategoriaGrafico);
document
  .getElementById("btn-ver-extrato-categoria")
  .addEventListener("click", () => {
    const categoria = categoriaSelecionadaNoGrafico;
    if (!categoria) return;
    if (
      !Array.from(filtroCategoria.options).some(
        (opcao) => opcao.value === categoria,
      )
    ) {
      const opcao = document.createElement("option");
      opcao.value = categoria;
      opcao.textContent = categoria;
      filtroCategoria.appendChild(opcao);
    }
    filtroCategoria.value = categoria;
    filtroTipo.value = "saida";
    campoBusca.value = "";
    mostrarTodosOsMeses = false;
    atualizarTela();
    mostrarArea("extrato");
  });

btnOcultarSaldo.addEventListener("click", () => {
  saldoOculto = !saldoOculto;
  btnOcultarSaldo.innerHTML = svgIcone(saldoOculto ? "olhoCortado" : "olho");
  btnOcultarSaldo.setAttribute(
    "aria-label",
    saldoOculto ? "Mostrar saldo" : "Ocultar saldo",
  );
  atualizarTela();
});

window.addEventListener("resize", atualizarGraficoPizza);
atualizarTela();

const areasApp = Array.from(document.querySelectorAll(".area-app"));
const botoesArea = Array.from(
  document.querySelectorAll(".menu-inferior [data-area]"),
);

function mostrarArea(nome, persistir = true) {
  const nomeValido = ["inicio", "extrato", "grafico", "menu"].includes(nome)
    ? nome
    : "inicio";
  const areaAtual = document.querySelector(".area-app:not([hidden])");
  if (nomeValido !== "grafico") fecharDetalheCategoriaGrafico();
  areasApp.forEach((area) => {
    area.hidden = area.id !== `area-${nomeValido}`;
  });
  const areaNova = document.getElementById(`area-${nomeValido}`);
  if (areaAtual && areaNova && areaAtual !== areaNova) {
    areaNova.classList.remove("entrando");
    void areaNova.offsetWidth;
    areaNova.classList.add("entrando");
  }
  botoesArea.forEach((botao) => {
    const ativo = botao.dataset.area === nomeValido;
    botao.classList.toggle("ativo", ativo);
    botao.setAttribute("aria-current", ativo ? "page" : "false");
  });
  if (persistir) localStorage.setItem("area-financas", nomeValido);
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (nomeValido === "grafico") {
    if (areaAtual !== areaNova) animarGraficos();
    setTimeout(atualizarGraficoPizza, 50);
  }
  if (nomeValido === "menu" && areaAtual !== areaNova)
    animarProgressoMetaAoAbrir();
}

botoesArea.forEach((botao) => {
  botao.addEventListener("click", () => mostrarArea(botao.dataset.area));
});

const movimentoReduzido = window.matchMedia("(prefers-reduced-motion: reduce)");
let temporizadorAnimacaoMeta = null;
function animarProgressoMetaAoAbrir() {
  const areaMenu = document.getElementById("area-menu");
  clearTimeout(temporizadorAnimacaoMeta);
  areaMenu.classList.remove("animando-progresso-meta");
  if (movimentoReduzido.matches || !meta.objetivo) return;
  void areaMenu.offsetWidth;
  areaMenu.classList.add("animando-progresso-meta");
  temporizadorAnimacaoMeta = setTimeout(
    () => areaMenu.classList.remove("animando-progresso-meta"),
    900,
  );
}

function animarGraficos() {
  const areaGrafico = document.getElementById("area-grafico");
  clearTimeout(temporizadorAnimacaoGrafico);
  areaGrafico.classList.remove("animando-graficos");
  if (movimentoReduzido.matches) return;
  void areaGrafico.offsetWidth;
  requestAnimationFrame(() =>
    areaGrafico.classList.add("animando-graficos"),
  );
  temporizadorAnimacaoGrafico = setTimeout(
    () => areaGrafico.classList.remove("animando-graficos"),
    1000,
  );
}

function animarGraficosSeVisivel() {
  if (!document.getElementById("area-grafico").hidden)
    animarGraficos();
}

const brilhoVerde = document.querySelector(".brilho-verde");
const brilhoCinza = document.querySelector(".brilho-cinza");
let parallaxPendente = false;

function atualizarParallax() {
  if (!movimentoReduzido.matches) {
    const fator = window.matchMedia("(max-width: 480px)").matches ? 0.08 : 0.16;
    const deslocamento = Math.min(window.scrollY * fator, 80);
    if (brilhoVerde)
      brilhoVerde.style.transform = `translate3d(0, ${deslocamento}px, 0)`;
    if (brilhoCinza)
      brilhoCinza.style.transform = `translate3d(0, ${deslocamento * -0.55}px, 0)`;
  }
  parallaxPendente = false;
}

window.addEventListener(
  "scroll",
  () => {
    if (!parallaxPendente) {
      parallaxPendente = true;
      requestAnimationFrame(atualizarParallax);
    }
  },
  { passive: true },
);

function abrirExtratoFiltrado(tipo) {
  filtroTipo.value = tipo;
  campoBusca.value = "";
  filtroCategoria.value = "todas";
  mostrarTodosOsMeses = false;
  atualizarTela();
  mostrarArea("extrato");
}

document
  .getElementById("acao-entrada")
  .addEventListener("click", () => abrirExtratoFiltrado("entrada"));
document
  .getElementById("acao-saida")
  .addEventListener("click", () => abrirExtratoFiltrado("saida"));
document.getElementById("acao-cofrinho").addEventListener("click", () => {
  mostrarArea("menu");
  setTimeout(
    () =>
      document
        .getElementById("cofrinho")
        .scrollIntoView({ behavior: "smooth", block: "start" }),
    50,
  );
});
document
  .getElementById("acao-extrato")
  .addEventListener("click", () => {
    filtroTipo.value = "todos";
    atualizarTela();
    mostrarArea("extrato");
  });

const areaSalva = localStorage.getItem("area-financas");
localStorage.removeItem("nome-usuario");
mostrarArea(areaSalva || "inicio", false);
