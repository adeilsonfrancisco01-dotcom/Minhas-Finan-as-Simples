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
const descricaoContaFixaEl = document.getElementById("descricao-conta-fixa");
const valorContaFixaEl = document.getElementById("valor-conta-fixa");
const diaContaFixaEl = document.getElementById("dia-conta-fixa");
const categoriaContaFixaEl = document.getElementById("categoria-conta-fixa");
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
const graficoEl = document.getElementById("grafico");
const semGraficoEl = document.getElementById("sem-grafico");
const graficoPizzaEl = document.getElementById("grafico-pizza");
const legendaGraficoMesEl = document.getElementById("legenda-grafico-mes");
const semGraficoMesEl = document.getElementById("sem-grafico-mes");
const btnTema = document.getElementById("btn-tema");
const streakEl = document.getElementById("streak");
const btnSom = document.getElementById("btn-som");
const btnOcultarSaldo = document.getElementById("btn-ocultar-saldo");
let saldoOculto = false;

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

function atualizarCofrinho() {
  const nomeEl = document.getElementById("meta-nome");
  const textoEl = document.getElementById("meta-texto");
  const barraEl = document.getElementById("barra-meta");
  if (!meta.objetivo) {
    nomeEl.innerText = "Nenhuma meta ainda. Crie uma!";
    textoEl.innerText = "R$ 0 de R$ 0";
    barraEl.style.width = "0%";
    return;
  }
  let pct = Math.min(100, Math.round((meta.guardado / meta.objetivo) * 100));
  nomeEl.innerText = meta.nome;
  textoEl.innerText = `${formatarMoeda(meta.guardado)} de ${formatarMoeda(meta.objetivo)} - ${pct}%`;
  barraEl.style.width = pct + "%";
  if (pct >= 100) textoEl.innerText += " - META BATIDA!";
}

document.getElementById("btn-criar-meta").addEventListener("click", () => {
  let nome = document.getElementById("nome-meta").value.trim();
  let objetivo = Number(document.getElementById("valor-meta").value);
  if (!nome || !Number.isFinite(objetivo) || objetivo <= 0) {
    tocarErro();
    alert("Preencha o nome e um valor da meta maior que zero!");
    return;
  }
  meta = { nome, objetivo, guardado: 0 };
  salvarMeta();
  atualizarCofrinho();
  tocarMoeda();
  document.getElementById("nome-meta").value = "";
  document.getElementById("valor-meta").value = "";
});

