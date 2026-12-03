/**
 * equipamentos.js — TechTrack
 *
 * Responsabilidades:
 *   - CRUD completo de equipamentos em equipamentos.html (cadastrar, editar,
 *     alterar situação administrativa e excluir fisicamente quando permitido).
 *   - Validação de campos obrigatórios e regras de negócio (RN-01, RN-02, RN-03, RN-07, RN-08).
 *   - Pesquisa textual e filtros combinados (categoria, situação operacional e localização).
 *   - Registro automático de eventos históricos em dados.dados.eventos.
 *   - Exibição completa dos detalhes, manutenções e histórico em equipamento.html.
 *
 * Carregado APÓS dados.js, funcoes.js e armazenamento.js.
 * Utiliza exclusivamente TechTrack.carregarDados() e TechTrack.salvarDados().
 *
 * Relacionado às aulas: 3 (formulários HTML), 7 (objetos, arrays e funções),
 *   8.1 e 8.2 (eventos e manipulação do DOM), 9.1 e 9.2 (JSON e Web Storage).
 */

window.TechTrack = window.TechTrack || {};

// ─────────────────────────────────────────────
// Constantes e rótulos de exibição
// ─────────────────────────────────────────────

var CATEGORIAS_PERMITIDAS = ["desktop", "notebook", "impressora", "servidor", "outro"];

var ROTULOS_CATEGORIA = {
    desktop: "Desktop",
    notebook: "Notebook",
    impressora: "Impressora",
    servidor: "Servidor",
    outro: "Outro"
};

var SITUACOES_ADMINISTRATIVAS = ["ativo", "inativo", "descartado"];

var ROTULOS_SITUACAO_ADMIN = {
    ativo: "Ativo",
    inativo: "Inativo",
    descartado: "Descartado"
};

var ROTULOS_SITUACAO_OPERACIONAL = {
    operacional: "Operacional",
    em_manutencao: "Em manutenção",
    inativo: "Inativo",
    descartado: "Descartado"
};

var CLASSES_BADGE_SITUACAO = {
    operacional: "badge-operacional",
    em_manutencao: "badge-manutencao",
    inativo: "badge-inativo",
    descartado: "badge-descartado"
};

var ROTULOS_TIPO_MANUTENCAO = {
    preventiva: "Preventiva",
    corretiva: "Corretiva",
    instalacao: "Instalação",
    outro: "Outro"
};

var ROTULOS_ESTADO_MANUTENCAO = {
    aberta: "Aberta",
    em_andamento: "Em andamento",
    concluida: "Concluída",
    cancelada: "Cancelada"
};

var CLASSES_BADGE_MANUTENCAO = {
    aberta: "badge-aberta",
    em_andamento: "badge-andamento",
    concluida: "badge-concluida",
    cancelada: "badge-cancelada"
};

var IDS_ERROS_FORMULARIO = [
    "equipamento-patrimonio-erro",
    "equipamento-categoria-erro",
    "equipamento-fabricante-erro",
    "equipamento-modelo-erro",
    "equipamento-numero-serie-erro",
    "equipamento-data-aquisicao-erro",
    "equipamento-data-garantia-erro",
    "equipamento-local-erro",
    "equipamento-situacao-erro"
];

// Estado interno da seção de QR Code na página de detalhes (não persistido)
var equipamentoAtualDetalhes = null;
var eventosQrCodeRegistrados = false;

// ─────────────────────────────────────────────
// Inicialização
// ─────────────────────────────────────────────

/**
 * Inicializa apenas os recursos existentes na página atual.
 * Assim, este arquivo funciona tanto em equipamentos.html quanto em equipamento.html.
 */
document.addEventListener("DOMContentLoaded", function () {
    if (document.getElementById("form-equipamento")) {
        inicializarPaginaEquipamentos();
    }

    if (document.getElementById("detalhes-equipamento")) {
        inicializarPaginaDetalhes();
    }
});

/**
 * Configura os eventos e renderiza o estado inicial de equipamentos.html.
 */
function inicializarPaginaEquipamentos() {
    var btnNovo = document.getElementById("btn-novo-equipamento");
    var btnCancelar = document.getElementById("btn-cancelar-equipamento");
    var form = document.getElementById("form-equipamento");
    var campoBusca = document.getElementById("campo-busca");
    var filtroCategoria = document.getElementById("filtro-categoria");
    var filtroSituacao = document.getElementById("filtro-situacao");
    var filtroLocal = document.getElementById("filtro-local");

    if (btnNovo) {
        btnNovo.addEventListener("click", abrirFormularioNovoEquipamento);
    }
    if (btnCancelar) {
        btnCancelar.addEventListener("click", fecharFormularioEquipamento);
    }
    if (form) {
        form.addEventListener("submit", salvarEquipamento);
    }

    // Pesquisa textual em tempo real (a cada caractere digitado)
    if (campoBusca) {
        campoBusca.addEventListener("input", renderizarEquipamentos);
    }
    if (filtroCategoria) {
        filtroCategoria.addEventListener("change", renderizarEquipamentos);
    }
    if (filtroSituacao) {
        filtroSituacao.addEventListener("change", renderizarEquipamentos);
    }
    if (filtroLocal) {
        filtroLocal.addEventListener("change", renderizarEquipamentos);
    }

    atualizarLocaisNaInterface();
    renderizarEquipamentos();
}

// ─────────────────────────────────────────────
// Auxiliares gerais
// ─────────────────────────────────────────────

/**
 * Normaliza texto para comparações sem diferenciar maiúsculas/minúsculas
 * e ignorando espaços no início e no fim.
 *
 * @param {string} texto - Texto original.
 * @returns {string} Texto normalizado.
 */
function normalizarParaComparacao(texto) {
    return String(texto || "").trim().toLowerCase();
}

/**
 * Verifica se uma data no formato "YYYY-MM-DD" representa uma data real de calendário.
 *
 * @param {string} valor - Texto da data.
 * @returns {boolean} true se for uma data válida.
 */
