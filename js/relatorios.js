/**
 * relatorios.js — TechTrack
 *
 * Responsabilidades:
 *   - Carregar os dados do sistema via TechTrack.carregarDados() para os relatórios.
 *   - Renderizar os quatro relatórios gerenciais em relatorios.html (somente leitura):
 *       1. Relatório de equipamentos (com situação operacional via RN-08).
 *       2. Relatório de manutenções (com identificação de atraso via RN-09).
 *       3. Relatório de custos (com soma, contagem, BRL e conclusão pelo histórico).
 *       4. Relatório de garantias (vencida, vence em até 30 dias via RN-10, vigente).
 *   - Exportar o envelope completo de dados em JSON (techtrack-backup.json).
 *   - Importar, ler assincronamente (File.text + async/await), validar integralmente
 *     e restaurar backup JSON após confirmação explícita do usuário.
 *   - Permitir recuperação mesmo quando o armazenamento atual estiver corrompido.
 *
 * Carregado APÓS dados.js, funcoes.js e armazenamento.js somente em relatorios.html.
 * Não acessa localStorage diretamente e não utiliza innerHTML com dados do usuário.
 *
 * Relacionado às aulas: 7 (arrays, objetos e funções), 8.1 e 8.2 (eventos e DOM),
 *   9.1 e 9.2 (JSON, Web Storage, Promises e async/await).
 */

window.TechTrack = window.TechTrack || {};

// ─────────────────────────────────────────────
// Constantes e rótulos do módulo de relatórios
// ─────────────────────────────────────────────

var REL_NOME_ARQUIVO_BACKUP = "techtrack-backup.json";
var REL_MIME_BACKUP = "application/json;charset=utf-8";

var REL_CATEGORIAS_PERMITIDAS = ["desktop", "notebook", "impressora", "servidor", "outro"];
var REL_SITUACOES_ADMIN_PERMITIDAS = ["ativo", "inativo", "descartado"];
var REL_TIPOS_MANUT_PERMITIDOS = ["preventiva", "corretiva", "instalacao", "outro"];
var REL_PRIORIDADES_PERMITIDAS = ["baixa", "media", "alta", "critica"];
var REL_ESTADOS_MANUT_PERMITIDOS = ["aberta", "em_andamento", "concluida", "cancelada"];
var REL_ESTADOS_ATIVOS_MANUT = ["aberta", "em_andamento"];

var REL_EVENTOS_EQUIPAMENTO = [
    "equipamento_cadastrado",
    "equipamento_editado",
    "equipamento_transferido",
    "equipamento_situacao_alterada"
];

var REL_EVENTOS_MANUTENCAO = [
    "manutencao_aberta",
    "manutencao_atualizada",
    "manutencao_concluida",
    "manutencao_cancelada"
];

var REL_ROTULOS_CATEGORIA = {
    desktop: "Desktop",
    notebook: "Notebook",
    impressora: "Impressora",
    servidor: "Servidor",
    outro: "Outro"
};

var REL_ROTULOS_SITUACAO_OP = {
    operacional: "Operacional",
    em_manutencao: "Em manutenção",
    inativo: "Inativo",
    descartado: "Descartado"
};

var REL_CLASSES_BADGE_SITUACAO_OP = {
    operacional: "badge-operacional",
    em_manutencao: "badge-manutencao",
    inativo: "badge-inativo",
    descartado: "badge-descartado"
};

var REL_ROTULOS_TIPO_MANUT = {
    preventiva: "Preventiva",
    corretiva: "Corretiva",
    instalacao: "Instalação",
    outro: "Outro"
};

var REL_ROTULOS_PRIORIDADE = {
    baixa: "Baixa",
    media: "Média",
    alta: "Alta",
    critica: "Crítica"
};

var REL_CLASSES_BADGE_PRIORIDADE = {
    baixa: "badge-baixa",
    media: "badge-media",
    alta: "badge-alta",
    critica: "badge-critica"
};

var REL_ROTULOS_ESTADO_MANUT = {
    aberta: "Aberta",
    em_andamento: "Em andamento",
    concluida: "Concluída",
    cancelada: "Cancelada"
};

var REL_CLASSES_BADGE_ESTADO_MANUT = {
    aberta: "badge-aberta",
    em_andamento: "badge-andamento",
    concluida: "badge-concluida",
    cancelada: "badge-cancelada"
};

var REL_ROTULOS_GARANTIA = {
    vencida: "Vencida",
    proxima: "Vence em até 30 dias",
    vigente: "Vigente"
};

var REL_CLASSES_BADGE_GARANTIA = {
    vencida: "badge-garantia-vencida",
    proxima: "badge-garantia-proxima",
    vigente: "badge-garantia-vigente"
};

// Controle interno para evitar registro duplicado de eventos e importações concorrentes
var eventosRelatoriosRegistrados = false;
var importacaoBackupEmAndamento = false;
var dataReferenciaRelatoriosAtual;

// ─────────────────────────────────────────────
// Inicialização da página
// ─────────────────────────────────────────────

document.addEventListener("DOMContentLoaded", function () {
    if (document.getElementById("relatorio-equipamentos")) {
        inicializarPaginaRelatorios();
    }
});

/**
 * Inicializa os eventos de backup e carrega os quatro relatórios.
 * A área de importação permanece habilitada mesmo se a leitura inicial falhar,
 * permitindo recuperar um armazenamento corrompido com um backup válido.
 *
 * @param {string} [dataReferenciaIso] - Data opcional ("YYYY-MM-DD") para testes determinísticos.
 */
function inicializarPaginaRelatorios(dataReferenciaIso) {
    dataReferenciaRelatoriosAtual = dataReferenciaIso;

    // Garantir que a importação esteja sempre acessível, mesmo antes da leitura
    habilitarAreaImportacao();

    if (!eventosRelatoriosRegistrados) {
        var btnExportar = document.getElementById("btn-exportar");
        var btnImportar = document.getElementById("btn-importar");

        if (btnExportar) {
            btnExportar.addEventListener("click", exportarBackupJson);
        }
        if (btnImportar) {
            btnImportar.addEventListener("click", importarBackupJson);
        }

        eventosRelatoriosRegistrados = true;
    }

    carregarERenderizarRelatorios(dataReferenciaIso);
}

/**
 * Carrega os dados pelo armazenamento central e atualiza os quatro relatórios.
 * Em caso de erro de leitura, não exibe zeros falsos, desabilita a exportação
 * e mantém a importação disponível para recuperação.
 *
 * @param {string} [dataReferenciaIso] - Data opcional ("YYYY-MM-DD") para cálculos de atraso e garantia.
 * @returns {boolean} true se o carregamento foi bem-sucedido.
 */
