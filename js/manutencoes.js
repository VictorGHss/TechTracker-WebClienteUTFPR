/**
 * manutencoes.js — TechTrack
 *
 * Responsabilidades:
 *   - Cadastro, listagem, edição, conclusão e cancelamento de ordens de manutenção.
 *   - Validação das regras de negócio RN-04 (equipamento elegível),
 *     RN-05 (uma manutenção ativa por equipamento), RN-06 (técnico ativo)
 *     e RN-09 (identificação de manutenções atrasadas).
 *   - Preservação integral dos registros (sem exclusão física de manutenções).
 *   - Filtros simultâneos por situação e prioridade.
 *   - Registro automático de eventos históricos em dados.dados.eventos
 *     (manutencao_aberta, manutencao_atualizada, manutencao_concluida, manutencao_cancelada).
 *   - Persistência exclusivamente via TechTrack.carregarDados() e TechTrack.salvarDados().
 *
 * Carregado APÓS dados.js, funcoes.js e armazenamento.js somente em manutencoes.html.
 *
 * Relacionado às aulas: 3 (formulários HTML), 7 (objetos, arrays e funções),
 *   8.1 e 8.2 (eventos e manipulação do DOM), 9.1 e 9.2 (JSON e Web Storage).
 */

window.TechTrack = window.TechTrack || {};

// ─────────────────────────────────────────────
// Constantes e rótulos do módulo de manutenções
// ─────────────────────────────────────────────

var TIPOS_MANUTENCAO_PERMITIDOS = ["preventiva", "corretiva", "instalacao", "outro"];

var MANUT_ROTULOS_TIPO = {
    preventiva: "Preventiva",
    corretiva: "Corretiva",
    instalacao: "Instalação",
    outro: "Outro"
};

var PRIORIDADES_MANUTENCAO_PERMITIDAS = ["baixa", "media", "alta", "critica"];

var ROTULOS_PRIORIDADE_MANUTENCAO = {
    baixa: "Baixa",
    media: "Média",
    alta: "Alta",
    critica: "Crítica"
};

var CLASSES_BADGE_PRIORIDADE = {
    baixa: "badge-baixa",
    media: "badge-media",
    alta: "badge-alta",
    critica: "badge-critica"
};

var ESTADOS_MANUTENCAO_PERMITIDOS = ["aberta", "em_andamento", "concluida", "cancelada"];
var ESTADOS_ATIVOS_MANUTENCAO = ["aberta", "em_andamento"];

var MANUT_ROTULOS_ESTADO = {
    aberta: "Aberta",
    em_andamento: "Em andamento",
    concluida: "Concluída",
    cancelada: "Cancelada"
};

var CLASSES_BADGE_ESTADO_MANUTENCAO = {
    aberta: "badge-aberta",
    em_andamento: "badge-andamento",
    concluida: "badge-concluida",
    cancelada: "badge-cancelada"
};

var IDS_ERROS_FORM_MANUTENCAO = [
    "manutencao-equipamento-erro",
    "manutencao-tecnico-erro",
    "manutencao-tipo-erro",
    "manutencao-prioridade-erro",
    "manutencao-descricao-erro",
    "manutencao-prazo-erro",
    "manutencao-custo-erro",
    "manutencao-estado-erro"
];

// ─────────────────────────────────────────────
// Inicialização
// ─────────────────────────────────────────────

document.addEventListener("DOMContentLoaded", function () {
    if (document.getElementById("form-manutencao")) {
        inicializarPaginaManutencoes();
    }
});

/**
 * Registra os eventos da página manutencoes.html e renderiza o estado inicial.
 */
function inicializarPaginaManutencoes() {
    var btnNova = document.getElementById("btn-nova-manutencao");
    var btnCancelar = document.getElementById("btn-cancelar-manutencao");
    var form = document.getElementById("form-manutencao");
    var filtroEstado = document.getElementById("filtro-estado-manut");
    var filtroPrioridade = document.getElementById("filtro-prioridade-manut");

    if (btnNova) {
        btnNova.addEventListener("click", abrirFormularioNovaManutencao);
    }
    if (btnCancelar) {
        btnCancelar.addEventListener("click", fecharFormularioManutencao);
    }
    if (form) {
        form.addEventListener("submit", salvarManutencao);
    }
    if (filtroEstado) {
        filtroEstado.addEventListener("change", renderizarManutencoes);
    }
    if (filtroPrioridade) {
        filtroPrioridade.addEventListener("change", renderizarManutencoes);
    }

    atualizarAvisosPrerequisitosManutencao();
    renderizarManutencoes();
}

// ─────────────────────────────────────────────
// Identificação de atrasos (RN-09) e utilitários
// ─────────────────────────────────────────────

/**
 * Retorna a data atual no horário local do navegador no formato "YYYY-MM-DD".
 * Evita deslocamentos de fuso horário ao comparar com datas de prazo.
 *
 * @returns {string} Data local no formato "YYYY-MM-DD".
 */
function obterDataAtualIsoLocal() {
    var hoje = new Date();
    var ano = hoje.getFullYear();
    var mes = String(hoje.getMonth() + 1).padStart(2, "0");
    var dia = String(hoje.getDate()).padStart(2, "0");
    return ano + "-" + mes + "-" + dia;
}

/**
 * Verifica se uma manutenção está atrasada conforme a RN-09:
 *   - estado deve ser "aberta" ou "em_andamento";
 *   - prazo deve estar preenchido;
 *   - prazo ("YYYY-MM-DD") deve ser estritamente anterior à data local atual.
 *
 * Manutenções concluídas, canceladas, sem prazo ou com prazo igual à data atual
 * nunca são consideradas atrasadas.
 *
 * @param {object} manutencao - Objeto manutenção.
 * @param {string} [dataAtualIso] - Data de referência opcional ("YYYY-MM-DD").
 * @returns {boolean} true se a manutenção estiver atrasada.
 */
TechTrack.manutencaoEstaAtrasada = function (manutencao, dataAtualIso) {
    if (!manutencao || !manutencao.prazo) {
        return false;
    }

    if (ESTADOS_ATIVOS_MANUTENCAO.indexOf(manutencao.estado) === -1) {
        return false;
    }

    var prazoTexto = String(manutencao.prazo).trim();
    if (!dataIsoManutencaoValida(prazoTexto)) {
        return false;
    }

    var referencia = dataAtualIso || obterDataAtualIsoLocal();
    return prazoTexto < referencia;
};

/**
 * Verifica se um texto representa uma data real de calendário no formato "YYYY-MM-DD".
 *
 * @param {string} valor - Texto da data.
 * @returns {boolean} true se a data for válida.
 */
