# PROJECT_SPEC — TechTrack

> Documento de referência técnica e funcional do projeto.
> Mantido e atualizado ao longo de todas as etapas de desenvolvimento.

---

## 1. Objetivo

O TechTrack é uma aplicação web para gerenciamento de equipamentos de informática e manutenções de TI em pequenas e médias empresas. O sistema permite cadastrar e acompanhar equipamentos, registrar ordens de manutenção, controlar localizações, gerenciar técnicos responsáveis e gerar relatórios operacionais.

---

## 2. Problema que resolve

Pequenas e médias empresas frequentemente controlam seus ativos de TI em planilhas ou de forma informal, o que dificulta rastrear o histórico de manutenções, identificar equipamentos com garantia prestes a vencer, localizar ativos e acompanhar custos. O TechTrack centraliza essas informações em uma interface simples e acessível.

---

## 3. Público-alvo

- Responsáveis de TI em pequenas e médias empresas.
- Técnicos de suporte que precisam registrar e acompanhar manutenções.
- Gestores que precisam de visibilidade sobre o parque de equipamentos.

---

## 4. Escopo

### Dentro do escopo

- Cadastro e gerenciamento de equipamentos.
- Registro e acompanhamento de manutenções.
- Gerenciamento de locais e técnicos responsáveis.
- Histórico automático de eventos relevantes.
- Relatórios e indicadores calculados a partir dos dados.
- Exportação e importação de dados via JSON (backup).
- Geração de QR Code para etiquetas de equipamentos.

### Fora do escopo

- Backend, servidor ou banco de dados externo.
- Autenticação e controle de acesso.
- Comunicação em tempo real.
- Leitura de QR Code pela câmera.
- Integrações com sistemas externos.
- Aplicativo mobile nativo.

---

## 5. Funcionalidades

As funcionalidades estão organizadas em três níveis de prioridade.

### Essenciais

- Dashboard com indicadores básicos.
- CRUD completo de equipamentos (cadastro, edição, exclusão e detalhes).
- CRUD completo de manutenções.
- CRUD de locais.
- CRUD de técnicos responsáveis.
- Relacionamentos entre as entidades.
- Validação dos formulários.
- Pesquisa e filtros nas listagens.
- Persistência em localStorage.
- Histórico automático dos principais eventos.

### Complementares

- Relatórios tabulares (inventário, categorias, localizações, manutenções, custos, garantias).
- Alertas de garantia próxima do vencimento e manutenção atrasada.
- Backup: exportação e importação de dados em JSON.
- Indicadores adicionais no dashboard.

### Adicionais

- Geração de QR Code individual para equipamentos.
- Download e impressão de etiquetas.

As funcionalidades adicionais não devem atrasar a conclusão das essenciais.

---

### Detalhamento das funcionalidades

#### 5.1 Dashboard (`index.html`)

- Contador de equipamentos totais.
- Contador de equipamentos operacionais.
- Contador de equipamentos em manutenção.
- Contador de manutenções abertas.
- Contador de manutenções atrasadas.
- Contador de garantias próximas do vencimento (critério: 30 dias).
- Lista de atividades recentes (últimos eventos do histórico).

Todos os indicadores são calculados dinamicamente a partir dos dados armazenados. Nenhum valor é guardado separadamente no localStorage.

#### 5.2 Equipamentos (`equipamentos.html` e `equipamento.html`)

- Cadastro com os campos: patrimônio, categoria, fabricante, modelo, número de série, data de aquisição, data de vencimento da garantia, localização e situação administrativa.
- Edição dos dados cadastrais.
- Exclusão com restrição: não permitida se houver manutenções ou histórico vinculado.
- Pesquisa por texto livre (patrimônio, modelo, fabricante, número de série).
- Filtros por categoria, localização e situação.
- Página de detalhes com dados completos, histórico do equipamento e manutenções associadas.
- Situação operacional calculada automaticamente (ver regras de negócio).
- Formulários embutidos nas próprias páginas — sem páginas separadas para formulários.

#### 5.3 Manutenções (`manutencoes.html`)

- Cadastro com os campos: equipamento associado, técnico responsável, tipo, prioridade, descrição, prazo e custo.
- Edição dos dados.
- Transições de estado: aberta → em andamento → concluída / cancelada.
- Restrições de criação e edição (ver regras de negócio).
- Formulários embutidos na própria página.

#### 5.4 Cadastros Auxiliares (`cadastros.html`)

**Locais:**
- Cadastro, edição e exclusão de locais.
- Exclusão restrita quando há equipamentos associados.

**Técnicos:**
- Cadastro, edição e inativação de técnicos.
- Exclusão restrita quando há manutenções associadas.

Ambos os cadastros ficam na mesma página, em seções separadas.

#### 5.5 Histórico

- Registro automático dos seguintes eventos:
  - Cadastro de equipamento.
  - Edição de dados relevantes do equipamento.
  - Transferência de localização do equipamento.
  - Alteração de situação administrativa do equipamento.
  - Abertura de manutenção.
  - Conclusão de manutenção.
  - Cancelamento de manutenção.
- O histórico geral aparece como atividades recentes no dashboard.
- O histórico individual de cada equipamento aparece na página de detalhes.

#### 5.6 Relatórios e Backup (`relatorios.html`)

**Relatórios:**
- Inventário completo de equipamentos.
- Equipamentos por categoria.
- Equipamentos por localização.
- Manutenções por situação.
- Custos de manutenção.
- Garantias (vencidas, próximas do vencimento e vigentes).

Todos em formato de tabelas e indicadores numéricos. Gráficos elaborados não são necessários.

**Backup (seção na mesma página):**
- Exportação de todos os dados em um único arquivo JSON.
- Importação de arquivo JSON com validação prévia da estrutura.
- Preservação dos dados atuais em caso de falha na importação.
- Confirmação explícita antes de substituir os dados existentes.

#### 5.7 QR Code (funcionalidade adicional)

- Geração de QR Code individual para cada equipamento, acessível pela página de detalhes.
- Exibição do QR Code com dados de identificação do equipamento.
- Opção de baixar a imagem ou imprimir a etiqueta.
- Implementado com biblioteca local incorporada (sem CDN).

---

## 6. Entidades

### Equipamento

| Campo                    | Tipo      | Obrigatório | Descrição                                                      |
|--------------------------|-----------|-------------|----------------------------------------------------------------|
| `id`                     | string    | sim         | Identificador único gerado pelo sistema                        |
| `patrimonio`             | string    | sim         | Número de patrimônio — único no sistema                        |
| `categoria`              | string    | sim         | Categoria: `desktop`, `notebook`, `impressora`, `servidor`, `outro` |
| `fabricante`             | string    | sim         | Nome do fabricante                                             |
| `modelo`                 | string    | sim         | Modelo do equipamento                                          |
| `numeroSerie`            | string    | não         | Número de série — único quando informado                       |
| `dataAquisicao`          | string    | sim         | Data de aquisição (YYYY-MM-DD)                                 |
| `dataGarantia`           | string    | não         | Data de vencimento da garantia (YYYY-MM-DD)                    |
| `localId`                | string    | sim         | ID do local associado                                          |
| `situacaoAdministrativa` | string    | sim         | `ativo`, `inativo` ou `descartado`                             |
| `criadoEm`               | string    | sim         | Timestamp de criação (ISO 8601)                                |
| `atualizadoEm`           | string    | sim         | Timestamp da última atualização (ISO 8601)                     |

> A situação operacional não é armazenada. É calculada em tempo de execução a partir de `situacaoAdministrativa` e das manutenções ativas.

### Manutenção

| Campo           | Tipo    | Obrigatório | Descrição                                                       |
|-----------------|---------|-------------|-----------------------------------------------------------------|
| `id`            | string  | sim         | Identificador único gerado pelo sistema                         |
| `equipamentoId` | string  | sim         | ID do equipamento associado                                     |
| `tecnicoId`     | string  | sim         | ID do técnico responsável                                       |
| `tipo`          | string  | sim         | `preventiva`, `corretiva`, `instalacao` ou `outro`              |
| `prioridade`    | string  | sim         | `baixa`, `media`, `alta` ou `critica`                           |
| `descricao`     | string  | sim         | Descrição do problema ou serviço                                |
| `prazo`         | string  | não         | Data limite (YYYY-MM-DD)                                        |
| `custo`         | number  | não         | Custo estimado ou real                                          |
| `estado`        | string  | sim         | `aberta`, `em_andamento`, `concluida` ou `cancelada`            |
| `criadoEm`      | string  | sim         | Timestamp de criação (ISO 8601)                                 |
| `atualizadoEm`  | string  | sim         | Timestamp da última atualização (ISO 8601)                      |

### Local

| Campo       | Tipo   | Obrigatório | Descrição                                      |
|-------------|--------|-------------|------------------------------------------------|
| `id`        | string | sim         | Identificador único gerado pelo sistema        |
| `nome`      | string | sim         | Nome do local (ex: Sala 101, Lab. de TI)       |
| `descricao` | string | não         | Descrição ou observações sobre o local         |
| `criadoEm`  | string | sim         | Timestamp de criação (ISO 8601)                |

### Técnico

| Campo      | Tipo    | Obrigatório | Descrição                                      |
|------------|---------|-------------|------------------------------------------------|
| `id`       | string  | sim         | Identificador único gerado pelo sistema        |
| `nome`     | string  | sim         | Nome completo do técnico                       |
| `contato`  | string  | não         | E-mail ou telefone de contato                  |
| `ativo`    | boolean | sim         | Indica se o técnico está ativo                 |
| `criadoEm` | string  | sim         | Timestamp de criação (ISO 8601)                |

### Evento Histórico