function carregarERenderizarRelatorios(dataReferenciaIso) {
    var dados;
    try {
        dados = TechTrack.carregarDados();
    } catch (erro) {
        var detalhe = (erro && erro.mensagem) ? erro.mensagem : "Erro desconhecido ao ler os dados.";
        exibirEstadoErroCarregamentoRelatorios(
            "Não foi possível carregar os dados dos relatórios: " + detalhe +
            " Você ainda pode importar um arquivo de backup válido para recuperar o sistema."
        );
        return false;
    }

    ocultarFeedbackElemento("feedback-relatorios");
    definirBotaoExportarHabilitado(true);

    var errosRenderizacao = [];

    try {
        renderizarRelatorioEquipamentos(dados);
    } catch (erroEquip) {
        errosRenderizacao.push("equipamentos");
    }

    try {
        renderizarRelatorioManutencoes(dados, dataReferenciaIso);
    } catch (erroManut) {
        errosRenderizacao.push("manutenções");
    }

    try {
        renderizarRelatorioCustos(dados);
    } catch (erroCustos) {
        errosRenderizacao.push("custos");
    }

    try {
        renderizarRelatorioGarantias(dados, dataReferenciaIso);
    } catch (erroGarantias) {
        errosRenderizacao.push("garantias");
    }

    if (errosRenderizacao.length > 0) {
        exibirFeedbackElemento(
            "feedback-relatorios",
            "Ocorreu um erro ao renderizar o(s) relatório(s) de: " + errosRenderizacao.join(", ") + ".",
            "erro"
        );
    }

    return true;
}

// ─────────────────────────────────────────────
// Utilitários auxiliares do módulo
// ─────────────────────────────────────────────

/**
 * Remove todos os elementos filhos de um nó DOM sem usar innerHTML.
 *
 * @param {HTMLElement} elemento - Nó a ser esvaziado.
 */
function limparConteudoElemento(elemento) {
    if (!elemento) { return; }
    while (elemento.firstChild) {
        elemento.removeChild(elemento.firstChild);
    }
}

/**
 * Exibe mensagem de feedback acessível em um elemento de status.
 *
 * @param {string} idElemento - ID do elemento <p>.
 * @param {string} texto - Mensagem para o usuário.
 * @param {string} tipo - "sucesso", "erro" ou "aviso".
 */
function exibirFeedbackElemento(idElemento, texto, tipo) {
    var el = document.getElementById(idElemento);
    if (!el) { return; }
    el.className = "mensagem-feedback " + tipo;
    el.textContent = texto;
    el.hidden = false;
}

/**
 * Oculta e limpa um elemento de feedback.
 *
 * @param {string} idElemento - ID do elemento <p>.
 */
function ocultarFeedbackElemento(idElemento) {
    var el = document.getElementById(idElemento);
    if (!el) { return; }
    el.hidden = true;
    el.textContent = "";
    el.className = "mensagem-feedback";
}

/**
 * Garante que o campo de arquivo e o botão de importação estejam habilitados.
 */
function habilitarAreaImportacao() {
    var areaImportacao = document.getElementById("area-importacao");
    var campoArquivo = document.getElementById("campo-arquivo-backup");
    var btnImportar = document.getElementById("btn-importar");

    if (areaImportacao) { areaImportacao.hidden = false; }
    if (campoArquivo) { campoArquivo.disabled = false; }
    if (btnImportar) { btnImportar.disabled = false; }
}

/**
 * Habilita ou desabilita o botão de exportação de backup.
 *
 * @param {boolean} habilitado - true para habilitar.
 */
function definirBotaoExportarHabilitado(habilitado) {
    var areaExportacao = document.getElementById("area-exportacao");
    var btnExportar = document.getElementById("btn-exportar");

    if (areaExportacao) { areaExportacao.hidden = false; }
    if (btnExportar) { btnExportar.disabled = !habilitado; }
}

/**
 * Coloca os quatro relatórios em estado seguro de erro de leitura,
 * sem exibir zeros falsos e mantendo a área de importação disponível.
 *
 * @param {string} mensagem - Mensagem explicativa do erro.
 */
function exibirEstadoErroCarregamentoRelatorios(mensagem) {
    exibirFeedbackElemento("feedback-relatorios", mensagem, "erro");
    definirBotaoExportarHabilitado(false);
    habilitarAreaImportacao();

    var idsWrappers = [
        "wrapper-rel-equipamentos",
        "wrapper-rel-manutencoes",
        "wrapper-rel-custos",
        "wrapper-rel-garantias"
    ];
    var idsCorpos = [
        "corpo-rel-equipamentos",
        "corpo-rel-manutencoes",
        "corpo-rel-custos",
        "corpo-rel-garantias"
    ];
    var idsMensagensVazias = [
        "msg-sem-dados-equip",
        "msg-sem-dados-manut",
        "msg-sem-dados-custos",
        "msg-sem-dados-garantias"
    ];

    for (var i = 0; i < idsWrappers.length; i++) {
        var wrapper = document.getElementById(idsWrappers[i]);
        if (wrapper) { wrapper.hidden = true; }
    }
    for (var j = 0; j < idsCorpos.length; j++) {
        limparConteudoElemento(document.getElementById(idsCorpos[j]));
    }
    for (var k = 0; k < idsMensagensVazias.length; k++) {
        var msg = document.getElementById(idsMensagensVazias[k]);
        if (msg) { msg.hidden = true; }
    }

    var elTotalValor = document.getElementById("total-custos-valor");
    var elTotalQtd = document.getElementById("total-custos-quantidade");
    if (elTotalValor) { elTotalValor.textContent = "—"; }
    if (elTotalQtd) { elTotalQtd.textContent = "—"; }
}

/**
 * Cria um elemento <span> estilizado como badge.
 *
 * @param {string} texto - Rótulo visível.
 * @param {string} classeVariante - Classe CSS da cor da badge.
 * @returns {HTMLElement} Elemento <span>.
 */
function criarBadgeRelatorio(texto, classeVariante) {
    var span = document.createElement("span");
    span.className = "badge " + classeVariante;
    span.textContent = texto;
    return span;
}

/**
 * Busca um item pelo seu ID em uma lista de objetos.
 *
 * @param {Array} lista - Coleção de registros.
 * @param {string} id - Identificador procurado.
 * @returns {object|null} Registro encontrado ou null.
 */
function buscarPorIdRelatorios(lista, id) {
    if (!Array.isArray(lista) || !id) {
        return null;
    }
    for (var i = 0; i < lista.length; i++) {
        if (lista[i] && lista[i].id === id) {
            return lista[i];
        }
    }
    return null;
}

/**
 * Monta a identificação legível de um equipamento (patrimônio + fabricante + modelo).
 *
 * @param {object|null} equipamento - Objeto equipamento.
 * @returns {string} Texto amigável.
 */
function formatarEquipamentoRelatorio(equipamento) {
    if (!equipamento) {
        return "Equipamento não encontrado";
    }
    return equipamento.patrimonio + " — " + equipamento.fabricante + " " + equipamento.modelo;
}