document.getElementById("btn-guardar").addEventListener("click", () => {
  if (!meta.objetivo) {
    tocarErro();
    alert("Crie uma meta primeiro!");
    return;
  }
  let hoje = new Date().toDateString();
  let ontem = new Date(Date.now() - 86400000).toDateString();
  if (ultimaDataGuardou !== hoje) {
    if (ultimaDataGuardou === ontem) streak++;
    else streak = 1;
    ultimaDataGuardou = hoje;
    localStorage.setItem("streak", streak);
    localStorage.setItem("ultima-data-guardou", hoje);
  }
  meta.guardado += 50;
  salvarMeta();
  atualizarCofrinho();
  atualizarStreak();
  tocarMoeda();
  if (meta.guardado >= meta.objetivo)
    setTimeout(() => alert("META BATIDA! Você conseguiu!"), 300);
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

function atualizarContasFixas() {
  const hoje = new Date();
  const mesAtual = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}`;
  listaContasFixasEl.innerHTML = "";
  semContasFixasEl.style.display = contasFixas.length ? "none" : "block";
  semContasFixasEl.innerText = "Nenhuma conta cadastrada para este mês.";

  contasFixas.forEach((conta) => {
    const item = document.createElement("li");
    item.className = "conta-fixa-item";
    const detalhes = document.createElement("div");
    detalhes.className = "conta-fixa-detalhes";
    const nome = document.createElement("strong");
    nome.innerText = conta.descricao;
    const status = document.createElement("span");
    status.className = "conta-fixa-status";
    const paga = conta.pagamentos?.includes(mesAtual);
    status.innerText = paga ? "Pago" : "Pendente";
    const info = document.createElement("span");
    info.innerText = `${conta.categoria || "Contas da casa"} · vence dia ${conta.dia} · ${formatarMoeda(conta.valor)}`;
    const botoes = document.createElement("div");
    botoes.className = "conta-fixa-botoes";
    const btnPagar = document.createElement("button");
    btnPagar.type = "button";
    btnPagar.className = "btn-pagar-conta";
    btnPagar.innerText = paga ? "Desmarcar" : "Marcar paga";
    btnPagar.addEventListener("click", () => pagarContaFixa(conta.id));
    const btnExcluir = document.createElement("button");
    btnExcluir.type = "button";
    btnExcluir.className = "btn-remover-conta";
    btnExcluir.setAttribute(
      "aria-label",
      `Remover conta fixa ${conta.descricao}`,
    );
    btnExcluir.innerHTML = svgIcone("lixeira");
    btnExcluir.addEventListener("click", () => {
      contasFixas = contasFixas.filter((c) => c.id !== conta.id);
      salvarContasFixas();
      atualizarContasFixas();
    });
    detalhes.appendChild(nome);
    detalhes.appendChild(status);
    detalhes.appendChild(info);
    botoes.appendChild(btnPagar);
    botoes.appendChild(btnExcluir);
    item.appendChild(detalhes);
    item.appendChild(botoes);
    listaContasFixasEl.appendChild(item);
  });
}

function pagarContaFixa(id) {
  const conta = contasFixas.find((c) => c.id === id);
  if (!conta) return;
  const hoje = new Date();
  const mesAtual = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}`;
  if (conta.pagamentos?.includes(mesAtual)) {
    conta.pagamentos = conta.pagamentos.filter((mes) => mes !== mesAtual);
  } else {
    conta.pagamentos = [...(conta.pagamentos || []), mesAtual];
  }
  salvarContasFixas();
  atualizarContasFixas();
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
  const btnAnterior = document.getElementById("btn-mes-anterior");
  const btnProximo = document.getElementById("btn-proximo-mes");
  const btnTodos = document.getElementById("btn-todos-meses");
  const btnAtual = document.getElementById("btn-mes-atual");
  if (mostrarTodosOsMeses) {
    nomeEl.innerText = "Todos os meses";
    if (nomeGraficoEl) nomeGraficoEl.innerText = "Todos os meses";
  } else {
    nomeEl.innerText = nomeMesPorChave(mesSelecionado);
    if (nomeGraficoEl)
      nomeGraficoEl.innerText = nomeMesPorChave(mesSelecionado);
  }
  btnAnterior.disabled = mostrarTodosOsMeses;
  btnProximo.disabled = mostrarTodosOsMeses;
  btnTodos.classList.toggle("ativa", mostrarTodosOsMeses);
  btnAtual.classList.toggle("ativa", !mostrarTodosOsMeses);
}

function mudarMes(delta) {
  if (mostrarTodosOsMeses) mostrarTodosOsMeses = false;
  const [ano, mes] = mesSelecionado.split("-").map(Number);
  const novaData = new Date(ano, mes - 1 + delta, 1);
  mesSelecionado = `${novaData.getFullYear()}-${String(novaData.getMonth() + 1).padStart(2, "0")}`;
  atualizarTela();
}

function mostrarMesAtual() {
  const agora = new Date();
  mesSelecionado = `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, "0")}`;
  mostrarTodosOsMeses = false;
  atualizarTela();
}

function mostrarTodosMeses() {
  mostrarTodosOsMeses = true;
  atualizarTela();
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
function atualizarGrafico() {
  let porCategoria = {},
    total = 0;
  getTransacoesDoPeriodo().forEach((t) => {
    if (t.tipo === "saida" && Number.isFinite(t.valor) && t.valor > 0) {
      const categoria = t.categoria || "Outros";
      porCategoria[categoria] = (porCategoria[categoria] || 0) + t.valor;
      total += t.valor;
    }
  });
  graficoEl.innerHTML = "";
  if (total === 0) {
    semGraficoEl.style.display = "block";
    return;
  }
  semGraficoEl.style.display = "none";
  Object.entries(porCategoria)
    .sort((a, b) => b[1] - a[1])
    .forEach(([cat, val]) => {
      let pct = Math.round((val / total) * 100);
      const linha = document.createElement("div");
      linha.className = "barra-linha";
      const topo = document.createElement("div");
      topo.className = "barra-topo";
      const nomeCategoria = document.createElement("span");
      nomeCategoria.innerText = cat;
      const resumo = document.createElement("strong");
      resumo.innerText = `${formatarMoeda(val)} • ${pct}%`;
      const fundo = document.createElement("div");
      fundo.className = "barra-fundo";
      const preenchimento = document.createElement("div");
      preenchimento.className = "barra-preenchimento";
      preenchimento.style.width = `${pct}%`;
      topo.appendChild(nomeCategoria);
      topo.appendChild(resumo);
      fundo.appendChild(preenchimento);
      linha.appendChild(topo);
      linha.appendChild(fundo);
      graficoEl.appendChild(linha);
    });
}
function atualizarGraficoPizza() {
  const porCategoria = {};
  getTransacoesDoPeriodo().forEach((t) => {
    if (t.tipo === "saida" && Number.isFinite(t.valor) && t.valor > 0) {
      const categoria = t.categoria || "Outros";
      porCategoria[categoria] = (porCategoria[categoria] || 0) + t.valor;
    }
  });
  const categorias = Object.entries(porCategoria).sort((a, b) => b[1] - a[1]);
  const total = categorias.reduce((soma, [, valor]) => soma + valor, 0);
  const contexto = graficoPizzaEl.getContext("2d");
  legendaGraficoMesEl.innerHTML = "";
  if (!total) {
    contexto.clearRect(0, 0, graficoPizzaEl.width, graficoPizzaEl.height);
    graficoPizzaEl.hidden = true;
    semGraficoMesEl.style.display = "block";
    return;
  }
  semGraficoMesEl.style.display = "none";
  graficoPizzaEl.hidden = false;
  const largura = graficoPizzaEl.clientWidth;
  const altura = graficoPizzaEl.clientHeight;
  if (largura <= 0 || altura <= 0) return;
  const escala = window.devicePixelRatio || 1;
  graficoPizzaEl.width = Math.round(largura * escala);
  graficoPizzaEl.height = Math.round(altura * escala);
  contexto.scale(escala, escala);
  const centroX = largura / 2;
  const centroY = altura / 2;
  const raio = Math.max(0, Math.min(largura, altura) / 2 - 4);
  let angulo = -Math.PI / 2;
  categorias.forEach(([categoria, valor]) => {
    const fatia = (valor / total) * Math.PI * 2;
    const cor = CORES[categoria] || "#34495e";
    contexto.beginPath();
    contexto.moveTo(centroX, centroY);
    contexto.arc(centroX, centroY, raio, angulo, angulo + fatia);
    contexto.closePath();
    contexto.fillStyle = cor;
    contexto.fill();

    const item = document.createElement("li");
    const marcador = document.createElement("span");
    marcador.className = "legenda-cor";
    marcador.style.backgroundColor = cor;
    const texto = document.createElement("span");
    texto.innerText = `${categoria} — ${formatarMoeda(valor)} (${Math.round((valor / total) * 100)}%)`;
    item.appendChild(marcador);
    item.appendChild(texto);
    legendaGraficoMesEl.appendChild(item);
    angulo += fatia;
  });
  graficoPizzaEl.setAttribute(
    "aria-label",
    `Gastos deste mês: ${categorias.map(([categoria, valor]) => `${categoria}, ${formatarMoeda(valor)}`).join("; ")}`,
  );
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
  const totalNoPeriodo = getTransacoesDoPeriodo().length;
  if (totalNoPeriodo === 0) {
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
        cabecalho.innerText = tituloDataExtrato(chaveData);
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
      cat.innerText = t.formaPagamento
        ? `${t.categoria || "Outros"} · ${t.formaPagamento}`
        : t.categoria || "Outros";
      info.appendChild(descricao);
      info.appendChild(cat);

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
  .getElementById("btn-adicionar-conta-fixa")
  .addEventListener("click", () => {
    const descricao = descricaoContaFixaEl.value.trim();
    const valor = parseFloat(valorContaFixaEl.value);
    const dia = parseInt(diaContaFixaEl.value, 10);
    if (
      !descricao ||
      !Number.isFinite(valor) ||
      valor <= 0 ||
      !Number.isInteger(dia) ||
      dia < 1 ||
      dia > 31
    ) {
      tocarErro();
      alert(
        "Preencha a descrição, um valor maior que zero e o dia de vencimento entre 1 e 31!",
      );
      return;
    }
    contasFixas.push({
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      descricao,
      valor,
      dia,
      categoria: categoriaContaFixaEl.value,
      pagamentos: [],
    });
    salvarContasFixas();
    atualizarContasFixas();
    atualizarGastosFixosRamo();
    descricaoContaFixaEl.value = "";
    valorContaFixaEl.value = "";
    diaContaFixaEl.value = "";
  });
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
filtroTipo.addEventListener("change", atualizarTela);
document
  .getElementById("btn-mes-anterior")
  .addEventListener("click", () => mudarMes(-1));
document
  .getElementById("btn-proximo-mes")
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
  if (nomeValido === "grafico") setTimeout(atualizarGraficoPizza, 50);
}

botoesArea.forEach((botao) => {
  botao.addEventListener("click", () => mostrarArea(botao.dataset.area));
});

const movimentoReduzido = window.matchMedia("(prefers-reduced-motion: reduce)");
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

document.getElementById("acao-entrada").addEventListener("click", () => {
  mostrarArea("inicio");
  selecionarTipoTransacao("entrada");
  setTimeout(() => campoDescricao.focus(), 50);
});
document.getElementById("acao-saida").addEventListener("click", () => {
  mostrarArea("inicio");
  selecionarTipoTransacao("saida");
  setTimeout(() => campoDescricao.focus(), 50);
});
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
  .addEventListener("click", () => mostrarArea("extrato"));

const areaSalva = localStorage.getItem("area-financas");
localStorage.removeItem("nome-usuario");
mostrarArea(areaSalva || "inicio", false);
