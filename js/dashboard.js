/**
 * dashboard.js — TechTrack
 *
 * Responsabilidades:
 *   - Carregar os dados do sistema via TechTrack.carregarDados() (somente leitura).
 *   - Calcular dinamicamente os indicadores de equipamentos, manutenções e alertas:
 *       * Equipamentos: total cadastrado, operacionais (RN-08) e em manutenção (RN-08).
 *       * Manutenções: abertas (estado === "aberta") e atrasadas (RN-09).
 *       * Alertas: garantias que vencem nos próximos 30 dias (RN-10).
 *   - Renderizar o histórico global com as 10 atividades mais recentes,
 *     ordenadas da mais recente para a mais antiga, sem alterar os dados salvos.
 *   - Tratar estados vazios e erros de leitura sem exibir zeros falsos.
 *
 * Carregado APÓS dados.js, funcoes.js e armazenamento.js somente em index.html.
 * Nenhum indicador calculado é persistido no localStorage.
 *
 * Relacionado às aulas: 7 (arrays, objetos e funções), 8.1 e 8.2 (eventos e DOM),
 *   9.1 e 9.2 (JSON e Web Storage).
 */

window.TechTrack = window.TechTrack || {};

// ─────────────────────────────────────────────
// Constantes do Dashboard
// ─────────────────────────────────────────────

var LIMITE_ATIVIDADES_DASHBOARD = 10;

// ─────────────────────────────────────────────
// Inicialização
// ─────────────────────────────────────────────

document.addEventListener("DOMContentLoaded", function () {
    if (document.getElementById("indicadores-equipamentos")) {
        inicializarDashboard();
    }
});

/**
 * Carrega os dados do armazenamento central e renderiza indicadores e atividades.
 * Em caso de erro de leitura, mantém os valores iniciais ("—") e exibe mensagem
 * acessível sem sobrescrever nenhum dado.
 *
 * @param {string} [dataReferenciaIso] - Data opcional ("YYYY-MM-DD") para testes determinísticos.
 */
function inicializarDashboard(dataReferenciaIso) {
    var dados;
    try {
        dados = TechTrack.carregarDados();
    } catch (erro) {
        var detalhe = (erro && erro.mensagem) ? erro.mensagem : "Erro desconhecido ao ler os dados.";
        exibirErroDashboard("Não foi possível carregar os dados do Dashboard: " + detalhe);
        return;
    }

    ocultarFeedbackDashboard();

    var indicadores = calcularIndicadoresDashboard(dados, dataReferenciaIso);
    renderizarIndicadoresDashboard(indicadores);
    renderizarAtividadesRecentes(dados.dados.eventos, dados.dados.equipamentos);
}

// ─────────────────────────────────────────────
// Cálculo dos indicadores (somente leitura)
// ─────────────────────────────────────────────

/**
 * Calcula todos os indicadores do Dashboard a partir dos arrays reais.
 * Reutiliza integralmente as regras centrais definidas em funcoes.js:
 *   - TechTrack.calcularSituacaoOperacional() (RN-08)
 *   - TechTrack.manutencaoEstaAtrasada() (RN-09)
 *   - TechTrack.garantiaProximaDoVencimento() (RN-10)
 *
 * @param {object} dados - Objeto completo retornado por TechTrack.carregarDados().
 * @param {string} [dataReferenciaIso] - Data de referência opcional ("YYYY-MM-DD").
 * @returns {object} Totais calculados para os cards do Dashboard.
 */