| Campo          | Tipo   | Obrigatório | Descrição                                              |
|----------------|--------|-------------|--------------------------------------------------------|
| `id`           | string | sim         | Identificador único gerado pelo sistema                |
| `tipo`         | string | sim         | Tipo do evento (ver lista abaixo)                      |
| `equipamentoId`| string | não         | ID do equipamento relacionado (quando aplicável)       |
| `manutencaoId` | string | não         | ID da manutenção relacionada (quando aplicável)        |
| `descricao`    | string | sim         | Descrição legível do evento                            |
| `dados`        | object | não         | Informações adicionais do evento (valores antes/depois)|
| `criadoEm`     | string | sim         | Timestamp do evento (ISO 8601)                         |

**Tipos de evento:**
- `equipamento_cadastrado`
- `equipamento_editado`
- `equipamento_transferido`
- `equipamento_situacao_alterada`
- `manutencao_aberta`
- `manutencao_atualizada`
- `manutencao_concluida`
- `manutencao_cancelada`

---

## 7. Relacionamentos

```
Local        (1) ── (N) Equipamento
Equipamento  (1) ── (N) Manutenção
Técnico      (1) ── (N) Manutenção
Equipamento  (1) ── (N) Evento Histórico
Manutenção   (1) ── (N) Evento Histórico
```

---

## 8. Regras de Negócio

### RN-01 — Patrimônio único
Não é permitido cadastrar dois equipamentos com o mesmo número de patrimônio.

### RN-02 — Número de série único
Quando informado, o número de série não pode ser duplicado entre equipamentos.

### RN-03 — Local obrigatório e válido
Todo equipamento deve estar associado a um local cadastrado e existente no sistema.

### RN-04 — Restrição de manutenção para equipamento inativo ou descartado
Não é permitido abrir nova manutenção para equipamento com `situacaoAdministrativa` igual a `inativo` ou `descartado`.

### RN-05 — Uma manutenção ativa por equipamento
Um equipamento não pode ter duas manutenções com estado `aberta` ou `em_andamento` simultaneamente.

### RN-06 — Técnico inativo não recebe manutenções
Não é permitido atribuir uma nova manutenção a um técnico com `ativo = false`.

### RN-07 — Restrição de exclusão por relacionamento
- Não é permitido excluir um local que possua equipamentos associados.
- Não é permitido excluir um técnico que possua manutenções associadas.
- Não é permitido excluir um equipamento que possua manutenções ou histórico associado. Neste caso, `situacaoAdministrativa` deve ser alterada para `descartado`.

### RN-08 — Situação operacional calculada
A situação operacional do equipamento é derivada das seguintes condições:

| Situação Administrativa | Manutenção Ativa? | Situação Operacional |
|-------------------------|-------------------|----------------------|
| `ativo`                 | Não               | `operacional`        |
| `ativo`                 | Sim               | `em_manutencao`      |
| `inativo`               | Qualquer          | `inativo`            |
| `descartado`            | Qualquer          | `descartado`         |

### RN-09 — Manutenção atrasada
Uma manutenção com estado `aberta` ou `em_andamento` cuja data de prazo seja anterior à data atual é considerada atrasada.

### RN-10 — Garantia próxima do vencimento
Uma garantia é considerada próxima do vencimento quando a data de vencimento estiver dentro dos próximos 30 dias a partir da data atual.

---

## 9. Páginas

| Página              | Arquivo             | Conteúdo                                                        |
|---------------------|---------------------|-----------------------------------------------------------------|
| Dashboard           | `index.html`        | Indicadores calculados e atividades recentes                    |
| Equipamentos        | `equipamentos.html` | Inventário com pesquisa, filtros e formulário embutido          |
| Detalhe             | `equipamento.html`  | Dados completos, histórico e manutenções do equipamento         |
| Manutenções         | `manutencoes.html`  | Lista de manutenções com formulário embutido                    |
| Cadastros           | `cadastros.html`    | Gerenciamento de locais e técnicos (mesma página, duas seções)  |
| Relatórios e Backup | `relatorios.html`   | Relatórios tabulares e seção de exportação/importação           |

Os formulários de cadastro e edição ficam embutidos nas próprias páginas (como seções ou painéis que aparecem e desaparecem), sem páginas HTML separadas para cada formulário.

---

## 10. Fluxos Principais

### Cadastro de equipamento
1. Usuário acessa "Equipamentos" e abre o formulário de cadastro na mesma página.
2. Preenche os campos obrigatórios e seleciona um local cadastrado.
3. Sistema valida unicidade do patrimônio e do número de série.
4. Sistema salva o equipamento e registra o evento `equipamento_cadastrado`.
5. Formulário fecha e a lista de equipamentos é atualizada.

### Abertura de manutenção
1. Usuário acessa "Manutenções" e abre o formulário na mesma página.
2. Seleciona o equipamento (deve estar ativo e sem manutenção ativa).
3. Seleciona o técnico responsável (deve estar ativo).
4. Preenche tipo, prioridade, descrição e prazo.
5. Sistema valida as regras RN-04, RN-05 e RN-06.
6. Sistema salva a manutenção com estado `aberta` e registra `manutencao_aberta`.

### Conclusão de manutenção
1. Usuário localiza a manutenção na lista e altera o estado para `concluida`.
2. Pode informar o custo final.
3. Sistema registra `manutencao_concluida` e recalcula a situação operacional do equipamento.

### Exportação de backup
1. Usuário acessa "Relatórios" e vai até a seção de Backup.
2. Clica em "Exportar".
3. Sistema gera um arquivo JSON com todos os dados e disponibiliza para download.

### Importação de backup
1. Usuário seleciona um arquivo JSON na seção de Backup.
2. Sistema valida a estrutura antes de qualquer alteração.
3. Sistema solicita confirmação explícita.
4. Se o arquivo for inválido, os dados atuais são preservados e o usuário é informado.
5. Se confirmado, os dados são substituídos pelos dados importados.

---

## 11. Tecnologias

| Tecnologia     | Uso                                            | Justificativa                                       |
|----------------|------------------------------------------------|-----------------------------------------------------|
| HTML5          | Estrutura de todas as páginas                  | Linguagem base da web, estudada na disciplina       |
| CSS3           | Estilização e layout responsivo                | Flexbox, Grid e Media Queries estudados na disciplina |
| JavaScript     | Lógica, manipulação do DOM e persistência      | Estudado na disciplina                              |
| localStorage   | Armazenamento local dos dados                  | Estudado na disciplina (Web Storage)                |
| JSON           | Formato de dados e backup                      | Estudado na disciplina                              |
| qrcode.js      | Geração de QR Code (funcionalidade adicional)  | Biblioteca pequena, incorporada localmente          |

**Sem frameworks CSS, sem frameworks JavaScript, sem CDNs, sem backend.**

---

## 12. Arquitetura

### Estrutura de pastas

```
TechTrack/
│
├── index.html              # Dashboard
├── equipamentos.html       # Inventário e cadastro de equipamentos
├── equipamento.html        # Detalhes de um equipamento
├── manutencoes.html        # Gerenciamento de manutenções
├── cadastros.html          # Locais e técnicos
├── relatorios.html         # Relatórios e backup
│
├── css/
│   └── style.css           # Estilos globais, layout e componentes
│
├── js/
│   ├── armazenamento.js    # Leitura e escrita no localStorage
│   ├── dados.js            # Estrutura e inicialização dos dados
│   ├── funcoes.js          # Funções utilitárias (formatar data, gerar ID etc.)
│   ├── equipamentos.js     # Lógica de equipamentos (CRUD, validações, histórico)
│   ├── manutencoes.js      # Lógica de manutenções (CRUD, validações, histórico)
│   ├── cadastros.js        # Lógica de locais e técnicos
│   ├── dashboard.js        # Cálculo e renderização dos indicadores
│   └── relatorios.js       # Geração dos relatórios e backup
│
├── assets/
│   └── imagens/            # Imagens e ícones do projeto
│
├── .gitignore
├── README.md
├── PROJECT_SPEC.md
└── GUIA_DE_APRESENTACAO.md
```

Arquivos adicionais como `historico.js`, `backup.js` ou `qrcode.js` poderão ser criados quando suas responsabilidades justificarem a separação. Evitar dividir funcionalidades simples em muitos arquivos.

### Decisões de arquitetura

- **MPA (múltiplas páginas HTML):** cada funcionalidade principal tem sua própria página HTML. É a abordagem mais próxima do que foi estudado na disciplina e mais fácil de compreender.
- **Formulários embutidos:** os formulários de cadastro e edição ficam dentro das próprias páginas de listagem, aparecendo e desaparecendo conforme necessário. Evita criar páginas adicionais para cada formulário.
- **Um arquivo CSS:** toda a estilização fica em `css/style.css`, facilitando a leitura e manutenção para um projeto deste porte.
- **Scripts com `defer`:** os arquivos JavaScript serão carregados com o atributo `defer` quando isso facilitar a compreensão do código e evitar problemas de ordem de execução.
- **Sem ES Modules nem ferramentas de build:** não são necessários para este escopo e adicionariam complexidade desnecessária.

---

## 13. Persistência

### Chave do localStorage
```
techtrack:data:v1
```

### Estrutura do objeto armazenado

```javascript
{
  versao: 1,
  atualizadoEm: "2025-01-01T00:00:00.000Z",
  dados: {
    equipamentos: [],
    manutencoes: [],
    locais: [],
    tecnicos: [],
    eventos: []
  }
}
```

### Regras de persistência
- Todos os dados ficam em um único objeto JSON, sob uma única chave no localStorage.
- Nenhum indicador calculado é armazenado. Todos são derivados em tempo de execução.
- O campo `versao` permite futura migração de estrutura sem perda de dados.
- O backup exporta exatamente este objeto, sem transformações adicionais.

---

## 14. Restrições

- Sem backend, servidor ou banco de dados externo.
- Sem frameworks CSS (Bootstrap, Tailwind etc.).
- Sem frameworks JavaScript (React, Vue, Angular etc.).
- Sem ES Modules ou ferramentas de build (Vite, Webpack etc.) sem justificativa concreta.
- Sem CDNs ou dependências externas carregadas em tempo de execução.
- Sem autenticação de usuários.
- Os dados ficam restritos ao navegador do usuário.
- O localStorage possui limite de aproximadamente 5 MB por origem.