/**
 * Formata um valor numérico como Real brasileiro (pt-BR / BRL).
 * Não altera o número original.
 *
 * @param {number} valor - Valor numérico finito.
 * @returns {string} Texto formatado (ex.: "R$ 150,00").
 */
function formatarMoedaRelatorios(valor) {
    if (typeof valor !== "number" || !isFinite(valor)) {
        return "R$ 0,00";
    }
    if (typeof Intl !== "undefined" && Intl.NumberFormat) {
        return new Intl.NumberFormat("pt-BR", {
            style: "currency",
            currency: "BRL"
        }).format(valor);
    }
    return "R$ " + valor.toFixed(2).replace(".", ",");
}

/**
 * Normaliza texto para comparação de unicidade sem alterar o valor armazenado.
 *
 * @param {string} texto - Valor original.
 * @returns {string} Texto sem espaços externos e em minúsculas.
 */
function normalizarTextoComparacaoRelatorios(texto) {
    return String(texto || "").trim().toLowerCase();
}

/**
 * Verifica se um valor é uma string representando um timestamp ISO válido.
 *
 * @param {any} valor - Valor a verificar.
 * @returns {boolean} true se for um timestamp válido.
 */
function timestampValidoRelatorios(valor) {
    if (typeof valor !== "string" || valor.trim() === "") {
        return false;
    }
    var data = new Date(valor);
    return !isNaN(data.getTime());
}

// ─────────────────────────────────────────────
// 1. Relatório de equipamentos
// ─────────────────────────────────────────────

/**
 * Renderiza todos os equipamentos cadastrados, independentemente da situação administrativa.
 * Calcula a situação operacional dinamicamente com TechTrack.calcularSituacaoOperacional() (RN-08),
 * sem modificar os objetos originais.
 *
 * @param {object} dados - Objeto completo retornado por TechTrack.carregarDados().
 */
function renderizarRelatorioEquipamentos(dados) {
    var msgVazia = document.getElementById("msg-sem-dados-equip");
    var wrapper = document.getElementById("wrapper-rel-equipamentos");
    var corpo = document.getElementById("corpo-rel-equipamentos");

    if (!msgVazia || !wrapper || !corpo) { return; }

    limparConteudoElemento(corpo);

    var equipamentos = dados.dados.equipamentos;
    var locais = dados.dados.locais;
    var manutencoes = dados.dados.manutencoes;

    if (equipamentos.length === 0) {
        msgVazia.hidden = false;
        wrapper.hidden = true;
        return;
    }

    msgVazia.hidden = true;
    wrapper.hidden = false;

    for (var i = 0; i < equipamentos.length; i++) {
        var equip = equipamentos[i];
        var local = buscarPorIdRelatorios(locais, equip.localId);
        var nomeLocal = local ? local.nome : "Local não encontrado";
        var situacaoOp = TechTrack.calcularSituacaoOperacional(equip, manutencoes);

        var tr = document.createElement("tr");

        // Patrimônio
        var tdPatrimonio = document.createElement("td");
        tdPatrimonio.textContent = equip.patrimonio;
        tr.appendChild(tdPatrimonio);

        // Equipamento (fabricante + modelo)
        var tdEquipamento = document.createElement("td");
        tdEquipamento.textContent = equip.fabricante + " " + equip.modelo;
        tr.appendChild(tdEquipamento);

        // Categoria
        var tdCategoria = document.createElement("td");
        tdCategoria.textContent = REL_ROTULOS_CATEGORIA[equip.categoria] || equip.categoria;
        tr.appendChild(tdCategoria);

        // Localização
        var tdLocal = document.createElement("td");
        tdLocal.textContent = nomeLocal;
        tr.appendChild(tdLocal);

        // Aquisição
        var tdAquisicao = document.createElement("td");
        tdAquisicao.textContent = TechTrack.formatarData(equip.dataAquisicao);
        tr.appendChild(tdAquisicao);

        // Garantia até
        var tdGarantia = document.createElement("td");
        tdGarantia.textContent = equip.dataGarantia ? TechTrack.formatarData(equip.dataGarantia) : "—";
        tr.appendChild(tdGarantia);

        // Situação operacional (badge)
        var tdSituacao = document.createElement("td");
        tdSituacao.appendChild(criarBadgeRelatorio(
            REL_ROTULOS_SITUACAO_OP[situacaoOp] || situacaoOp,
            REL_CLASSES_BADGE_SITUACAO_OP[situacaoOp] || "badge-inativo"
        ));
        tr.appendChild(tdSituacao);

        corpo.appendChild(tr);
    }
}

// ─────────────────────────────────────────────
// 2. Relatório de manutenções
// ─────────────────────────────────────────────

/**
 * Renderiza todas as manutenções cadastradas (abertas, em andamento, concluídas e canceladas).
 * Aplica a regra RN-09 com TechTrack.manutencaoEstaAtrasada() para exibir a badge .badge-atrasada.
 *
 * @param {object} dados - Objeto completo retornado por TechTrack.carregarDados().
 * @param {string} [dataReferenciaIso] - Data opcional ("YYYY-MM-DD") para verificação de atraso.
 */
function renderizarRelatorioManutencoes(dados, dataReferenciaIso) {
    var msgVazia = document.getElementById("msg-sem-dados-manut");
    var wrapper = document.getElementById("wrapper-rel-manutencoes");
    var corpo = document.getElementById("corpo-rel-manutencoes");

    if (!msgVazia || !wrapper || !corpo) { return; }

    limparConteudoElemento(corpo);

    var manutencoes = dados.dados.manutencoes;
    var equipamentos = dados.dados.equipamentos;
    var tecnicos = dados.dados.tecnicos;

    if (manutencoes.length === 0) {
        msgVazia.hidden = false;
        wrapper.hidden = true;
        return;
    }

    msgVazia.hidden = true;
    wrapper.hidden = false;

    for (var i = 0; i < manutencoes.length; i++) {
        var man = manutencoes[i];
        var equip = buscarPorIdRelatorios(equipamentos, man.equipamentoId);
        var tecnico = buscarPorIdRelatorios(tecnicos, man.tecnicoId);

        var tr = document.createElement("tr");

        // Equipamento (patrimônio + fabricante + modelo)
        var tdEquip = document.createElement("td");
        tdEquip.textContent = formatarEquipamentoRelatorio(equip);
        tr.appendChild(tdEquip);

        // Tipo
        var tdTipo = document.createElement("td");
        tdTipo.textContent = REL_ROTULOS_TIPO_MANUT[man.tipo] || man.tipo;
        tr.appendChild(tdTipo);

        // Prioridade (badge)
        var tdPrioridade = document.createElement("td");
        tdPrioridade.appendChild(criarBadgeRelatorio(
            REL_ROTULOS_PRIORIDADE[man.prioridade] || man.prioridade,
            REL_CLASSES_BADGE_PRIORIDADE[man.prioridade] || "badge-baixa"
        ));
        tr.appendChild(tdPrioridade);

        // Técnico
        var tdTecnico = document.createElement("td");
        tdTecnico.textContent = tecnico ? tecnico.nome : "Técnico não encontrado";
        tr.appendChild(tdTecnico);

        // Prazo + badge de atraso (RN-09)
        var tdPrazo = document.createElement("td");
        var divPrazo = document.createElement("div");
        divPrazo.className = "celula-prazo";

        var spanPrazo = document.createElement("span");
        spanPrazo.textContent = man.prazo ? TechTrack.formatarData(man.prazo) : "Sem prazo";
        divPrazo.appendChild(spanPrazo);

        if (TechTrack.manutencaoEstaAtrasada(man, dataReferenciaIso)) {
            divPrazo.appendChild(criarBadgeRelatorio("Atrasada", "badge-atrasada"));
        }

        tdPrazo.appendChild(divPrazo);
        tr.appendChild(tdPrazo);

        // Situação (badge)
        var tdEstado = document.createElement("td");
        tdEstado.appendChild(criarBadgeRelatorio(
            REL_ROTULOS_ESTADO_MANUT[man.estado] || man.estado,
            REL_CLASSES_BADGE_ESTADO_MANUT[man.estado] || "badge-cancelada"
        ));
        tr.appendChild(tdEstado);

        corpo.appendChild(tr);
    }
}

