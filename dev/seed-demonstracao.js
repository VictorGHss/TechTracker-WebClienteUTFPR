/**
 * dev/seed-demonstracao.js — TechTrack (Ferramenta local de demonstração)
 *
 * ATENÇÃO:
 *   Este arquivo NÃO faz parte das funcionalidades normais do produto e NÃO é
 *   carregado por nenhuma página HTML da aplicação.
 *   Destina-se exclusivamente a desenvolvimento e testes visuais locais
 *   (http://localhost ou http://127.0.0.1), sendo carregado manualmente pelo
 *   console do navegador.
 *
 * Proteções obrigatórias:
 *   - Não executa nenhuma gravação ao ser carregado.
 *   - Permite execução apenas em "localhost" ou "127.0.0.1".
 *   - Permite gravação somente quando TODAS as cinco coleções estiverem vazias.
 *   - Nunca limpa, mescla ou sobrescreve dados existentes ou corrompidos.
 *   - Exige confirmação explícita via window.confirm() antes de gravar.
 *   - Utiliza exclusivamente TechTrack.lerDadosSemInicializar() e TechTrack.salvarDados().
 */

(function (global) {
    "use strict";

    var HOSTS_PERMITIDOS = ["localhost", "127.0.0.1"];
    var COLECOES_OBRIGATORIAS = ["equipamentos", "manutencoes", "locais", "tecnicos", "eventos"];

    /**
     * Verifica se o script está sendo executado em host local autorizado.
     *
     * @returns {{ permitido: boolean, host: string }}
     */
    function verificarAmbienteLocal() {
        var host = "";
        if (global.location && typeof global.location.hostname === "string") {
            host = global.location.hostname.trim().toLowerCase();
        }
        return {
            permitido: HOSTS_PERMITIDOS.indexOf(host) !== -1,
            host: host || "(desconhecido)"
        };
    }

    /**
     * Verifica se o namespace TechTrack e os métodos centrais necessários existem.
     *
     * @returns {{ disponivel: boolean, ausentes: string[] }}
     */
    function verificarModulosTechTrack() {
        var ausentes = [];
        var tt = global.TechTrack;

        if (!tt || typeof tt !== "object") {
            return {
                disponivel: false,
                ausentes: ["window.TechTrack"]
            };
        }

        var exigidos = [
            { nome: "VERSAO_DADOS", tipo: "number" },
            { nome: "lerDadosSemInicializar", tipo: "function" },
            { nome: "salvarDados", tipo: "function" },
            { nome: "obterDataAtualIsoLocal", tipo: "function" },
            { nome: "somarDiasDataIsoLocal", tipo: "function" },
            { nome: "dataIsoValida", tipo: "function" }
        ];

        for (var i = 0; i < exigidos.length; i++) {
            var item = exigidos[i];
            if (typeof tt[item.nome] !== item.tipo) {
                ausentes.push("TechTrack." + item.nome);
            }
        }

        return {
            disponivel: ausentes.length === 0,
            ausentes: ausentes
        };
    }

    /**
     * Calcula um timestamp ISO 8601 UTC a partir de uma data civil base e um deslocamento em dias.
     *
     * @param {string} dataBaseIso - Data "YYYY-MM-DD" válida.
     * @param {number} diasDelta - Quantidade de dias a somar (negativo para passado).
     * @param {string} horaUtc - Horário no formato "HH:mm:ss.sss".
     * @returns {string} Timestamp ISO 8601.
     */
    function criarTimestampRelativo(dataBaseIso, diasDelta, horaUtc) {
        var dataIso = global.TechTrack.somarDiasDataIsoLocal(dataBaseIso, diasDelta);
        return dataIso + "T" + horaUtc + "Z";
    }

    /**
     * Constrói o envelope completo de dados fictícios de demonstração com datas
     * dinâmicas relativas à data local atual (ou à data de referência informada).
     *
     * Distribuição gerada:
     *   - 3 locais
     *   - 4 técnicos (3 ativos, 1 inativo vinculado a manutenção histórica concluída)
     *   - 8 equipamentos (5 categorias; 6 ativos [4 operacionais + 2 em manutenção], 1 inativo, 1 descartado)
     *   - 6 manutenções (1 aberta atrasada, 1 em andamento futura, 3 concluídas, 1 cancelada com custo 0)
     *   - 14 eventos históricos cobrindo todos os 8 tipos oficiais
     *
     * Indicadores esperados no Dashboard:
     *   - Total de equipamentos: 8
     *   - Operacionais: 4
     *   - Em manutenção: 2
     *   - Manutenções abertas: 1
     *   - Manutenções atrasadas: 1
     *   - Garantias próximas do vencimento (RN-10): 2
     *
     * @param {string} [dataReferenciaIso] - Data opcional ("YYYY-MM-DD") para testes determinísticos.
     * @returns {object} Envelope completo compatível com validarBackupCompleto().
     */
    function construirDadosDemonstracao(dataReferenciaIso) {
        var tt = global.TechTrack;
        var hoje = (dataReferenciaIso && tt.dataIsoValida(dataReferenciaIso))
            ? dataReferenciaIso.trim()
            : tt.obterDataAtualIsoLocal();

        var soma = function (dias) {
            return tt.somarDiasDataIsoLocal(hoje, dias);
        };

        // 1. Locais (3)
        var locais = [
            {
                id: "demo-loc-1",
                nome: "Matriz",
                descricao: "Sede principal, recepção e sala de servidores",
                criadoEm: criarTimestampRelativo(hoje, -120, "09:00:00.000")
            },
            {
                id: "demo-loc-2",
                nome: "Unidade Administrativa",
                descricao: "Setores financeiro, recursos humanos e diretoria",
                criadoEm: criarTimestampRelativo(hoje, -118, "10:30:00.000")
            },
            {
                id: "demo-loc-3",
                nome: "Laboratório de Informática",
                descricao: "Bancada técnica e estações de desenvolvimento",
                criadoEm: criarTimestampRelativo(hoje, -115, "14:00:00.000")
            }
        ];

        // 2. Técnicos (4: 3 ativos, 1 inativo com manutenção histórica)
        var tecnicos = [
            {
                id: "demo-tec-1",
                nome: "Carla Mendes",
                contato: "carla.mendes@techtrack.demo",
                ativo: true,
                criadoEm: criarTimestampRelativo(hoje, -110, "08:30:00.000")
            },
            {
                id: "demo-tec-2",
                nome: "Rafael Oliveira",
                contato: "rafael.oliveira@techtrack.demo",
                ativo: true,
                criadoEm: criarTimestampRelativo(hoje, -108, "09:15:00.000")
            },
            {
                id: "demo-tec-3",
                nome: "Juliana Ferreira",
                contato: "(41) 99999-1003",
                ativo: true,
                criadoEm: criarTimestampRelativo(hoje, -105, "11:00:00.000")
            },
            {
                id: "demo-tec-4",
                nome: "Marcos Pereira",
                contato: "marcos.pereira@techtrack.demo",
                ativo: false,
                criadoEm: criarTimestampRelativo(hoje, -100, "15:00:00.000")
            }
        ];

        // 3. Equipamentos (8: todas as 5 categorias; 6 ativos [4 operacionais + 2 em manutenção], 1 inativo, 1 descartado)
        var equipamentos = [
            {
                id: "demo-eq-1",
                patrimonio: "TT-DEMO-001",
                categoria: "notebook",
                fabricante: "Dell",
                modelo: "Latitude 5430",
                numeroSerie: "SN-DEMO-1001",
                dataAquisicao: soma(-400),
                dataGarantia: hoje, // Garantia vence exatamente hoje (RN-10)
                localId: "demo-loc-1",
                situacaoAdministrativa: "ativo",
                criadoEm: criarTimestampRelativo(hoje, -30, "09:00:00.000"),
                atualizadoEm: criarTimestampRelativo(hoje, -30, "09:00:00.000")
            },
            {
                id: "demo-eq-2",
                patrimonio: "TT-DEMO-002",
                categoria: "desktop",
                fabricante: "Lenovo",
                modelo: "ThinkCentre M70q",
                numeroSerie: "SN-DEMO-1002",
                dataAquisicao: soma(-350),
                dataGarantia: soma(15), // Garantia vence em 15 dias (RN-10)
                localId: "demo-loc-2",
                situacaoAdministrativa: "ativo",
                criadoEm: criarTimestampRelativo(hoje, -28, "10:15:00.000"),
                atualizadoEm: criarTimestampRelativo(hoje, -22, "14:30:00.000")
            },
            {
                id: "demo-eq-3",
                patrimonio: "TT-DEMO-003",
                categoria: "servidor",
                fabricante: "Dell",
                modelo: "PowerEdge T350",
                numeroSerie: "SN-DEMO-1003",
                dataAquisicao: soma(-200),
                dataGarantia: soma(180), // Garantia vigente (> 30 dias)
                localId: "demo-loc-3",
                situacaoAdministrativa: "ativo",
                criadoEm: criarTimestampRelativo(hoje, -25, "11:00:00.000"),
                atualizadoEm: criarTimestampRelativo(hoje, -25, "11:00:00.000")
            },
            {
                id: "demo-eq-4",
                patrimonio: "TT-DEMO-004",
                categoria: "impressora",
                fabricante: "HP",
                modelo: "LaserJet Pro M404dn",
                numeroSerie: "SN-DEMO-1004",
                dataAquisicao: soma(-500),
                dataGarantia: soma(-45), // Garantia vencida
                localId: "demo-loc-2",
                situacaoAdministrativa: "ativo",
                criadoEm: criarTimestampRelativo(hoje, -24, "13:00:00.000"),
                atualizadoEm: criarTimestampRelativo(hoje, -24, "13:00:00.000")
            },
            {
                id: "demo-eq-5",
                patrimonio: "TT-DEMO-005",
                categoria: "desktop",
                fabricante: "HP",
                modelo: "ProDesk 400 G7",
                numeroSerie: "SN-DEMO-1005",
                dataAquisicao: soma(-120),
                dataGarantia: soma(240), // Garantia vigente (> 30 dias)
                localId: "demo-loc-3",
                situacaoAdministrativa: "ativo",
                criadoEm: criarTimestampRelativo(hoje, -23, "15:00:00.000"),
                atualizadoEm: criarTimestampRelativo(hoje, -20, "16:00:00.000")
            },
            {
                id: "demo-eq-6",
                patrimonio: "TT-DEMO-006",
                categoria: "outro",
                fabricante: "APC",
                modelo: "Smart-UPS 1500VA",
                numeroSerie: "", // Sem número de série
                dataAquisicao: soma(-90),
                dataGarantia: "", // Garantia não informada
                localId: "demo-loc-1",
                situacaoAdministrativa: "ativo",
                criadoEm: criarTimestampRelativo(hoje, -21, "11:30:00.000"),
                atualizadoEm: criarTimestampRelativo(hoje, -21, "11:30:00.000")
            },
            {
                id: "demo-eq-7",
                patrimonio: "TT-DEMO-007",
                categoria: "notebook",
                fabricante: "Acer",
                modelo: "Aspire 5",
                numeroSerie: "SN-DEMO-1007",
                dataAquisicao: soma(-700),
                dataGarantia: soma(-120), // Garantia vencida
                localId: "demo-loc-2",
                situacaoAdministrativa: "inativo",
                criadoEm: criarTimestampRelativo(hoje, -45, "09:20:00.000"),
                atualizadoEm: criarTimestampRelativo(hoje, -18, "09:45:00.000")
            },
            {
                id: "demo-eq-8",
                patrimonio: "TT-DEMO-008",
                categoria: "impressora",
                fabricante: "Epson",
                modelo: "EcoTank L3250",
                numeroSerie: "SN-DEMO-1008",
                dataAquisicao: soma(-900),
                dataGarantia: "", // Garantia não informada
                localId: "demo-loc-3",
                situacaoAdministrativa: "descartado",
                criadoEm: criarTimestampRelativo(hoje, -60, "10:00:00.000"),
                atualizadoEm: criarTimestampRelativo(hoje, -16, "15:20:00.000")
            }
        ];

        // 4. Manutenções (6: todos os 4 estados; RN-05 preservada; custo positivo, zero e ausente)
        var manutencoes = [
            {
                id: "demo-man-1",
                equipamentoId: "demo-eq-3",
                tecnicoId: "demo-tec-1",
                tipo: "corretiva",
                prioridade: "alta",
                descricao: "Substituição de disco rígido em alerta SMART no servidor",
                prazo: soma(-5), // Atrasada (RN-09)
                // Custo deliberadamente omitido para testar manutenção sem custo registrado
                estado: "aberta",
                criadoEm: criarTimestampRelativo(hoje, -6, "10:00:00.000"),
                atualizadoEm: criarTimestampRelativo(hoje, -6, "10:00:00.000")
            },
            {
                id: "demo-man-2",
                equipamentoId: "demo-eq-4",
                tecnicoId: "demo-tec-2",
                tipo: "preventiva",
                prioridade: "critica",
                descricao: "Troca do kit fusor e limpeza dos roletes da impressora",
                prazo: soma(7), // Prazo futuro
                custo: 320.0,
                estado: "em_andamento",
                criadoEm: criarTimestampRelativo(hoje, -3, "13:15:00.000"),
                atualizadoEm: criarTimestampRelativo(hoje, -1, "15:50:00.000")
            },
            {
                id: "demo-man-3",
                equipamentoId: "demo-eq-5",
                tecnicoId: "demo-tec-3",
                tipo: "corretiva",
                prioridade: "media",
                descricao: "Troca de fonte de alimentação com ruído intermitente",
                prazo: soma(-15),
                custo: 185.5,
                estado: "concluida",
                criadoEm: criarTimestampRelativo(hoje, -12, "08:30:00.000"),
                atualizadoEm: criarTimestampRelativo(hoje, -10, "16:40:00.000")
            },
            {
                id: "demo-man-4",
                equipamentoId: "demo-eq-6",
                tecnicoId: "demo-tec-1",
                tipo: "instalacao",
                prioridade: "baixa",
                descricao: "Instalação de software de monitoramento de nobreak",
                prazo: "",
                custo: 0, // Custo zero deve aparecer no relatório de custos
                estado: "cancelada",
                criadoEm: criarTimestampRelativo(hoje, -9, "10:00:00.000"),
                atualizadoEm: criarTimestampRelativo(hoje, -8, "11:25:00.000")
            },
            {
                id: "demo-man-5",
                equipamentoId: "demo-eq-7", // Equipamento inativo (histórico)
                tecnicoId: "demo-tec-4",    // Técnico inativo (histórico)
                tipo: "preventiva",
                prioridade: "media",
                descricao: "Limpeza interna e troca de pasta térmica",
                prazo: soma(-20),
                custo: 90.0,
                estado: "concluida",
                criadoEm: criarTimestampRelativo(hoje, -22, "09:00:00.000"),
                atualizadoEm: criarTimestampRelativo(hoje, -14, "17:10:00.000")
            },
            {
                id: "demo-man-6",
                equipamentoId: "demo-eq-8", // Equipamento descartado (histórico)
                tecnicoId: "demo-tec-2",
                tipo: "outro",
                prioridade: "baixa",
                descricao: "Laudo técnico de avaliação para descarte de impressora",
                prazo: soma(-25),
                custo: 45.0,
                estado: "concluida",
                criadoEm: criarTimestampRelativo(hoje, -26, "11:00:00.000"),
                atualizadoEm: criarTimestampRelativo(hoje, -16, "15:20:00.000")
            }
        ];

        // 5. Eventos históricos (14 eventos cobrindo todos os 8 tipos oficiais)
        var eventos = [
            {
                id: "demo-ev-01",
                tipo: "equipamento_cadastrado",
                equipamentoId: "demo-eq-1",
                descricao: "Equipamento cadastrado: TT-DEMO-001 (Dell Latitude 5430)",
                dados: { patrimonio: "TT-DEMO-001", categoria: "notebook", localId: "demo-loc-1" },
                criadoEm: criarTimestampRelativo(hoje, -30, "09:00:00.000")
            },
            {
                id: "demo-ev-02",
                tipo: "equipamento_cadastrado",
                equipamentoId: "demo-eq-2",
                descricao: "Equipamento cadastrado: TT-DEMO-002 (Lenovo ThinkCentre M70q)",
                dados: { patrimonio: "TT-DEMO-002", categoria: "desktop", localId: "demo-loc-2" },
                criadoEm: criarTimestampRelativo(hoje, -28, "10:15:00.000")
            },
            {
                id: "demo-ev-03",
                tipo: "equipamento_cadastrado",
                equipamentoId: "demo-eq-3",
                descricao: "Equipamento cadastrado: TT-DEMO-003 (Dell PowerEdge T350)",
                dados: { patrimonio: "TT-DEMO-003", categoria: "servidor", localId: "demo-loc-3" },
                criadoEm: criarTimestampRelativo(hoje, -25, "11:00:00.000")
            },
            {
                id: "demo-ev-04",
                tipo: "equipamento_editado",
                equipamentoId: "demo-eq-2",
                descricao: "Dados do equipamento TT-DEMO-002 atualizados (data de garantia).",
                dados: { antes: { dataGarantia: "" }, depois: { dataGarantia: soma(15) } },
                criadoEm: criarTimestampRelativo(hoje, -22, "14:30:00.000")
            },
            {
                id: "demo-ev-05",
                tipo: "equipamento_transferido",
                equipamentoId: "demo-eq-5",
                descricao: "Equipamento TT-DEMO-005 transferido de \"Matriz\" para \"Laboratório de Informática\".",
                dados: { localAnteriorId: "demo-loc-1", localNovoId: "demo-loc-3" },
                criadoEm: criarTimestampRelativo(hoje, -20, "16:00:00.000")
            },
            {
                id: "demo-ev-06",
                tipo: "equipamento_situacao_alterada",
                equipamentoId: "demo-eq-7",
                descricao: "Situação administrativa do equipamento TT-DEMO-007 alterada de \"Ativo\" para \"Inativo\".",
                dados: { situacaoAnterior: "ativo", situacaoNova: "inativo" },
                criadoEm: criarTimestampRelativo(hoje, -18, "09:45:00.000")
            },
            {
                id: "demo-ev-07",
                tipo: "manutencao_concluida",
                equipamentoId: "demo-eq-8",
                manutencaoId: "demo-man-6",
                descricao: "Manutenção concluída para TT-DEMO-008 (custo: R$ 45,00).",
                dados: { estadoAnterior: "em_andamento", estadoNovo: "concluida", custo: 45.0 },
                criadoEm: criarTimestampRelativo(hoje, -16, "15:20:00.000")
            },
            {
                id: "demo-ev-08",
                tipo: "manutencao_concluida",
                equipamentoId: "demo-eq-7",
                manutencaoId: "demo-man-5",
                descricao: "Manutenção concluída para TT-DEMO-007 (custo: R$ 90,00).",
                dados: { estadoAnterior: "em_andamento", estadoNovo: "concluida", custo: 90.0 },
                criadoEm: criarTimestampRelativo(hoje, -14, "17:10:00.000")
            },
            {
                id: "demo-ev-09",
                tipo: "manutencao_aberta",
                equipamentoId: "demo-eq-5",
                manutencaoId: "demo-man-3",
                descricao: "Manutenção aberta (Corretiva, prioridade Média) para TT-DEMO-005 — Técnico: Juliana Ferreira.",
                dados: { tipo: "corretiva", prioridade: "media", tecnicoId: "demo-tec-3", estado: "aberta" },
                criadoEm: criarTimestampRelativo(hoje, -12, "08:30:00.000")
            },
            {
                id: "demo-ev-10",
                tipo: "manutencao_concluida",
                equipamentoId: "demo-eq-5",
                manutencaoId: "demo-man-3",
                descricao: "Manutenção concluída para TT-DEMO-005 (custo: R$ 185,50).",
                dados: { estadoAnterior: "em_andamento", estadoNovo: "concluida", custo: 185.5 },
                criadoEm: criarTimestampRelativo(hoje, -10, "16:40:00.000")
            },
            {
                id: "demo-ev-11",
                tipo: "manutencao_cancelada",
                equipamentoId: "demo-eq-6",
                manutencaoId: "demo-man-4",
                descricao: "Manutenção cancelada para TT-DEMO-006 (situação anterior: Aberta).",
                dados: { estadoAnterior: "aberta", estadoNovo: "cancelada" },
                criadoEm: criarTimestampRelativo(hoje, -8, "11:25:00.000")
            },
            {
                id: "demo-ev-12",
                tipo: "manutencao_aberta",
                equipamentoId: "demo-eq-3",
                manutencaoId: "demo-man-1",
                descricao: "Manutenção aberta (Corretiva, prioridade Alta) para TT-DEMO-003 — Técnico: Carla Mendes.",
                dados: { tipo: "corretiva", prioridade: "alta", tecnicoId: "demo-tec-1", estado: "aberta" },
                criadoEm: criarTimestampRelativo(hoje, -6, "10:00:00.000")
            },
            {
                id: "demo-ev-13",
                tipo: "manutencao_aberta",
                equipamentoId: "demo-eq-4",
                manutencaoId: "demo-man-2",
                descricao: "Manutenção aberta (Preventiva, prioridade Crítica) para TT-DEMO-004 — Técnico: Rafael Oliveira.",
                dados: { tipo: "preventiva", prioridade: "critica", tecnicoId: "demo-tec-2", estado: "aberta" },
                criadoEm: criarTimestampRelativo(hoje, -3, "13:15:00.000")
            },
            {
                id: "demo-ev-14",
                tipo: "manutencao_atualizada",
                equipamentoId: "demo-eq-4",
                manutencaoId: "demo-man-2",
                descricao: "Manutenção de TT-DEMO-004 atualizada (situação).",
                dados: { antes: { estado: "aberta" }, depois: { estado: "em_andamento" } },
                criadoEm: criarTimestampRelativo(hoje, -1, "15:50:00.000")
            }
        ];

        return {
            versao: tt.VERSAO_DADOS,
            atualizadoEm: criarTimestampRelativo(hoje, 0, "12:00:00.000"),
            dados: {
                equipamentos: equipamentos,
                manutencoes: manutencoes,
                locais: locais,
                tecnicos: tecnicos,
                eventos: eventos
            }
        };
    }

    /**
     * Inspeciona o ambiente, os módulos carregados e o estado atual dos dados,
     * sem gravar nem alterar nada no navegador.
     *
     * @returns {object} Resumo detalhado do estado atual.
     */
    function verificar() {
        var ambiente = verificarAmbienteLocal();
        var resumo = {
            ambientePermitido: ambiente.permitido,
            host: ambiente.host,
            modulosDisponiveis: false,
            modulosAusentes: [],
            leituraOk: false,
            chaveExistente: false,
            erroLeitura: null,
            baseVazia: false,
            contagens: null,
            prontoParaCarregar: false,
            mensagem: ""
        };

        // 1. Bloquear host não autorizado imediatamente, antes de qualquer acesso ao armazenamento
        if (!ambiente.permitido) {
            resumo.mensagem = "Host não autorizado (" + resumo.host + "). Permitido somente em localhost ou 127.0.0.1.";
            if (global.console && global.console.warn) {
                global.console.warn("[TechTrackDemo]", resumo.mensagem);
            }
            return resumo;
        }

        // 2. Verificar módulos necessários
        var modulos = verificarModulosTechTrack();
        resumo.modulosDisponiveis = modulos.disponivel;
        resumo.modulosAusentes = modulos.ausentes;

        if (!modulos.disponivel) {
            resumo.mensagem = "Módulos obrigatórios do TechTrack não encontrados: " + modulos.ausentes.join(", ") + ".";
            if (global.console && global.console.warn) {
                global.console.warn("[TechTrackDemo]", resumo.mensagem);
            }
            return resumo;
        }

        // 3. Consultar armazenamento sem inicializar chave ausente
        var dadosAtuais;
        try {
            dadosAtuais = global.TechTrack.lerDadosSemInicializar();
        } catch (erro) {
            resumo.erroLeitura = (erro && erro.mensagem) ? erro.mensagem : "Erro desconhecido ao ler os dados.";
            resumo.mensagem = "Armazenamento corrompido ou inacessível (conteúdo preservado): " + resumo.erroLeitura;
            if (global.console && global.console.warn) {
                global.console.warn("[TechTrackDemo]", resumo.mensagem);
            }
            return resumo;
        }

        resumo.leituraOk = true;

        if (dadosAtuais === null) {
            resumo.chaveExistente = false;
            resumo.contagens = {
                equipamentos: 0,
                manutencoes: 0,
                locais: 0,
                tecnicos: 0,
                eventos: 0
            };
            resumo.baseVazia = true;
            resumo.prontoParaCarregar = true;
            resumo.mensagem = "Ambiente local válido e base vazia (chave ainda não inicializada). Pronto para executar TechTrackDemo.carregar().";
            if (global.console && global.console.info) {
                global.console.info("[TechTrackDemo]", resumo.mensagem, resumo.contagens);
            }
            return resumo;
        }

        resumo.chaveExistente = true;
        resumo.contagens = {
            equipamentos: dadosAtuais.dados.equipamentos.length,
            manutencoes: dadosAtuais.dados.manutencoes.length,
            locais: dadosAtuais.dados.locais.length,
            tecnicos: dadosAtuais.dados.tecnicos.length,
            eventos: dadosAtuais.dados.eventos.length
        };

        var totalRegistros = 0;
        for (var i = 0; i < COLECOES_OBRIGATORIAS.length; i++) {
            totalRegistros += resumo.contagens[COLECOES_OBRIGATORIAS[i]];
        }
        resumo.baseVazia = totalRegistros === 0;
        resumo.prontoParaCarregar = resumo.baseVazia;

        if (!resumo.baseVazia) {
            resumo.mensagem = "A base já possui " + totalRegistros + " registro(s). O seed só pode ser carregado em uma base vazia.";
        } else {
            resumo.mensagem = "Ambiente local válido e base vazia. Pronto para executar TechTrackDemo.carregar().";
        }

        if (global.console && global.console.info) {
            global.console.info("[TechTrackDemo]", resumo.mensagem, resumo.contagens);
        }

        return resumo;
    }

    /**
     * Popula o armazenamento local com dados fictícios de demonstração, somente se:
     *   1. Estiver em localhost ou 127.0.0.1.
     *   2. Os módulos centrais de TechTrack estiverem carregados.
     *   3. O armazenamento puder ser lido sem erro (sem inicializar) e todas as 5 coleções estiverem vazias.
     *   4. O usuário confirmar explicitamente via window.confirm().
     *
     * @param {string} [dataReferenciaIso] - Data opcional ("YYYY-MM-DD") para testes determinísticos.
     * @returns {object} Resultado da operação.
     */
    function carregar(dataReferenciaIso) {
        // 1. Proteção de host local (antes de qualquer acesso ao armazenamento)
        var ambiente = verificarAmbienteLocal();
        if (!ambiente.permitido) {
            var msgHost = "Operação bloqueada: host \"" + ambiente.host +
                "\" não autorizado. O seed só pode ser executado em localhost ou 127.0.0.1.";
            if (global.console && global.console.warn) {
                global.console.warn("[TechTrackDemo]", msgHost);
            }
            return { ok: false, motivo: "ambiente_nao_permitido", mensagem: msgHost };
        }

        // 2. Proteção de módulos carregados
        var modulos = verificarModulosTechTrack();
        if (!modulos.disponivel) {
            var msgMod = "Operação bloqueada: módulos necessários ausentes (" + modulos.ausentes.join(", ") + ").";
            if (global.console && global.console.warn) {
                global.console.warn("[TechTrackDemo]", msgMod);
            }
            return { ok: false, motivo: "modulos_ausentes", mensagem: msgMod };
        }

        // 3. Consulta sem inicialização e proteção de dados existentes / corrompidos
        var dadosAtuais;
        try {
            dadosAtuais = global.TechTrack.lerDadosSemInicializar();
        } catch (erroLeitura) {
            var detalheLeitura = (erroLeitura && erroLeitura.mensagem)
                ? erroLeitura.mensagem
                : "Erro desconhecido ao ler os dados.";
            var msgLeitura = "Operação bloqueada: não foi possível ler o armazenamento atual (conteúdo preservado). Detalhe: " + detalheLeitura;
            if (global.console && global.console.error) {
                global.console.error("[TechTrackDemo]", msgLeitura);
            }
            return { ok: false, motivo: "erro_leitura", mensagem: msgLeitura };
        }

        if (dadosAtuais !== null) {
            for (var i = 0; i < COLECOES_OBRIGATORIAS.length; i++) {
                var col = COLECOES_OBRIGATORIAS[i];
                if (dadosAtuais.dados[col].length > 0) {
                    var msgNaoVazia = "Operação bloqueada: a coleção '" + col +
                        "' já possui " + dadosAtuais.dados[col].length +
                        " registro(s). Os dados existentes foram preservados.";
                    if (global.console && global.console.warn) {
                        global.console.warn("[TechTrackDemo]", msgNaoVazia);
                    }
                    return { ok: false, motivo: "base_nao_vazia", mensagem: msgNaoVazia };
                }
            }
        }

        // 4. Montagem do conjunto fictício e confirmação explícita
        var dadosDemo = construirDadosDemonstracao(dataReferenciaIso);
        var d = dadosDemo.dados;
        var contagens = {
            locais: d.locais.length,
            tecnicos: d.tecnicos.length,
            equipamentos: d.equipamentos.length,
            manutencoes: d.manutencoes.length,
            eventos: d.eventos.length
        };

        var mensagemConfirmacao =
            "Deseja popular o TechTrack com dados FICTÍCIOS de demonstração para testes locais?\n\n" +
            "Serão inseridos:\n" +
            "- " + contagens.locais + " locais\n" +
            "- " + contagens.tecnicos + " técnicos\n" +
            "- " + contagens.equipamentos + " equipamentos\n" +
            "- " + contagens.manutencoes + " manutenções\n" +
            "- " + contagens.eventos + " eventos históricos\n\n" +
            "ATENÇÃO: este conjunto é fictício e destinado apenas a testes em ambiente local.\n" +
            "Deseja continuar?";

        if (typeof global.confirm !== "function" || !global.confirm(mensagemConfirmacao)) {
            var msgCancelado = "Operação cancelada pelo usuário. Nenhum dado foi gravado.";
            if (global.console && global.console.info) {
                global.console.info("[TechTrackDemo]", msgCancelado);
            }
            return { ok: false, motivo: "cancelado", mensagem: msgCancelado };
        }

        // 5. Gravação integral única via TechTrack.salvarDados()
        try {
            global.TechTrack.salvarDados(dadosDemo);
        } catch (erroGravacao) {
            var detalheGrav = (erroGravacao && erroGravacao.mensagem)
                ? erroGravacao.mensagem
                : "Erro desconhecido ao salvar os dados.";
            var msgGrav = "Falha ao salvar os dados de demonstração: " + detalheGrav;
            if (global.console && global.console.error) {
                global.console.error("[TechTrackDemo]", msgGrav);
            }
            return { ok: false, motivo: "erro_gravacao", mensagem: msgGrav };
        }

        var msgSucesso = "Dados de demonstração gravados com sucesso! A página será recarregada.";
        if (global.console && global.console.info) {
            global.console.info("[TechTrackDemo]", msgSucesso, contagens);
        }

        if (global.location && typeof global.location.reload === "function") {
            global.location.reload();
        }

        return {
            ok: true,
            motivo: "sucesso",
            mensagem: msgSucesso,
            contagens: contagens
        };
    }

    global.TechTrackDemo = {
        verificar: verificar,
        carregar: carregar
    };
}(window));