---

## 15. Requisitos Funcionais

### Essenciais

| ID    | Descrição                                                                          |
|-------|------------------------------------------------------------------------------------|
| RF-01 | O sistema deve permitir cadastrar, editar e excluir equipamentos.                  |
| RF-02 | O sistema deve garantir unicidade do patrimônio e do número de série.              |
| RF-03 | O sistema deve calcular e exibir a situação operacional de cada equipamento.       |
| RF-04 | O sistema deve permitir cadastrar, editar e alterar o estado de manutenções.       |
| RF-05 | O sistema deve impedir manutenções em equipamentos inativos ou descartados.        |
| RF-06 | O sistema deve impedir duas manutenções ativas para o mesmo equipamento.           |
| RF-07 | O sistema deve impedir atribuição de manutenções a técnicos inativos.              |
| RF-08 | O sistema deve registrar automaticamente eventos históricos para ações relevantes. |
| RF-09 | O sistema deve exibir indicadores calculados no dashboard.                         |
| RF-10 | O sistema deve permitir pesquisa e filtros nas listagens de equipamentos.          |

### Complementares

| ID    | Descrição                                                                          |
|-------|------------------------------------------------------------------------------------|
| RF-11 | O sistema deve identificar manutenções atrasadas.                                  |
| RF-12 | O sistema deve identificar garantias próximas do vencimento.                       |
| RF-13 | O sistema deve gerar relatórios tabulares a partir dos dados armazenados.          |
| RF-14 | O sistema deve exportar todos os dados em formato JSON.                            |
| RF-15 | O sistema deve importar dados de um arquivo JSON com validação prévia.             |

### Adicionais

| ID    | Descrição                                                                          |
|-------|------------------------------------------------------------------------------------|
| RF-16 | O sistema deve gerar QR Code para equipamentos e permitir download ou impressão.   |

---

## 16. Requisitos Não Funcionais

| ID     | Descrição                                                                                |
|--------|------------------------------------------------------------------------------------------|
| RNF-01 | A aplicação deve funcionar como site estático, sem servidor de aplicação.                |
| RNF-02 | A aplicação deve ser responsiva: celulares (~360px), tablets (~768px) e desktops.        |
| RNF-03 | A interface deve ser simples, clara e compatível com o nível da disciplina.              |
| RNF-04 | Nenhuma dependência externa deve ser carregada em tempo de execução.                     |
| RNF-05 | O código deve ser organizado em arquivos separados por responsabilidade.                 |
| RNF-06 | O código deve ser legível e comentado para facilitar a compreensão pelo aluno.           |
| RNF-07 | Os dados devem persistir entre sessões do navegador via localStorage.                    |
| RNF-08 | A aplicação deve preservar os dados existentes em caso de importação inválida.           |

---

## 17. Critérios de Aceitação

- [x] Dashboard exibe todos os indicadores corretos baseados nos dados reais.
- [x] Não é possível cadastrar dois equipamentos com o mesmo patrimônio.
- [x] Não é possível abrir manutenção para equipamento inativo ou descartado.
- [x] Não é possível ter duas manutenções ativas para o mesmo equipamento.
- [x] A situação operacional do equipamento muda automaticamente com a manutenção.
- [x] O histórico registra automaticamente todos os eventos previstos.
- [x] A exportação gera um arquivo JSON com todos os dados.
- [x] A importação com arquivo inválido não altera os dados existentes.
- [x] QR Code é gerado e pode ser baixado para qualquer equipamento. *(funcionalidade adicional)*
- [x] A aplicação funciona sem conexão com internet.
- [ ] A aplicação é utilizável em celulares a partir de 360px de largura. *(CSS responsivo implementado; aguarda conferência visual manual em navegador nos breakpoints 1440px, 768px, 400px e 360px)*

---

## 18. Roadmap

| Etapa | Descrição                                        | Situação       |
|-------|--------------------------------------------------|----------------|
| 00    | Fundação e documentação                          | ✅ Concluída    |
| 00.1  | Alinhamento documental                           | ✅ Concluída    |
| 01    | Estrutura HTML e navegação                       | ✅ Concluída    |
| 02    | Identidade visual e CSS responsivo               | ✅ Concluída    |
| 03    | Modelagem de dados e localStorage                | ✅ Concluída   |
| 03.1  | Refinamento do armazenamento local               | ✅ Concluída   |
| 03.2  | Preservação de conteúdo inválido                 | ✅ Concluída   |
| 04    | CRUD de locais e técnicos                        | ✅ Concluída   |
| 05    | CRUD de equipamentos                             | ✅ Concluída   |
| 06    | CRUD de manutenções                              | ✅ Concluída   |
| 07    | Dashboard e histórico                            | ✅ Concluída   |
| 08    | Relatórios e backup                              | ✅ Concluída   |
| 09    | QR Code e etiquetas                              | ✅ Concluída   |
| 10    | Testes, refinamento e preparação da apresentação | ✅ Concluída   |

---

## 19. Notas técnicas da Etapa 01

### Servidor estático local

As páginas HTML referenciam arquivos em `css/style.css` e `js/*.js` que ainda não existem (criados nas etapas 02 e 03). Para executar o projeto durante o desenvolvimento, recomenda-se um servidor estático local como a extensão **Live Server** do VS Code.

Um servidor estático apenas serve arquivos do disco para o navegador — não processa dados, não conecta a banco de dados e não representa um backend ou servidor de aplicação. O TechTrack continua sendo 100% frontend: todo o processamento acontece no navegador.

### Decisões técnicas da Etapa 01

- **Formulários com `disabled`:** os campos e botões de formulário foram incluídos na estrutura HTML com o atributo `disabled`. Isso deixa a estrutura preparada para as etapas de CRUD sem criar a falsa impressão de que funcionam agora.
- **Tabelas com `hidden`:** as tabelas de dados ficam ocultas por padrão (`hidden`). O estado vazio (`<p class="estado-vazio">`) é exibido enquanto não há dados. O JavaScript alternará entre os dois conforme necessário.
- **`aria-current="page"` em `equipamento.html`:** esta página pertence à seção Equipamentos, então o item Equipamentos recebe `aria-current="page"` na navegação. A localização exata é indicada pelo breadcrumb com `aria-current="location"`.
- **Scripts com `defer`:** todos os arquivos JavaScript são carregados com `defer`, o que garante que o HTML esteja completamente parseado antes da execução dos scripts.

---

## 20. Notas técnicas da Etapa 02

### Arquivo CSS criado

`css/style.css` — arquivo único com 12 seções comentadas, 971 linhas, 23 KB.

### Estrutura de pastas atualizada

```
TechTrack/
│
├── index.html
├── equipamentos.html
├── equipamento.html
├── manutencoes.html
├── cadastros.html
├── relatorios.html
│
├── css/
│   └── style.css        ← criado na Etapa 02
│
├── js/                  ← criado a partir da Etapa 03
│   └── ...
│
└── assets/
    └── imagens/
```

### Decisões visuais

- **Navegação lateral escura** (`#1E293B`): contraste alto com os links claros (`#CBD5E1`), link ativo destacado em azul (`#2563EB`) com borda lateral esquerda.
- **Fundo de página em cinza claro** (`#F1F5F9`): superfícies brancas (`#FFFFFF`) se destacam naturalmente sobre o fundo, criando hierarquia visual sem bordas pesadas.
- **Cards de indicadores em azul suave** (`#EFF6FF`): distinguem visualmente os indicadores do fundo das seções sem usar cores saturadas.
- **Alertas em amarelo suave** (`#FFFBEB`): diferenciação visual das manutenções atrasadas e garantias vencendo.
- **Badges de situação e prioridade** preparados para uso pelo JavaScript nas etapas futuras (`.badge-operacional`, `.badge-critica` etc.).
- **Tabelas com rolagem horizontal interna** via `.tabela-wrapper { overflow-x: auto }`: evita quebra de layout em telas pequenas.
### Ajustes da Etapa 02.1

- **`.lista-indicadores`:** alterado de `auto-fill` para `auto-fit` com `minmax(140px, 220px)`. Com `auto-fit` colunas vazias são colapsadas, mantendo os cards agrupados à esquerda sem ocupar toda a largura disponível.
- **`.campo-filtro`:** criado agrupamento individual para cada par label+select nos filtros de equipamentos. `.acoes-filtros` passou de Flexbox para Grid de 3 colunas no desktop, 2 no tablet e 1 no mobile pequeno.
- **`:disabled`:** separados `input/select:disabled` (opacity 1, fundo cinza claro, texto secundário) de `button:disabled` (opacity 0.55, fundo cinza médio). O texto permanece legível em ambos os casos.

### Breakpoints implementados

| Breakpoint | Faixa | Comportamento |
|---|---|---|
| Desktop | ≥ 1024px | Nav lateral sticky (240px), layout em duas colunas |
| Tablet | 768px – 1023px | Nav lateral estreita (200px), espaçamentos reduzidos |
| Mobile | ≤ 767px | Nav horizontal no topo, cards em 2 colunas, listas em 1 coluna |
| Mobile pequeno | ≤ 400px | Cards em 1 coluna, links da nav menores |

*Última atualização: Etapa 02 — Identidade visual e CSS responsivo.*

---

## 21. Notas técnicas da Etapa 03

### Arquivos criados

```
js/
├── dados.js          — Estrutura global, constantes, estrutura inicial e validação
├── funcoes.js        — gerarId() e obterDataHoraAtual()
└── armazenamento.js  — carregarDados() e salvarDados()
```

### Chave e estrutura efetiva do armazenamento

Chave: `techtrack:data:v1`

```javascript
{
  versao: 1,
  atualizadoEm: "2026-11-23T18:30:00.000Z",   // ISO 8601, UTC
  dados: {
    equipamentos: [],
    manutencoes: [],
    locais: [],
    tecnicos: [],
    eventos: []
  }
}
```