// ─────────────────────────────────────────────
// 3. Relatório de custos
// ─────────────────────────────────────────────

/**
 * Resolve o texto da coluna "Conclusão" no relatório de custos usando o histórico de eventos.
 * Não altera nem adiciona campos ao objeto da manutenção.
 *
 * Regras:
 *   - estado === "concluida": busca o evento "manutencao_concluida" mais recente pelo manutencaoId
 *     e formata com TechTrack.formatarDataHora(); se não houver evento, retorna "Concluída".
 *   - estado === "cancelada": retorna "Cancelada".
 *   - estado === "aberta" ou "em_andamento": retorna "Não concluída".
 *
 * @param {object} manutencao - Objeto manutenção.
 * @param {Array} eventos - Lista de eventos históricos.
 * @returns {string} Texto da coluna Conclusão.
 */
function obterTextoConclusaoManutencao(manutencao, eventos) {
    if (manutencao.estado === "cancelada") {
        return "Cancelada";
    }

    if (manutencao.estado !== "concluida") {
        return "Não concluída";
    }

    var eventoMaisRecente = null;
    var tempoMaisRecente = -Infinity;
    var listaEventos = Array.isArray(eventos) ? eventos : [];

    for (var i = 0; i < listaEventos.length; i++) {
        var ev = listaEventos[i];
        if (ev && ev.tipo === "manutencao_concluida" && ev.manutencaoId === manutencao.id) {
            var tempo = new Date(ev.criadoEm).getTime();
            var tempoComparavel = isNaN(tempo) ? -Infinity : tempo;
            // >= garante que em caso de empate exato prevalece o evento inserido mais tarde
            if (!eventoMaisRecente || tempoComparavel >= tempoMaisRecente) {
                eventoMaisRecente = ev;
                tempoMaisRecente = tempoComparavel;
            }
        }
    }

    if (!eventoMaisRecente) {
        return "Concluída";
    }

    var dataFormatada = TechTrack.formatarDataHora(eventoMaisRecente.criadoEm);
    return (dataFormatada && dataFormatada !== "—") ? dataFormatada : "Concluída";
}

/**
 * Calcula os dados do relatório de custos sem modificar os registros originais.
 * Inclui toda manutenção com custo numérico finito e maior ou igual a zero (inclusive zero).
 *
 * @param {object} dados - Objeto completo retornado por TechTrack.carregarDados().
 * @returns {{ itens: Array, total: number, quantidade: number }} Resumo e itens filtrados.
 */
function calcularRelatorioCustos(dados) {
    var manutencoes = dados.dados.manutencoes;
    var itens = [];
    var total = 0;

    for (var i = 0; i < manutencoes.length; i++) {
        var man = manutencoes[i];
        if (man && typeof man.custo === "number" && isFinite(man.custo) && man.custo >= 0) {
            itens.push(man);
            total += man.custo;
        }
    }

    return {
        itens: itens,
        total: total,
        quantidade: itens.length
    };
}

/**
 * Renderiza o resumo e a tabela do relatório de custos de manutenção.
 *
 * @param {object} dados - Objeto completo retornado por TechTrack.carregarDados().
 */
function renderizarRelatorioCustos(dados) {
    var msgVazia = document.getElementById("msg-sem-dados-custos");
    var wrapper = document.getElementById("wrapper-rel-custos");
    var corpo = document.getElementById("corpo-rel-custos");
    var elTotalValor = document.getElementById("total-custos-valor");
    var elTotalQtd = document.getElementById("total-custos-quantidade");

    if (!msgVazia || !wrapper || !corpo) { return; }

    limparConteudoElemento(corpo);

    var resultado = calcularRelatorioCustos(dados);

    if (elTotalValor) {
        elTotalValor.textContent = formatarMoedaRelatorios(resultado.total);
    }
    if (elTotalQtd) {
        elTotalQtd.textContent = String(resultado.quantidade);
    }

    if (resultado.quantidade === 0) {
        msgVazia.hidden = false;
        wrapper.hidden = true;
        return;
    }

    msgVazia.hidden = true;
    wrapper.hidden = false;

    var equipamentos = dados.dados.equipamentos;
    var eventos = dados.dados.eventos;

    for (var i = 0; i < resultado.itens.length; i++) {
        var man = resultado.itens[i];
        var equip = buscarPorIdRelatorios(equipamentos, man.equipamentoId);

        var tr = document.createElement("tr");

        // Equipamento
        var tdEquip = document.createElement("td");
        tdEquip.textContent = formatarEquipamentoRelatorio(equip);
        tr.appendChild(tdEquip);

        // Descrição
        var tdDesc = document.createElement("td");
        tdDesc.textContent = man.descricao;
        tr.appendChild(tdDesc);

        // Conclusão (resolvida pelo histórico de eventos)
        var tdConclusao = document.createElement("td");
        tdConclusao.textContent = obterTextoConclusaoManutencao(man, eventos);
        tr.appendChild(tdConclusao);

        // Custo formatado em BRL
        var tdCusto = document.createElement("td");
        tdCusto.textContent = formatarMoedaRelatorios(man.custo);
        tr.appendChild(tdCusto);

        corpo.appendChild(tr);
    }
}

// ─────────────────────────────────────────────
// 4. Relatório de garantias
// ─────────────────────────────────────────────