function dataIsoValida(valor) {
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
 * Busca um local pelo seu ID na lista de locais cadastrados.
 *
 * @param {Array} locais - Lista de locais.
 * @param {string} localId - ID procurado.
 * @returns {object|null} Objeto local ou null se não encontrado.
 */
function buscarLocalPorId(locais, localId) {
    for (var i = 0; i < locais.length; i++) {
        if (locais[i].id === localId) {
            return locais[i];
        }
    }
    return null;
}

/**
 * Busca o nome de um local pelo ID, com texto padrão caso não exista.
 *
 * @param {Array} locais - Lista de locais.
 * @param {string} localId - ID do local.
 * @returns {string} Nome do local.
 */
function obterNomeLocal(locais, localId) {
    var local = buscarLocalPorId(locais, localId);
    return local ? local.nome : "Local não encontrado";
}

/**
 * Busca o nome de um técnico pelo ID, com fallback seguro.
 *
 * @param {Array} tecnicos - Lista de técnicos.
 * @param {string} tecnicoId - ID do técnico.
 * @returns {string} Nome do técnico ou "—".
 */
function obterNomeTecnico(tecnicos, tecnicoId) {
    for (var i = 0; i < tecnicos.length; i++) {
        if (tecnicos[i].id === tecnicoId) {
            return tecnicos[i].nome;
        }
    }
    return "—";
}

/**
 * Cria um elemento <span> estilizado como badge de situação operacional.
 *
 * @param {string} situacaoOperacional - Código da situação operacional.
 * @returns {HTMLElement} Elemento span com classe e texto seguros.
 */
function criarBadgeSituacaoOperacional(situacaoOperacional) {
    var span = document.createElement("span");
    var classeCor = CLASSES_BADGE_SITUACAO[situacaoOperacional] || "badge-inativo";
    span.className = "badge " + classeCor;
    span.textContent = ROTULOS_SITUACAO_OPERACIONAL[situacaoOperacional] || situacaoOperacional;
    return span;
}

/**
 * Exibe uma mensagem de feedback em um elemento da página.
 * Remove automaticamente após 5 segundos.
 *
 * @param {string} idElemento - ID do elemento <p> de feedback.
 * @param {string} texto - Mensagem a exibir.
 * @param {string} tipo - "sucesso", "erro" ou "aviso".
 */
function exibirFeedbackEquipamento(idElemento, texto, tipo) {
    var el = document.getElementById(idElemento);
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
 * Exibe mensagem de erro inline abaixo de um campo do formulário.
 *
 * @param {string} idErro - ID do elemento <span> de erro.
 * @param {string} texto - Mensagem explicativa.
 */
function exibirErroCampoEquipamento(idErro, texto) {
    var el = document.getElementById(idErro);
    if (!el) { return; }
    el.textContent = texto;
}

/**
 * Limpa todas as mensagens de erro inline do formulário de equipamento.
 */
function limparTodosErrosFormulario() {
    for (var i = 0; i < IDS_ERROS_FORMULARIO.length; i++) {
        var el = document.getElementById(IDS_ERROS_FORMULARIO[i]);
        if (el) {
            el.textContent = "";
        }
    }
}

// ─────────────────────────────────────────────
// Preenchimento dinâmico de locais (RN-03)
// ─────────────────────────────────────────────

/**
 * Atualiza o <select> de filtro de localização, o <select> do formulário
 * e o aviso de ausência de locais com base nos dados armazenados.
 *
 * @param {string} [valorSelecionadoFormulario] - ID do local a manter selecionado no formulário.
 */
function atualizarLocaisNaInterface(valorSelecionadoFormulario) {
    var dados;
    try {
        dados = TechTrack.carregarDados();
    } catch (erro) {
        exibirFeedbackEquipamento("feedback-equipamentos", "Erro ao carregar locais: " + erro.mensagem, "erro");
        return;
    }

    var locais = dados.dados.locais;
    var filtroLocal = document.getElementById("filtro-local");
    var selectLocalForm = document.getElementById("equipamento-local");
    var avisoSemLocais = document.getElementById("aviso-sem-locais");

    // Exibir aviso com link para cadastros.html quando não houver nenhum local cadastrado
    if (avisoSemLocais) {
        avisoSemLocais.hidden = locais.length > 0;
    }

    // Atualizar o select de filtro preservando a escolha atual se ainda existir
    if (filtroLocal) {
        var filtroAtual = filtroLocal.value;
        preencherSelectComLocais(filtroLocal, locais, "Todas", filtroAtual);
    }

    // Atualizar o select do formulário preservando o local selecionado
    if (selectLocalForm) {
        var valorForm = valorSelecionadoFormulario !== undefined
            ? valorSelecionadoFormulario
            : selectLocalForm.value;
        var textoPadrao = locais.length > 0
            ? "Selecione um local…"
            : "Nenhum local cadastrado";
        preencherSelectComLocais(selectLocalForm, locais, textoPadrao, valorForm);
    }
}

/**
 * Popula um elemento <select> com opções criadas via DOM (sem innerHTML).
 *
 * @param {HTMLSelectElement} select - Elemento select de destino.
 * @param {Array} locais - Lista de objetos local.
 * @param {string} textoOpcaoVazia - Rótulo da primeira opção (valor "").
 * @param {string} valorSelecionado - ID a manter selecionado, se existir na lista.
 */
function preencherSelectComLocais(select, locais, textoOpcaoVazia, valorSelecionado) {
    // Limpar opções anteriores
    while (select.firstChild) {
        select.removeChild(select.firstChild);
    }

    var opcaoVazia = document.createElement("option");
    opcaoVazia.value = "";
    opcaoVazia.textContent = textoOpcaoVazia;
    select.appendChild(opcaoVazia);

    var valorAindaExiste = false;
    for (var i = 0; i < locais.length; i++) {
        var local = locais[i];
        var opcao = document.createElement("option");
        opcao.value = local.id;
        opcao.textContent = local.nome;
        select.appendChild(opcao);

        if (local.id === valorSelecionado) {
            valorAindaExiste = true;
        }
    }

    select.value = valorAindaExiste ? valorSelecionado : "";
}

// ─────────────────────────────────────────────
// EQUIPAMENTOS — Pesquisa, filtros e tabela
// ─────────────────────────────────────────────

/**
 * Filtra os equipamentos de acordo com busca textual, categoria,
 * situação operacional calculada (RN-08) e localização.
 *
 * @param {Array} equipamentos - Lista completa de equipamentos.
 * @param {Array} manutencoes - Lista de manutenções para cálculo de situação operacional.
 * @param {object} criterios - Objeto com busca, categoria, situacao e localId.
 * @returns {Array} Lista de equipamentos que atendem simultaneamente a todos os filtros.
 */
function filtrarEquipamentos(equipamentos, manutencoes, criterios) {
    var termo = normalizarParaComparacao(criterios.busca);
    var categoria = criterios.categoria || "";
    var situacao = criterios.situacao || "";
    var localId = criterios.localId || "";

    var resultado = [];

    for (var i = 0; i < equipamentos.length; i++) {
        var equip = equipamentos[i];

        // 1. Filtro de pesquisa textual (patrimônio, fabricante, modelo ou número de série)
        if (termo !== "") {
            var bateTexto = (
                normalizarParaComparacao(equip.patrimonio).indexOf(termo) !== -1 ||
                normalizarParaComparacao(equip.fabricante).indexOf(termo) !== -1 ||
                normalizarParaComparacao(equip.modelo).indexOf(termo) !== -1 ||
                normalizarParaComparacao(equip.numeroSerie).indexOf(termo) !== -1
            );
            if (!bateTexto) {
                continue;
            }
        }

        // 2. Filtro por categoria
        if (categoria !== "" && equip.categoria !== categoria) {
            continue;
        }

        // 3. Filtro por situação operacional calculada em tempo de execução
        if (situacao !== "") {
            var situacaoOp = TechTrack.calcularSituacaoOperacional(equip, manutencoes);
            if (situacaoOp !== situacao) {
                continue;
            }
        }

        // 4. Filtro por localização
        if (localId !== "" && equip.localId !== localId) {
            continue;
        }

        resultado.push(equip);
    }

    return resultado;
}

/**
 * Lê os dados do localStorage, aplica pesquisa/filtros e atualiza a tabela.
 * Diferencia estado "nenhum equipamento cadastrado" de "nenhum resultado nos filtros".
 */
function renderizarEquipamentos() {
    var dados;
    try {
        dados = TechTrack.carregarDados();
    } catch (erro) {
        exibirFeedbackEquipamento("feedback-equipamentos", "Erro ao carregar equipamentos: " + erro.mensagem, "erro");
        return;
    }

    var equipamentos = dados.dados.equipamentos;
    var manutencoes = dados.dados.manutencoes;
    var locais = dados.dados.locais;

    var msgSemEquipamentos = document.getElementById("msg-sem-equipamentos");
    var msgSemResultados = document.getElementById("msg-sem-resultados");
    var wrapper = document.getElementById("wrapper-tabela-equipamentos");
    var corpo = document.getElementById("corpo-tabela-equipamentos");

    if (!corpo || !wrapper || !msgSemEquipamentos) {
        return;
    }

    // Limpar linhas anteriores da tabela
    while (corpo.firstChild) {
        corpo.removeChild(corpo.firstChild);
    }

    // Caso 1: não existe nenhum equipamento cadastrado no sistema
    if (equipamentos.length === 0) {
        msgSemEquipamentos.hidden = false;
        if (msgSemResultados) {
            msgSemResultados.hidden = true;
        }
        wrapper.hidden = true;
        return;
    }

    // Ler critérios atuais de busca e filtros
    var campoBusca = document.getElementById("campo-busca");
    var filtroCategoria = document.getElementById("filtro-categoria");
    var filtroSituacao = document.getElementById("filtro-situacao");
    var filtroLocal = document.getElementById("filtro-local");

    var filtrados = filtrarEquipamentos(equipamentos, manutencoes, {
        busca: campoBusca ? campoBusca.value : "",
        categoria: filtroCategoria ? filtroCategoria.value : "",
        situacao: filtroSituacao ? filtroSituacao.value : "",
        localId: filtroLocal ? filtroLocal.value : ""
    });

    // Caso 2: existem equipamentos cadastrados, mas nenhum atende aos filtros
    if (filtrados.length === 0) {
        msgSemEquipamentos.hidden = true;
        if (msgSemResultados) {
            msgSemResultados.hidden = false;
        }
        wrapper.hidden = true;
        return;
    }

    // Caso 3: exibir tabela com os equipamentos filtrados
    msgSemEquipamentos.hidden = true;
    if (msgSemResultados) {
        msgSemResultados.hidden = true;
    }
    wrapper.hidden = false;

    for (var i = 0; i < filtrados.length; i++) {
        var equip = filtrados[i];
        var nomeLocal = obterNomeLocal(locais, equip.localId);
        var situacaoOperacional = TechTrack.calcularSituacaoOperacional(equip, manutencoes);
        var linha = criarLinhaEquipamento(equip, nomeLocal, situacaoOperacional);
        corpo.appendChild(linha);
    }
}

/**
 * Cria e retorna um elemento <tr> para um equipamento na tabela principal.
 * Todos os dados do usuário são inseridos via textContent para evitar XSS.
 *
 * @param {object} equipamento - Objeto equipamento.
 * @param {string} nomeLocal - Nome do local associado.
 * @param {string} situacaoOperacional - Situação operacional calculada.
 * @returns {HTMLElement} Linha <tr> pronta para inserção no <tbody>.
 */
function criarLinhaEquipamento(equipamento, nomeLocal, situacaoOperacional) {
    var tr = document.createElement("tr");

    // Coluna: Patrimônio
    var tdPatrimonio = document.createElement("td");
    tdPatrimonio.textContent = equipamento.patrimonio;
    tr.appendChild(tdPatrimonio);

    // Coluna: Equipamento (fabricante + modelo)
    var tdEquipamento = document.createElement("td");
    tdEquipamento.textContent = equipamento.fabricante + " " + equipamento.modelo;
    tr.appendChild(tdEquipamento);

    // Coluna: Categoria
    var tdCategoria = document.createElement("td");
    tdCategoria.textContent = ROTULOS_CATEGORIA[equipamento.categoria] || equipamento.categoria;
    tr.appendChild(tdCategoria);

    // Coluna: Localização
    var tdLocal = document.createElement("td");
    tdLocal.textContent = nomeLocal;
    tr.appendChild(tdLocal);

    // Coluna: Situação operacional (badge)
    var tdSituacao = document.createElement("td");
    tdSituacao.appendChild(criarBadgeSituacaoOperacional(situacaoOperacional));
    tr.appendChild(tdSituacao);

    // Coluna: Ações (Detalhes, Editar, Excluir)
    var tdAcoes = document.createElement("td");
    var divAcoes = document.createElement("div");
    divAcoes.className = "acoes-linha";

    var linkDetalhes = document.createElement("a");
    linkDetalhes.href = "equipamento.html?id=" + encodeURIComponent(equipamento.id);
    linkDetalhes.className = "btn btn-secundario";
    linkDetalhes.textContent = "Detalhes";

    var btnEditar = document.createElement("button");
    btnEditar.type = "button";
    btnEditar.className = "btn-secundario";
    btnEditar.textContent = "Editar";
    (function (idEquip) {
        btnEditar.addEventListener("click", function () {
            editarEquipamento(idEquip);
        });
    }(equipamento.id));

    var btnExcluir = document.createElement("button");
    btnExcluir.type = "button";
    btnExcluir.className = "btn-perigo";
    btnExcluir.textContent = "Excluir";
    (function (idEquip) {
        btnExcluir.addEventListener("click", function () {
            excluirEquipamento(idEquip);
        });
    }(equipamento.id));

    divAcoes.appendChild(linkDetalhes);
    divAcoes.appendChild(btnEditar);
    divAcoes.appendChild(btnExcluir);
    tdAcoes.appendChild(divAcoes);
    tr.appendChild(tdAcoes);

    return tr;
}

// ─────────────────────────────────────────────
// EQUIPAMENTOS — Formulário
// ─────────────────────────────────────────────

/**
 * Abre o formulário embutido limpo para cadastrar um novo equipamento.
 */
function abrirFormularioNovoEquipamento() {
    atualizarLocaisNaInterface("");

    document.getElementById("equipamento-id").value = "";
    document.getElementById("equipamento-patrimonio").value = "";
    document.getElementById("equipamento-categoria").value = "";
    document.getElementById("equipamento-fabricante").value = "";
    document.getElementById("equipamento-modelo").value = "";
    document.getElementById("equipamento-numero-serie").value = "";
    document.getElementById("equipamento-data-aquisicao").value = "";
    document.getElementById("equipamento-data-garantia").value = "";
    document.getElementById("equipamento-local").value = "";
    document.getElementById("equipamento-situacao").value = "ativo";

    limparTodosErrosFormulario();

    document.getElementById("titulo-form-equip").textContent = "Cadastrar equipamento";
    document.getElementById("btn-salvar-equipamento").textContent = "Salvar";

    var painel = document.getElementById("painel-formulario-equipamento");
    painel.hidden = false;
    document.getElementById("equipamento-patrimonio").focus();
}

/**
 * Fecha o formulário de equipamento sem modificar nenhum dado.
 */
function fecharFormularioEquipamento() {
    var painel = document.getElementById("painel-formulario-equipamento");
    if (painel) {
        painel.hidden = true;
    }
    limparTodosErrosFormulario();
}

// ─────────────────────────────────────────────
// EQUIPAMENTOS — Validação
// ─────────────────────────────────────────────

/**
 * Valida todos os campos do formulário de equipamento contra as regras de negócio:
 *   - Campos obrigatórios e formatos de data.
 *   - RN-01: patrimônio único (comparação sem diferenciar maiúsculas/minúsculas e espaços).
 *   - RN-02: número de série único quando informado.
 *   - RN-03: local obrigatório e existente em dados.dados.locais.
 *
 * @param {object} campos - Valores extraídos do formulário.
 * @param {object} dados - Objeto completo retornado por TechTrack.carregarDados().
 * @param {string} idExistente - ID do equipamento em edição (vazio no cadastro).
 * @returns {{ valido: boolean, erros: Array<{ idCampo: string, idErro: string, mensagem: string }> }}
 */
function validarDadosEquipamento(campos, dados, idExistente) {
    var erros = [];
    var equipamentos = dados.dados.equipamentos;
    var locais = dados.dados.locais;

    // Patrimônio obrigatório + RN-01 (unicidade)
    if (campos.patrimonio === "") {
        erros.push({
            idCampo: "equipamento-patrimonio",
            idErro: "equipamento-patrimonio-erro",
            mensagem: "O número de patrimônio é obrigatório."
        });
    } else {
        var patrimonioNormalizado = normalizarParaComparacao(campos.patrimonio);
        for (var i = 0; i < equipamentos.length; i++) {
            var item = equipamentos[i];
            if (item.id === idExistente) {
                continue;
            }
            if (normalizarParaComparacao(item.patrimonio) === patrimonioNormalizado) {
                erros.push({
                    idCampo: "equipamento-patrimonio",
                    idErro: "equipamento-patrimonio-erro",
                    mensagem: "Já existe um equipamento cadastrado com este patrimônio."
                });
                break;
            }
        }
    }

    // Categoria obrigatória e permitida
    if (CATEGORIAS_PERMITIDAS.indexOf(campos.categoria) === -1) {
        erros.push({
            idCampo: "equipamento-categoria",
            idErro: "equipamento-categoria-erro",
            mensagem: "Selecione uma categoria válida."
        });
    }

    // Fabricante obrigatório
    if (campos.fabricante === "") {
        erros.push({
            idCampo: "equipamento-fabricante",
            idErro: "equipamento-fabricante-erro",
            mensagem: "O fabricante é obrigatório."
        });
    }

    // Modelo obrigatório
    if (campos.modelo === "") {
        erros.push({
            idCampo: "equipamento-modelo",
            idErro: "equipamento-modelo-erro",
            mensagem: "O modelo é obrigatório."
        });
    }

    // Número de série opcional + RN-02 (unicidade quando preenchido)
    if (campos.numeroSerie !== "") {
        var serieNormalizada = normalizarParaComparacao(campos.numeroSerie);
        for (var j = 0; j < equipamentos.length; j++) {
            var outro = equipamentos[j];
            if (outro.id === idExistente) {
                continue;
            }
            if (outro.numeroSerie && normalizarParaComparacao(outro.numeroSerie) === serieNormalizada) {
                erros.push({
                    idCampo: "equipamento-numero-serie",
                    idErro: "equipamento-numero-serie-erro",
                    mensagem: "Já existe um equipamento cadastrado com este número de série."
                });
                break;
            }
        }
    }

    // Data de aquisição obrigatória e válida
    if (campos.dataAquisicao === "") {
        erros.push({
            idCampo: "equipamento-data-aquisicao",
            idErro: "equipamento-data-aquisicao-erro",
            mensagem: "A data de aquisição é obrigatória."
        });
    } else if (!dataIsoValida(campos.dataAquisicao)) {
        erros.push({
            idCampo: "equipamento-data-aquisicao",
            idErro: "equipamento-data-aquisicao-erro",
            mensagem: "Informe uma data de aquisição válida."
        });
    }

    // Data de garantia opcional, mas deve ser válida quando preenchida
    if (campos.dataGarantia !== "" && !dataIsoValida(campos.dataGarantia)) {
        erros.push({
            idCampo: "equipamento-data-garantia",
            idErro: "equipamento-data-garantia-erro",
            mensagem: "Informe uma data de garantia válida."
        });
    }

    // Local obrigatório e existente (RN-03)
    if (locais.length === 0) {
        erros.push({
            idCampo: "equipamento-local",
            idErro: "equipamento-local-erro",
            mensagem: "Cadastre ao menos um local em Cadastros antes de salvar um equipamento."
        });
    } else if (campos.localId === "") {
        erros.push({
            idCampo: "equipamento-local",
            idErro: "equipamento-local-erro",
            mensagem: "Selecione a localização do equipamento."
        });
    } else if (!buscarLocalPorId(locais, campos.localId)) {
        erros.push({
            idCampo: "equipamento-local",
            idErro: "equipamento-local-erro",
            mensagem: "O local selecionado não existe. Escolha um local válido."
        });
    }

    // Situação administrativa obrigatória e permitida
    if (SITUACOES_ADMINISTRATIVAS.indexOf(campos.situacaoAdministrativa) === -1) {
        erros.push({
            idCampo: "equipamento-situacao",
            idErro: "equipamento-situacao-erro",
            mensagem: "Selecione uma situação administrativa válida."
        });
    }

    return {
        valido: erros.length === 0,
        erros: erros
    };
}

// ─────────────────────────────────────────────
// EQUIPAMENTOS — Salvar (cadastrar e editar) e histórico
// ─────────────────────────────────────────────

/**
 * Trata o envio do formulário de equipamento.
 * Decide entre cadastro e edição com base no campo oculto #equipamento-id.
 * Registra automaticamente os eventos históricos previstos na especificação.
 *
 * @param {Event} evento - Evento submit do formulário.
 */
function salvarEquipamento(evento) {
    evento.preventDefault();
    limparTodosErrosFormulario();

    var idExistente = document.getElementById("equipamento-id").value;
    var campos = {
        patrimonio: document.getElementById("equipamento-patrimonio").value.trim(),
        categoria: document.getElementById("equipamento-categoria").value.trim(),
        fabricante: document.getElementById("equipamento-fabricante").value.trim(),
        modelo: document.getElementById("equipamento-modelo").value.trim(),
        numeroSerie: document.getElementById("equipamento-numero-serie").value.trim(),
        dataAquisicao: document.getElementById("equipamento-data-aquisicao").value.trim(),
        dataGarantia: document.getElementById("equipamento-data-garantia").value.trim(),
        localId: document.getElementById("equipamento-local").value.trim(),
        situacaoAdministrativa: document.getElementById("equipamento-situacao").value.trim()
    };

    var dados;
    try {
        dados = TechTrack.carregarDados();
    } catch (erro) {
        exibirFeedbackEquipamento("feedback-equipamentos", "Erro ao carregar dados: " + erro.mensagem, "erro");
        return;
    }

    var validacao = validarDadosEquipamento(campos, dados, idExistente);
    if (!validacao.valido) {
        for (var e = 0; e < validacao.erros.length; e++) {
            exibirErroCampoEquipamento(validacao.erros[e].idErro, validacao.erros[e].mensagem);
        }
        var primeiroCampoInvalido = document.getElementById(validacao.erros[0].idCampo);
        if (primeiroCampoInvalido) {
            primeiroCampoInvalido.focus();
        }
        return;
    }

    var agora = TechTrack.obterDataHoraAtual();

    if (idExistente) {
        // Edição de equipamento existente
        var equipamento = null;
        for (var i = 0; i < dados.dados.equipamentos.length; i++) {
            if (dados.dados.equipamentos[i].id === idExistente) {
                equipamento = dados.dados.equipamentos[i];
                break;
            }
        }

        if (!equipamento) {
            exibirFeedbackEquipamento("feedback-equipamentos", "Equipamento não encontrado. Recarregue a página.", "erro");
            return;
        }

        // Comparar valores anteriores e novos para gerar apenas os eventos necessários
        var eventosGerados = montarEventosEdicao(equipamento, campos, dados.dados.locais, agora);

        // Evitar eventos e gravação desnecessária quando nenhum campo foi alterado
        if (eventosGerados.length === 0) {
            fecharFormularioEquipamento();
            exibirFeedbackEquipamento("feedback-equipamentos", "Nenhuma alteração foi feita no equipamento.", "aviso");
            return;
        }

        // Atualizar campos editáveis preservando id e criadoEm
        equipamento.patrimonio = campos.patrimonio;
        equipamento.categoria = campos.categoria;
        equipamento.fabricante = campos.fabricante;
        equipamento.modelo = campos.modelo;
        equipamento.numeroSerie = campos.numeroSerie;
        equipamento.dataAquisicao = campos.dataAquisicao;
        equipamento.dataGarantia = campos.dataGarantia;
        equipamento.localId = campos.localId;
        equipamento.situacaoAdministrativa = campos.situacaoAdministrativa;
        equipamento.atualizadoEm = agora;

        // Adicionar eventos ao histórico no mesmo objeto antes de salvar
        for (var ev = 0; ev < eventosGerados.length; ev++) {
            dados.dados.eventos.push(eventosGerados[ev]);
        }
    } else {
        // Cadastro de novo equipamento
        var novoEquipamento = {
            id: TechTrack.gerarId(),
            patrimonio: campos.patrimonio,
            categoria: campos.categoria,
            fabricante: campos.fabricante,
            modelo: campos.modelo,
            numeroSerie: campos.numeroSerie,
            dataAquisicao: campos.dataAquisicao,
            dataGarantia: campos.dataGarantia,
            localId: campos.localId,
            situacaoAdministrativa: campos.situacaoAdministrativa,
            criadoEm: agora,
            atualizadoEm: agora
        };

        dados.dados.equipamentos.push(novoEquipamento);

        // Registrar evento automático de cadastro
        dados.dados.eventos.push({
            id: TechTrack.gerarId(),
            tipo: "equipamento_cadastrado",
            equipamentoId: novoEquipamento.id,
            descricao: "Equipamento cadastrado: " + novoEquipamento.patrimonio + " (" + novoEquipamento.fabricante + " " + novoEquipamento.modelo + ")",
            dados: {
                patrimonio: novoEquipamento.patrimonio,
                categoria: novoEquipamento.categoria,
                fabricante: novoEquipamento.fabricante,
                modelo: novoEquipamento.modelo,
                localId: novoEquipamento.localId,
                situacaoAdministrativa: novoEquipamento.situacaoAdministrativa
            },
            criadoEm: agora
        });
    }

    // Salvar equipamento e eventos em uma única chamada atômica
    try {
        TechTrack.salvarDados(dados);
    } catch (erro) {
        exibirFeedbackEquipamento("feedback-equipamentos", "Erro ao salvar: " + erro.mensagem, "erro");
        return;
    }

    fecharFormularioEquipamento();
    renderizarEquipamentos();

    var mensagem = idExistente
        ? "Equipamento atualizado com sucesso."
        : "Equipamento cadastrado com sucesso.";
    exibirFeedbackEquipamento("feedback-equipamentos", mensagem, "sucesso");
}

/**
 * Compara o estado anterior e os novos valores de um equipamento e cria
 * os eventos históricos específicos para cada tipo de alteração detectada:
 *   - equipamento_editado (dados cadastrais gerais)
 *   - equipamento_transferido (mudança de localId)
 *   - equipamento_situacao_alterada (mudança de situacaoAdministrativa)
 *
 * @param {object} anterior - Equipamento antes da edição.
 * @param {object} novo - Novos valores validados do formulário.
 * @param {Array} locais - Lista de locais para enriquecer a descrição de transferência.
 * @param {string} agora - Timestamp ISO 8601 da operação.
 * @returns {Array} Lista de eventos a adicionar em dados.dados.eventos.
 */
function montarEventosEdicao(anterior, novo, locais, agora) {
    var eventos = [];

    // 1. Verificar alterações em dados cadastrais gerais
    var camposGerais = [
        { chave: "patrimonio", rotulo: "patrimônio" },
        { chave: "categoria", rotulo: "categoria" },
        { chave: "fabricante", rotulo: "fabricante" },
        { chave: "modelo", rotulo: "modelo" },
        { chave: "numeroSerie", rotulo: "número de série" },
        { chave: "dataAquisicao", rotulo: "data de aquisição" },
        { chave: "dataGarantia", rotulo: "data de garantia" }
    ];

    var antesGerais = {};
    var depoisGerais = {};
    var rotulosAlterados = [];

    for (var i = 0; i < camposGerais.length; i++) {
        var campo = camposGerais[i];
        var valorAntes = anterior[campo.chave] || "";
        var valorDepois = novo[campo.chave] || "";

        if (valorAntes !== valorDepois) {
            antesGerais[campo.chave] = valorAntes;
            depoisGerais[campo.chave] = valorDepois;
            rotulosAlterados.push(campo.rotulo);
        }
    }

    if (rotulosAlterados.length > 0) {
        eventos.push({
            id: TechTrack.gerarId(),
            tipo: "equipamento_editado",
            equipamentoId: anterior.id,
            descricao: "Dados do equipamento " + novo.patrimonio + " atualizados (" + rotulosAlterados.join(", ") + ").",
            dados: {
                antes: antesGerais,
                depois: depoisGerais
            },
            criadoEm: agora
        });
    }

    // 2. Verificar transferência de localização
    if (anterior.localId !== novo.localId) {
        var nomeLocalAnterior = obterNomeLocal(locais, anterior.localId);
        var nomeLocalNovo = obterNomeLocal(locais, novo.localId);

        eventos.push({
            id: TechTrack.gerarId(),
            tipo: "equipamento_transferido",
            equipamentoId: anterior.id,
            descricao: "Equipamento " + novo.patrimonio + " transferido de \"" + nomeLocalAnterior + "\" para \"" + nomeLocalNovo + "\".",
            dados: {
                localAnteriorId: anterior.localId,
                localAnteriorNome: nomeLocalAnterior,
                localNovoId: novo.localId,
                localNovoNome: nomeLocalNovo
            },
            criadoEm: agora
        });
    }

    // 3. Verificar alteração na situação administrativa
    if (anterior.situacaoAdministrativa !== novo.situacaoAdministrativa) {
        var rotuloAnterior = ROTULOS_SITUACAO_ADMIN[anterior.situacaoAdministrativa] || anterior.situacaoAdministrativa;
        var rotuloNovo = ROTULOS_SITUACAO_ADMIN[novo.situacaoAdministrativa] || novo.situacaoAdministrativa;

        eventos.push({
            id: TechTrack.gerarId(),
            tipo: "equipamento_situacao_alterada",
            equipamentoId: anterior.id,
            descricao: "Situação administrativa do equipamento " + novo.patrimonio + " alterada de \"" + rotuloAnterior + "\" para \"" + rotuloNovo + "\".",
            dados: {
                situacaoAnterior: anterior.situacaoAdministrativa,
                situacaoNova: novo.situacaoAdministrativa
            },
            criadoEm: agora
        });
    }

    return eventos;
}

// ─────────────────────────────────────────────
// EQUIPAMENTOS — Editar
// ─────────────────────────────────────────────

/**
 * Preenche o formulário embutido com os dados de um equipamento existente.
 *
 * @param {string} id - Identificador do equipamento.
 */
function editarEquipamento(id) {
    var dados;
    try {
        dados = TechTrack.carregarDados();
    } catch (erro) {
        exibirFeedbackEquipamento("feedback-equipamentos", "Erro ao carregar dados: " + erro.mensagem, "erro");
        return;
    }

    var equipamento = null;
    for (var i = 0; i < dados.dados.equipamentos.length; i++) {
        if (dados.dados.equipamentos[i].id === id) {
            equipamento = dados.dados.equipamentos[i];
            break;
        }
    }

    if (!equipamento) {
        exibirFeedbackEquipamento("feedback-equipamentos", "Equipamento não encontrado.", "erro");
        return;
    }

    atualizarLocaisNaInterface(equipamento.localId);

    document.getElementById("equipamento-id").value = equipamento.id;
    document.getElementById("equipamento-patrimonio").value = equipamento.patrimonio;
    document.getElementById("equipamento-categoria").value = equipamento.categoria;
    document.getElementById("equipamento-fabricante").value = equipamento.fabricante;
    document.getElementById("equipamento-modelo").value = equipamento.modelo;
    document.getElementById("equipamento-numero-serie").value = equipamento.numeroSerie || "";
    document.getElementById("equipamento-data-aquisicao").value = equipamento.dataAquisicao || "";
    document.getElementById("equipamento-data-garantia").value = equipamento.dataGarantia || "";
    document.getElementById("equipamento-local").value = equipamento.localId;
    document.getElementById("equipamento-situacao").value = equipamento.situacaoAdministrativa;

    limparTodosErrosFormulario();

    document.getElementById("titulo-form-equip").textContent = "Editar equipamento";
    document.getElementById("btn-salvar-equipamento").textContent = "Atualizar";

    var painel = document.getElementById("painel-formulario-equipamento");
    painel.hidden = false;
    document.getElementById("equipamento-patrimonio").focus();
}

// ─────────────────────────────────────────────
// EQUIPAMENTOS — Exclusão física condicionada (RN-07)
// ─────────────────────────────────────────────

/**
 * Tenta excluir fisicamente um equipamento após validar a RN-07.
 *
 * Regra RN-07:
 *   - Não permite excluir se houver manutenções ou eventos históricos associados.
 *   - Orienta o usuário a alterar a situação administrativa para "descartado",
 *     preservando o histórico do equipamento.
 *   - Permite exclusão física mediante confirmação apenas quando não há vínculos.
 *
 * @param {string} id - Identificador do equipamento.
 */
function excluirEquipamento(id) {
    var dados;
    try {
        dados = TechTrack.carregarDados();
    } catch (erro) {
        exibirFeedbackEquipamento("feedback-equipamentos", "Erro ao carregar dados: " + erro.mensagem, "erro");
        return;
    }

    var equipamento = null;
    for (var i = 0; i < dados.dados.equipamentos.length; i++) {
        if (dados.dados.equipamentos[i].id === id) {
            equipamento = dados.dados.equipamentos[i];
            break;
        }
    }

    if (!equipamento) {
        exibirFeedbackEquipamento("feedback-equipamentos", "Equipamento não encontrado.", "erro");
        return;
    }

    // Contar manutenções vinculadas a este equipamento
    var qtdManutencoes = 0;
    for (var m = 0; m < dados.dados.manutencoes.length; m++) {
        if (dados.dados.manutencoes[m].equipamentoId === id) {
            qtdManutencoes++;
        }
    }

    // Contar eventos históricos vinculados a este equipamento
    var qtdEventos = 0;
    for (var e = 0; e < dados.dados.eventos.length; e++) {
        if (dados.dados.eventos[e].equipamentoId === id) {
            qtdEventos++;
        }
    }

    // Bloquear exclusão física se houver qualquer vínculo (RN-07)
    if (qtdManutencoes > 0 || qtdEventos > 0) {
        var motivos = [];
        if (qtdManutencoes > 0) {
            motivos.push(qtdManutencoes + (qtdManutencoes === 1 ? " manutenção associada" : " manutenções associadas"));
        }
        if (qtdEventos > 0) {
            motivos.push(qtdEventos + (qtdEventos === 1 ? " evento no histórico" : " eventos no histórico"));
        }

        exibirFeedbackEquipamento(
            "feedback-equipamentos",
            "Não é possível excluir fisicamente o equipamento \"" + equipamento.patrimonio + "\": " +
            "ele possui " + motivos.join(" e ") + ". " +
            "Para retirá-lo de operação mantendo o histórico, clique em Editar e altere a situação administrativa para \"Descartado\".",
            "aviso"
        );
        return;
    }

    // Sem vínculos: solicitar confirmação explícita antes de remover
    var confirmado = window.confirm(
        "Excluir fisicamente o equipamento \"" + equipamento.patrimonio + "\"? Esta ação não pode ser desfeita."
    );
    if (!confirmado) { return; }

    dados.dados.equipamentos = dados.dados.equipamentos.filter(function (item) {
        return item.id !== id;
    });

    try {
        TechTrack.salvarDados(dados);
    } catch (erro) {
        exibirFeedbackEquipamento("feedback-equipamentos", "Erro ao salvar: " + erro.mensagem, "erro");
        return;
    }

    if (document.getElementById("equipamento-id").value === id) {
        fecharFormularioEquipamento();
    }

    renderizarEquipamentos();
    exibirFeedbackEquipamento("feedback-equipamentos", "Equipamento excluído com sucesso.", "sucesso");
}

// ─────────────────────────────────────────────
// PÁGINA DE DETALHES — equipamento.html
// ─────────────────────────────────────────────

/**
 * Inicializa a página equipamento.html lendo o parâmetro ?id=... da URL.
 */
function inicializarPaginaDetalhes() {
    var parametros = new URLSearchParams(window.location.search || "");
    var id = parametros.get("id");

    var secaoSelecionar = document.getElementById("msg-selecionar-equipamento");
    var artigoDetalhes = document.getElementById("detalhes-equipamento");

    if (!id || id.trim() === "") {
        equipamentoAtualDetalhes = null;
        if (secaoSelecionar) { secaoSelecionar.hidden = false; }
        if (artigoDetalhes) { artigoDetalhes.hidden = true; }
        return;
    }

    var dados;
    try {
        dados = TechTrack.carregarDados();
    } catch (erro) {
        equipamentoAtualDetalhes = null;
        exibirFeedbackEquipamento("feedback-detalhe-equipamento", "Erro ao carregar dados: " + erro.mensagem, "erro");
        if (secaoSelecionar) { secaoSelecionar.hidden = false; }
        if (artigoDetalhes) { artigoDetalhes.hidden = true; }
        return;
    }

    var equipamento = null;
    for (var i = 0; i < dados.dados.equipamentos.length; i++) {
        if (dados.dados.equipamentos[i].id === id) {
            equipamento = dados.dados.equipamentos[i];
            break;
        }
    }

    if (!equipamento) {
        equipamentoAtualDetalhes = null;
        exibirEstadoEquipamentoNaoEncontrado();
        if (secaoSelecionar) { secaoSelecionar.hidden = false; }
        if (artigoDetalhes) { artigoDetalhes.hidden = true; }
        return;
    }

    if (secaoSelecionar) { secaoSelecionar.hidden = true; }
    if (artigoDetalhes) { artigoDetalhes.hidden = false; }

    renderizarDetalhesEquipamento(equipamento, dados);
}

/**
 * Atualiza a mensagem da página de detalhes quando o ID informado na URL não existe.
 * Usa apenas criação segura de nós DOM (sem innerHTML).
 */
function exibirEstadoEquipamentoNaoEncontrado() {
    var paragrafo = document.getElementById("texto-estado-detalhe");
    if (!paragrafo) { return; }

    while (paragrafo.firstChild) {
        paragrafo.removeChild(paragrafo.firstChild);
    }

    paragrafo.appendChild(document.createTextNode("Equipamento não encontrado. "));

    var linkVoltar = document.createElement("a");
    linkVoltar.href = "equipamentos.html";
    linkVoltar.textContent = "Voltar para a listagem de equipamentos";
    paragrafo.appendChild(linkVoltar);
    paragrafo.appendChild(document.createTextNode("."));
}

/**
 * Preenche todas as seções de equipamento.html com os dados do equipamento,
 * suas manutenções associadas (consulta) e seu histórico ordenado do mais recente ao mais antigo.
 *
 * @param {object} equipamento - Equipamento encontrado.
 * @param {object} dados - Objeto completo carregado do armazenamento.
 */
function renderizarDetalhesEquipamento(equipamento, dados) {
    var locais = dados.dados.locais;
    var tecnicos = dados.dados.tecnicos;
    var manutencoes = dados.dados.manutencoes;
    var eventos = dados.dados.eventos;

    var situacaoOperacional = TechTrack.calcularSituacaoOperacional(equipamento, manutencoes);

    // Cabeçalho da página
    var titulo = document.getElementById("titulo-equipamento");
    if (titulo) {
        titulo.textContent = equipamento.patrimonio + " — " + equipamento.fabricante + " " + equipamento.modelo;
    }

    // Identificação
    document.getElementById("dado-patrimonio").textContent = equipamento.patrimonio;
    document.getElementById("dado-fabricante").textContent = equipamento.fabricante;
    document.getElementById("dado-modelo").textContent = equipamento.modelo;
    document.getElementById("dado-categoria").textContent = ROTULOS_CATEGORIA[equipamento.categoria] || equipamento.categoria;
    document.getElementById("dado-numero-serie").textContent = equipamento.numeroSerie || "—";

    // Localização
    document.getElementById("dado-local").textContent = obterNomeLocal(locais, equipamento.localId);

    // Situação
    document.getElementById("dado-situacao-administrativa").textContent =
        ROTULOS_SITUACAO_ADMIN[equipamento.situacaoAdministrativa] || equipamento.situacaoAdministrativa;

    var ddOperacional = document.getElementById("dado-situacao-operacional");
    while (ddOperacional.firstChild) {
        ddOperacional.removeChild(ddOperacional.firstChild);
    }
    ddOperacional.appendChild(criarBadgeSituacaoOperacional(situacaoOperacional));

    document.getElementById("dado-data-aquisicao").textContent = TechTrack.formatarData(equipamento.dataAquisicao);
    document.getElementById("dado-data-garantia").textContent = equipamento.dataGarantia
        ? TechTrack.formatarData(equipamento.dataGarantia)
        : "Não informada";

    // Identificação por QR Code (derivada dinamicamente, sem persistir no localStorage)
    registrarEventosQrCodeDetalhes();
    renderizarQrCodeEquipamento(equipamento);

    // Manutenções associadas (somente leitura nesta etapa)
    renderizarManutencoesDoEquipamento(equipamento.id, manutencoes, tecnicos);

    // Histórico do equipamento (mais recentes primeiro)
    renderizarHistoricoDoEquipamento(equipamento.id, eventos);
}

/**
 * Renderiza a tabela somente leitura das manutenções ligadas ao equipamento.
 *
 * @param {string} equipamentoId - ID do equipamento.
 * @param {Array} manutencoes - Lista completa de manutenções.
 * @param {Array} tecnicos - Lista de técnicos para resolver o nome.
 */
function renderizarManutencoesDoEquipamento(equipamentoId, manutencoes, tecnicos) {
    var msgVazia = document.getElementById("msg-sem-manutencoes-equip");
    var wrapper = document.getElementById("wrapper-tabela-manutencoes-equip");
    var corpo = document.getElementById("corpo-tabela-manutencoes-equip");

    if (!corpo || !wrapper || !msgVazia) { return; }

    while (corpo.firstChild) {
        corpo.removeChild(corpo.firstChild);
    }

    var vinculadas = [];
    for (var i = 0; i < manutencoes.length; i++) {
        if (manutencoes[i].equipamentoId === equipamentoId) {
            vinculadas.push(manutencoes[i]);
        }
    }

    if (vinculadas.length === 0) {
        msgVazia.hidden = false;
        wrapper.hidden = true;
        return;
    }

    msgVazia.hidden = true;
    wrapper.hidden = false;

    for (var j = 0; j < vinculadas.length; j++) {
        var man = vinculadas[j];
        var tr = document.createElement("tr");

        var tdTipo = document.createElement("td");
        tdTipo.textContent = ROTULOS_TIPO_MANUTENCAO[man.tipo] || man.tipo || "—";
        tr.appendChild(tdTipo);

        var tdDescricao = document.createElement("td");
        tdDescricao.textContent = man.descricao || "—";
        tr.appendChild(tdDescricao);

        var tdTecnico = document.createElement("td");
        tdTecnico.textContent = obterNomeTecnico(tecnicos, man.tecnicoId);
        tr.appendChild(tdTecnico);

        var tdPrazo = document.createElement("td");
        tdPrazo.textContent = TechTrack.formatarData(man.prazo);
        tr.appendChild(tdPrazo);

        var tdEstado = document.createElement("td");
        var badge = document.createElement("span");
        badge.className = "badge " + (CLASSES_BADGE_MANUTENCAO[man.estado] || "badge-cancelada");
        badge.textContent = ROTULOS_ESTADO_MANUTENCAO[man.estado] || man.estado || "—";
        tdEstado.appendChild(badge);
        tr.appendChild(tdEstado);

        corpo.appendChild(tr);
    }
}

/**
 * Renderiza a lista de eventos históricos do equipamento, exibindo os mais recentes primeiro.
 *
 * @param {string} equipamentoId - ID do equipamento.
 * @param {Array} eventos - Lista completa de eventos do sistema.
 */
function renderizarHistoricoDoEquipamento(equipamentoId, eventos) {
    var msgVazia = document.getElementById("msg-sem-historico-equip");
    var lista = document.getElementById("lista-historico-equip");

    if (!lista || !msgVazia) { return; }

    while (lista.firstChild) {
        lista.removeChild(lista.firstChild);
    }

    // Selecionar eventos do equipamento mantendo o índice original para desempate
    var vinculados = [];
    for (var i = 0; i < eventos.length; i++) {
        if (eventos[i].equipamentoId === equipamentoId) {
            vinculados.push({ evento: eventos[i], indice: i });
        }
    }

    if (vinculados.length === 0) {
        msgVazia.hidden = false;
        lista.hidden = true;
        return;
    }

    // Ordenar do mais recente para o mais antigo (em caso de mesmo timestamp, o último inserido vem primeiro)
    vinculados.sort(function (a, b) {
        var tempoA = new Date(a.evento.criadoEm).getTime() || 0;
        var tempoB = new Date(b.evento.criadoEm).getTime() || 0;
        if (tempoB !== tempoA) {
            return tempoB - tempoA;
        }
        return b.indice - a.indice;
    });

    msgVazia.hidden = true;
    lista.hidden = false;

    for (var j = 0; j < vinculados.length; j++) {
        var ev = vinculados[j].evento;
        var li = document.createElement("li");
        li.className = "evento-item";

        var spanDesc = document.createElement("span");
        spanDesc.className = "evento-descricao";
        spanDesc.textContent = ev.descricao;

        var spanData = document.createElement("span");
        spanData.className = "evento-data";
        spanData.textContent = TechTrack.formatarDataHora(ev.criadoEm);

        li.appendChild(spanDesc);
        li.appendChild(spanData);
        lista.appendChild(li);
    }
}

// ─────────────────────────────────────────────
// QR CODE E ETIQUETAS — equipamento.html (Etapa 09)
// ─────────────────────────────────────────────

/**
 * Monta o objeto de payload JSON compacto de identificação do equipamento.
 * Contém apenas os campos de identificação definidos no contrato da Etapa 09,
 * sem URLs, sem dados sensíveis e sem persistência no localStorage.
 *
 * @param {object} equipamento - Objeto equipamento carregado.
 * @returns {object} Payload estruturado pronto para JSON.stringify().
 */
function montarPayloadQrCodeEquipamento(equipamento) {
    return {
        aplicacao: "TechTrack",
        tipo: "equipamento",
        versaoPayload: 1,
        equipamentoId: String(equipamento.id || ""),
        patrimonio: String(equipamento.patrimonio || ""),
        categoria: String(equipamento.categoria || ""),
        fabricante: String(equipamento.fabricante || ""),
        modelo: String(equipamento.modelo || "")
    };
}

/**
 * Serializa o payload do QR Code em JSON preservando caracteres UTF-8.
 *
 * @param {object} equipamento - Objeto equipamento.
 * @returns {string} Texto JSON válido.
 */
function serializarPayloadQrCodeEquipamento(equipamento) {
    return JSON.stringify(montarPayloadQrCodeEquipamento(equipamento));
}

/**
 * Gera um nome de arquivo seguro para download da etiqueta PNG a partir do patrimônio.
 * Remove acentos e caracteres inválidos em nomes de arquivo.
 *
 * @param {string} patrimonio - Patrimônio do equipamento.
 * @returns {string} Nome de arquivo sanitizado (ex.: "techtrack-etiqueta-TT-DEMO-001.png").
 */
function sanitizarNomeArquivoQrCode(patrimonio) {
    var texto = String(patrimonio || "").trim();
    if (typeof texto.normalize === "function") {
        texto = texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    }
    var seguro = texto
        .replace(/[^A-Za-z0-9_-]+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-+|-+$/g, "");

    if (!seguro) {
        seguro = "equipamento";
    }
    return "techtrack-etiqueta-" + seguro + ".png";
}

/**
 * Exibe mensagem acessível na seção de QR Code.
 *
 * @param {string} texto - Mensagem explicativa.
 * @param {string} tipo - "sucesso", "erro" ou "aviso".
 */
function exibirFeedbackQrCode(texto, tipo) {
    var el = document.getElementById("feedback-qrcode-equipamento");
    if (!el) { return; }
    el.className = "mensagem-feedback " + tipo;
    el.textContent = texto;
    el.hidden = false;
}

/**
 * Oculta e limpa a mensagem de feedback da seção de QR Code.
 */
function ocultarFeedbackQrCode() {
    var el = document.getElementById("feedback-qrcode-equipamento");
    if (!el) { return; }
    el.hidden = true;
    el.textContent = "";
    el.className = "mensagem-feedback";
}

/**
 * Registra os eventos dos botões de download e impressão e o evento afterprint
 * uma única vez na página de detalhes.
 */
function registrarEventosQrCodeDetalhes() {
    if (eventosQrCodeRegistrados) {
        return;
    }

    var btnBaixar = document.getElementById("btn-baixar-qrcode");
    var btnImprimir = document.getElementById("btn-imprimir-etiqueta");

    if (btnBaixar) {
        btnBaixar.addEventListener("click", baixarQrCodeEquipamento);
    }
    if (btnImprimir) {
        btnImprimir.addEventListener("click", imprimirEtiquetaEquipamento);
    }

    if (typeof window.addEventListener === "function") {
        window.addEventListener("afterprint", function () {
            if (document.body && document.body.classList) {
                document.body.classList.remove("imprimindo-etiqueta");
            }
        });
    }

    eventosQrCodeRegistrados = true;
}

/**
 * Renderiza o QR Code e preenche os dados textuais da etiqueta do equipamento atual.
 * Utiliza exclusivamente a biblioteca local QRCode.js, sem alterar o localStorage
 * e sem registrar eventos históricos.
 *
 * @param {object} equipamento - Equipamento atualmente aberto em equipamento.html.
 */
function renderizarQrCodeEquipamento(equipamento) {
    var areaQr = document.getElementById("area-qrcode-equipamento");
    var btnBaixar = document.getElementById("btn-baixar-qrcode");
    var btnImprimir = document.getElementById("btn-imprimir-etiqueta");
    var elPatrimonio = document.getElementById("etiqueta-patrimonio");
    var elModelo = document.getElementById("etiqueta-modelo");
    var elCategoria = document.getElementById("etiqueta-categoria");

    if (!areaQr) {
        return;
    }

    equipamentoAtualDetalhes = equipamento;

    // Preencher dados textuais da etiqueta com textContent (proteção contra XSS)
    if (elPatrimonio) {
        elPatrimonio.textContent = equipamento.patrimonio || "—";
    }
    if (elModelo) {
        elModelo.textContent = (equipamento.fabricante || "") + " " + (equipamento.modelo || "");
    }
    if (elCategoria) {
        elCategoria.textContent = ROTULOS_CATEGORIA[equipamento.categoria] || equipamento.categoria || "—";
    }

    // Limpar QR Code anterior sem usar innerHTML
    while (areaQr.firstChild) {
        areaQr.removeChild(areaQr.firstChild);
    }

    // Manter botões desabilitados até confirmar geração bem-sucedida
    if (btnBaixar) { btnBaixar.disabled = true; }
    if (btnImprimir) { btnImprimir.disabled = true; }

    if (typeof window.QRCode !== "function") {
        exibirFeedbackQrCode(
            "Biblioteca local de QR Code não carregada. Os demais dados do equipamento permanecem disponíveis.",
            "erro"
        );
        return;
    }

    var payloadTexto = serializarPayloadQrCodeEquipamento(equipamento);
    var nivelCorrecao = (window.QRCode.CorrectLevel && window.QRCode.CorrectLevel.H !== undefined)
        ? window.QRCode.CorrectLevel.H
        : 2;

    try {
        new window.QRCode(areaQr, {
            text: payloadTexto,
            width: 180,
            height: 180,
            colorDark: "#000000",
            colorLight: "#FFFFFF",
            correctLevel: nivelCorrecao
        });

        // Verificar se a biblioteca efetivamente produziu saída visual na área
        if (!areaQr.firstChild) {
            throw new Error("Nenhum elemento visual foi gerado.");
        }
    } catch (erroQr) {
        while (areaQr.firstChild) {
            areaQr.removeChild(areaQr.firstChild);
        }
        exibirFeedbackQrCode(
            "Não foi possível gerar o QR Code para este equipamento: " +
            (erroQr && erroQr.message ? erroQr.message : "conteúdo incompatível com a capacidade do código."),
            "erro"
        );
        return;
    }

    ocultarFeedbackQrCode();
    if (btnBaixar) { btnBaixar.disabled = false; }
    if (btnImprimir) { btnImprimir.disabled = false; }
}

/**
 * Obtém a representação PNG em Data URL gerada pela biblioteca local QRCode.js.
 * Prioriza canvas.toDataURL("image/png") e usa <img src="data:image/png..."> como fallback.
 *
 * @returns {string|null} Data URL PNG ou null se não for possível exportar.
 */
function obterDataUrlPngQrCode() {
    var areaQr = document.getElementById("area-qrcode-equipamento");
    if (!areaQr) {
        return null;
    }

    var canvas = (typeof areaQr.querySelector === "function") ? areaQr.querySelector("canvas") : null;
    if (canvas && typeof canvas.toDataURL === "function") {
        try {
            var dataUrlCanvas = canvas.toDataURL("image/png");
            if (typeof dataUrlCanvas === "string" && dataUrlCanvas.indexOf("data:image/png") === 0) {
                return dataUrlCanvas;
            }
        } catch (erroCanvas) {
            // Tenta fallback via <img> antes de falhar
        }
    }

    var imagem = (typeof areaQr.querySelector === "function") ? areaQr.querySelector("img") : null;
    if (imagem && typeof imagem.src === "string" && imagem.src.indexOf("data:image/png") === 0) {
        return imagem.src;
    }

    return null;
}

/**
 * Faz o download do QR Code do equipamento atualmente aberto em formato PNG.
 */
function baixarQrCodeEquipamento() {
    if (!equipamentoAtualDetalhes) {
        exibirFeedbackQrCode("Nenhum equipamento carregado para baixar o QR Code.", "erro");
        return;
    }

    var dataUrl = obterDataUrlPngQrCode();
    if (!dataUrl) {
        exibirFeedbackQrCode(
            "Não foi possível exportar a imagem PNG do QR Code neste navegador.",
            "erro"
        );
        return;
    }

    var nomeArquivo = sanitizarNomeArquivoQrCode(equipamentoAtualDetalhes.patrimonio);
    var linkDownload = null;

    try {
        linkDownload = document.createElement("a");
        linkDownload.href = dataUrl;
        linkDownload.download = nomeArquivo;
        linkDownload.hidden = true;

        document.body.appendChild(linkDownload);
        linkDownload.click();
    } catch (erroDownload) {
        exibirFeedbackQrCode(
            "Erro ao iniciar o download da etiqueta: " + (erroDownload.message || "falha inesperada."),
            "erro"
        );
        return;
    } finally {
        if (linkDownload && linkDownload.parentNode) {
            linkDownload.parentNode.removeChild(linkDownload);
        }
    }

    exibirFeedbackQrCode("QR Code baixado com sucesso (" + nomeArquivo + ").", "sucesso");
}

/**
 * Aciona a impressão isolada da etiqueta do equipamento atual via window.print().
 * Aplica uma classe temporária ao body, removida automaticamente no evento afterprint.
 */
function imprimirEtiquetaEquipamento() {
    if (!equipamentoAtualDetalhes) {
        exibirFeedbackQrCode("Nenhum equipamento carregado para imprimir a etiqueta.", "erro");
        return;
    }

    var areaQr = document.getElementById("area-qrcode-equipamento");
    if (!areaQr || !areaQr.firstChild) {
        exibirFeedbackQrCode("O QR Code ainda não foi gerado para impressão.", "erro");
        return;
    }

    if (document.body && document.body.classList) {
        document.body.classList.add("imprimindo-etiqueta");
    }

    try {
        window.print();
    } catch (erroImpressao) {
        if (document.body && document.body.classList) {
            document.body.classList.remove("imprimindo-etiqueta");
        }
        exibirFeedbackQrCode(
            "Não foi possível abrir a impressão: " + (erroImpressao.message || "falha inesperada."),
            "erro"
        );
    }
}