Todos os registros ficam dentro de `dados`. Nenhum indicador calculado é armazenado.

### Responsabilidades de cada arquivo

**dados.js**
- Inicializa `window.TechTrack = window.TechTrack || {}`.
- Define `TechTrack.CHAVE_ARMAZENAMENTO` e `TechTrack.VERSAO_DADOS`.
- Implementa `TechTrack.criarEstruturaInicial()`.
- Implementa `TechTrack.validarEstrutura(obj)`.

**funcoes.js**
- Implementa `TechTrack.gerarId()`.
- Implementa `TechTrack.obterDataHoraAtual()`.

**armazenamento.js**
- Implementa `TechTrack.carregarDados()`.
- Implementa `TechTrack.salvarDados(dados)`.

### Métodos disponibilizados

| Método | Arquivo | Descrição |
|---|---|---|
| `TechTrack.criarEstruturaInicial()` | dados.js | Retorna objeto com 5 coleções vazias |
| `TechTrack.validarEstrutura(obj)` | dados.js | Retorna `{ valido, erro }` |
| `TechTrack.gerarId()` | funcoes.js | Retorna string única combinando `Date.now` e `Math.random` |
| `TechTrack.obterDataHoraAtual()` | funcoes.js | Retorna `new Date().toISOString()` |
| `TechTrack.carregarDados()` | armazenamento.js | Acessa `window.localStorage`, lê via `getItem`: `null` inicializa estrutura, qualquer outro conteúdo vai para `JSON.parse` |
| `TechTrack.salvarDados(dados)` | armazenamento.js | Valida, atualiza `atualizadoEm`, serializa e grava via `setItem` |

### Validações estruturais implementadas em `validarEstrutura`

1. O valor é um objeto não nulo e não array.
2. O campo `versao` existe e é igual a `TechTrack.VERSAO_DADOS` (1).
3. O campo `atualizadoEm` existe, é string e contém data válida (`isNaN(new Date(...).getTime())`).
4. O campo `dados` existe e é um objeto.
5. As cinco coleções obrigatórias existem (`equipamentos`, `manutencoes`, `locais`, `tecnicos`, `eventos`).
6. Cada coleção é um array.
7. Cada item nas coleções é um objeto com `id` não vazio.

### Tratamento de erros

Todos os erros são lançados como objetos com a estrutura:

```javascript
{ tipo: "string", mensagem: "string", conteudoOriginal: "string | null" }
```

| Tipo de erro | Situação |
|---|---|
| `localStorage_indisponivel` | Acesso a `window.localStorage` lança exceção (SecurityError, TypeError) |
| `erro_leitura` | `localStorage.getItem` lançou exceção |
| `json_invalido` | `JSON.parse` falhou; `conteudoOriginal` preserva o texto bruto |
| `estrutura_invalida` | `validarEstrutura` retornou `valido: false` |
| `erro_serializacao` | `JSON.stringify` falhou |
| `limite_armazenamento` | Erro com `name === "QuotaExceededError"`, `name === "NS_ERROR_DOM_QUOTA_REACHED"` ou `code === 22` |
| `erro_gravacao` | `localStorage.setItem` lançou outra exceção (permissão, contexto restrito etc.) |

**Regra fundamental:** nenhum erro apaga automaticamente os dados existentes. Em caso de JSON corrompido ou estrutura incompatível, o conteúdo original é preservado e retornado no campo `conteudoOriginal` do erro.

**Separação de leitura e escrita:** `carregarDados()` testa apenas o acesso a `window.localStorage` (sem nenhum `setItem`), permitindo a leitura mesmo quando o armazenamento está cheio. `salvarDados()` trata os erros de escrita diretamente no `setItem`, sem verificação prévia com escrita temporária.

**Identificação precisa de QuotaExceededError:** o erro é reconhecido pelos campos `name` e `code` do objeto de erro, não pela mensagem textual, evitando falsos positivos.

### Ordem de carregamento dos scripts

Todas as seis páginas HTML carregam os scripts nesta ordem, com `defer`:

```html
<script src="js/dados.js" defer></script>
<script src="js/funcoes.js" defer></script>
<script src="js/armazenamento.js" defer></script>
```

Os scripts de funcionalidades específicas (dashboard.js, equipamentos.js, etc.) foram removidos temporariamente e serão reintroduzidos nas etapas correspondentes.

### Decisões técnicas

- **Objeto global `window.TechTrack`:** evita poluição do escopo global com múltiplas variáveis soltas e deixa explícito que o objeto é compartilhado entre páginas. A linha `window.TechTrack = window.TechTrack || {}` em cada arquivo garante que a ordem de carregamento possa variar sem apagar o que já foi definido.
- **Sem classes:** o projeto usa funções e objetos literais, compatíveis com o nível da disciplina e mais fáceis de explicar.
- **Sem async/await:** o `localStorage` é síncrono; `async/await` será introduzido na etapa de backup, quando a leitura de arquivo for genuinamente assíncrona.
- **Erros como objetos descritivos:** em vez de lançar `new Error(mensagem)`, os erros são objetos com `tipo`, `mensagem` e `conteudoOriginal`. Isso facilita o tratamento programático (verificar `erro.tipo`) e a exibição de mensagens úteis ao usuário.
- **Nomes em português:** todas as funções e variáveis seguem a convenção do projeto, em português brasileiro, para facilitar a leitura e a apresentação.
- **Leitura e escrita verificadas separadamente (Etapa 03.1):** `carregarDados()` testa disponibilidade acessando `window.localStorage` sem `setItem`, preservando a leitura quando o armazenamento está cheio. `salvarDados()` trata os erros de escrita diretamente, sem verificação prévia com escrita temporária. `QuotaExceededError` é identificado por `name` e `code`, não por texto da mensagem.

### Testes executados (Node.js)

41 testes na Etapa 03 + 24 testes na Etapa 03.1, todos passaram com sucesso.

**Etapa 03 (41 testes):**
- Primeira inicialização com 5 arrays vazios.
- Persistência após salvar e reler.
- Conversão JSON (stringify/parse).
- Rejeição de estrutura inválida sem tocar nos dados anteriores.
- JSON corrompido com preservação do conteúdo original.
- 100 IDs gerados sem colisão.
- 6 casos de borda na validação estrutural.
- Formato ISO 8601 do timestamp.

**Etapa 03.1 (24 testes):**
- **Teste A:** leitura com storage cheio — `carregarDados()` recupera dados normalmente quando `getItem` funciona, mesmo que `setItem` esteja bloqueado.
- **Teste B:** escrita com storage cheio — `salvarDados()` retorna `limite_armazenamento` sem alterar o conteúdo anterior.
- **Teste C:** storage totalmente indisponível — ambas as funções retornam `localStorage_indisponivel`.
- **Teste D:** fluxo normal íntegro — inicialização, gravação e releitura funcionam corretamente.
- **Teste E:** JSON corrompido — conteúdo original preservado, storage não sobrescrito.
- **Teste extra:** `QuotaExceededError` identificado por `code === 22` (compatibilidade com navegadores antigos).

**Etapa 03.2 (21 testes):**
- `null` → inicializa estrutura; string vazia → `json_invalido` sem sobrescrever storage.
- JSON corrompido e fluxo normal verificados.

---

## 22. Notas técnicas da Etapa 04

### Arquivo criado

`js/cadastros.js` — CRUD de locais e técnicos.

### Responsabilidades de cadastros.js

- Inicializa a página via `DOMContentLoaded`.
- Registra eventos de `submit` e `click` nos formulários e botões.
- Renderiza as tabelas de locais e técnicos a partir dos dados do localStorage.
- Implementa as funções de cadastro, edição e exclusão de locais.
- Implementa as funções de cadastro, edição, ativação/inativação e exclusão de técnicos.
- Exibe mensagens de feedback e erros inline por campo.
- Aplica as regras de negócio RN-06 e RN-07 antes de qualquer operação destrutiva.
- Usa exclusivamente `TechTrack.carregarDados()` e `TechTrack.salvarDados()` — sem acesso direto ao localStorage.

### Funções implementadas

**Locais:**

| Função | Descrição |
|---|---|
| `renderizarLocais()` | Atualiza a tabela de locais; alterna estado vazio/tabela |
| `criarLinhaLocal(local, qtd)` | Cria e retorna um `<tr>` com ações de editar e excluir |
| `abrirFormularioNovoLocal()` | Limpa campos e exibe o formulário para novo cadastro |
| `fecharFormularioLocal()` | Oculta o formulário sem salvar |
| `salvarLocal(evento)` | Cadastra ou edita um local via submit do formulário |
| `editarLocal(id)` | Preenche o formulário com os dados do local selecionado |
| `excluirLocal(id)` | Verifica vínculos, pede confirmação e remove o local |

**Técnicos:**

| Função | Descrição |
|---|---|
| `renderizarTecnicos()` | Atualiza a tabela de técnicos |
| `criarLinhaTecnico(tecnico, qtd)` | Cria `<tr>` com botões de editar, ativar/inativar e excluir |
| `abrirFormularioNovoTecnico()` | Limpa campos e exibe o formulário |
| `fecharFormularioTecnico()` | Oculta o formulário sem salvar |
| `salvarTecnico(evento)` | Cadastra ou edita um técnico |
| `editarTecnico(id)` | Preenche o formulário com os dados do técnico selecionado |
| `alterarSituacaoTecnico(id)` | Ativa ou inativa, verificando manutenções ativas antes de inativar |
| `excluirTecnico(id)` | Verifica vínculos, pede confirmação e remove o técnico |

**Auxiliares:**

| Função | Descrição |
|---|---|
| `exibirFeedback(id, texto, tipo)` | Exibe mensagem de sucesso/erro/aviso com remoção automática (5 s) |
| `exibirErroCampo(id, texto)` | Exibe erro inline em um campo específico |
| `limparErroCampo(id)` | Limpa o erro de um campo |