/**
 * Classifica a garantia de um equipamento em "vencida", "proxima" ou "vigente".
 * Retorna null quando dataGarantia está vazia ou inválida.
 *
 * Reutiliza TechTrack.dataIsoValida(), TechTrack.obterDataAtualIsoLocal() e
 * TechTrack.garantiaProximaDoVencimento() (RN-10) sem duplicar a lógica de 30 dias.
 *
 * @param {object} equipamento - Objeto equipamento.
 * @param {string} [dataReferenciaIso] - Data opcional ("YYYY-MM-DD") para testes.
 * @returns {"vencida"|"proxima"|"vigente"|null} Classificação da garantia ou null.
 */
function classificarGarantiaEquipamento(equipamento, dataReferenciaIso) {
    if (!equipamento || typeof equipamento.dataGarantia !== "string") {
        return null;
    }

    var garantiaIso = equipamento.dataGarantia.trim();
    if (!TechTrack.dataIsoValida(garantiaIso)) {
        return null;
    }

    var hojeIso = (dataReferenciaIso && TechTrack.dataIsoValida(dataReferenciaIso))
        ? dataReferenciaIso.trim()
        : TechTrack.obterDataAtualIsoLocal();

    if (garantiaIso < hojeIso) {
        return "vencida";
    }

    if (TechTrack.garantiaProximaDoVencimento(equipamento, hojeIso)) {
        return "proxima";
    }

    return "vigente";
}

/**
 * Renderiza o relatório de garantias contendo apenas equipamentos com dataGarantia válida.
 *
 * @param {object} dados - Objeto completo retornado por TechTrack.carregarDados().
 * @param {string} [dataReferenciaIso] - Data opcional ("YYYY-MM-DD") para classificação.
 */
function renderizarRelatorioGarantias(dados, dataReferenciaIso) {
    var msgVazia = document.getElementById("msg-sem-dados-garantias");
    var wrapper = document.getElementById("wrapper-rel-garantias");
    var corpo = document.getElementById("corpo-rel-garantias");

    if (!msgVazia || !wrapper || !corpo) { return; }

    limparConteudoElemento(corpo);

    var equipamentos = dados.dados.equipamentos;
    var itensGarantia = [];

    for (var i = 0; i < equipamentos.length; i++) {
        var equip = equipamentos[i];
        var classificacao = classificarGarantiaEquipamento(equip, dataReferenciaIso);
        if (classificacao !== null) {
            itensGarantia.push({
                equipamento: equip,
                situacao: classificacao
            });
        }
    }

    if (itensGarantia.length === 0) {
        msgVazia.hidden = false;
        wrapper.hidden = true;
        return;
    }

    msgVazia.hidden = true;
    wrapper.hidden = false;

    for (var j = 0; j < itensGarantia.length; j++) {
        var item = itensGarantia[j];
        var eq = item.equipamento;

        var tr = document.createElement("tr");

        // Patrimônio
        var tdPatrimonio = document.createElement("td");
        tdPatrimonio.textContent = eq.patrimonio;
        tr.appendChild(tdPatrimonio);

        // Equipamento
        var tdEquip = document.createElement("td");
        tdEquip.textContent = eq.fabricante + " " + eq.modelo;
        tr.appendChild(tdEquip);

        // Garantia até
        var tdData = document.createElement("td");
        tdData.textContent = TechTrack.formatarData(eq.dataGarantia);
        tr.appendChild(tdData);

        // Situação da garantia (badge)
        var tdSituacao = document.createElement("td");
        tdSituacao.appendChild(criarBadgeRelatorio(
            REL_ROTULOS_GARANTIA[item.situacao],
            REL_CLASSES_BADGE_GARANTIA[item.situacao]
        ));
        tr.appendChild(tdSituacao);

        corpo.appendChild(tr);
    }
}

// ─────────────────────────────────────────────
// 5. Exportação de backup JSON
// ─────────────────────────────────────────────

/**
 * Exporta exatamente o objeto completo armazenado no sistema como arquivo JSON
 * (techtrack-backup.json), sem adicionar propriedades derivadas e sem alterar os dados.
 */
function exportarBackupJson() {
    var dados;
    try {
        dados = TechTrack.carregarDados();
    } catch (erro) {
        var detalheLeitura = (erro && erro.mensagem) ? erro.mensagem : "Erro ao ler os dados atuais.";
        exibirFeedbackElemento("feedback-backup", "Não foi possível exportar o backup: " + detalheLeitura, "erro");
        return;
    }

    var urlTemporaria = null;
    var linkDownload = null;

    try {
        var conteudoJson = JSON.stringify(dados, null, 2);
        var blob = new Blob([conteudoJson], { type: REL_MIME_BACKUP });
        urlTemporaria = URL.createObjectURL(blob);

        linkDownload = document.createElement("a");
        linkDownload.href = urlTemporaria;
        linkDownload.download = REL_NOME_ARQUIVO_BACKUP;
        linkDownload.hidden = true;

        document.body.appendChild(linkDownload);
        linkDownload.click();
    } catch (erroExportacao) {
        exibirFeedbackElemento(
            "feedback-backup",
            "Erro ao gerar o arquivo de backup: " + (erroExportacao.message || "falha inesperada."),
            "erro"
        );
        return;
    } finally {
        if (linkDownload && linkDownload.parentNode) {
            linkDownload.parentNode.removeChild(linkDownload);
        }
        if (urlTemporaria) {
            URL.revokeObjectURL(urlTemporaria);
        }
    }

    exibirFeedbackElemento(
        "feedback-backup",
        "Backup exportado com sucesso (" + REL_NOME_ARQUIVO_BACKUP + ").",
        "sucesso"
    );
}

// ─────────────────────────────────────────────
// 6. Validação completa do backup JSON
// ─────────────────────────────────────────────

/**
 * Valida integralmente um objeto importado de um arquivo de backup antes de
 * autorizar qualquer substituição do armazenamento local.
 *
 * Não modifica o objeto recebido e preserva propriedades adicionais válidas.
 *
 * @param {any} objeto - Objeto resultante de JSON.parse().
 * @returns {{ valido: boolean, erros: string[] }} Resultado detalhado da validação.
 */