function calcularIndicadoresDashboard(dados, dataReferenciaIso) {
    var equipamentos = dados.dados.equipamentos;
    var manutencoes = dados.dados.manutencoes;

    var totalEquipamentos = equipamentos.length;
    var totalOperacionais = 0;
    var totalEmManutencao = 0;
    var totalGarantiasVencendo = 0;

    for (var i = 0; i < equipamentos.length; i++) {
        var equip = equipamentos[i];
        var situacaoOp = TechTrack.calcularSituacaoOperacional(equip, manutencoes);

        if (situacaoOp === "operacional") {
            totalOperacionais++;
        } else if (situacaoOp === "em_manutencao") {
            totalEmManutencao++;
        }

        // RN-10: hoje <= dataGarantia <= hoje + 30 dias
        if (TechTrack.garantiaProximaDoVencimento(equip, dataReferenciaIso)) {
            totalGarantiasVencendo++;
        }
    }

    var totalManutAbertas = 0;
    var totalManutAtrasadas = 0;

    for (var j = 0; j < manutencoes.length; j++) {
        var manut = manutencoes[j];

        // Indicador "Abertas" contabiliza estritamente estado === "aberta"
        if (manut.estado === "aberta") {
            totalManutAbertas++;
        }

        // Indicador "Atrasadas" reutiliza a RN-09 centralizada em funcoes.js
        if (TechTrack.manutencaoEstaAtrasada(manut, dataReferenciaIso)) {
            totalManutAtrasadas++;
        }
    }

    return {
        totalEquipamentos: totalEquipamentos,
        totalOperacionais: totalOperacionais,
        totalEmManutencao: totalEmManutencao,
        totalManutAbertas: totalManutAbertas,
        totalManutAtrasadas: totalManutAtrasadas,
        totalGarantiasVencendo: totalGarantiasVencendo
    };
}

/**
 * Atualiza os valores numéricos nos cards do Dashboard usando textContent.
 *
 * @param {object} indicadores - Totais calculados por calcularIndicadoresDashboard().
 */
function renderizarIndicadoresDashboard(indicadores) {
    definirTextoIndicador("total-equipamentos", indicadores.totalEquipamentos);
    definirTextoIndicador("total-operacionais", indicadores.totalOperacionais);
    definirTextoIndicador("total-em-manutencao", indicadores.totalEmManutencao);
    definirTextoIndicador("total-manut-abertas", indicadores.totalManutAbertas);
    definirTextoIndicador("total-manut-atrasadas", indicadores.totalManutAtrasadas);
    definirTextoIndicador("total-garantias-vencendo", indicadores.totalGarantiasVencendo);
}

/**
 * Atualiza o texto de um indicador individual, caso o elemento exista no DOM.
 *
 * @param {string} idElemento - ID do elemento <span>.
 * @param {number} valor - Número calculado.
 */
function definirTextoIndicador(idElemento, valor) {
    var el = document.getElementById(idElemento);
    if (el) {
        el.textContent = String(valor);
    }
}

// ─────────────────────────────────────────────
// Histórico global e atividades recentes
// ─────────────────────────────────────────────

/**
 * Retorna uma cópia ordenada dos eventos mais recentes, limitada a `limite` itens,
 * sem modificar o array original recebido.
 *
 * Ordenação:
 *   1. Timestamp criadoEm mais recente primeiro.
 *   2. Em caso de empate exato de timestamp, o evento inserido mais tarde
 *      no array original (maior índice) aparece primeiro.
 *
 * @param {Array} eventos - Lista original de eventos em dados.dados.eventos.
 * @param {number} limite - Quantidade máxima de eventos a retornar.
 * @returns {Array} Novo array com os eventos mais recentes.
 */
function obterEventosRecentesDashboard(eventos, limite) {
    if (!Array.isArray(eventos) || eventos.length === 0) {
        return [];
    }

    // Criar cópia com índice original para não alterar dados.dados.eventos
    var copia = [];
    for (var i = 0; i < eventos.length; i++) {
        copia.push({ evento: eventos[i], indice: i });
    }

    copia.sort(function (a, b) {
        var tempoA = new Date(a.evento.criadoEm).getTime() || 0;
        var tempoB = new Date(b.evento.criadoEm).getTime() || 0;

        if (tempoB !== tempoA) {
            return tempoB - tempoA;
        }
        return b.indice - a.indice;
    });

    var selecionados = copia.slice(0, limite);
    var resultado = [];
    for (var j = 0; j < selecionados.length; j++) {
        resultado.push(selecionados[j].evento);
    }

    return resultado;
}

/**
 * Procura um equipamento pelo ID para compor o link de detalhes na atividade.
 *
 * @param {Array} equipamentos - Lista de equipamentos cadastrados.
 * @param {string} equipamentoId - ID do equipamento relacionado ao evento.
 * @returns {object|null} Equipamento encontrado ou null.
 */