### Regras de negócio aplicadas

**RN-06 — Técnico inativo não recebe manutenções:**
`alterarSituacaoTecnico()` impede a inativação quando existe manutenção com estado `"aberta"` ou `"em_andamento"` associada ao técnico.

**RN-07 — Restrição de exclusão por relacionamento:**
- `excluirLocal()` impede a exclusão quando algum equipamento possui `localId` igual ao ID do local.
- `excluirTecnico()` impede a exclusão quando existe qualquer manutenção com `tecnicoId` igual ao ID do técnico.

### Comportamento da interface

- Formulários iniciam ocultos (`hidden`) e aparecem ao clicar em "Novo".
- Campos inválidos exibem erro inline sem fechar o formulário.
- Após salvar com sucesso, o formulário fecha e a tabela é atualizada.
- Após cancelar, os dados permanecem inalterados.
- Mensagens de feedback somem automaticamente após 5 segundos.
- Nomes, descrições e contatos são exibidos via `textContent` (proteção contra XSS).
- Erros de `carregarDados()` ou `salvarDados()` são exibidos como feedback de erro, sem apagar dados.

### Ordem de carregamento atualizada em cadastros.html

```html
<script src="js/dados.js" defer></script>
<script src="js/funcoes.js" defer></script>
<script src="js/armazenamento.js" defer></script>
<script src="js/cadastros.js" defer></script>
```

### Estilos adicionados ao CSS (Etapa 04)

Duas novas seções foram adicionadas ao `css/style.css`:

- **Seção 13 — Formulários embutidos:** `.grupo-campo`, `.campo-erro`, `.form-acoes`, `.mensagem-feedback` (com variantes `.sucesso`, `.erro`, `.aviso`), `.acoes-linha`.
- **Seção 14 — Responsividade dos formulários:** campos e botões em coluna única em telas até 767px.

### Testes executados (Node.js) — Etapa 04

60 testes automatizados passaram com sucesso:

- **Testes 1–7 (locais):** cadastro válido, rejeição de nome vazio, edição com preservação de id e criadoEm, cancelamento sem alterar dados, exclusão com e sem vínculo de equipamento, persistência após reler.
- **Testes 8–16 (técnicos):** cadastro com `ativo = true`, rejeição de nome vazio, edição preservando situação, inativação com manutenção concluída (permitida), bloqueio com manutenção aberta, bloqueio com em_andamento, reativação, bloqueio de exclusão com vínculo, exclusão sem vínculo.
- **Testes 17–20 (integração):** outras coleções intactas, persistência após reler, falha de salvamento não exibe sucesso, texto especial armazenado como string simples.

---

## 23. Notas técnicas da Etapa 05

### Arquivos criados e atualizados

- **`js/equipamentos.js`** (criado) — CRUD completo de equipamentos, pesquisa, filtros, registro de eventos históricos e renderização da página de detalhes.
- **`js/funcoes.js`** (atualizado) — adicionadas `TechTrack.calcularSituacaoOperacional(equipamento, manutencoes)`, `TechTrack.formatarData(dataIso)` e `TechTrack.formatarDataHora(timestampIso)`.
- **`equipamentos.html`** (atualizado) — controles de busca/filtros e botão "Novo equipamento" habilitados, feedback e aviso de ausência de locais (RN-03), estado sem resultados separado do estado sem cadastros, formulário embutido completo e inclusão de `js/equipamentos.js`.
- **`equipamento.html`** (atualizado) — feedback de erro, ID dedicado para mensagem de equipamento não encontrado e inclusão de `js/equipamentos.js`.
- **`css/style.css`** (atualizado) — adicionadas classes `.form-grade`, `.campo-ajuda`, `.mensagem-feedback a`, `.acoes-linha .btn` e `.evento-item` / `.evento-data`, com colapso de `.form-grade` para coluna única em `@media (max-width: 767px)`.

### Responsabilidades e funções de `js/equipamentos.js`

O arquivo detecta automaticamente os elementos presentes no DOM em `DOMContentLoaded`, operando tanto em `equipamentos.html` quanto em `equipamento.html` sem gerar erros por elementos ausentes. Utiliza exclusivamente `TechTrack.carregarDados()` e `TechTrack.salvarDados()`, sem acesso direto ao `localStorage`.

| Função | Descrição |
|---|---|
| `inicializarPaginaEquipamentos()` | Registra eventos de formulário, busca em tempo real (`input`) e filtros (`change`) |
| `atualizarLocaisNaInterface(valor)` | Popula `#filtro-local` e `#equipamento-local` dinamicamente e controla `#aviso-sem-locais` |
| `filtrarEquipamentos(equipamentos, manutencoes, criterios)` | Aplica busca textual e filtros combinados (categoria, situação operacional e local) |
| `renderizarEquipamentos()` | Renderiza a tabela e diferencia "sem cadastros" de "sem resultados para filtros" |
| `criarLinhaEquipamento(equip, nomeLocal, situacaoOp)` | Constrói `<tr>` com `textContent`, badge operacional e link `equipamento.html?id=` com `encodeURIComponent` |
| `abrirFormularioNovoEquipamento()` / `fecharFormularioEquipamento()` | Abre o formulário limpo (`situacaoAdministrativa = "ativo"`) ou fecha sem salvar |
| `validarDadosEquipamento(campos, dados, idExistente)` | Valida obrigatoriedade, datas, RN-01, RN-02 e RN-03 |
| `salvarEquipamento(evento)` | Cadastra ou edita o equipamento, gera eventos históricos e grava em chamada única |
| `montarEventosEdicao(anterior, novo, locais, agora)` | Compara antes/depois e monta apenas os eventos das alterações reais |
| `editarEquipamento(id)` | Carrega o equipamento no formulário preservando `id` e `criadoEm` |
| `excluirEquipamento(id)` | Aplica a RN-07 (bloqueia com vínculo; confirma e exclui quando livre) |
| `inicializarPaginaDetalhes()` | Lê `?id=...` com `URLSearchParams` e exibe detalhes ou estado apropriado |
| `renderizarDetalhesEquipamento(equip, dados)` | Preenche identificação, localização, situação, manutenções (consulta) e histórico |
| `renderizarHistoricoDoEquipamento(id, eventos)` | Lista eventos do equipamento do mais recente para o mais antigo usando `textContent` |

### Regras de validação e negócio aplicadas

- **Campos obrigatórios:** `patrimonio`, `categoria` (`desktop`, `notebook`, `impressora`, `servidor`, `outro`), `fabricante`, `modelo`, `dataAquisicao` (data ISO válida), `localId` e `situacaoAdministrativa` (`ativo`, `inativo`, `descartado`). `numeroSerie` e `dataGarantia` são opcionais.
- **RN-01 (Patrimônio único):** comparação via `normalizarParaComparacao()` (`trim().toLowerCase()`), preservando o texto digitado (com `trim`) no registro e ignorando o próprio `id` durante edição.
- **RN-02 (Número de série único):** mesma normalização quando preenchido; valor vazio é permitido em múltiplos equipamentos; ignora o próprio `id` na edição.
- **RN-03 (Local obrigatório e válido):** `<select>` preenchido com `dados.dados.locais`; rejeita `localId` inexistente; exibe aviso com link para `cadastros.html` quando não há locais cadastrados.
- **RN-08 (Situação operacional calculada):** centralizada em `TechTrack.calcularSituacaoOperacional(equipamento, manutencoes)` em `js/funcoes.js`; nunca é salva no objeto do equipamento.

### Eventos históricos registrados automaticamente

- **`equipamento_cadastrado`:** gravado junto com o novo equipamento em uma única chamada a `TechTrack.salvarDados()`.
- **`equipamento_editado`:** gerado quando há mudança em dados cadastrais gerais (`patrimonio`, `categoria`, `fabricante`, `modelo`, `numeroSerie`, `dataAquisicao`, `dataGarantia`), guardando `dados.antes` e `dados.depois`.
- **`equipamento_transferido`:** gerado quando `localId` muda, registrando IDs e nomes do local anterior e do novo.
- **`equipamento_situacao_alterada`:** gerado quando `situacaoAdministrativa` muda, registrando `situacaoAnterior` e `situacaoNova`.
- Edições sem alteração real não geram eventos desnecessários. Múltiplas mudanças simultâneas geram todos os eventos específicos correspondentes na mesma gravação, preservando eventos anteriores.

### Exclusão física versus descarte (RN-07)

- `excluirEquipamento(id)` verifica vínculos em `dados.dados.manutencoes` (`equipamentoId`) e `dados.dados.eventos` (`equipamentoId`).
- Como todo equipamento cadastrado pelo fluxo normal recebe o evento `equipamento_cadastrado`, ele possui vínculo histórico e tem a exclusão física bloqueada pela RN-07 — o evento não é apagado em cascata.
- A interface orienta o usuário (no texto auxiliar do formulário e na mensagem de aviso) a editar o equipamento e alterar `situacaoAdministrativa` para `descartado`, preservando o registro e o histórico.
- Equipamentos sem manutenções e sem eventos associados (ex.: registros importados/migrados sem histórico) podem ser excluídos fisicamente mediante `window.confirm()`.

### Testes executados (Node.js) — Etapa 05

32 blocos de testes automatizados (cobrindo os 46 cenários especificados) executados com Node.js e mocks isolados de DOM e `localStorage`, todos aprovados (`32 passaram, 0 falharam`):