function validarBackupCompleto(objeto) {
    var erros = [];

    // 1. Validação do envelope raiz
    if (!objeto || typeof objeto !== "object" || Array.isArray(objeto)) {
        return {
            valido: false,
            erros: ["O arquivo não contém um objeto JSON válido na raiz."]
        };
    }

    if (objeto.versao !== TechTrack.VERSAO_DADOS) {
        erros.push(
            "Versão de dados incompatível (" + String(objeto.versao) +
            "). Versão suportada: " + TechTrack.VERSAO_DADOS + "."
        );
    }

    if (!timestampValidoRelatorios(objeto.atualizadoEm)) {
        erros.push("Campo 'atualizadoEm' ausente ou com data/hora inválida.");
    }

    if (!objeto.dados || typeof objeto.dados !== "object" || Array.isArray(objeto.dados)) {
        erros.push("Campo 'dados' ausente ou inválido.");
        return { valido: false, erros: erros };
    }

    var nomesColecoes = ["equipamentos", "manutencoes", "locais", "tecnicos", "eventos"];
    var colecoesValidas = true;
    for (var c = 0; c < nomesColecoes.length; c++) {
        var nomeCol = nomesColecoes[c];
        if (!Array.isArray(objeto.dados[nomeCol])) {
            erros.push("A coleção obrigatória '" + nomeCol + "' está ausente ou não é um array.");
            colecoesValidas = false;
        }
    }

    if (!colecoesValidas) {
        return { valido: false, erros: erros };
    }

    var locais = objeto.dados.locais;
    var tecnicos = objeto.dados.tecnicos;
    var equipamentos = objeto.dados.equipamentos;
    var manutencoes = objeto.dados.manutencoes;
    var eventos = objeto.dados.eventos;

    // Mapas sem protótipo (Object.create(null)) para evitar colisão com propriedades
    // herdadas de Object.prototype como "constructor", "toString", "hasOwnProperty" ou "__proto__"
    var mapaLocais = Object.create(null);
    var mapaTecnicos = Object.create(null);
    var mapaEquipamentos = Object.create(null);
    var mapaManutencoes = Object.create(null);
    var mapaEventos = Object.create(null);

    // 2. Validação de locais
    for (var iLoc = 0; iLoc < locais.length; iLoc++) {
        var loc = locais[iLoc];
        var refLoc = "Local #" + (iLoc + 1);

        if (!loc || typeof loc !== "object" || Array.isArray(loc)) {
            erros.push(refLoc + " não é um objeto válido.");
            continue;
        }

        if (typeof loc.id !== "string" || loc.id.trim() === "") {
            erros.push(refLoc + " não possui um 'id' válido.");
        } else if (mapaLocais[loc.id]) {
            erros.push("ID duplicado na coleção 'locais': \"" + loc.id + "\".");
        } else {
            mapaLocais[loc.id] = loc;
        }

        if (typeof loc.nome !== "string" || loc.nome.trim() === "") {
            erros.push(refLoc + " possui 'nome' ausente ou vazio.");
        }

        if (loc.descricao !== undefined && typeof loc.descricao !== "string") {
            erros.push(refLoc + " possui 'descricao' em formato inválido (esperado texto).");
        }

        if (!timestampValidoRelatorios(loc.criadoEm)) {
            erros.push(refLoc + " possui 'criadoEm' ausente ou inválido.");
        }
    }

    // 3. Validação de técnicos
    for (var iTec = 0; iTec < tecnicos.length; iTec++) {
        var tec = tecnicos[iTec];
        var refTec = "Técnico #" + (iTec + 1);

        if (!tec || typeof tec !== "object" || Array.isArray(tec)) {
            erros.push(refTec + " não é um objeto válido.");
            continue;
        }

        if (typeof tec.id !== "string" || tec.id.trim() === "") {
            erros.push(refTec + " não possui um 'id' válido.");
        } else if (mapaTecnicos[tec.id]) {
            erros.push("ID duplicado na coleção 'tecnicos': \"" + tec.id + "\".");
        } else {
            mapaTecnicos[tec.id] = tec;
        }

        if (typeof tec.nome !== "string" || tec.nome.trim() === "") {
            erros.push(refTec + " possui 'nome' ausente ou vazio.");
        }

        if (tec.contato !== undefined && typeof tec.contato !== "string") {
            erros.push(refTec + " possui 'contato' em formato inválido (esperado texto).");
        }

        if (typeof tec.ativo !== "boolean") {
            erros.push(refTec + " possui campo 'ativo' ausente ou não booleano.");
        }

        if (!timestampValidoRelatorios(tec.criadoEm)) {
            erros.push(refTec + " possui 'criadoEm' ausente ou inválido.");
        }
    }

    // 4. Validação de equipamentos (incluindo RN-01, RN-02 e RN-03)
    var patrimoniosUsados = Object.create(null);
    var seriesUsadas = Object.create(null);

    for (var iEq = 0; iEq < equipamentos.length; iEq++) {
        var eq = equipamentos[iEq];
        var refEq = "Equipamento #" + (iEq + 1);

        if (!eq || typeof eq !== "object" || Array.isArray(eq)) {
            erros.push(refEq + " não é um objeto válido.");
            continue;
        }

        if (typeof eq.id !== "string" || eq.id.trim() === "") {
            erros.push(refEq + " não possui um 'id' válido.");
        } else if (mapaEquipamentos[eq.id]) {
            erros.push("ID duplicado na coleção 'equipamentos': \"" + eq.id + "\".");
        } else {
            mapaEquipamentos[eq.id] = eq;
        }

        if (typeof eq.patrimonio !== "string" || eq.patrimonio.trim() === "") {
            erros.push(refEq + " possui 'patrimonio' ausente ou vazio.");
        } else {
            var patNorm = normalizarTextoComparacaoRelatorios(eq.patrimonio);
            if (patrimoniosUsados[patNorm]) {
                erros.push("Patrimônio duplicado no backup: \"" + eq.patrimonio + "\".");
            } else {
                patrimoniosUsados[patNorm] = true;
            }
        }

        if (typeof eq.categoria !== "string" || REL_CATEGORIAS_PERMITIDAS.indexOf(eq.categoria) === -1) {
            erros.push(refEq + " possui 'categoria' inválida: \"" + String(eq.categoria) + "\".");
        }

        if (typeof eq.fabricante !== "string" || eq.fabricante.trim() === "") {
            erros.push(refEq + " possui 'fabricante' ausente ou vazio.");
        }

        if (typeof eq.modelo !== "string" || eq.modelo.trim() === "") {
            erros.push(refEq + " possui 'modelo' ausente ou vazio.");
        }

        if (eq.numeroSerie !== undefined) {
            if (typeof eq.numeroSerie !== "string") {
                erros.push(refEq + " possui 'numeroSerie' em formato inválido (esperado texto).");
            } else if (eq.numeroSerie.trim() !== "") {
                var serieNorm = normalizarTextoComparacaoRelatorios(eq.numeroSerie);
                if (seriesUsadas[serieNorm]) {
                    erros.push("Número de série duplicado no backup: \"" + eq.numeroSerie + "\".");
                } else {
                    seriesUsadas[serieNorm] = true;
                }
            }
        }

        if (typeof eq.dataAquisicao !== "string" || !TechTrack.dataIsoValida(eq.dataAquisicao)) {
            erros.push(refEq + " possui 'dataAquisicao' ausente ou inválida.");
        }

        if (eq.dataGarantia !== undefined && eq.dataGarantia !== "") {
            if (typeof eq.dataGarantia !== "string" || !TechTrack.dataIsoValida(eq.dataGarantia)) {
                erros.push(refEq + " possui 'dataGarantia' inválida.");
            }
        }

        if (typeof eq.localId !== "string" || eq.localId.trim() === "") {
            erros.push(refEq + " possui 'localId' ausente ou vazio.");
        } else if (!mapaLocais[eq.localId]) {
            erros.push(refEq + " referencia um local inexistente (\"" + eq.localId + "\").");
        }

        if (
            typeof eq.situacaoAdministrativa !== "string" ||
            REL_SITUACOES_ADMIN_PERMITIDAS.indexOf(eq.situacaoAdministrativa) === -1
        ) {
            erros.push(
                refEq + " possui 'situacaoAdministrativa' inválida: \"" +
                String(eq.situacaoAdministrativa) + "\"."
            );
        }

        if (!timestampValidoRelatorios(eq.criadoEm)) {
            erros.push(refEq + " possui 'criadoEm' ausente ou inválido.");
        }

        if (!timestampValidoRelatorios(eq.atualizadoEm)) {
            erros.push(refEq + " possui 'atualizadoEm' ausente ou inválido.");
        }
    }

    // 5. Validação de manutenções (incluindo integridade referencial e RN-05)
    var manutencaoAtivaPorEquip = Object.create(null);

    for (var iMan = 0; iMan < manutencoes.length; iMan++) {
        var man = manutencoes[iMan];
        var refMan = "Manutenção #" + (iMan + 1);

        if (!man || typeof man !== "object" || Array.isArray(man)) {
            erros.push(refMan + " não é um objeto válido.");
            continue;
        }

        if (typeof man.id !== "string" || man.id.trim() === "") {
            erros.push(refMan + " não possui um 'id' válido.");
        } else if (mapaManutencoes[man.id]) {
            erros.push("ID duplicado na coleção 'manutencoes': \"" + man.id + "\".");
        } else {
            mapaManutencoes[man.id] = man;
        }

        if (typeof man.equipamentoId !== "string" || man.equipamentoId.trim() === "") {
            erros.push(refMan + " possui 'equipamentoId' ausente ou vazio.");
        } else if (!mapaEquipamentos[man.equipamentoId]) {
            erros.push(refMan + " referencia um equipamento inexistente (\"" + man.equipamentoId + "\").");
        }

        if (typeof man.tecnicoId !== "string" || man.tecnicoId.trim() === "") {
            erros.push(refMan + " possui 'tecnicoId' ausente ou vazio.");
        } else if (!mapaTecnicos[man.tecnicoId]) {
            erros.push(refMan + " referencia um técnico inexistente (\"" + man.tecnicoId + "\").");
        }

        if (typeof man.tipo !== "string" || REL_TIPOS_MANUT_PERMITIDOS.indexOf(man.tipo) === -1) {
            erros.push(refMan + " possui 'tipo' inválido: \"" + String(man.tipo) + "\".");
        }

        if (typeof man.prioridade !== "string" || REL_PRIORIDADES_PERMITIDAS.indexOf(man.prioridade) === -1) {
            erros.push(refMan + " possui 'prioridade' inválida: \"" + String(man.prioridade) + "\".");
        }

        if (typeof man.descricao !== "string" || man.descricao.trim() === "") {
            erros.push(refMan + " possui 'descricao' ausente ou vazia.");
        }

        if (man.prazo !== undefined && man.prazo !== "") {
            if (typeof man.prazo !== "string" || !TechTrack.dataIsoValida(man.prazo)) {
                erros.push(refMan + " possui 'prazo' inválido.");
            }
        }

        if (man.custo !== undefined) {
            if (typeof man.custo !== "number" || !isFinite(man.custo) || man.custo < 0) {
                erros.push(refMan + " possui 'custo' inválido (deve ser número finito maior ou igual a zero).");
            }
        }

        if (typeof man.estado !== "string" || REL_ESTADOS_MANUT_PERMITIDOS.indexOf(man.estado) === -1) {
            erros.push(refMan + " possui 'estado' inválido: \"" + String(man.estado) + "\".");
        } else if (
            REL_ESTADOS_ATIVOS_MANUT.indexOf(man.estado) !== -1 &&
            typeof man.equipamentoId === "string" &&
            man.equipamentoId.trim() !== ""
        ) {
            // RN-05: não pode haver duas manutenções abertas ou em andamento para o mesmo equipamento
            if (manutencaoAtivaPorEquip[man.equipamentoId]) {
                erros.push(
                    "Regra RN-05 violada: o equipamento \"" + man.equipamentoId +
                    "\" possui mais de uma manutenção ativa (aberta ou em andamento)."
                );
            } else {
                manutencaoAtivaPorEquip[man.equipamentoId] = man.id;
            }
        }

        if (!timestampValidoRelatorios(man.criadoEm)) {
            erros.push(refMan + " possui 'criadoEm' ausente ou inválido.");
        }

        if (!timestampValidoRelatorios(man.atualizadoEm)) {
            erros.push(refMan + " possui 'atualizadoEm' ausente ou inválido.");
        }
    }

    // 6. Validação de eventos históricos
    for (var iEv = 0; iEv < eventos.length; iEv++) {
        var ev = eventos[iEv];
        var refEv = "Evento #" + (iEv + 1);

        if (!ev || typeof ev !== "object" || Array.isArray(ev)) {
            erros.push(refEv + " não é um objeto válido.");
            continue;
        }

        if (typeof ev.id !== "string" || ev.id.trim() === "") {
            erros.push(refEv + " não possui um 'id' válido.");
        } else if (mapaEventos[ev.id]) {
            erros.push("ID duplicado na coleção 'eventos': \"" + ev.id + "\".");
        } else {
            mapaEventos[ev.id] = ev;
        }

        var ehEventoEquip = REL_EVENTOS_EQUIPAMENTO.indexOf(ev.tipo) !== -1;
        var ehEventoManut = REL_EVENTOS_MANUTENCAO.indexOf(ev.tipo) !== -1;

        if (!ehEventoEquip && !ehEventoManut) {
            erros.push(refEv + " possui 'tipo' desconhecido: \"" + String(ev.tipo) + "\".");
        }

        if (typeof ev.descricao !== "string" || ev.descricao.trim() === "") {
            erros.push(refEv + " possui 'descricao' ausente ou vazia.");
        }

        if (!timestampValidoRelatorios(ev.criadoEm)) {
            erros.push(refEv + " possui 'criadoEm' ausente ou inválido.");
        }

        if (ev.dados !== undefined) {
            if (!ev.dados || typeof ev.dados !== "object" || Array.isArray(ev.dados)) {
                erros.push(refEv + " possui campo 'dados' em formato inválido (esperado objeto).");
            }
        }

        if (ehEventoEquip) {
            if (typeof ev.equipamentoId !== "string" || ev.equipamentoId.trim() === "") {
                erros.push(refEv + " (tipo '" + ev.tipo + "') exige 'equipamentoId'.");
            } else if (!mapaEquipamentos[ev.equipamentoId]) {
                erros.push(refEv + " referencia um equipamento inexistente (\"" + ev.equipamentoId + "\").");
            }

            if (ev.manutencaoId !== undefined && ev.manutencaoId !== "") {
                if (typeof ev.manutencaoId !== "string" || !mapaManutencoes[ev.manutencaoId]) {
                    erros.push(refEv + " referencia uma manutenção inexistente (\"" + String(ev.manutencaoId) + "\").");
                }
            }
        } else if (ehEventoManut) {
            var manutRelacionada = null;

            if (typeof ev.manutencaoId !== "string" || ev.manutencaoId.trim() === "") {
                erros.push(refEv + " (tipo '" + ev.tipo + "') exige 'manutencaoId'.");
            } else if (!mapaManutencoes[ev.manutencaoId]) {
                erros.push(refEv + " referencia uma manutenção inexistente (\"" + ev.manutencaoId + "\").");
            } else {
                manutRelacionada = mapaManutencoes[ev.manutencaoId];
            }

            if (typeof ev.equipamentoId !== "string" || ev.equipamentoId.trim() === "") {
                erros.push(refEv + " (tipo '" + ev.tipo + "') exige 'equipamentoId'.");
            } else if (!mapaEquipamentos[ev.equipamentoId]) {
                erros.push(refEv + " referencia um equipamento inexistente (\"" + ev.equipamentoId + "\").");
            } else if (manutRelacionada && manutRelacionada.equipamentoId !== ev.equipamentoId) {
                erros.push(
                    refEv + " possui 'equipamentoId' (\"" + ev.equipamentoId +
                    "\") incompatível com a manutenção relacionada (\"" + manutRelacionada.equipamentoId + "\")."
                );
            }
        }
    }

    return {
        valido: erros.length === 0,
        erros: erros
    };
}