function dataIsoManutencaoValida(valor) {
    if (!valor || typeof valor !== "string") {
        return false;
    }

    var texto = valor.trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) {
        return false;
    }

    var partes = texto.split("-");
    var ano = parseInt(partes[0], 10);
    var mes = parseInt(partes[1], 10);
    var dia = parseInt(partes[2], 10);

    var data = new Date(Date.UTC(ano, mes - 1, dia));
    return (
        data.getUTCFullYear() === ano &&
        data.getUTCMonth() === mes - 1 &&
        data.getUTCDate() === dia
    );
}

/**
 * Formata um valor numérico como moeda brasileira (Real — pt-BR / BRL) para exibição.
 * Não modifica o número armazenado no objeto da manutenção.
 *
 * @param {number} valor - Custo numérico.
 * @returns {string} Texto formatado (ex.: "R$ 150,00").
 */
function formatarMoedaManutencao(valor) {
    if (typeof valor !== "number" || !isFinite(valor)) {
        return "";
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
 * Verifica se um equipamento já possui alguma manutenção ativa ("aberta" ou "em_andamento").
 *
 * @param {Array} manutencoes - Lista de manutenções do sistema.
 * @param {string} equipamentoId - ID do equipamento verificado.
 * @param {string} [idManutencaoIgnorar] - ID da própria manutenção durante edição.
 * @returns {boolean} true se existir outra manutenção ativa para o equipamento.
 */
function equipamentoPossuiManutencaoAtiva(manutencoes, equipamentoId, idManutencaoIgnorar) {
    for (var i = 0; i < manutencoes.length; i++) {
        var man = manutencoes[i];
        if (idManutencaoIgnorar && man.id === idManutencaoIgnorar) {
            continue;
        }
        if (
            man.equipamentoId === equipamentoId &&
            ESTADOS_ATIVOS_MANUTENCAO.indexOf(man.estado) !== -1
        ) {
            return true;
        }
    }
    return false;
}

/**
 * Busca um equipamento pelo ID.
 *
 * @param {Array} equipamentos - Lista de equipamentos.
 * @param {string} id - Identificador procurado.
 * @returns {object|null} Equipamento encontrado ou null.
 */
function buscarEquipamentoPorIdManutencao(equipamentos, id) {
    for (var i = 0; i < equipamentos.length; i++) {
        if (equipamentos[i].id === id) {
            return equipamentos[i];
        }
    }
    return null;
}

/**
 * Busca um técnico pelo ID.
 *
 * @param {Array} tecnicos - Lista de técnicos.
 * @param {string} id - Identificador procurado.
 * @returns {object|null} Técnico encontrado ou null.
 */
function buscarTecnicoPorIdManutencao(tecnicos, id) {
    for (var i = 0; i < tecnicos.length; i++) {
        if (tecnicos[i].id === id) {
            return tecnicos[i];
        }
    }
    return null;
}

/**
 * Monta uma identificação legível do equipamento (patrimônio + fabricante + modelo).
 *
 * @param {object|null} equipamento - Objeto equipamento.
 * @returns {string} Identificação amigável.
 */
function formatarIdentificacaoEquipamento(equipamento) {
    if (!equipamento) {
        return "Equipamento não encontrado";
    }
    return equipamento.patrimonio + " — " + equipamento.fabricante + " " + equipamento.modelo;
}

/**
 * Exibe uma mensagem de feedback geral da página e a remove após 5 segundos.
 *
 * @param {string} texto - Mensagem para o usuário.
 * @param {string} tipo - "sucesso", "erro" ou "aviso".
 */
function exibirFeedbackManutencao(texto, tipo) {
    var el = document.getElementById("feedback-manutencoes");
    if (!el) { return; }

    el.className = "mensagem-feedback " + tipo;
    el.textContent = texto;
    el.hidden = false;

    clearTimeout(el._timeoutFeedback);
    el._timeoutFeedback = setTimeout(function () {
        el.hidden = true;
        el.textContent = "";
        el.className = "mensagem-feedback";
    }, 5000);
}

/**
 * Exibe mensagem de erro inline em um campo do formulário de manutenção.
 *
 * @param {string} idErro - ID do <span> de erro.
 * @param {string} texto - Mensagem de erro.
 */
function exibirErroCampoManutencao(idErro, texto) {
    var el = document.getElementById(idErro);
    if (!el) { return; }
    el.textContent = texto;
}

/**
 * Limpa todas as mensagens de erro inline do formulário de manutenção.
 */
function limparErrosFormManutencao() {
    for (var i = 0; i < IDS_ERROS_FORM_MANUTENCAO.length; i++) {
        var el = document.getElementById(IDS_ERROS_FORM_MANUTENCAO[i]);
        if (el) {
            el.textContent = "";
        }
    }
}

// ─────────────────────────────────────────────
// Pré-requisitos e selects dinâmicos
// ─────────────────────────────────────────────

/**
 * Atualiza o aviso de pré-requisitos na página quando não há equipamentos elegíveis
 * (ativos e sem manutenção ativa) ou quando não há técnicos ativos cadastrados.
 * Constrói os links usando apenas nós DOM (sem innerHTML).
 */
function atualizarAvisosPrerequisitosManutencao() {
    var aviso = document.getElementById("aviso-prerequisitos-manut");
    if (!aviso) { return; }

    var dados;
    try {
        dados = TechTrack.carregarDados();
    } catch (erro) {
        return;
    }

    var equipamentosElegiveis = obterEquipamentosElegiveis(dados.dados.equipamentos, dados.dados.manutencoes);
    var tecnicosAtivos = obterTecnicosAtivos(dados.dados.tecnicos);

    while (aviso.firstChild) {
        aviso.removeChild(aviso.firstChild);
    }

    var faltamEquipamentos = equipamentosElegiveis.length === 0;
    var faltamTecnicos = tecnicosAtivos.length === 0;

    if (!faltamEquipamentos && !faltamTecnicos) {
        aviso.hidden = true;
        return;
    }

    if (faltamEquipamentos) {
        aviso.appendChild(document.createTextNode(
            "Não há equipamentos elegíveis (ativos e sem manutenção em andamento) para abrir nova manutenção. "
        ));
        var linkEquip = document.createElement("a");
        linkEquip.href = "equipamentos.html";
        linkEquip.textContent = "Gerenciar equipamentos";
        aviso.appendChild(linkEquip);
        aviso.appendChild(document.createTextNode(faltamTecnicos ? ". " : "."));
    }

    if (faltamTecnicos) {
        aviso.appendChild(document.createTextNode(
            "Não há técnicos ativos disponíveis para atribuição. "
        ));
        var linkTec = document.createElement("a");
        linkTec.href = "cadastros.html";
        linkTec.textContent = "Ir para Cadastros";
        aviso.appendChild(linkTec);
        aviso.appendChild(document.createTextNode("."));
    }

    aviso.hidden = false;
}

/**
 * Retorna equipamentos elegíveis para nova manutenção (RN-04 + RN-05):
 * administrativamente ativos e sem manutenção aberta ou em andamento.
 *
 * @param {Array} equipamentos - Lista de equipamentos.
 * @param {Array} manutencoes - Lista de manutenções.
 * @returns {Array} Equipamentos elegíveis.
 */
function obterEquipamentosElegiveis(equipamentos, manutencoes) {
    var elegiveis = [];
    for (var i = 0; i < equipamentos.length; i++) {
        var equip = equipamentos[i];
        if (
            equip.situacaoAdministrativa === "ativo" &&
            !equipamentoPossuiManutencaoAtiva(manutencoes, equip.id, null)
        ) {
            elegiveis.push(equip);
        }
    }
    return elegiveis;
}

/**
 * Retorna somente os técnicos com ativo === true (RN-06).
 *
 * @param {Array} tecnicos - Lista de técnicos.
 * @returns {Array} Técnicos ativos.
 */
function obterTecnicosAtivos(tecnicos) {
    var ativos = [];
    for (var i = 0; i < tecnicos.length; i++) {
        if (tecnicos[i].ativo === true) {
            ativos.push(tecnicos[i]);
        }
    }
    return ativos;
}

/**
 * Popula o <select> de equipamento conforme o modo (cadastro ou edição).
 *   - No cadastro: apenas equipamentos ativos e sem manutenção ativa.
 *   - Na edição: mantém apenas/selecionado o equipamento já vinculado e bloqueia troca.
 *
 * @param {object} dados - Objeto completo do sistema.
 * @param {object|null} manutencaoEdicao - Manutenção em edição (ou null no cadastro).
 */
function preencherSelectEquipamentosManutencao(dados, manutencaoEdicao) {
    var select = document.getElementById("manutencao-equipamento");
    if (!select) { return; }

    while (select.firstChild) {
        select.removeChild(select.firstChild);
    }

    if (manutencaoEdicao) {
        var equipAtual = buscarEquipamentoPorIdManutencao(dados.dados.equipamentos, manutencaoEdicao.equipamentoId);
        var opcaoAtual = document.createElement("option");
        opcaoAtual.value = manutencaoEdicao.equipamentoId;
        var textoAtual = formatarIdentificacaoEquipamento(equipAtual);
        if (equipAtual && equipAtual.situacaoAdministrativa !== "ativo") {
            textoAtual += " (" + equipAtual.situacaoAdministrativa + ")";
        }
        opcaoAtual.textContent = textoAtual;
        select.appendChild(opcaoAtual);
        select.value = manutencaoEdicao.equipamentoId;
        select.disabled = true;
        return;
    }

    select.disabled = false;
    var elegiveis = obterEquipamentosElegiveis(dados.dados.equipamentos, dados.dados.manutencoes);

    var opcaoVazia = document.createElement("option");
    opcaoVazia.value = "";
    opcaoVazia.textContent = elegiveis.length > 0
        ? "Selecione um equipamento…"
        : "Nenhum equipamento elegível";
    select.appendChild(opcaoVazia);

    for (var i = 0; i < elegiveis.length; i++) {
        var equip = elegiveis[i];
        var opcao = document.createElement("option");
        opcao.value = equip.id;
        opcao.textContent = formatarIdentificacaoEquipamento(equip);
        select.appendChild(opcao);
    }

    select.value = "";
}

/**
 * Popula o <select> de técnico responsável conforme RN-06:
 *   - No cadastro: apenas técnicos ativos.
 *   - Na edição: técnicos ativos + técnico atualmente associado (mesmo que inativo,
 *     devidamente identificado como "(Inativo)").
 *
 * @param {object} dados - Objeto completo do sistema.
 * @param {object|null} manutencaoEdicao - Manutenção em edição (ou null no cadastro).
 */
function preencherSelectTecnicosManutencao(dados, manutencaoEdicao) {
    var select = document.getElementById("manutencao-tecnico");
    if (!select) { return; }

    while (select.firstChild) {
        select.removeChild(select.firstChild);
    }

    var ativos = obterTecnicosAtivos(dados.dados.tecnicos);
    var idAtual = manutencaoEdicao ? manutencaoEdicao.tecnicoId : "";

    var opcaoVazia = document.createElement("option");
    opcaoVazia.value = "";
    opcaoVazia.textContent = (ativos.length > 0 || idAtual)
        ? "Selecione um técnico…"
        : "Nenhum técnico ativo cadastrado";
    select.appendChild(opcaoVazia);

    var atualIncluido = false;
    for (var i = 0; i < ativos.length; i++) {
        var tec = ativos[i];
        var opcao = document.createElement("option");
        opcao.value = tec.id;
        opcao.textContent = tec.nome;
        select.appendChild(opcao);

        if (tec.id === idAtual) {
            atualIncluido = true;
        }
    }

    // Se o técnico vinculado na edição foi inativado posteriormente, manter visível e sinalizado
    if (manutencaoEdicao && idAtual && !atualIncluido) {
        var tecAtual = buscarTecnicoPorIdManutencao(dados.dados.tecnicos, idAtual);
        var opcaoInativo = document.createElement("option");
        opcaoInativo.value = idAtual;
        opcaoInativo.textContent = tecAtual
            ? tecAtual.nome + " (Inativo)"
            : "Técnico não encontrado";
        select.appendChild(opcaoInativo);
    }

    select.value = idAtual || "";
}

// ─────────────────────────────────────────────
// Listagem e filtros
// ─────────────────────────────────────────────

/**
 * Filtra as manutenções simultaneamente por situação (estado) e prioridade.
 *
 * @param {Array} manutencoes - Lista completa de manutenções.
 * @param {object} criterios - Objeto com { estado, prioridade }.
 * @returns {Array} Manutenções filtradas.
 */
function filtrarManutencoes(manutencoes, criterios) {
    var estado = criterios.estado || "";
    var prioridade = criterios.prioridade || "";
    var resultado = [];

    for (var i = 0; i < manutencoes.length; i++) {
        var man = manutencoes[i];

        if (estado !== "" && man.estado !== estado) {
            continue;
        }
        if (prioridade !== "" && man.prioridade !== prioridade) {
            continue;
        }

        resultado.push(man);
    }

    return resultado;
}

/**
 * Carrega os dados do localStorage, aplica filtros e renderiza a tabela de manutenções.
 * Diferencia estado "nenhuma manutenção cadastrada" de "nenhum resultado nos filtros".
 */
function renderizarManutencoes() {
    var dados;
    try {
        dados = TechTrack.carregarDados();
    } catch (erro) {
        exibirFeedbackManutencao("Erro ao carregar manutenções: " + erro.mensagem, "erro");
        return;
    }

    var manutencoes = dados.dados.manutencoes;
    var equipamentos = dados.dados.equipamentos;
    var tecnicos = dados.dados.tecnicos;

    var msgSemManutencoes = document.getElementById("msg-sem-manutencoes");
    var msgSemResultados = document.getElementById("msg-sem-resultados-manut");
    var wrapper = document.getElementById("wrapper-tabela-manutencoes");
    var corpo = document.getElementById("corpo-tabela-manutencoes");

    if (!corpo || !wrapper || !msgSemManutencoes) {
        return;
    }

    while (corpo.firstChild) {
        corpo.removeChild(corpo.firstChild);
    }

    // Caso 1: nenhuma manutenção cadastrada
    if (manutencoes.length === 0) {
        msgSemManutencoes.hidden = false;
        if (msgSemResultados) {
            msgSemResultados.hidden = true;
        }
        wrapper.hidden = true;
        return;
    }

    var filtroEstado = document.getElementById("filtro-estado-manut");
    var filtroPrioridade = document.getElementById("filtro-prioridade-manut");

    var filtradas = filtrarManutencoes(manutencoes, {
        estado: filtroEstado ? filtroEstado.value : "",
        prioridade: filtroPrioridade ? filtroPrioridade.value : ""
    });

    // Caso 2: existem registros, mas nenhum atende aos filtros selecionados
    if (filtradas.length === 0) {
        msgSemManutencoes.hidden = true;
        if (msgSemResultados) {
            msgSemResultados.hidden = false;
        }
        wrapper.hidden = true;
        return;
    }

    // Caso 3: exibir linhas filtradas
    msgSemManutencoes.hidden = true;
    if (msgSemResultados) {
        msgSemResultados.hidden = true;
    }
    wrapper.hidden = false;

    for (var i = 0; i < filtradas.length; i++) {
        var man = filtradas[i];
        var equip = buscarEquipamentoPorIdManutencao(equipamentos, man.equipamentoId);
        var tec = buscarTecnicoPorIdManutencao(tecnicos, man.tecnicoId);
        var linha = criarLinhaManutencao(man, equip, tec);
        corpo.appendChild(linha);
    }
}

/**
 * Cria e retorna um elemento <tr> para uma ordem de manutenção.
 * Todos os textos do usuário são inseridos com textContent (proteção contra XSS).
 *
 * @param {object} manutencao - Objeto manutenção.
 * @param {object|null} equipamento - Equipamento associado.
 * @param {object|null} tecnico - Técnico responsável.
 * @returns {HTMLElement} Linha <tr> pronta para o <tbody>.
 */
function criarLinhaManutencao(manutencao, equipamento, tecnico) {
    var tr = document.createElement("tr");

    // 1. Equipamento (link seguro para equipamento.html?id=...)
    var tdEquip = document.createElement("td");
    if (equipamento) {
        var linkEquip = document.createElement("a");
        linkEquip.href = "equipamento.html?id=" + encodeURIComponent(equipamento.id);
        linkEquip.textContent = formatarIdentificacaoEquipamento(equipamento);
        tdEquip.appendChild(linkEquip);
    } else {
        tdEquip.textContent = "Equipamento não encontrado";
    }
    tr.appendChild(tdEquip);

    // 2. Descrição (+ custo formatado em BRL quando informado)
    var tdDesc = document.createElement("td");
    var spanDesc = document.createElement("span");
    spanDesc.textContent = manutencao.descricao;
    tdDesc.appendChild(spanDesc);

    if (typeof manutencao.custo === "number" && isFinite(manutencao.custo)) {
        var divCusto = document.createElement("div");
        divCusto.className = "manutencao-custo";
        divCusto.textContent = "Custo: " + formatarMoedaManutencao(manutencao.custo);
        tdDesc.appendChild(divCusto);
    }
    tr.appendChild(tdDesc);

    // 3. Tipo
    var tdTipo = document.createElement("td");
    tdTipo.textContent = MANUT_ROTULOS_TIPO[manutencao.tipo] || manutencao.tipo;
    tr.appendChild(tdTipo);

    // 4. Prioridade (badge)
    var tdPrioridade = document.createElement("td");
    var badgePrioridade = document.createElement("span");
    badgePrioridade.className = "badge " + (CLASSES_BADGE_PRIORIDADE[manutencao.prioridade] || "badge-baixa");
    badgePrioridade.textContent = ROTULOS_PRIORIDADE_MANUTENCAO[manutencao.prioridade] || manutencao.prioridade;
    tdPrioridade.appendChild(badgePrioridade);
    tr.appendChild(tdPrioridade);

    // 5. Técnico responsável
    var tdTecnico = document.createElement("td");
    if (tecnico) {
        tdTecnico.textContent = tecnico.ativo === false ? tecnico.nome + " (Inativo)" : tecnico.nome;
    } else {
        tdTecnico.textContent = "Técnico não encontrado";
    }
    tr.appendChild(tdTecnico);

    // 6. Prazo + indicador de atraso (RN-09)
    var tdPrazo = document.createElement("td");
    var divPrazo = document.createElement("div");
    divPrazo.className = "celula-prazo";

    var spanPrazo = document.createElement("span");
    spanPrazo.textContent = manutencao.prazo ? TechTrack.formatarData(manutencao.prazo) : "Sem prazo";
    divPrazo.appendChild(spanPrazo);

    if (TechTrack.manutencaoEstaAtrasada(manutencao)) {
        var badgeAtrasada = document.createElement("span");
        badgeAtrasada.className = "badge badge-atrasada";
        badgeAtrasada.textContent = "Atrasada";
        divPrazo.appendChild(badgeAtrasada);
    }

    tdPrazo.appendChild(divPrazo);
    tr.appendChild(tdPrazo);

    // 7. Situação (badge)
    var tdEstado = document.createElement("td");
    var badgeEstado = document.createElement("span");
    badgeEstado.className = "badge " + (CLASSES_BADGE_ESTADO_MANUTENCAO[manutencao.estado] || "badge-cancelada");
    badgeEstado.textContent = MANUT_ROTULOS_ESTADO[manutencao.estado] || manutencao.estado;
    tdEstado.appendChild(badgeEstado);
    tr.appendChild(tdEstado);

    // 8. Ações (Editar e, quando ativa, Cancelar — nunca exclusão física)
    var tdAcoes = document.createElement("td");
    var divAcoes = document.createElement("div");
    divAcoes.className = "acoes-linha";

    var btnEditar = document.createElement("button");
    btnEditar.type = "button";
    btnEditar.className = "btn-secundario";
    btnEditar.textContent = "Editar";
    (function (idManut) {
        btnEditar.addEventListener("click", function () {
            editarManutencao(idManut);
        });
    }(manutencao.id));
    divAcoes.appendChild(btnEditar);

    if (ESTADOS_ATIVOS_MANUTENCAO.indexOf(manutencao.estado) !== -1) {
        var btnCancelar = document.createElement("button");
        btnCancelar.type = "button";
        btnCancelar.className = "btn-perigo";
        btnCancelar.textContent = "Cancelar";
        (function (idManut) {
            btnCancelar.addEventListener("click", function () {
                cancelarManutencao(idManut);
            });
        }(manutencao.id));
        divAcoes.appendChild(btnCancelar);
    }

    tdAcoes.appendChild(divAcoes);
    tr.appendChild(tdAcoes);

    return tr;
}

// ─────────────────────────────────────────────
// Formulário — Abrir, editar e fechar
// ─────────────────────────────────────────────

/**
 * Abre o formulário limpo para registrar uma nova ordem de manutenção.
 * Toda manutenção nova inicia automaticamente no estado "aberta".
 */
function abrirFormularioNovaManutencao() {
    var dados;
    try {
        dados = TechTrack.carregarDados();
    } catch (erro) {
        exibirFeedbackManutencao("Erro ao carregar dados: " + erro.mensagem, "erro");
        return;
    }

    preencherSelectEquipamentosManutencao(dados, null);
    preencherSelectTecnicosManutencao(dados, null);

    document.getElementById("manutencao-id").value = "";
    document.getElementById("manutencao-tipo").value = "";
    document.getElementById("manutencao-prioridade").value = "";
    document.getElementById("manutencao-descricao").value = "";
    document.getElementById("manutencao-prazo").value = "";
    document.getElementById("manutencao-custo").value = "";
    document.getElementById("manutencao-estado").value = "aberta";

    // Campo de situação aparece somente na edição
    var grupoEstado = document.getElementById("grupo-manutencao-estado");
    if (grupoEstado) {
        grupoEstado.hidden = true;
    }

    limparErrosFormManutencao();

    document.getElementById("titulo-form-manut").textContent = "Registrar manutenção";
    document.getElementById("btn-salvar-manutencao").textContent = "Salvar";

    var painel = document.getElementById("painel-formulario-manutencao");
    painel.hidden = false;
    document.getElementById("manutencao-equipamento").focus();
}

/**
 * Carrega os dados de uma manutenção existente no formulário para edição.
 *
 * @param {string} id - Identificador da manutenção.
 */
function editarManutencao(id) {
    var dados;
    try {
        dados = TechTrack.carregarDados();
    } catch (erro) {
        exibirFeedbackManutencao("Erro ao carregar dados: " + erro.mensagem, "erro");
        return;
    }

    var manutencao = null;
    for (var i = 0; i < dados.dados.manutencoes.length; i++) {
        if (dados.dados.manutencoes[i].id === id) {
            manutencao = dados.dados.manutencoes[i];
            break;
        }
    }

    if (!manutencao) {
        exibirFeedbackManutencao("Manutenção não encontrada.", "erro");
        return;
    }

    preencherSelectEquipamentosManutencao(dados, manutencao);
    preencherSelectTecnicosManutencao(dados, manutencao);

    document.getElementById("manutencao-id").value = manutencao.id;
    document.getElementById("manutencao-tipo").value = manutencao.tipo || "";
    document.getElementById("manutencao-prioridade").value = manutencao.prioridade || "";
    document.getElementById("manutencao-descricao").value = manutencao.descricao || "";
    document.getElementById("manutencao-prazo").value = manutencao.prazo || "";
    document.getElementById("manutencao-custo").value =
        (typeof manutencao.custo === "number" && isFinite(manutencao.custo))
            ? String(manutencao.custo)
            : "";
    document.getElementById("manutencao-estado").value = manutencao.estado || "aberta";

    var grupoEstado = document.getElementById("grupo-manutencao-estado");
    if (grupoEstado) {
        grupoEstado.hidden = false;
    }

    limparErrosFormManutencao();

    document.getElementById("titulo-form-manut").textContent = "Editar manutenção";
    document.getElementById("btn-salvar-manutencao").textContent = "Atualizar";

    var painel = document.getElementById("painel-formulario-manutencao");
    painel.hidden = false;
    document.getElementById("manutencao-tecnico").focus();
}

/**
 * Oculta o formulário de manutenção sem salvar alterações.
 */
function fecharFormularioManutencao() {
    var painel = document.getElementById("painel-formulario-manutencao");
    if (painel) {
        painel.hidden = true;
    }
    limparErrosFormManutencao();
}

// ─────────────────────────────────────────────
// Validação das regras de negócio (RN-04, RN-05, RN-06)
// ─────────────────────────────────────────────

/**
 * Valida todos os campos do formulário de manutenção usando os dados atuais do localStorage.
 *
 * @param {object} campos - Valores preenchidos no formulário.
 * @param {object} dados - Objeto completo carregado por TechTrack.carregarDados().
 * @param {object|null} manutencaoExistente - Registro atual em caso de edição, ou null no cadastro.
 * @returns {{ valido: boolean, erros: Array, custoNumero: number|undefined }}
 */
function validarDadosManutencao(campos, dados, manutencaoExistente) {
    var erros = [];
    var ehEdicao = Boolean(manutencaoExistente);
    var estadoAlvo = ehEdicao ? campos.estado : "aberta";
    var estadoAlvoAtivo = ESTADOS_ATIVOS_MANUTENCAO.indexOf(estadoAlvo) !== -1;
    var ehReabertura = ehEdicao &&
        ESTADOS_ATIVOS_MANUTENCAO.indexOf(manutencaoExistente.estado) === -1 &&
        estadoAlvoAtivo;

    // 1. Equipamento (RN-04 e RN-05)
    var equipamentoIdValidar = ehEdicao ? manutencaoExistente.equipamentoId : campos.equipamentoId;
    var equipamento = buscarEquipamentoPorIdManutencao(dados.dados.equipamentos, equipamentoIdValidar);

    if (!equipamentoIdValidar) {
        erros.push({
            idCampo: "manutencao-equipamento",
            idErro: "manutencao-equipamento-erro",
            mensagem: "Selecione um equipamento."
        });
    } else if (!equipamento) {
        erros.push({
            idCampo: "manutencao-equipamento",
            idErro: "manutencao-equipamento-erro",
            mensagem: "O equipamento selecionado não existe."
        });
    } else {
        // RN-04: equipamento deve estar administrativamente ativo ao abrir ou reabrir manutenção
        if ((!ehEdicao || ehReabertura) && equipamento.situacaoAdministrativa !== "ativo") {
            erros.push({
                idCampo: ehEdicao ? "manutencao-estado" : "manutencao-equipamento",
                idErro: ehEdicao ? "manutencao-estado-erro" : "manutencao-equipamento-erro",
                mensagem: "Não é possível " + (ehReabertura ? "reabrir" : "abrir") +
                    " manutenção para equipamento com situação \"" + equipamento.situacaoAdministrativa + "\" (RN-04)."
            });
        }

        // RN-05: não pode haver outra manutenção ativa para o mesmo equipamento
        if (estadoAlvoAtivo) {
            var idIgnorar = ehEdicao ? manutencaoExistente.id : null;
            if (equipamentoPossuiManutencaoAtiva(dados.dados.manutencoes, equipamento.id, idIgnorar)) {
                erros.push({
                    idCampo: ehEdicao ? "manutencao-estado" : "manutencao-equipamento",
                    idErro: ehEdicao ? "manutencao-estado-erro" : "manutencao-equipamento-erro",
                    mensagem: "Este equipamento já possui uma manutenção aberta ou em andamento (RN-05)."
                });
            }
        }
    }

    // 2. Técnico responsável (RN-06)
    var tecnico = buscarTecnicoPorIdManutencao(dados.dados.tecnicos, campos.tecnicoId);
    if (!campos.tecnicoId) {
        erros.push({
            idCampo: "manutencao-tecnico",
            idErro: "manutencao-tecnico-erro",
            mensagem: "Selecione o técnico responsável."
        });
    } else if (!tecnico) {
        erros.push({
            idCampo: "manutencao-tecnico",
            idErro: "manutencao-tecnico-erro",
            mensagem: "O técnico selecionado não existe."
        });
    } else if (tecnico.ativo !== true) {
        // RN-06: técnico inativo não pode receber nova manutenção, nem nova atribuição, nem reabertura
        var trocandoTecnico = ehEdicao && campos.tecnicoId !== manutencaoExistente.tecnicoId;
        if (!ehEdicao || trocandoTecnico || ehReabertura) {
            erros.push({
                idCampo: "manutencao-tecnico",
                idErro: "manutencao-tecnico-erro",
                mensagem: "Técnicos inativos não podem receber novas manutenções (RN-06)."
            });
        }
    }

    // 3. Tipo
    if (TIPOS_MANUTENCAO_PERMITIDOS.indexOf(campos.tipo) === -1) {
        erros.push({
            idCampo: "manutencao-tipo",
            idErro: "manutencao-tipo-erro",
            mensagem: "Selecione um tipo de manutenção válido."
        });
    }

    // 4. Prioridade
    if (PRIORIDADES_MANUTENCAO_PERMITIDAS.indexOf(campos.prioridade) === -1) {
        erros.push({
            idCampo: "manutencao-prioridade",
            idErro: "manutencao-prioridade-erro",
            mensagem: "Selecione uma prioridade válida."
        });
    }

    // 5. Descrição obrigatória
    if (campos.descricao === "") {
        erros.push({
            idCampo: "manutencao-descricao",
            idErro: "manutencao-descricao-erro",
            mensagem: "A descrição do problema ou serviço é obrigatória."
        });
    }

    // 6. Prazo (opcional; datas passadas são permitidas para registrar manutenções atrasadas)
    if (campos.prazo !== "" && !dataIsoManutencaoValida(campos.prazo)) {
        erros.push({
            idCampo: "manutencao-prazo",
            idErro: "manutencao-prazo-erro",
            mensagem: "Informe uma data de prazo válida."
        });
    }

    // 7. Custo (opcional; quando preenchido deve ser número finito >= 0)
    var custoNumero;
    if (campos.custoTexto !== "") {
        var convertido = Number(campos.custoTexto);
        if (isNaN(convertido) || !isFinite(convertido)) {
            erros.push({
                idCampo: "manutencao-custo",
                idErro: "manutencao-custo-erro",
                mensagem: "Informe um valor numérico válido para o custo."
            });
        } else if (convertido < 0) {
            erros.push({
                idCampo: "manutencao-custo",
                idErro: "manutencao-custo-erro",
                mensagem: "O custo não pode ser negativo."
            });
        } else {
            custoNumero = convertido;
        }
    }

    // 8. Situação (na edição deve estar dentro dos 4 estados permitidos)
    if (ehEdicao && ESTADOS_MANUTENCAO_PERMITIDOS.indexOf(campos.estado) === -1) {
        erros.push({
            idCampo: "manutencao-estado",
            idErro: "manutencao-estado-erro",
            mensagem: "Selecione uma situação válida."
        });
    }

    return {
        valido: erros.length === 0,
        erros: erros,
        custoNumero: custoNumero
    };
}

// ─────────────────────────────────────────────
// Salvar (cadastrar e editar), cancelar e eventos históricos
// ─────────────────────────────────────────────

/**
 * Trata o envio do formulário de manutenção.
 * Valida regras de negócio, gera o evento histórico apropriado e salva
 * manutenção + evento em uma única chamada a TechTrack.salvarDados().
 *
 * @param {Event} evento - Evento submit do formulário.
 */
function salvarManutencao(evento) {
    evento.preventDefault();
    limparErrosFormManutencao();

    var idExistente = document.getElementById("manutencao-id").value;
    var campos = {
        equipamentoId: document.getElementById("manutencao-equipamento").value.trim(),
        tecnicoId: document.getElementById("manutencao-tecnico").value.trim(),
        tipo: document.getElementById("manutencao-tipo").value.trim(),
        prioridade: document.getElementById("manutencao-prioridade").value.trim(),
        descricao: document.getElementById("manutencao-descricao").value.trim(),
        prazo: document.getElementById("manutencao-prazo").value.trim(),
        custoTexto: document.getElementById("manutencao-custo").value.trim(),
        estado: document.getElementById("manutencao-estado").value.trim()
    };

    var dados;
    try {
        dados = TechTrack.carregarDados();
    } catch (erro) {
        exibirFeedbackManutencao("Erro ao carregar dados: " + erro.mensagem, "erro");
        return;
    }

    var manutencaoExistente = null;
    if (idExistente) {
        for (var i = 0; i < dados.dados.manutencoes.length; i++) {
            if (dados.dados.manutencoes[i].id === idExistente) {
                manutencaoExistente = dados.dados.manutencoes[i];
                break;
            }
        }
        if (!manutencaoExistente) {
            exibirFeedbackManutencao("Manutenção não encontrada. Recarregue a página.", "erro");
            return;
        }
    }

    var validacao = validarDadosManutencao(campos, dados, manutencaoExistente);
    if (!validacao.valido) {
        for (var e = 0; e < validacao.erros.length; e++) {
            exibirErroCampoManutencao(validacao.erros[e].idErro, validacao.erros[e].mensagem);
        }
        var primeiroCampo = document.getElementById(validacao.erros[0].idCampo);
        if (primeiroCampo && !primeiroCampo.disabled) {
            primeiroCampo.focus();
        }
        return;
    }

    var agora = TechTrack.obterDataHoraAtual();

    if (manutencaoExistente) {
        // Edição: preservar equipamentoId, id e criadoEm
        var estadoNovo = campos.estado;
        var eventoEdicao = montarEventoEdicaoManutencao(
            manutencaoExistente,
            {
                tecnicoId: campos.tecnicoId,
                tipo: campos.tipo,
                prioridade: campos.prioridade,
                descricao: campos.descricao,
                prazo: campos.prazo,
                custo: validacao.custoNumero,
                estado: estadoNovo
            },
            dados,
            agora
        );

        // Se nenhum campo mudou realmente, não gera evento nem gravação desnecessária
        if (!eventoEdicao) {
            fecharFormularioManutencao();
            exibirFeedbackManutencao("Nenhuma alteração foi feita na manutenção.", "aviso");
            return;
        }

        manutencaoExistente.tecnicoId = campos.tecnicoId;
        manutencaoExistente.tipo = campos.tipo;
        manutencaoExistente.prioridade = campos.prioridade;
        manutencaoExistente.descricao = campos.descricao;
        manutencaoExistente.prazo = campos.prazo;
        if (validacao.custoNumero !== undefined) {
            manutencaoExistente.custo = validacao.custoNumero;
        } else {
            delete manutencaoExistente.custo;
        }
        manutencaoExistente.estado = estadoNovo;
        manutencaoExistente.atualizadoEm = agora;

        dados.dados.eventos.push(eventoEdicao);
    } else {
        // Cadastro: toda nova manutenção começa sempre com estado "aberta"
        var novaManutencao = {
            id: TechTrack.gerarId(),
            equipamentoId: campos.equipamentoId,
            tecnicoId: campos.tecnicoId,
            tipo: campos.tipo,
            prioridade: campos.prioridade,
            descricao: campos.descricao,
            prazo: campos.prazo,
            estado: "aberta",
            criadoEm: agora,
            atualizadoEm: agora
        };

        if (validacao.custoNumero !== undefined) {
            novaManutencao.custo = validacao.custoNumero;
        }

        dados.dados.manutencoes.push(novaManutencao);

        var equip = buscarEquipamentoPorIdManutencao(dados.dados.equipamentos, novaManutencao.equipamentoId);
        var tec = buscarTecnicoPorIdManutencao(dados.dados.tecnicos, novaManutencao.tecnicoId);
        var patrimonioTexto = equip ? equip.patrimonio : novaManutencao.equipamentoId;
        var nomeTecTexto = tec ? tec.nome : novaManutencao.tecnicoId;

        var dadosEventoAbertura = {
            tipo: novaManutencao.tipo,
            prioridade: novaManutencao.prioridade,
            tecnicoId: novaManutencao.tecnicoId,
            tecnicoNome: nomeTecTexto,
            descricao: novaManutencao.descricao,
            estado: "aberta"
        };
        if (novaManutencao.prazo) {
            dadosEventoAbertura.prazo = novaManutencao.prazo;
        }
        if (novaManutencao.custo !== undefined) {
            dadosEventoAbertura.custo = novaManutencao.custo;
        }

        dados.dados.eventos.push({
            id: TechTrack.gerarId(),
            tipo: "manutencao_aberta",
            equipamentoId: novaManutencao.equipamentoId,
            manutencaoId: novaManutencao.id,
            descricao: "Manutenção aberta (" +
                (MANUT_ROTULOS_TIPO[novaManutencao.tipo] || novaManutencao.tipo) +
                ", prioridade " +
                (ROTULOS_PRIORIDADE_MANUTENCAO[novaManutencao.prioridade] || novaManutencao.prioridade) +
                ") para " + patrimonioTexto + " — Técnico: " + nomeTecTexto + ".",
            dados: dadosEventoAbertura,
            criadoEm: agora
        });
    }

    // Gravação atômica única (manutenção + evento)
    try {
        TechTrack.salvarDados(dados);
    } catch (erro) {
        exibirFeedbackManutencao("Erro ao salvar: " + erro.mensagem, "erro");
        return;
    }

    fecharFormularioManutencao();
    atualizarAvisosPrerequisitosManutencao();
    renderizarManutencoes();

    var mensagem = manutencaoExistente
        ? "Manutenção atualizada com sucesso."
        : "Manutenção registrada com sucesso.";
    exibirFeedbackManutencao(mensagem, "sucesso");
}

/**
 * Compara o estado anterior e os novos valores de uma manutenção em edição
 * e constrói o evento histórico mais específico sem gerar duplicidade:
 *   - Mudança para "concluida" → manutencao_concluida
 *   - Mudança para "cancelada" → manutencao_cancelada
 *   - Demais alterações (inclusive "em_andamento" ou reabertura) → manutencao_atualizada
 *   - Nenhuma alteração real → retorna null
 *
 * @param {object} anterior - Manutenção antes da edição.
 * @param {object} novo - Novos valores validados.
 * @param {object} dados - Objeto completo para resolver patrimônio/técnico.
 * @param {string} agora - Timestamp ISO 8601.
 * @returns {object|null} Evento histórico ou null se nada mudou.
 */
function montarEventoEdicaoManutencao(anterior, novo, dados, agora) {
    var antes = {};
    var depois = {};
    var camposAlterados = [];

    var comparacoes = [
        { chave: "tecnicoId", rotulo: "técnico", vAntes: anterior.tecnicoId || "", vDepois: novo.tecnicoId || "" },
        { chave: "tipo", rotulo: "tipo", vAntes: anterior.tipo || "", vDepois: novo.tipo || "" },
        { chave: "prioridade", rotulo: "prioridade", vAntes: anterior.prioridade || "", vDepois: novo.prioridade || "" },
        { chave: "descricao", rotulo: "descrição", vAntes: anterior.descricao || "", vDepois: novo.descricao || "" },
        { chave: "prazo", rotulo: "prazo", vAntes: anterior.prazo || "", vDepois: novo.prazo || "" },
        { chave: "estado", rotulo: "situação", vAntes: anterior.estado || "", vDepois: novo.estado || "" }
    ];

    for (var i = 0; i < comparacoes.length; i++) {
        var c = comparacoes[i];
        if (c.vAntes !== c.vDepois) {
            antes[c.chave] = c.vAntes;
            depois[c.chave] = c.vDepois;
            camposAlterados.push(c.rotulo);
        }
    }

    var custoAntes = (typeof anterior.custo === "number" && isFinite(anterior.custo)) ? anterior.custo : null;
    var custoDepois = (typeof novo.custo === "number" && isFinite(novo.custo)) ? novo.custo : null;
    if (custoAntes !== custoDepois) {
        antes.custo = custoAntes;
        depois.custo = custoDepois;
        camposAlterados.push("custo");
    }

    if (camposAlterados.length === 0) {
        return null;
    }

    var equip = buscarEquipamentoPorIdManutencao(dados.dados.equipamentos, anterior.equipamentoId);
    var patrimonio = equip ? equip.patrimonio : anterior.equipamentoId;

    // Priorizar evento de conclusão quando o estado muda para "concluida"
    if (anterior.estado !== "concluida" && novo.estado === "concluida") {
        var dadosConclusao = {
            estadoAnterior: anterior.estado,
            estadoNovo: "concluida",
            antes: antes,
            depois: depois
        };
        if (custoDepois !== null) {
            dadosConclusao.custo = custoDepois;
        }

        return {
            id: TechTrack.gerarId(),
            tipo: "manutencao_concluida",
            equipamentoId: anterior.equipamentoId,
            manutencaoId: anterior.id,
            descricao: "Manutenção concluída para " + patrimonio +
                (custoDepois !== null ? " (custo: " + formatarMoedaManutencao(custoDepois) + ")" : "") + ".",
            dados: dadosConclusao,
            criadoEm: agora
        };
    }

    // Priorizar evento de cancelamento quando o estado muda para "cancelada"
    if (anterior.estado !== "cancelada" && novo.estado === "cancelada") {
        return {
            id: TechTrack.gerarId(),
            tipo: "manutencao_cancelada",
            equipamentoId: anterior.equipamentoId,
            manutencaoId: anterior.id,
            descricao: "Manutenção cancelada para " + patrimonio +
                " (situação anterior: " + (MANUT_ROTULOS_ESTADO[anterior.estado] || anterior.estado) + ").",
            dados: {
                estadoAnterior: anterior.estado,
                estadoNovo: "cancelada",
                antes: antes,
                depois: depois
            },
            criadoEm: agora
        };
    }

    // Demais edições (incluindo mudança para em_andamento ou reabertura)
    return {
        id: TechTrack.gerarId(),
        tipo: "manutencao_atualizada",
        equipamentoId: anterior.equipamentoId,
        manutencaoId: anterior.id,
        descricao: "Manutenção de " + patrimonio + " atualizada (" + camposAlterados.join(", ") + ").",
        dados: {
            antes: antes,
            depois: depois
        },
        criadoEm: agora
    };
}

/**
 * Cancela uma manutenção ativa sem apagá-la do armazenamento.
 * Pede confirmação com window.confirm(), muda o estado para "cancelada"
 * e grava o evento manutencao_cancelada em uma única chamada a salvarDados().
 *
 * @param {string} id - Identificador da manutenção.
 */
function cancelarManutencao(id) {
    var dados;
    try {
        dados = TechTrack.carregarDados();
    } catch (erro) {
        exibirFeedbackManutencao("Erro ao carregar dados: " + erro.mensagem, "erro");
        return;
    }

    var manutencao = null;
    for (var i = 0; i < dados.dados.manutencoes.length; i++) {
        if (dados.dados.manutencoes[i].id === id) {
            manutencao = dados.dados.manutencoes[i];
            break;
        }
    }

    if (!manutencao) {
        exibirFeedbackManutencao("Manutenção não encontrada.", "erro");
        return;
    }

    if (ESTADOS_ATIVOS_MANUTENCAO.indexOf(manutencao.estado) === -1) {
        exibirFeedbackManutencao("Esta manutenção já está encerrada.", "aviso");
        return;
    }

    var equip = buscarEquipamentoPorIdManutencao(dados.dados.equipamentos, manutencao.equipamentoId);
    var patrimonio = equip ? equip.patrimonio : manutencao.equipamentoId;

    var confirmado = window.confirm(
        "Cancelar a manutenção do equipamento \"" + patrimonio + "\"? " +
        "O registro será preservado no histórico com a situação Cancelada."
    );
    if (!confirmado) {
        return;
    }

    var estadoAnterior = manutencao.estado;
    var agora = TechTrack.obterDataHoraAtual();

    manutencao.estado = "cancelada";
    manutencao.atualizadoEm = agora;

    dados.dados.eventos.push({
        id: TechTrack.gerarId(),
        tipo: "manutencao_cancelada",
        equipamentoId: manutencao.equipamentoId,
        manutencaoId: manutencao.id,
        descricao: "Manutenção cancelada para " + patrimonio +
            " (situação anterior: " + (MANUT_ROTULOS_ESTADO[estadoAnterior] || estadoAnterior) + ").",
        dados: {
            estadoAnterior: estadoAnterior,
            estadoNovo: "cancelada",
            motivo: "Cancelada pelo usuário na listagem"
        },
        criadoEm: agora
    });

    try {
        TechTrack.salvarDados(dados);
    } catch (erro) {
        exibirFeedbackManutencao("Erro ao cancelar manutenção: " + erro.mensagem, "erro");
        return;
    }

    if (document.getElementById("manutencao-id").value === id) {
        fecharFormularioManutencao();
    }

    atualizarAvisosPrerequisitosManutencao();
    renderizarManutencoes();
    exibirFeedbackManutencao("Manutenção cancelada e preservada no histórico.", "sucesso");
}