- **Cadastro (cenários 1–13):** cadastro válido, rejeição de campos obrigatórios/categoria inválida/local inexistente, aviso sem locais, unicidade de patrimônio e número de série (com normalização), série vazia permitida, geração de `equipamento_cadastrado` e preservação das demais coleções.
- **Edição (cenários 14–23 + cancelamento):** preservação de `id` e `criadoEm`, atualização de `atualizadoEm`, ausência de falso conflito consigo mesmo, edição sem mudanças sem eventos extras, geração de `equipamento_transferido`, `equipamento_situacao_alterada` e `equipamento_editado`, preservação de eventos anteriores e cancelamento sem alteração.
- **Situação operacional (cenários 24–29):** todas as combinações da tabela RN-08 (`operacional`, `em_manutencao` com `aberta` e `em_andamento`, retorno a `operacional` com `concluida`/`cancelada`, `inativo` e `descartado`).
- **Relacionamentos (cenários 30–33):** bloqueio com manutenção, bloqueio com histórico, confirmação e exclusão quando sem vínculos, descarte preservando registro e histórico.
- **Pesquisa, filtros e detalhes (cenários 34–43):** busca por patrimônio, fabricante/modelo e número de série, filtros isolados e combinados, diferenciação de estado vazio vs sem resultados, página de detalhes completa com histórico mais recente primeiro, estado para ID ausente/inexistente e proteção contra XSS com `textContent`.
- **Persistência e erros (cenários 44–46):** permanência após recarregar `localStorage`, tratamento de falha de gravação (`QuotaExceededError`) sem falso sucesso e preservação de todas as coleções anteriores.

---

## 24. Notas técnicas da Etapa 06

### Arquivos criados e atualizados

- **`js/manutencoes.js`** (criado) — gerenciamento completo das ordens de manutenção em `manutencoes.html`, validações das regras RN-04, RN-05, RN-06 e RN-09, filtros combinados, cancelamento seguro e geração automática de eventos históricos.
- **`manutencoes.html`** (atualizado) — filtros de situação e prioridade agrupados em `.campo-filtro` e habilitados, botão "Nova manutenção" habilitado, elementos de feedback e aviso de pré-requisitos, estado sem resultados separado do estado vazio, formulário embutido completo e carregamento de `js/manutencoes.js`.
- **`css/style.css`** (atualizado) — adicionadas `.badge-atrasada`, `.form-campo-completo`, `.celula-prazo` e `.manutencao-custo`, mantendo todos os breakpoints existentes intactos.

### Responsabilidades e funções de `js/manutencoes.js`

O script é carregado somente em `manutencoes.html` após `dados.js`, `funcoes.js` e `armazenamento.js`, sem acessar `localStorage` diretamente e utilizando nomes próprios do módulo sem colisões globais com `cadastros.js` ou `equipamentos.js`.

| Função | Descrição |
|---|---|
| `inicializarPaginaManutencoes()` | Registra eventos de formulário, botões e filtros e renderiza a tabela inicial |
| `obterDataAtualIsoLocal()` | Constrói a data local do navegador em `"YYYY-MM-DD"` sem deslocamento de fuso |
| `TechTrack.manutencaoEstaAtrasada(manutencao, dataRef)` | Aplica a RN-09 (`aberta`/`em_andamento` com `prazo < dataAtual`) |
| `formatarMoedaManutencao(valor)` | Formata custo numérico para Real (`pt-BR`, `BRL`) somente na exibição |
| `equipamentoPossuiManutencaoAtiva(lista, eqId, ignorarId)` | Verifica existência de manutenção ativa para a RN-05 |
| `atualizarAvisosPrerequisitosManutencao()` | Exibe aviso com links para `equipamentos.html` e `cadastros.html` quando faltam elegíveis |
| `preencherSelectEquipamentosManutencao()` / `preencherSelectTecnicosManutencao()` | Populam os `<select>` dinamicamente respeitando cadastro vs. edição |
| `filtrarManutencoes(lista, criterios)` / `renderizarManutencoes()` | Aplicam filtros combinados (situação + prioridade) e diferenciam lista vazia de filtro sem resultado |
| `criarLinhaManutencao(man, equip, tec)` | Monta `<tr>` com `textContent`, badges, selo `.badge-atrasada`, custo em BRL e link `equipamento.html?id=` |
| `abrirFormularioNovaManutencao()` / `editarManutencao(id)` / `fecharFormularioManutencao()` | Controlam o formulário embutido, exibindo o campo Situação apenas na edição |
| `validarDadosManutencao(campos, dados, existente)` | Valida obrigatoriedade, tipos, datas, custo numérico e RN-04, RN-05 e RN-06 |
| `salvarManutencao(evento)` | Cria ou atualiza a manutenção e persiste manutenção + evento em chamada única |
| `montarEventoEdicaoManutencao()` | Escolhe o evento específico (`manutencao_concluida`, `manutencao_cancelada` ou `manutencao_atualizada`) sem redundância |
| `cancelarManutencao(id)` | Solicita confirmação via `window.confirm()`, altera estado para `cancelada` e registra `manutencao_cancelada` |

### Modelo e regras de negócio aplicadas

- **Campos da entidade:** `id`, `equipamentoId`, `tecnicoId`, `tipo` (`preventiva`, `corretiva`, `instalacao`, `outro`), `prioridade` (`baixa`, `media`, `alta`, `critica`), `descricao`, `prazo` (opcional, aceita datas passadas), `custo` (número finito `>= 0` opcional — propriedade ausente ou removida com `delete` quando limpo, nunca `NaN`), `estado` (`aberta`, `em_andamento`, `concluida`, `cancelada`), `criadoEm` e `atualizadoEm`.
- **Estado inicial:** toda manutenção criada inicia obrigatoriamente em `aberta`.
- **Vínculo do equipamento na edição:** `equipamentoId` é mantido fixo e bloqueado durante edição; para corrigir uma associação equivocada, cancela-se a ordem e abre-se uma nova.
- **RN-04 (Equipamento elegível):** exige `situacaoAdministrativa === "ativo"` no cadastro e na reabertura de manutenção encerrada; permite editar, concluir ou cancelar uma manutenção existente mesmo que o equipamento tenha sido inativado/descartado posteriormente.
- **RN-05 (Uma manutenção ativa por equipamento):** validada no cadastro, na edição e na reabertura consultando os dados mais recentes do `localStorage`, ignorando o próprio `id` na edição; manutenções `concluida` e `cancelada` não bloqueiam novas ordens.
- **RN-06 (Técnico ativo):** exige `ativo === true` no cadastro, na troca de técnico e na reabertura; permite manter um técnico posteriormente inativado ao editar outros campos (identificado como `(Inativo)` na interface).
- **RN-09 (Manutenção atrasada):** considerada atrasada somente quando `estado` é `aberta` ou `em_andamento` e `prazo < dataAtualLocal` (`YYYY-MM-DD`); destacada com `.badge-atrasada`.

### Decisão de preservação do histórico (sem exclusão física)

Manutenções **não possuem exclusão física** no TechTrack. Como cada abertura gera o evento `manutencao_aberta` vinculado ao equipamento e à manutenção, apagar registros do array `dados.dados.manutencoes` quebraria a rastreabilidade histórica. A interface oferece apenas **Editar**, conclusão via edição (`concluida`) e **Cancelar** (`cancelada`), explicando claramente essa política ao usuário.

### Eventos históricos e integração com equipamentos

- **`manutencao_aberta`:** gerado no cadastro com `equipamentoId`, `manutencaoId`, tipo, prioridade, técnico, descrição e prazo/custo quando informados.
- **`manutencao_atualizada`:** gerado em edições gerais (incluindo transição para `em_andamento` ou reabertura) com `dados.antes` e `dados.depois`. Edições sem mudança real não geram evento.
- **`manutencao_concluida`:** priorizado quando o estado muda para `concluida`, incluindo custo e alterações realizadas, sem duplicar com `manutencao_atualizada`.
- **`manutencao_cancelada`:** priorizado quando o estado muda para `cancelada` (via edição ou botão Cancelar).
- **Integração automática:** `equipamento.html` exibe automaticamente as manutenções vinculadas com nome do técnico, prazo e badge, e `TechTrack.calcularSituacaoOperacional()` alterna a situação operacional do equipamento entre `em_manutencao` e `operacional` sem armazenar esse estado manualmente.

### Testes executados (Node.js) — Etapa 06

24 blocos de testes automatizados (cobrindo todos os 52 cenários especificados) + regressão completa da Etapa 05 (32 blocos), executados em Node.js com mocks isolados de DOM e `localStorage`, todos aprovados (`24 passaram, 0 falharam` na Etapa 06 e `32 passaram, 0 falharam` na regressão da Etapa 05):

- **Cadastro (cenários 1–17):** cadastro válido, estado inicial `aberta`, rejeição de equipamento inexistente/inativo/descartado/com manutenção ativa, rejeição de técnico inexistente/inativo, validação de tipo/prioridade/descrição/prazo/custo, aceitação de prazo passado e custo vazio sem `NaN`, geração de `manutencao_aberta`.
- **Edição e relacionamentos (cenários 18–36):** preservação de `id`, `criadoEm` e `equipamentoId`, atualização de `atualizadoEm`, remoção de `custo` ao limpar, zero eventos quando nada muda, geração de `manutencao_atualizada`, `manutencao_concluida` e `manutencao_cancelada`, reabertura validando RN-04 e RN-05, conclusão em equipamento posteriormente inativado, troca/manutenção de técnico respeitando RN-06, liberação após conclusão/cancelamento e preservação integral dos registros.
- **Atrasos (cenários 37–42):** `aberta` e `em_andamento` vencidas, `concluida` e `cancelada` vencidas, sem prazo e prazo igual à data atual.
- **Integração, filtros, persistência e XSS (cenários 43–52):** integração direta com `js/equipamentos.js` em `equipamento.html?id=...` e `TechTrack.calcularSituacaoOperacional()`, filtros combinados de situação e prioridade, diferenciação entre vazio e sem resultados, persistência após recarregar, preservação de eventos anteriores, tratamento de falha `QuotaExceededError` sem falso sucesso e renderização segura via `textContent`.

---

## 25. Notas técnicas da Etapa 07

### Arquivos criados e atualizados