// ─────────────────────────────────────────────
// 7. Importação e restauração de backup JSON
// ─────────────────────────────────────────────

/**
 * Monta a mensagem de confirmação explícita exibida ao usuário antes de
 * substituir todos os dados do navegador pelo conteúdo do backup validado.
 *
 * @param {object} backupValidado - Objeto de backup já validado.
 * @returns {string} Texto completo para window.confirm().
 */
function montarMensagemConfirmacaoBackup(backupValidado) {
    var d = backupValidado.dados;
    return (
        "A restauração substituirá TODOS os dados atualmente salvos neste navegador:\n" +
        "equipamentos, manutenções, locais, técnicos e histórico.\n\n" +
        "O arquivo contém:\n" +
        "- " + d.equipamentos.length + " equipamentos\n" +
        "- " + d.manutencoes.length + " manutenções\n" +
        "- " + d.locais.length + " locais\n" +
        "- " + d.tecnicos.length + " técnicos\n" +
        "- " + d.eventos.length + " eventos históricos\n\n" +
        "Recomenda-se exportar um backup dos dados atuais antes de continuar.\n\n" +
        "Deseja realmente substituir os dados?"
    );
}

/**
 * Lê, interpreta, valida e restaura um arquivo JSON selecionado pelo usuário.
 * Utiliza File.text() com async/await para leitura assíncrona do arquivo.
 *
 * Regra fundamental: nenhum dado atual é modificado antes de todas as
 * validações serem aprovadas e o usuário confirmar explicitamente.
 */