function buscarEquipamentoDashboard(equipamentos, equipamentoId) {
    if (!equipamentoId || !Array.isArray(equipamentos)) {
        return null;
    }

    for (var i = 0; i < equipamentos.length; i++) {
        if (equipamentos[i].id === equipamentoId) {
            return equipamentos[i];
        }
    }

    return null;
}

/**
 * Renderiza a seção de atividades recentes no Dashboard.
 * Todos os conteúdos textuais são criados com createElement e textContent (sem innerHTML).
 *
 * @param {Array} eventos - Lista completa de eventos do sistema.
 * @param {Array} equipamentos - Lista de equipamentos para resolver links válidos.
 */
function renderizarAtividadesRecentes(eventos, equipamentos) {
    var msgVazia = document.getElementById("msg-sem-atividades");
    var lista = document.getElementById("lista-eventos");

    if (!msgVazia || !lista) {
        return;
    }

    while (lista.firstChild) {
        lista.removeChild(lista.firstChild);
    }

    var recentes = obterEventosRecentesDashboard(eventos, LIMITE_ATIVIDADES_DASHBOARD);

    if (recentes.length === 0) {
        msgVazia.hidden = false;
        lista.hidden = true;
        return;
    }

    msgVazia.hidden = true;
    lista.hidden = false;

    for (var i = 0; i < recentes.length; i++) {
        var item = criarItemAtividadeDashboard(recentes[i], equipamentos);
        lista.appendChild(item);
    }
}

/**
 * Constrói um elemento <li> representando uma atividade do histórico global.
 *
 * @param {object} evento - Objeto evento histórico.
 * @param {Array} equipamentos - Lista de equipamentos para resolução de vínculo.
 * @returns {HTMLElement} Item <li> pronto para inserção em #lista-eventos.
 */
function criarItemAtividadeDashboard(evento, equipamentos) {
    var li = document.createElement("li");
    li.className = "evento-item";

    // Descrição principal do evento
    var spanDescricao = document.createElement("span");
    spanDescricao.className = "evento-descricao";
    spanDescricao.textContent = evento.descricao || "Atividade registrada";
    li.appendChild(spanDescricao);

    // Vínculo com o equipamento, somente se ele existir nos dados atuais
    if (evento.equipamentoId) {
        var equip = buscarEquipamentoDashboard(equipamentos, evento.equipamentoId);
        if (equip) {
            var spanEquip = document.createElement("span");
            spanEquip.className = "evento-equipamento";
            spanEquip.appendChild(document.createTextNode("Equipamento: "));

            var linkEquip = document.createElement("a");
            linkEquip.href = "equipamento.html?id=" + encodeURIComponent(equip.id);
            linkEquip.textContent = equip.patrimonio + " — " + equip.fabricante + " " + equip.modelo;

            spanEquip.appendChild(linkEquip);
            li.appendChild(spanEquip);
        }
    }

    // Data e hora formatadas
    var spanData = document.createElement("span");
    spanData.className = "evento-data";
    spanData.textContent = TechTrack.formatarDataHora(evento.criadoEm);
    li.appendChild(spanData);

    return li;
}

// ─────────────────────────────────────────────
// Feedback de erro
// ─────────────────────────────────────────────

/**
 * Exibe mensagem de erro acessível no Dashboard sem remover os dados salvos.
 *
 * @param {string} mensagem - Texto explicativo do erro.
 */
function exibirErroDashboard(mensagem) {
    var feedback = document.getElementById("feedback-dashboard");
    if (feedback) {
        feedback.className = "mensagem-feedback erro";
        feedback.textContent = mensagem;
        feedback.hidden = false;
    }

    var lista = document.getElementById("lista-eventos");
    if (lista) {
        while (lista.firstChild) {
            lista.removeChild(lista.firstChild);
        }
        lista.hidden = true;
    }
}

/**
 * Oculta o elemento de feedback quando o carregamento ocorre sem erros.
 */
function ocultarFeedbackDashboard() {
    var feedback = document.getElementById("feedback-dashboard");
    if (feedback) {
        feedback.hidden = true;
        feedback.textContent = "";
        feedback.className = "mensagem-feedback";
    }
}