- **`js/dashboard.js`** (criado) — módulo somente leitura do Dashboard (`index.html`), responsável pelo cálculo dinâmico dos 6 indicadores e renderização do histórico global de atividades recentes.
- **`js/funcoes.js`** (atualizado — refatoração arquitetural) — centralizou `TechTrack.manutencaoEstaAtrasada()` (RN-09), `TechTrack.garantiaProximaDoVencimento()` (RN-10), `TechTrack.dataIsoValida()`, `TechTrack.obterDataAtualIsoLocal()` e `TechTrack.somarDiasDataIsoLocal()`, tornando essas regras acessíveis em todas as páginas sem dependência cruzada.
- **`js/manutencoes.js`** (atualizado) — removida a implementação duplicada de `TechTrack.manutencaoEstaAtrasada()` e `obterDataAtualIsoLocal()`; o módulo continua chamando `TechTrack.manutencaoEstaAtrasada()` normalmente.
- **`index.html`** (atualizado) — adicionado `#feedback-dashboard`, atributo `hidden` inicial em `#lista-eventos` e carregamento de `js/dashboard.js` com `defer` após os três scripts centrais.
- **`css/style.css`** (atualizado) — adicionada a classe `.evento-equipamento` para a linha de vínculo do equipamento nas atividades recentes.

### Indicadores calculados em tempo de execução

Nenhum indicador é persistido no `localStorage`. Todos são derivados a partir de `TechTrack.carregarDados()`:

| Elemento HTML | Regra / Fórmula |
|---|---|
| `#total-equipamentos` | Total de itens em `dados.dados.equipamentos` (ativos, inativos e descartados) |
| `#total-operacionais` | Equipamentos com `TechTrack.calcularSituacaoOperacional(eq, manutencoes) === "operacional"` (RN-08) |
| `#total-em-manutencao` | Equipamentos com `TechTrack.calcularSituacaoOperacional(eq, manutencoes) === "em_manutencao"` (RN-08) |
| `#total-manut-abertas` | Manutenções com `estado === "aberta"` (não inclui `em_andamento`) |
| `#total-manut-atrasadas` | Manutenções com `TechTrack.manutencaoEstaAtrasada(man) === true` (RN-09) |
| `#total-garantias-vencendo` | Equipamentos com `TechTrack.garantiaProximaDoVencimento(eq) === true` (RN-10: `hoje <= dataGarantia <= hoje + 30 dias`) |

### Histórico global e tratamento de erros

- **Ordenação e limite:** `obterEventosRecentesDashboard()` cria uma cópia de `dados.dados.eventos` (sem alterar a ordem do array original), ordena por `criadoEm` do mais recente para o mais antigo com desempate determinístico pelo maior índice original e limita a exibição aos **10** eventos mais recentes via `.slice(0, 10)`.
- **Conteúdo e segurança:** aceita todos os 8 tipos de evento da especificação; exibe descrição, identificação do equipamento com link `equipamento.html?id=...` (via `encodeURIComponent`, somente quando o equipamento existe nos dados atuais) e data/hora formatada por `TechTrack.formatarDataHora()`; renderiza tudo via `createElement` e `textContent` (sem `innerHTML`).
- **Erros de leitura:** em caso de falha em `TechTrack.carregarDados()` (JSON corrompido, estrutura inválida ou `localStorage` indisponível), `#feedback-dashboard` exibe a mensagem de erro sem substituir os marcadores iniciais `—` por zeros falsos e sem alterar os dados salvos. Quando o carregamento é válido e as coleções estão vazias, todos os indicadores exibem `0` sem realizar escritas desnecessárias.

### Testes executados (Node.js) — Etapa 07

- **Etapa 07 (6 blocos cobrindo os 34 cenários + testes unitários da refatoração de `TechTrack.manutencaoEstaAtrasada()`):** `6 passaram, 0 falharam` — indicadores de equipamentos e manutenções, RN-08/RN-09/RN-10 (hoje, +30 dias, +31 dias, vencida, vazia, inválida e virada de mês sem fuso), histórico global (ordenação, limite de 10, desempate, tipos mistos, links seguros, equipamento inexistente, XSS e imutabilidade), estado vazio com zeros sem escrita desnecessária e erros de leitura preservando `—`.
- **Regressão Etapa 04 (`js/cadastros.js`):** `2 passaram, 0 falharam`.
- **Regressão Etapa 05 (`js/equipamentos.js`):** `32 passaram, 0 falharam`.
- **Regressão Etapa 06 (`js/manutencoes.js` após refatoração de atraso):** `24 passaram, 0 falharam` (52 cenários).

---

## 26. Notas técnicas da Etapa 08

### Arquivos criados e atualizados

- **`js/relatorios.js`** (criado) — módulo exclusivo de `relatorios.html`, responsável pela renderização somente leitura dos quatro relatórios gerenciais, exportação do backup JSON completo, validação integral e restauração segura mediante confirmação explícita.
- **`relatorios.html`** (atualizado) — adicionados `#feedback-relatorios`, `#feedback-backup`, resumo de custos (`#resumo-custos`, `#total-custos-valor`, `#total-custos-quantidade`), mensagens reais de estado vazio, organização das áreas de exportação/importação (`.backup-areas`) e carregamento de `js/relatorios.js` com `defer` após `dados.js`, `funcoes.js` e `armazenamento.js`.
- **`css/style.css`** (atualizado) — adicionadas badges de garantia (`.badge-garantia-vencida`, `.badge-garantia-proxima`, `.badge-garantia-vigente`), resumo de custos (`.resumo-custos*`) e grid responsivo `.backup-areas`, preservando todos os breakpoints existentes (1440px, 768px, 400px e 360px).

### Relatórios gerenciais implementados (somente leitura)

Nenhum relatório modifica os dados armazenados nem persiste indicadores derivados:

1. **Relatório de equipamentos (`#relatorio-equipamentos`):** lista todos os equipamentos cadastrados independentemente da situação administrativa, resolvendo `localId` em `dados.dados.locais`, exibindo categoria em português, datas via `TechTrack.formatarData()` e situação operacional calculada dinamicamente via `TechTrack.calcularSituacaoOperacional()` (**RN-08**).
2. **Relatório de manutenções (`#relatorio-manutencoes`):** lista todas as manutenções (`aberta`, `em_andamento`, `concluida` e `cancelada`), resolvendo `equipamentoId` e `tecnicoId`, exibindo `Sem prazo` quando ausente e aplicando **RN-09** via `TechTrack.manutencaoEstaAtrasada()` para exibir `.badge-atrasada` somente em ordens ativas vencidas.
3. **Relatório de custos (`#relatorio-custos`):** filtra manutenções com campo `custo` numérico, finito e `>= 0` (incluindo custo `0`, sem confundir com ausente). Calcula o total somando apenas custos válidos, conta a quantidade de manutenções com custo informado e formata em Real brasileiro (`Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" })`). A coluna **Conclusão** não cria campo novo na entidade: consulta o evento `manutencao_concluida` mais recente pelo `manutencaoId` em `dados.dados.eventos` (formatado com `TechTrack.formatarDataHora()`), usando fallbacks `Concluída`, `Cancelada` ou `Não concluída`. Sem registros de custo, exibe estado vazio e resumo com `R$ 0,00` e `0`.
4. **Relatório de garantias (`#relatorio-garantias`):** lista apenas equipamentos com `dataGarantia` preenchida e válida segundo `TechTrack.dataIsoValida()`. Classifica sem duplicar a **RN-10**:
   - **Vencida:** `dataGarantia < hoje` (`.badge-garantia-vencida`).
   - **Vence em até 30 dias:** `TechTrack.garantiaProximaDoVencimento(equipamento)` — intervalo inclusivo `hoje <= dataGarantia <= hoje + 30 dias` (`.badge-garantia-proxima`).
   - **Vigente:** data válida posterior ao limite de 30 dias (`.badge-garantia-vigente`).

### Exportação e importação de backup JSON

- **Exportação (`exportarBackupJson`):** lê o objeto completo atual via `TechTrack.carregarDados()`, serializa exatamente o envelope `{ versao, atualizadoEm, dados: { equipamentos, manutencoes, locais, tecnicos, eventos } }` com `JSON.stringify(dados, null, 2)`, gera um `Blob` (`application/json;charset=utf-8`), dispara o download como `techtrack-backup.json` e limpa o elemento `<a>` temporário e a URL com `URL.revokeObjectURL()`. Não modifica os dados salvos.
- **Validação completa (`validarBackupCompleto`):** valida sem mutar o objeto importado e sem descartar propriedades adicionais válidas:
  - Envelope raiz não nulo/não array, `versao === TechTrack.VERSAO_DADOS`, `atualizadoEm` válido, `dados` objeto com as 5 coleções como arrays.
  - IDs como string não vazia e únicos em cada coleção.
  - Campos obrigatórios, tipos, enums e datas válidas de `locais`, `tecnicos`, `equipamentos`, `manutencoes` e `eventos`.
  - Unicidade normalizada de `patrimonio` (RN-01) e `numeroSerie` quando preenchido (RN-02).
  - Integridade referencial: `equipamento.localId` em `locais`, `manutencao.equipamentoId` em `equipamentos`, `manutencao.tecnicoId` em `tecnicos` (aceitando técnico inativo e equipamento inativo/descartado em histórico), e eventos nos 8 tipos permitidos com referências válidas e consistência entre `evento.equipamentoId` e `manutencao.equipamentoId`.
  - Regra **RN-05**: rejeita backups com mais de uma manutenção `aberta` ou `em_andamento` para o mesmo equipamento.
- **Restauração, confirmação e recuperação (`importarBackupJson`):** lê o arquivo assincronamente com `await arquivo.text()` (`async/await`), bloqueia execuções concorrentes em duplo clique, valida tudo antes de qualquer alteração, exige confirmação explícita via `window.confirm()` exibindo o resumo das 5 coleções e realiza a substituição integral em uma única chamada a `TechTrack.salvarDados(objetoImportado)`. Em qualquer falha (leitura, JSON inválido, validação, cancelamento ou `QuotaExceededError`), os dados atuais permanecem preservados. Mesmo quando a leitura inicial do `localStorage` falha (armazenamento corrompido), a área de importação permanece habilitada para permitir a recuperação completa do sistema.