async function importarBackupJson() {
    // Impede execuções concorrentes em caso de duplo clique
    if (importacaoBackupEmAndamento) {
        return;
    }

    var campoArquivo = document.getElementById("campo-arquivo-backup");
    var btnImportar = document.getElementById("btn-importar");

    if (!campoArquivo || !campoArquivo.files || campoArquivo.files.length === 0) {
        exibirFeedbackElemento(
            "feedback-backup",
            "Selecione um arquivo de backup (.json) antes de clicar em Importar.",
            "aviso"
        );
        return;
    }

    var arquivo = campoArquivo.files[0];
    importacaoBackupEmAndamento = true;
    if (btnImportar) {
        btnImportar.disabled = true;
    }

    try {
        // 1. Leitura assíncrona do arquivo selecionado (Promises + async/await)
        var conteudoTexto;
        try {
            conteudoTexto = await arquivo.text();
        } catch (erroLeitura) {
            exibirFeedbackElemento(
                "feedback-backup",
                "Não foi possível ler o arquivo selecionado: " + (erroLeitura.message || "falha de leitura."),
                "erro"
            );
            return;
        }

        // 2. Conversão de texto JSON para objeto JavaScript
        var objetoImportado;
        try {
            objetoImportado = JSON.parse(conteudoTexto);
        } catch (erroJson) {
            exibirFeedbackElemento(
                "feedback-backup",
                "O arquivo selecionado não contém um JSON válido. Os dados atuais foram preservados.",
                "erro"
            );
            return;
        }

        // 3. Validação completa do envelope, entidades, regras e relacionamentos
        var validacao = validarBackupCompleto(objetoImportado);
        if (!validacao.valido) {
            var resumoErros = validacao.erros.slice(0, 3).join(" ");
            if (validacao.erros.length > 3) {
                resumoErros += " (e mais " + (validacao.erros.length - 3) + " inconsistência(s)).";
            }
            exibirFeedbackElemento(
                "feedback-backup",
                "Backup rejeitado na validação. Os dados atuais foram preservados. Detalhes: " + resumoErros,
                "erro"
            );
            return;
        }

        // 4. Confirmação explícita apresentando o resumo dos dados encontrados
        var mensagemConfirmacao = montarMensagemConfirmacaoBackup(objetoImportado);
        var confirmado = window.confirm(mensagemConfirmacao);
        if (!confirmado) {
            exibirFeedbackElemento(
                "feedback-backup",
                "Importação cancelada pelo usuário. Nenhum dado foi alterado.",
                "aviso"
            );
            return;
        }

        // 5. Restauração integral em uma única chamada a TechTrack.salvarDados()
        try {
            TechTrack.salvarDados(objetoImportado);
        } catch (erroGravacao) {
            var detalheGravacao = (erroGravacao && erroGravacao.mensagem)
                ? erroGravacao.mensagem
                : "erro desconhecido ao salvar os dados.";
            exibirFeedbackElemento(
                "feedback-backup",
                "Falha ao restaurar o backup: " + detalheGravacao,
                "erro"
            );
            return;
        }

        // 6. Limpar campo de arquivo, recarregar e renderizar novamente os relatórios
        campoArquivo.value = "";
        carregarERenderizarRelatorios(dataReferenciaRelatoriosAtual);

        exibirFeedbackElemento(
            "feedback-backup",
            "Backup restaurado com sucesso. Todos os relatórios foram atualizados.",
            "sucesso"
        );
    } finally {
        importacaoBackupEmAndamento = false;
        if (btnImportar) {
            btnImportar.disabled = false;
        }
    }
}
