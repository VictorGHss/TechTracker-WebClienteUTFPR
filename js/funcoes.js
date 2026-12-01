/**
 * funcoes.js — TechTrack
 *
 * Responsabilidades:
 *   - Funções auxiliares simples reutilizadas pelos demais módulos.
 *   - Geração de identificadores únicos.
 *   - Obtenção e formatação de datas e horários.
 *   - Cálculo da situação operacional de equipamentos (RN-08).
 *
 * Carregado APÓS dados.js (que cria o objeto TechTrack)
 * e ANTES de armazenamento.js.
 *
 * Relacionado às aulas: 7 (funções e objetos JavaScript).
 */

// Garante que o objeto global existe (proteção extra caso a ordem dos
// scripts seja alterada acidentalmente).
window.TechTrack = window.TechTrack || {};

// ─────────────────────────────────────────────
// Geração de identificadores
// ─────────────────────────────────────────────

/**
 * Gera um identificador único em formato de string.
 *
 * Combina dois valores:
 *   - Date.now(): número de milissegundos desde 01/01/1970.
 *     Garante que dois IDs gerados em momentos diferentes sejam distintos.
 *   - Math.random(): número decimal entre 0 e 1 (ex: 0.7483921...).
 *     Reduz a chance de colisão quando dois IDs são gerados no mesmo milissegundo.
 *
 * O resultado é convertido para uma string hexadecimal com toString(36),
 * que usa os dígitos 0-9 e as letras a-z. O "." é removido para que
 * o ID seja uma string simples sem pontuação.
 *
 * Exemplo de resultado: "m2bexkr4g0.5k9p"  →  "m2bexkr4g05k9p"
 *
 * @returns {string} Identificador único.
 */
TechTrack.gerarId = function () {
    var parte1 = Date.now().toString(36);           // ex: "m2bexkr4g"
    var parte2 = Math.random().toString(36).slice(2); // ex: "5k9pzt83"
    return parte1 + parte2;
};

// ─────────────────────────────────────────────
// Data e hora
// ─────────────────────────────────────────────

/**
 * Retorna a data e hora atuais no formato ISO 8601.
 *
 * O formato ISO 8601 é o padrão internacional para representar
 * datas e horas como texto. Ele é compatível com JSON.parse,
 * JSON.stringify e com o campo <input type="date"> do HTML.
 *
 * Exemplo de retorno: "2026-11-23T18:30:00.000Z"
 *   - 2026-11-23  → data no formato YYYY-MM-DD
 *   - T           → separador entre data e hora
 *   - 18:30:00    → hora, minuto e segundo
 *   - .000        → milissegundos
 *   - Z           → fuso UTC (horário universal)
 *
 * @returns {string} Timestamp atual em formato ISO 8601.
 */
TechTrack.obterDataHoraAtual = function () {
    return new Date().toISOString();
};

/**
 * Formata uma data no padrão ISO curto ("YYYY-MM-DD") para o padrão brasileiro ("DD/MM/YYYY").
 *
 * A conversão é feita dividindo o texto diretamente para evitar deslocamento
 * de fuso horário que ocorre ao passar "YYYY-MM-DD" para new Date().
 *
 * @param {string} dataIso - Data no formato "YYYY-MM-DD".
 * @returns {string} Data formatada ou "—" quando vazia/inválida.
 */
TechTrack.formatarData = function (dataIso) {
    if (!dataIso || typeof dataIso !== "string") {
        return "—";
    }

    var partes = dataIso.trim().split("-");
    if (partes.length !== 3) {
        return dataIso;
    }

    var ano = partes[0];
    var mes = partes[1];
    var dia = partes[2];

    if (ano.length !== 4 || mes.length !== 2 || dia.length !== 2) {
        return dataIso;
    }

    return dia + "/" + mes + "/" + ano;
};

/**
 * Formata um timestamp ISO 8601 completo para "DD/MM/YYYY HH:mm" no horário local.
 *
 * @param {string} timestampIso - Data e hora em formato ISO 8601.
 * @returns {string} Data e hora formatadas ou "—" quando inválida.
 */
TechTrack.formatarDataHora = function (timestampIso) {
    if (!timestampIso || typeof timestampIso !== "string") {
        return "—";
    }

    var data = new Date(timestampIso);
    if (isNaN(data.getTime())) {
        return "—";
    }

    var dia = String(data.getDate()).padStart(2, "0");
    var mes = String(data.getMonth() + 1).padStart(2, "0");
    var ano = data.getFullYear();
    var horas = String(data.getHours()).padStart(2, "0");
    var minutos = String(data.getMinutes()).padStart(2, "0");

    return dia + "/" + mes + "/" + ano + " " + horas + ":" + minutos;
};

// ─────────────────────────────────────────────
// Regras de negócio reutilizáveis
// ─────────────────────────────────────────────

/**
 * Calcula a situação operacional de um equipamento em tempo de execução (RN-08).
 *
 * A situação operacional nunca é salva no localStorage — é sempre derivada
 * da situação administrativa do equipamento e das manutenções ativas ligadas a ele:
 *   - "inativo"     → retorna "inativo" (independente de manutenções)
 *   - "descartado"  → retorna "descartado" (independente de manutenções)
 *   - "ativo" com manutenção "aberta" ou "em_andamento" → retorna "em_manutencao"
 *   - "ativo" sem manutenção ativa → retorna "operacional"
 *
 * @param {object} equipamento - Objeto equipamento com id e situacaoAdministrativa.
 * @param {Array} manutencoes - Lista de manutenções cadastradas no sistema.
 * @returns {string} "operacional", "em_manutencao", "inativo" ou "descartado".
 */
TechTrack.calcularSituacaoOperacional = function (equipamento, manutencoes) {
    if (!equipamento) {
        return "inativo";
    }

    // Equipamentos inativos ou descartados mantêm essa situação operacional
    if (equipamento.situacaoAdministrativa === "inativo") {
        return "inativo";
    }

    if (equipamento.situacaoAdministrativa === "descartado") {
        return "descartado";
    }

    // Para equipamento ativo, verificar se há manutenção aberta ou em andamento
    var listaManutencoes = Array.isArray(manutencoes) ? manutencoes : [];
    var estadosAtivos = ["aberta", "em_andamento"];

    for (var i = 0; i < listaManutencoes.length; i++) {
        var manutencao = listaManutencoes[i];
        if (
            manutencao &&
            manutencao.equipamentoId === equipamento.id &&
            estadosAtivos.indexOf(manutencao.estado) !== -1
        ) {
            return "em_manutencao";
        }
    }

    return "operacional";
};