### Testes executados (Node.js) — Etapa 08

- **Etapa 08 (22 blocos cobrindo os 75 cenários especificados + round-trip exportação/importação + integridade estática de DOM, scripts e ausência de `innerHTML`):** `22 passaram, 0 falharam`.
- **Regressão Etapas 05, 06 e 07 + colisões globais:** `5 passaram, 0 falharam`.
- *Observação:* o script original de 60 testes da Etapa 04 não está versionado no repositório e não pôde ser reexecutado diretamente.

### Apoio de desenvolvimento — Ferramenta local de demonstração (Etapas 08.2 e 08.2.1)

- **Arquivo:** `dev/seed-demonstracao.js` (isolado do produto; não referenciado por nenhum arquivo HTML e não altera o roadmap oficial).
- **Suporte em `js/armazenamento.js` (Etapa 08.2.1):** adicionado `TechTrack.lerDadosSemInicializar()`, que lê e valida o conteúdo de `techtrack:data:v1` retornando `null` quando a chave não existe, sem nunca chamar `salvarDados()`. `TechTrack.carregarDados()` reutiliza esse método preservando seu comportamento padrão de inicialização para todas as páginas do produto.
- **Finalidade:** popular uma base vazia em ambiente local (`localhost` ou `127.0.0.1`) via console do navegador (`TechTrackDemo.verificar()` e `TechTrackDemo.carregar()`) para testes visuais de Dashboard, listagens, detalhes, relatórios e backup JSON.
- **Proteções:** não grava ao ser carregado; bloqueia hosts não locais antes de qualquer acesso ao armazenamento; `verificar()` não realiza gravações nem inicializa chave ausente; `carregar()` usa `TechTrack.lerDadosSemInicializar()`, aborta preservando dados se qualquer coleção não estiver vazia ou se o armazenamento estiver corrompido, exige `window.confirm()`, não grava nada se cancelado, não oferece reset destrutivo e só persiste o conjunto completo (3 locais, 4 técnicos, 8 equipamentos, 6 manutenções e 14 eventos com datas relativas via `funcoes.js`) após confirmação em uma única chamada a `TechTrack.salvarDados()`.
- **Validação:** o conjunto gerado é aprovado integralmente por `validarBackupCompleto()` (incluindo proteção de mapas da Etapa 08.1) e produz os indicadores esperados (`8` equipamentos, `4` operacionais, `2` em manutenção, `1` aberta, `1` atrasada, `2` garantias vencendo em 30 dias; custos: `5` registros somando `R$ 640,50`).
- **Testes automatizados (Node.js):** `18 passaram, 0 falharam` na suíte dedicada da Etapa 08.2/08.2.1 + `25 passaram, 0 falharam` na Etapa 08/08.1 + `5 passaram, 0 falharam` na regressão das Etapas 05–07.

---

## 27. Notas técnicas da Etapa 09

### Requisito atendido e arquivos criados/atualizados

- **RF-16 implementado:** geração de QR Code individual para cada equipamento na página de detalhes (`equipamento.html`), com visualização em tela, download em PNG e impressão isolada de etiqueta.
- **Biblioteca local incorporada (sem CDN):**
  - `js/vendor/qrcode.min.js` — obtida de `https://github.com/davidshimjs/qrcodejs`, commit fixado `04f46c6a0708418cb7b96fc563eacae0fbf77674`.
  - `js/vendor/LICENSE-qrcodejs.txt` — licença MIT original (Copyright (c) 2012 davidshimjs) preservada integralmente.
- **`equipamento.html`** (atualizado) — adicionada a seção `#secao-qrcode-equipamento` dentro de `#detalhes-equipamento` (com `#etiqueta-equipamento`, `#area-qrcode-equipamento`, `#feedback-qrcode-equipamento`, `#btn-baixar-qrcode` e `#btn-imprimir-etiqueta`) e carregamento de `js/vendor/qrcode.min.js` com `defer` antes de `js/equipamentos.js` (somente nesta página).
- **`js/equipamentos.js`** (atualizado) — adicionadas funções para montagem/serialização do payload JSON, geração do QR Code com `QRCode.CorrectLevel.H`, download em PNG com sanitização de nome de arquivo e impressão isolada com `window.print()` e `afterprint`.
- **`css/style.css`** (atualizado) — adicionadas as seções 15 (estilização responsiva da etiqueta e quiet zone nos breakpoints 1440px, 768px, 400px e 360px) e 16 (`@media print` isolando `#etiqueta-equipamento` em `80mm × 45mm` com QR Code `30mm × 30mm` em folha A4).

### Contrato do payload JSON

O QR Code codifica uma representação compacta em JSON (`JSON.stringify()`), **sem URL**, pois os dados do TechTrack residem no `localStorage` local de cada navegador:

```javascript
{
  aplicacao: "TechTrack",
  tipo: "equipamento",
  versaoPayload: 1,
  equipamentoId: "...",
  patrimonio: "...",
  categoria: "...",
  fabricante: "...",
  modelo: "..."
}
```

- Preserva caracteres UTF-8 (incluindo acentos) e exclui dados desnecessários (número de série, localização, contatos, custos ou histórico).
- É derivado dinamicamente em tempo de execução: **nenhum campo de QR Code é salvo no `localStorage`** e **nenhum evento histórico é criado**.
- A **leitura de QR Code pela câmera** dentro do TechTrack permanece **fora do escopo**.

### Download PNG e impressão de etiqueta

- **Download PNG:** prioriza `canvas.toDataURL("image/png")` da saída real da biblioteca e usa `<img src="data:image/png...">` como fallback; gera nome seguro `techtrack-etiqueta-<PATRIMONIO>.png` removendo acentos e caracteres inválidos.
- **Impressão:** aciona `window.print()` aplicando a classe temporária `imprimindo-etiqueta` no `body` (removida em `afterprint`); `@media print` oculta navegação, cabeçalho, breadcrumbs, demais seções, botões, feedbacks e rodapé, imprimindo exclusivamente `#etiqueta-equipamento` (`80mm × 45mm`, QR `30mm × 30mm`).

### Testes executados (Node.js) — Etapa 09

- **Etapa 09 (9 blocos cobrindo os cenários de integração, download, impressão e segurança autoral):** `9 passaram, 0 falharam`.
- **Regressão Etapas 08.2 e 08.2.1:** `18 passaram, 0 falharam`.
- **Regressão Etapas 08 e 08.1:** `25 passaram, 0 falharam`.
- **Regressão Etapas 05, 06 e 07 + colisões globais:** `5 passaram, 0 falharam`.

---

## 28. Notas técnicas da Etapa 10 (Fechamento e auditoria final)

### Auditoria estrutural, de regras de negócio e segurança

Foram auditadas integralmente todas as **6 páginas HTML** (`index.html`, `equipamentos.html`, `equipamento.html`, `manutencoes.html`, `cadastros.html`, `relatorios.html`), todos os **9 arquivos JavaScript autorais** (`js/dados.js`, `js/funcoes.js`, `js/armazenamento.js`, `js/cadastros.js`, `js/equipamentos.js`, `js/manutencoes.js`, `js/dashboard.js`, `js/relatorios.js`, `dev/seed-demonstracao.js`) e `css/style.css`:

- Zero IDs HTML duplicados, zero `<label for>` órfãos, zero botões sem `type`, zero links ou recursos locais quebrados, zero CDNs ou URLs externas.
- Ordem de carregamento dos scripts com `defer` validada em todas as páginas; `js/vendor/qrcode.min.js` carregado exclusivamente em `equipamento.html`; `dev/seed-demonstracao.js` não referenciado em nenhum HTML.
- Nenhum acesso direto a `localStorage` fora de `js/armazenamento.js`.
- Todas as 10 regras de negócio (RN-01 a RN-10) revisadas e preservadas.

### Correções pontuais realizadas

1. **`js/cadastros.js`:** substituídos os dois usos legados de `corpo.innerHTML = ""` (em `renderizarLocais()` e `renderizarTecnicos()`) por `while (corpo.firstChild) { corpo.removeChild(corpo.firstChild); }`, eliminando qualquer uso de `innerHTML` em todo o código autoral do projeto.
2. **`js/equipamentos.js`:** removida a implementação duplicada de `dataIsoValida()`, delegando diretamente para `TechTrack.dataIsoValida()` centralizada em `js/funcoes.js`.

### Testes automatizados executados (Node.js) vs. testes visuais manuais

- **Sintaxe (`node --check`):** aprovada em todos os 9 arquivos JS autorais e em `js/vendor/qrcode.min.js`.
- **Auditoria estrutural e de segurança:** `0` achados após as correções.
- **Suítes automatizadas:**
  - Etapa 09 (QR Code, download PNG, impressão e segurança): `9 passaram, 0 falharam`.
  - Etapas 08.2 e 08.2.1 (seed de demonstração e leitura sem inicialização): `18 passaram, 0 falharam`.
  - Etapas 08 e 08.1 (relatórios, backup JSON e mapas `Object.create(null)`): `25 passaram, 0 falharam`.
  - Regressão Etapas 05, 06, 07, 10 e colisões globais: `6 passaram, 0 falharam`.
- **Limitações declaradas:**
  - O script original de 60 testes da Etapa 04 não está versionado no repositório e não pôde ser reexecutado diretamente.
  - **Testes visuais em navegador gráfico não foram executados pelo agente.** A conferência visual manual pelo responsável (responsividade em `1440px`, `768px`, `400px` e `360px`, download PNG, pré-visualização de impressão da etiqueta e leitura externa do QR Code) permanece obrigatória antes da apresentação acadêmica (checklist documentada na seção `6.10` de `GUIA_DE_APRESENTACAO.md`).

*Última atualização: Etapa 10 — Testes finais, refinamento e preparação da apresentação.*
