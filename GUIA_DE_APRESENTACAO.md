# Guia de Apresentação — TechTrack

> Este documento foi escrito para **você**, aluno responsável pelo projeto.
> Leia com calma antes da apresentação. Ele explica o que o sistema faz, como foi construído e o que você precisa entender para explicar ao professor.
>
> **Este guia é atualizado a cada etapa de desenvolvimento.**
> As seções marcadas com `🔧 Em construção` serão preenchidas conforme as funcionalidades forem implementadas.

---

## 1. Apresentação do TechTrack

O **TechTrack** é um sistema web de gerenciamento de equipamentos de informática e manutenções de TI. Ele foi desenvolvido como projeto acadêmico para a disciplina de Desenvolvimento Web da UTFPR.

A ideia surgiu de um problema real: empresas pequenas frequentemente controlam computadores, impressoras e outros equipamentos em planilhas ou até mesmo em papel. Isso dificulta saber quais equipamentos estão em manutenção, quando uma garantia vai vencer ou qual foi o custo das manutenções do ano.

O TechTrack resolve isso com uma interface simples, rodando direto no navegador, sem precisar de servidor, banco de dados ou internet.

**Resumo em uma frase:** o TechTrack é um sistema de controle de ativos de TI que funciona completamente no navegador, salvando os dados localmente.

---

## 2. Objetivo e problema resolvido

### O problema

Imagine uma empresa com 50 computadores. Sem um sistema:

- Ninguém sabe quantos estão em manutenção agora.
- Não há como saber se a garantia de um equipamento ainda é válida.
- O histórico de reparos se perde.
- Não é possível saber quanto foi gasto em manutenções.

### A solução

O TechTrack permite:

- Cadastrar todos os equipamentos com seus dados completos.
- Registrar ordens de manutenção e acompanhar seu andamento.
- Ver um painel com indicadores calculados automaticamente.
- Consultar o histórico de cada equipamento.
- Exportar e importar todos os dados como backup.

### Por que funciona sem servidor?

O navegador oferece tudo o que é necessário para este escopo. O `localStorage` guarda os dados entre sessões e o JavaScript cuida de toda a lógica. Isso elimina a necessidade de configurar um servidor e permite que o sistema rode em qualquer computador com um navegador moderno.

---

## 3. Tecnologias utilizadas e justificativas

| Tecnologia       | Para que serve no projeto                        | Por que foi escolhida                                     |
|------------------|--------------------------------------------------|-----------------------------------------------------------|
| **HTML5**        | Estrutura de todas as telas                      | Linguagem base da web, estudada nas aulas                 |
| **CSS3**         | Estilo visual: cores, layout, responsividade     | Flexbox e Grid foram estudados na disciplina              |
| **JavaScript**   | Toda a lógica: validações, cálculos, navegação   | Estudado na disciplina; é o suficiente para este escopo   |
| **localStorage** | Salvar os dados no navegador                     | Estudado na disciplina (Web Storage)                      |
| **JSON**         | Formato dos dados salvos e do arquivo de backup  | Estudado na disciplina                                    |
| **qrcode.js**    | Gerar QR Code para etiquetas (funcionalidade adicional) | Biblioteca pequena, sem dependências, incluída localmente |

### O que foi deliberadamente evitado e por quê

**React, Vue e Angular** são frameworks de interface criados para aplicações com muito estado dinâmico e equipes grandes. Para um sistema com páginas HTML diretas e operações simples de cadastro, JavaScript puro resolve com menos complexidade.

**Bootstrap e Tailwind** são frameworks CSS que geram o estilo automaticamente. O problema é que, ao usá-los, o código CSS real fica escondido — você não consegue explicar por que algo está posicionado de determinada forma. Para uma disciplina que ensina CSS, faz mais sentido escrever o estilo diretamente.

**CDNs e APIs externas** exigem conexão com internet. O projeto deve funcionar offline, então todas as dependências precisam estar incluídas localmente.

---

## 4. Organização dos arquivos

A estrutura do projeto foi pensada para ser simples e direta:

```
TechTrack/
│
├── index.html              # Dashboard (página inicial)
├── equipamentos.html       # Inventário e cadastro de equipamentos
├── equipamento.html        # Detalhes de um equipamento específico
├── manutencoes.html        # Gerenciamento de manutenções
├── cadastros.html          # Locais e técnicos (duas seções na mesma página)
├── relatorios.html         # Relatórios e backup
│
├── css/
│   └── style.css           # Todos os estilos: layout, componentes e responsividade
│
├── js/
│   ├── armazenamento.js    # Lê e salva dados no localStorage
│   ├── dados.js            # Define a estrutura inicial e inicializa os dados
│   ├── funcoes.js          # Funções auxiliares: formatar data, gerar ID, validar campos
│   ├── equipamentos.js     # Lógica de equipamentos: CRUD, validações e histórico
│   ├── manutencoes.js      # Lógica de manutenções: CRUD, validações e histórico
│   ├── cadastros.js        # Lógica de locais e técnicos
│   ├── dashboard.js        # Calcula e exibe os indicadores do painel
│   └── relatorios.js       # Gera relatórios e cuida do backup
│
├── assets/
│   └── imagens/            # Imagens e ícones do projeto
│
├── .gitignore
├── README.md
├── PROJECT_SPEC.md
└── GUIA_DE_APRESENTACAO.md
```

### Por que separar em arquivos?

Se toda a lógica ficasse em um único arquivo, ele teria centenas de linhas misturando equipamentos, manutenções, relatórios e tudo mais. Separar por responsabilidade faz com que, por exemplo, tudo relacionado a manutenções fique em `manutencoes.js`. Fica mais fácil encontrar o que precisa mudar, mais fácil de explicar e mais fácil de testar.

### Formulários embutidos nas páginas

Os formulários de cadastro e edição ficam dentro das próprias páginas de listagem — eles aparecem quando o usuário clica em "Novo" ou "Editar" e somem após salvar. Isso evita criar uma página HTML separada para cada formulário e simplifica a navegação.

---

## 5. Conteúdos das aulas aplicados

Esta seção mostra como cada conteúdo estudado na disciplina aparece no projeto.

| Conteúdo da aula                          | Onde aparece no TechTrack                                               |
|-------------------------------------------|-------------------------------------------------------------------------|
| Arquitetura da Web                        | Projeto funciona como site estático multipágina, sem servidor           |
| HTML e elementos textuais                 | Títulos, parágrafos e textos em todas as páginas                        |
| Listas, tabelas e formulários             | Tabelas de equipamentos, formulários de cadastro, listas do histórico   |
| Introdução ao CSS                         | Estilos base, cores, fontes e reset em `style.css`                      |
| Box Model, Display e Visibility           | Espaçamento de cards, visibilidade de formulários e mensagens           |
| Flexbox e Grid                            | Layout com menu lateral e área de conteúdo; grade de cards no dashboard |
| Posicionamento, Media Queries e Viewport  | Adaptação do layout para celulares, tablets e desktops                  |
| Introdução ao JavaScript, BOM e funções   | Funções utilitárias, `window.location` para navegar entre páginas       |
| DOM                                       | Renderização dinâmica de tabelas, formulários e indicadores             |
| Intervalos e eventos                      | `addEventListener` para cliques, envio de formulários e digitação       |
| JSON e orientação a objetos               | Estrutura de dados, `JSON.stringify` e `JSON.parse`                     |
| Web Storage, Promises, async e await      | `localStorage` para persistência; `async/await` na leitura de arquivos  |

> Ao mostrar cada funcionalidade durante a apresentação, mencione qual conteúdo da aula ela demonstra. Isso mostra que você compreendeu a aplicação prática do que foi estudado.

---

## 6. Explicação das funcionalidades

### 6.1 Estrutura HTML e navegação ✅ Etapa 01

#### O que é HTML semântico?

HTML semântico significa usar o elemento certo para cada finalidade. O HTML tem elementos que descrevem o significado do conteúdo, não apenas a aparência. Isso ajuda o navegador, leitores de tela e outros desenvolvedores a entenderem para que serve cada parte da página.

Comparação:

```html
<!-- Sem semântica: só diz que é um bloco -->
<div class="cabecalho">...</div>

<!-- Com semântica: diz exatamente que é um cabeçalho -->
<header>...</header>
```

#### Os elementos semânticos do TechTrack

Todas as páginas do projeto compartilham a mesma estrutura básica:

```html
<nav>      <!-- Navegação lateral: links para as páginas do sistema -->
<header>   <!-- Cabeçalho da página: título e descrição da seção -->
<main>     <!-- Conteúdo principal: tabelas, formulários, indicadores -->
<section>  <!-- Seção dentro do main: agrupa conteúdo relacionado -->
<footer>   <!-- Rodapé: informação institucional do projeto -->
```

**Por que não usar `<div>` para tudo?**
`<div>` é genérico — não diz nada sobre o conteúdo. `<nav>` diz que é uma área de navegação. `<main>` diz que é o conteúdo principal. Usar o elemento certo é uma boa prática que torna o código mais legível e mais acessível.

#### Como a navegação foi implementada

A navegação é um elemento `<nav>` com uma lista `<ul>` de links. Em vez de repetir código diferente em cada página, todas as páginas compartilham exatamente a mesma estrutura de navegação. O link da página atual recebe o atributo `aria-current="page"`, que indica para leitores de tela que aquele item corresponde à página em que o usuário está.

Trecho real do `index.html`:

```html
<nav id="nav-principal" aria-label="Navegação principal">
  <ul class="nav-lista">
    <li class="nav-item">
      <a href="index.html" class="nav-link" aria-current="page">
        Dashboard
      </a>
    </li>
    <li class="nav-item">
      <a href="equipamentos.html" class="nav-link">
        Equipamentos
      </a>
    </li>
    <!-- ... demais links ... -->
  </ul>
</nav>
```

**O que é `aria-current="page"`?**
É um atributo de acessibilidade. `aria` significa *Accessible Rich Internet Applications*. O valor `"page"` indica que aquele link aponta para a página atual. O CSS usará isso na próxima etapa para destacar visualmente o item ativo.

#### Como funcionam os links entre páginas

O TechTrack usa múltiplas páginas HTML. Navegar entre elas é simples: cada link `<a href="...">` aponta para o arquivo HTML correspondente. Os caminhos são relativos — não precisam de servidor nem de endereço absoluto.

```html
<!-- Da index.html para a página de equipamentos -->
<a href="equipamentos.html">Equipamentos</a>

<!-- Da equipamentos.html de volta para a index -->
<a href="index.html">Dashboard</a>
```

Quando o usuário clica em um link, o navegador carrega o arquivo HTML correspondente do mesmo diretório.

#### Tabelas HTML

As páginas de listagem (equipamentos, manutenções, locais, técnicos) usam tabelas para exibir os dados. Uma tabela HTML bem estruturada tem:

- `<table>`: o elemento raiz da tabela
- `<thead>`: agrupa a linha de cabeçalho
- `<tbody>`: agrupa as linhas de dados
- `<tr>`: uma linha da tabela
- `<th scope="col">`: célula de cabeçalho de coluna
- `<td>`: célula de dado

Trecho real do `equipamentos.html`:

```html
<table id="tabela-equipamentos">
  <thead>
    <tr>
      <th scope="col">Patrimônio</th>
      <th scope="col">Equipamento</th>
      <th scope="col">Categoria</th>
      <th scope="col">Localização</th>
      <th scope="col">Situação</th>
      <th scope="col">Ações</th>
    </tr>
  </thead>
  <tbody id="corpo-tabela-equipamentos">
    <!-- Linhas inseridas pelo JavaScript -->
  </tbody>
</table>
```

**Por que `scope="col"`?** Indica que aquele `<th>` é o cabeçalho de uma coluna. Isso ajuda leitores de tela a relacionar cada célula de dado com seu cabeçalho correto.

#### Por que usar múltiplas páginas?

O TechTrack é uma MPA — *Multi-Page Application*. Cada funcionalidade tem sua própria página HTML. Isso é mais próximo do modelo que foi estudado na disciplina: cada arquivo HTML é uma página completa, com seu próprio cabeçalho, conteúdo e rodapé. O navegador carrega uma nova página a cada navegação.

A alternativa seria uma SPA (*Single-Page Application*), onde há apenas um HTML e o JavaScript troca o conteúdo sem recarregar. Isso exigiria mais JavaScript e seria mais difícil de explicar para a disciplina.

#### Conteúdo das aulas relacionado (aulas 2 e 3)

| Conceito da aula                   | Onde aparece no TechTrack                            |
|------------------------------------|------------------------------------------------------|
| Elementos textuais (h1–h3, p)      | Títulos das páginas, descrições das seções           |
| Elementos estruturais (header, nav, main, footer) | Estrutura de todas as 6 páginas       |
| Listas (ul, li)                    | Navegação, indicadores do dashboard, histórico       |
| Tabelas (table, thead, tbody, th)  | Equipamentos, manutenções, locais, técnicos          |
| Formulários (input, select, label) | Campos de busca e filtros (preparados, ainda inativos)|
| Atributos de acessibilidade        | `aria-label`, `aria-current`, `aria-labelledby`      |

---

### 6.2 Identidade visual e CSS ✅ Etapa 02

#### O que é CSS?

CSS significa *Cascading Style Sheets* — Folhas de Estilo em Cascata. É a linguagem que define a aparência do HTML: cores, tamanhos, espaçamentos, posições e comportamento visual.

Enquanto o HTML define **o que** existe na página, o CSS define **como** isso aparece.

Exemplo direto do projeto:

```css
/* Define a cor de fundo da página e a fonte */
body {
  font-family: Arial, Helvetica, sans-serif;
  background-color: var(--cor-fundo);
  color: var(--cor-texto);
}
```

#### Variáveis CSS (`:root`)

Para não repetir as mesmas cores e tamanhos em vários lugares, o TechTrack usa variáveis CSS. Elas são definidas uma vez em `:root` e usadas em todo o arquivo com `var(--nome)`.

```css
:root {
  --cor-azul:       #2563EB;
  --cor-fundo:      #F1F5F9;
  --cor-superficie: #FFFFFF;
  --espaco-md:      1rem;    /* 16px */
}

/* Uso: */
.nav-link[aria-current="page"] {
  background-color: var(--cor-azul);
  color: #FFFFFF;
}
```

**Por que usar variáveis?** Se precisar mudar a cor azul do sistema, basta alterar em um lugar — `:root` — e a mudança se aplica em todo o CSS automaticamente.

#### Box Model

Todo elemento HTML é uma caixa com quatro camadas:

```
+---------------------------+
|        margin             |  ← espaço externo (fora da borda)
|  +---------------------+  |
|  |      border         |  |  ← borda
|  |  +---------------+  |  |
|  |  |    padding    |  |  |  ← espaço interno (entre borda e conteúdo)
|  |  |  +---------+  |  |  |
|  |  |  | conteúdo|  |  |  |
|  |  |  +---------+  |  |  |
|  |  +---------------+  |  |
|  +---------------------+  |
+---------------------------+
```

No TechTrack, `box-sizing: border-box` faz com que o `padding` e a `border` sejam incluídos dentro da largura declarada — sem isso, adicionar padding aumentaria o tamanho do elemento além do esperado.

#### Flexbox — como foi usado

Flexbox organiza elementos em uma linha ou coluna, distribuindo o espaço entre eles. O TechTrack usa Flexbox em três lugares principais:

**1. Layout geral da página (nav + conteúdo lado a lado):**

```css
body {
  display: flex;        /* Ativa o Flexbox */
  min-height: 100vh;    /* Ocupa toda a altura da tela */
}

.pagina-wrapper {
  flex: 1;   /* Ocupa todo o espaço restante após a nav */
}
```

**2. Navegação lateral (itens empilhados em coluna):**

```css
#nav-principal {
  display: flex;
  flex-direction: column;  /* Logo em cima, links embaixo */
  width: 240px;
  position: sticky;        /* Fica fixo ao rolar a página */
  height: 100vh;
}
```

**3. Barra de ações (pesquisa + filtros + botão em linha):**

```css
#barra-acoes {
  display: flex;
  flex-wrap: wrap;       /* Quebra linha se não couber */
  align-items: flex-end; /* Alinha tudo pela base */
  gap: var(--espaco-md);
}
```

#### Grid — como foi usado

CSS Grid organiza elementos em grades bidimensionais (linhas e colunas). O TechTrack usa Grid nos cards de indicadores e nos dados de detalhes do equipamento.

**Cards de indicadores do dashboard:**

```css
.lista-indicadores {
  display: grid;
  /* Cria colunas automáticas: cada uma com no mínimo 160px,
     e o restante do espaço é dividido igualmente */
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: var(--espaco-md);
}
```

**Dados de detalhes do equipamento (rótulo + valor):**

```css
.lista-dados {
  display: grid;
  grid-template-columns: 1fr 2fr;  /* Rótulo ocupa 1 parte, valor ocupa 2 */
  gap: var(--espaco-sm) var(--espaco-md);
}
```

#### Media Queries — como funcionam

Media Queries permitem aplicar estilos diferentes dependendo do tamanho da tela. O TechTrack tem três breakpoints:

```css
/* Tablet: tela até 1023px */
@media (max-width: 1023px) {
  :root {
    --nav-largura: 200px; /* Nav um pouco mais estreita */
  }
  #conteudo-principal {
    padding: var(--espaco-md) var(--espaco-lg); /* Menos espaço lateral */
  }
}

/* Celular: tela até 767px */
@media (max-width: 767px) {
  body {
    flex-direction: column; /* Nav vai para cima, conteúdo fica abaixo */
  }
  #nav-principal {
    width: 100%;
    height: auto;
    position: static; /* Sai do sticky */
  }
  .nav-lista {
    display: flex;    /* Links viram linha horizontal */
    flex-wrap: wrap;
  }
}
```

**Como o layout se adapta ao celular:** a nav lateral (que fica à esquerda no desktop) vira uma barra horizontal no topo. Os cards de indicadores, que ficam em 3 colunas no desktop, passam para 2 colunas. As listas de dados passam de 2 para 1 coluna.

#### Como as classes CSS são aplicadas ao HTML

No HTML, cada elemento recebe um `class` ou `id`. No CSS, escrevemos regras que selecionam esses elementos.

```html
<!-- HTML: elemento com classe "card-indicador" -->
<li class="card-indicador">
  <span class="indicador-valor">—</span>
  <span class="indicador-label">Total cadastrado</span>
</li>
```

```css
/* CSS: regra que estiliza qualquer elemento com essa classe */
.card-indicador {
  background-color: var(--cor-azul-suave);
  border: 1px solid var(--cor-borda);
  border-radius: 6px;         /* Cantos arredondados */
  padding: 1rem 1.5rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}
```

#### Agrupamento dos filtros com `.campo-filtro`

Para que label e select de cada filtro se comportem como uma unidade, o HTML de `equipamentos.html` usa uma `<div class="campo-filtro">` em volta de cada par:

```html
<div class="acoes-filtros">
  <div class="campo-filtro">
    <label for="filtro-categoria">Categoria</label>
    <select id="filtro-categoria" disabled>...</select>
  </div>
  <div class="campo-filtro">
    <label for="filtro-situacao">Situação</label>
    <select id="filtro-situacao" disabled>...</select>
  </div>
  <div class="campo-filtro">
    <label for="filtro-local">Localização</label>
    <select id="filtro-local" disabled>...</select>
  </div>
</div>
```

```css
/* Três filtros em colunas iguais no desktop */
.acoes-filtros {
  display: grid;
  grid-template-columns: repeat(3, minmax(130px, 1fr));
}

/* Cada .campo-filtro empilha label e select em coluna */
.campo-filtro {
  display: flex;
  flex-direction: column;
  gap: var(--espaco-xs);
}
```

#### `auto-fit` nos cards do dashboard

```css
/* auto-fit colapsa colunas vazias, mantendo os cards agrupados à esquerda */
.lista-indicadores {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 220px));
  gap: var(--espaco-md);
}
```

**Diferença entre `auto-fill` e `auto-fit`:** `auto-fill` cria colunas vazias mesmo sem conteúdo, esticando os cards. `auto-fit` colapsa as colunas extras, deixando os cards com tamanho máximo de 220px e agrupados à esquerda.

| Conceito da aula | Onde aparece no TechTrack |
|---|---|
| Introdução ao CSS — seletores, propriedades | Todas as 971 linhas do `style.css` |
| Box Model — margin, padding, border | Reset com `box-sizing`, espaçamentos com `--espaco-*` |
| Display — block, flex, grid | Layout da página, cards, barra de ações |
| Flexbox | Nav lateral, layout body, barra de ações |
| Grid | Cards de indicadores, lista de dados |
| Pseudo-classes — :hover, :focus, :disabled | Links, botões, campos de formulário |
| Variáveis CSS | Paleta centralizada em `:root` |
| Media Queries e Viewport | Breakpoints de 1023px, 767px e 400px |

### 6.3 Modelagem de dados e localStorage ✅ Etapa 03

#### O que são objetos JavaScript?

Um objeto JavaScript é uma coleção de propriedades. Cada propriedade tem um nome e um valor. O valor pode ser um texto, um número, um booleano, outro objeto ou até uma função.

No TechTrack, cada equipamento é representado como um objeto:

```javascript
// Um equipamento é um objeto com vários campos
var equipamento = {
    id: "m2bexkr4g05k9p",
    patrimonio: "TT-0001",
    categoria: "notebook",
    fabricante: "Dell",
    modelo: "Latitude 5420",
    numeroSerie: "ABC123",
    dataAquisicao: "2025-02-10",
    dataGarantia: "2027-02-10",
    localId: "m2bexkr4g09z1x",
    situacaoAdministrativa: "ativo",
    criadoEm: "2026-11-23T18:30:00.000Z",
    atualizadoEm: "2026-11-23T18:30:00.000Z"
};

// Acessar um campo:
console.log(equipamento.patrimonio);   // "TT-0001"
console.log(equipamento.categoria);   // "notebook"
```

#### O que são arrays?

Um array é uma lista ordenada de valores. No TechTrack, cada coleção de registros é um array de objetos.

```javascript
// Um array vazio — ainda sem equipamentos cadastrados
var equipamentos = [];

// Um array com dois equipamentos
var equipamentos = [
    { id: "abc", patrimonio: "TT-0001", ... },
    { id: "def", patrimonio: "TT-0002", ... }
];

// Acessar pelo índice (começa em zero):
console.log(equipamentos[0].patrimonio);  // "TT-0001"
console.log(equipamentos.length);         // 2
```

#### Como as cinco entidades foram estruturadas

O sistema trabalha com cinco tipos de registro, cada um com seus próprios campos:

| Entidade | Campos obrigatórios principais |
|---|---|
| Equipamento | id, patrimonio, categoria, fabricante, modelo, dataAquisicao, localId, situacaoAdministrativa |
| Manutenção | id, equipamentoId, tecnicoId, tipo, prioridade, descricao, estado |
| Local | id, nome |
| Técnico | id, nome, ativo |
| Evento histórico | id, tipo, descricao |

Todos os registros têm um campo `id` que os identifica de forma única, e todos têm `criadoEm` com o momento em que foram criados.

#### Como os identificadores relacionam os registros

Os registros se relacionam por referência de id — um equipamento guarda o `localId` do local onde está instalado, e uma manutenção guarda o `equipamentoId` e o `tecnicoId` associados.

```javascript
// Local cadastrado:
var local = { id: "loc01", nome: "Sala de Servidores" };

// Equipamento que aponta para esse local:
var equipamento = { id: "eq01", patrimonio: "TT-0001", localId: "loc01", ... };

// Para exibir o nome do local do equipamento, o código buscará
// o local cujo id seja igual ao localId do equipamento.
```

Essa abordagem é chamada de relacionamento por referência e é equivalente a uma chave estrangeira em banco de dados.

---

#### O que é JSON?

JSON significa *JavaScript Object Notation* — é um formato de texto para representar objetos e arrays JavaScript. JSON é amplamente usado para trocar dados entre sistemas e para armazená-los em arquivos de texto.

**Para que serve `JSON.stringify`?**

Converte um objeto JavaScript em uma string de texto no formato JSON. É usado para salvar os dados no localStorage, que só aceita texto.

```javascript
var equipamento = { id: "abc", patrimonio: "TT-0001", categoria: "notebook" };

// Converte o objeto para texto JSON
var texto = JSON.stringify(equipamento);

console.log(texto);
// '{"id":"abc","patrimonio":"TT-0001","categoria":"notebook"}'
// ^ tudo virou uma string — pode ser armazenada no localStorage
```

**Para que serve `JSON.parse`?**

Faz o caminho inverso: converte uma string de texto no formato JSON de volta para um objeto JavaScript. É usado ao recuperar os dados do localStorage.

```javascript
var texto = '{"id":"abc","patrimonio":"TT-0001","categoria":"notebook"}';

// Converte o texto de volta para objeto
var equipamento = JSON.parse(texto);

console.log(equipamento.patrimonio);  // "TT-0001"
console.log(equipamento.categoria);  // "notebook"
```

**Por que o localStorage precisa de strings?**

O localStorage é um mecanismo de armazenamento de texto — ele só consegue guardar e devolver strings. Um objeto JavaScript não pode ser guardado diretamente porque não é texto. `JSON.stringify` resolve isso: transforma o objeto em uma representação textual padronizada, e `JSON.parse` desfaz essa transformação ao recuperar os dados.

---

#### O que é o localStorage?

O `localStorage` é uma API do navegador que permite guardar pares de chave e valor como texto. Diferente das variáveis JavaScript normais, os dados no `localStorage` continuam existindo mesmo depois de fechar a aba ou o navegador — até que sejam apagados explicitamente.

**Diferença entre variáveis e armazenamento persistente:**

```javascript
// Variável comum: existe apenas enquanto a página está aberta
var nome = "Carlos";
// Fechar o navegador → "Carlos" desaparece

// localStorage: persiste entre sessões
localStorage.setItem("nome", "Carlos");
// Fechar o navegador → abrir de novo → "Carlos" ainda está lá
var nome = localStorage.getItem("nome");  // "Carlos"
```

**Como funcionam `getItem` e `setItem`:**

```javascript
// Salvar um valor — setItem(chave, valor)
localStorage.setItem("techtrack:data:v1", textoJson);

// Recuperar um valor — getItem(chave)
var texto = localStorage.getItem("techtrack:data:v1");
// Se a chave não existir, getItem retorna null

// Remover — removeItem(chave)
localStorage.removeItem("techtrack:data:v1");
```

**Como os dados permanecem após atualizar ou fechar a página:**

O `localStorage` é gerenciado pelo navegador e armazenado no disco do computador, não na memória da aba. Por isso, recarregar a página ou fechar o navegador não apaga os dados. Eles só são removidos se o código chamar `removeItem` / `clear`, se o usuário limpar os dados do navegador, ou se a origem (domínio) for diferente.

---

#### Para que serve cada arquivo JavaScript?

O código JavaScript do TechTrack é dividido em três arquivos, cada um com uma responsabilidade clara:

| Arquivo | Responsabilidade |
|---|---|
| `dados.js` | Define a estrutura dos dados, cria o objeto global TechTrack, valida a estrutura recuperada do storage |
| `funcoes.js` | Funções auxiliares simples: gerar identificador único, obter data/hora atual |
| `armazenamento.js` | Lê e grava no localStorage, converte entre objeto e JSON, trata erros de leitura e gravação |

#### Como funciona o objeto compartilhado TechTrack

Como os três arquivos são carregados separadamente pelo navegador, eles precisam de um ponto de encontro para compartilhar funções. Esse ponto é o objeto `window.TechTrack`.

`window` é o objeto global do navegador — tudo que for colocado nele está acessível em qualquer parte do código JavaScript da página.

```javascript
// Em dados.js (carregado primeiro):
window.TechTrack = window.TechTrack || {};
// Se TechTrack já existir, mantém. Se não, cria um objeto vazio.

TechTrack.CHAVE_ARMAZENAMENTO = "techtrack:data:v1";
TechTrack.validarEstrutura = function (obj) { ... };

// Em funcoes.js (carregado segundo):
window.TechTrack = window.TechTrack || {};
// TechTrack já existe — apenas adiciona as funções deste arquivo

TechTrack.gerarId = function () { ... };

// Em armazenamento.js (carregado terceiro):
// TechTrack.validarEstrutura e TechTrack.gerarId já estão disponíveis
TechTrack.carregarDados = function () {
    // pode chamar TechTrack.validarEstrutura() porque dados.js já foi carregado
    var resultado = TechTrack.validarEstrutura(objeto);
};
```

A linha `window.TechTrack = window.TechTrack || {}` em cada arquivo é uma proteção: se por algum motivo a ordem de carregamento for alterada, o objeto não será recriado do zero — o que já estava nele será preservado.

#### Como os scripts são carregados com `defer`

O atributo `defer` no `<script>` instrui o navegador a baixar o arquivo sem pausar a renderização do HTML, executando-o somente depois que o HTML inteiro for analisado.

```html
<!-- Sem defer: o navegador para de renderizar o HTML para executar o script -->
<script src="js/dados.js"></script>

<!-- Com defer: o HTML é renderizado normalmente; o script executa por último -->
<script src="js/dados.js" defer></script>
```

Com `defer`, todos os scripts são executados na ordem em que aparecem no HTML, após o documento estar pronto. Por isso a ordem das tags `<script>` importa:

```html
<script src="js/dados.js" defer></script>        <!-- 1º: cria TechTrack -->
<script src="js/funcoes.js" defer></script>      <!-- 2º: adiciona gerarId, obterDataHoraAtual -->
<script src="js/armazenamento.js" defer></script> <!-- 3º: adiciona carregarDados, salvarDados -->
```

Se `armazenamento.js` fosse carregado antes de `dados.js`, a chamada a `TechTrack.validarEstrutura()` dentro de `armazenamento.js` falharia porque a função ainda não teria sido definida.

---

#### Por que não usamos async/await nas operações do localStorage?

O `localStorage` é **síncrono**: `getItem` e `setItem` executam imediatamente e retornam o resultado na mesma linha de código, sem esperar por nenhuma operação de rede ou disco. Não há nada a aguardar — a operação termina antes da próxima linha começar.

```javascript
// Síncrono — retorna imediatamente, sem await
var texto = localStorage.getItem("techtrack:data:v1");
console.log(texto); // já tem o valor aqui

// async/await seria necessário aqui:
var resposta = await fetch("https://api.exemplo.com/dados");
// ^ precisa aguardar a resposta da rede, que pode demorar
```

`async/await` será usado futuramente quando o TechTrack implementar a leitura de arquivos para o backup — porque ler um arquivo do disco do usuário é uma operação genuinamente assíncrona.

---

#### Demonstração pelo console do navegador

Abra qualquer página do TechTrack no navegador (via Live Server), pressione **F12** para abrir as ferramentas do desenvolvedor e clique na aba **Console**. Cole os comandos abaixo um a um para verificar o funcionamento:

**1. Verificar se o TechTrack foi carregado:**
```javascript
// Deve exibir o objeto com todas as funções
console.log(window.TechTrack);
```

**2. Inicializar ou recuperar os dados:**
```javascript
var dados = TechTrack.carregarDados();
console.log(dados);
// Exibe o objeto com versao, atualizadoEm e os cinco arrays
```

**3. Inspecionar a chave no localStorage:**
```javascript
// Exibe o texto JSON bruto armazenado
console.log(localStorage.getItem("techtrack:data:v1"));
```

**4. Converter o JSON de volta para objeto:**
```javascript
var texto = localStorage.getItem("techtrack:data:v1");
var objeto = JSON.parse(texto);
console.log(objeto.dados.equipamentos); // []
```

**5. Salvar os dados e verificar a atualização do timestamp:**
```javascript
var dados = TechTrack.carregarDados();
console.log("Antes:", dados.atualizadoEm);

TechTrack.salvarDados(dados);
console.log("Depois:", dados.atualizadoEm);
// O segundo timestamp é mais recente que o primeiro
```

**6. Gerar identificadores e verificar unicidade:**
```javascript
var id1 = TechTrack.gerarId();
var id2 = TechTrack.gerarId();
console.log(id1, id2);
console.log("São diferentes?", id1 !== id2); // true
```

**7. Testar a rejeição de estrutura inválida:**
```javascript
try {
    TechTrack.salvarDados({ versao: 1 }); // falta dados e atualizadoEm
} catch (erro) {
    console.log("Erro capturado:", erro.tipo);
    console.log("Mensagem:", erro.mensagem);
}
```

**8. Verificar os dados na aba Application:**

Na mesma janela do DevTools, clique em **Application** (ou **Armazenamento**) → **Local Storage** → origem da página. Você verá a chave `techtrack:data:v1` e seu valor JSON completo.

#### Por que leitura e escrita são verificadas separadamente?

Imagine um caderno quase cheio. Você ainda consegue **ler** o que está escrito nele — mas não consegue **escrever** mais nada porque as páginas acabaram.

O localStorage funciona da mesma forma. Quando ele está cheio:

- `getItem` continua funcionando — os dados existentes ainda podem ser lidos.
- `setItem` lança um erro chamado `QuotaExceededError` — não é possível gravar mais nada.

Na versão anterior do código, `carregarDados()` testava a disponibilidade tentando escrever uma chave temporária antes de ler. Se o storage estivesse cheio, essa escrita falhava e impedia a leitura — mesmo que os dados ainda estivessem lá.

A versão corrigida separa as responsabilidades:

```javascript
// carregarDados() — testa APENAS se localStorage existe, sem escrever nada
var storage = null;
try {
    storage = window.localStorage;   // acessar a propriedade já é suficiente
    if (!storage) {
        throw new TypeError("window.localStorage não existe.");
    }
} catch (erroAcesso) {
    // SecurityError: iframe restrito ou contexto sem permissão
    throw { tipo: "localStorage_indisponivel", ... };
}

// A leitura acontece separadamente, sem nenhuma escrita antes
try {
    conteudoTexto = storage.getItem(TechTrack.CHAVE_ARMAZENAMENTO);
} catch (erroLeitura) {
    throw { tipo: "erro_leitura", ... };
}
```

```javascript
// salvarDados() — tenta escrever e trata o erro diretamente
try {
    storage.setItem(TechTrack.CHAVE_ARMAZENAMENTO, textoJson);
} catch (erroGravacao) {
    // Identifica limite excedido pelo nome ou código do erro,
    // não pela mensagem textual (que varia entre navegadores)
    var ehLimiteExcedido = (
        erroGravacao.name === "QuotaExceededError" ||
        erroGravacao.name === "NS_ERROR_DOM_QUOTA_REACHED" ||
        erroGravacao.code === 22
    );

    if (ehLimiteExcedido) {
        throw { tipo: "limite_armazenamento", ... };
    }
    throw { tipo: "erro_gravacao", ... };
}
```

**Por que verificar `name` e `code` em vez da mensagem do erro?**

A mensagem de texto de um erro (`erroGravacao.message`) varia entre navegadores — Chrome, Firefox e Safari escrevem textos diferentes. O `name` e o `code` seguem padrões definidos pela especificação W3C, o que torna a verificação confiável independentemente do navegador. `code === 22` cobre navegadores mais antigos que usam o código numérico antes de o nome ter sido padronizado.

**O que acontece quando o storage está cheio e há dados salvos?**

| Operação | Resultado |
|---|---|
| `carregarDados()` | Funciona — lê e retorna os dados existentes normalmente |
| `salvarDados()` | Falha — lança `{ tipo: "limite_armazenamento", ... }` |
| Dados existentes | Preservados — nenhum dado é apagado automaticamente |

| Conceito da aula | Onde aparece na Etapa 03 |
|---|---|
| Objetos JavaScript (aula 7) | Estrutura de equipamento, manutenção, local, técnico e evento |
| Arrays (aula 7) | Cinco coleções dentro de `dados` |
| Funções (aula 7) | `gerarId`, `obterDataHoraAtual`, `validarEstrutura`, `carregarDados`, `salvarDados` |
| JSON (aula 9.1) | `JSON.stringify` ao salvar, `JSON.parse` ao carregar |
| Web Storage (aula 9.2) | `localStorage.getItem` e `localStorage.setItem` |
| `defer` (aula 7) | Ordem de carregamento dos três scripts em todas as páginas |

---

### 6.4 Locais e Técnicos ✅ Etapa 04

#### O que é CRUD?

CRUD é a sigla em inglês para as quatro operações fundamentais sobre dados:

| Letra | Operação | O que faz |
|---|---|---|
| C | Create (Criar) | Cadastrar um novo registro |
| R | Read (Ler) | Exibir os registros existentes |
| U | Update (Atualizar) | Editar os dados de um registro |
| D | Delete (Excluir) | Remover um registro |

No TechTrack, a Etapa 04 implementa o CRUD completo de locais e técnicos. Toda operação lê os dados do localStorage, modifica o array correspondente e salva de volta.

---

#### Como os formulários HTML funcionam

O HTML permite criar formulários com o elemento `<form>`. Cada campo recebe um `<input>` ou `<textarea>` com um `id` único, e um `<label>` associado com o atributo `for`.

```html
<!-- Formulário de local em cadastros.html -->
<form id="form-local" novalidate>

  <!-- Campo oculto: guarda o ID durante edição (vazio no cadastro) -->
  <input type="hidden" id="local-id" value="">

  <div class="grupo-campo">
    <label for="local-nome">Nome</label>
    <input type="text" id="local-nome" required aria-required="true">
    <span class="campo-erro" id="local-nome-erro" aria-live="polite"></span>
  </div>

  <div class="grupo-campo">
    <label for="local-descricao">Descrição</label>
    <textarea id="local-descricao" rows="3"></textarea>
  </div>

  <div class="form-acoes">
    <button type="submit" id="btn-salvar-local">Salvar</button>
    <button type="button" id="btn-cancelar-local" class="btn-secundario">Cancelar</button>
  </div>
</form>
```

**Por que `novalidate`?** Por padrão, o navegador tenta validar os campos antes de enviar o formulário. Com `novalidate`, desativamos essa validação nativa e fazemos a validação manualmente no JavaScript — assim controlamos exatamente qual mensagem exibir e onde.

**Por que `type="hidden"` no campo id?** Durante a edição, precisamos saber qual registro está sendo modificado. O campo oculto guarda esse ID no próprio formulário. Se o campo estiver vazio, é um novo cadastro; se tiver valor, é uma edição.

---

#### Como o evento submit é tratado com preventDefault()

Quando o usuário clica em "Salvar" dentro de um `<form>`, o navegador normalmente envia os dados para um servidor e recarrega a página. No TechTrack, não há servidor — tudo acontece no JavaScript. Por isso usamos `addEventListener("submit", ...)` com `preventDefault()`.

```javascript
// Em cadastros.js, registrado no DOMContentLoaded:
document.getElementById("form-local").addEventListener("submit", salvarLocal);

// A função salvarLocal recebe o evento como parâmetro:
function salvarLocal(evento) {
    // Impede o envio tradicional (que recarregaria a página)
    evento.preventDefault();

    // A partir daqui, o JavaScript controla tudo
    var nome = document.getElementById("local-nome").value.trim();
    // ...
}
```

**Por que `trim()`?** Remove espaços em branco do início e do fim do texto digitado. Isso evita cadastrar " Sala 101 " como um nome diferente de "Sala 101".

---

#### Como o JavaScript cria linhas da tabela

Quando há dados para exibir, `renderizarLocais()` cria elementos HTML via JavaScript e os insere na tabela:

```javascript
function renderizarLocais() {
    var dados = TechTrack.carregarDados();
    var locais = dados.dados.locais;
    var corpo = document.getElementById("corpo-tabela-locais");

    // Apaga as linhas anteriores antes de redesenhar
    corpo.innerHTML = "";

    for (var i = 0; i < locais.length; i++) {
        var local = locais[i];
        var linha = criarLinhaLocal(local, qtdEquipamentos);
        corpo.appendChild(linha);  // adiciona a linha à tabela
    }
}

function criarLinhaLocal(local, qtdEquipamentos) {
    var tr = document.createElement("tr");   // cria a linha

    var tdNome = document.createElement("td");
    tdNome.textContent = local.nome;  // textContent, não innerHTML
    tr.appendChild(tdNome);

    // ... outras colunas ...
    return tr;
}
```

**Por que `textContent` e não `innerHTML`?** Se usássemos `innerHTML = local.nome`, o navegador interpretaria qualquer HTML dentro do texto como código. Se alguém cadastrasse um local com o nome `<script>alert('xss')</script>`, esse código seria executado. Com `textContent`, o navegador trata o valor como texto puro — nunca como HTML. Isso é uma proteção básica contra XSS (*Cross-Site Scripting*).

---

#### Como os dados são adicionados, editados e removidos dos arrays

**Adicionar** um novo local:

```javascript
// 1. Criar o objeto com os dados do formulário
var novoLocal = {
    id: TechTrack.gerarId(),
    nome: nome,
    descricao: descricao,
    criadoEm: TechTrack.obterDataHoraAtual()
};

// 2. Adicionar ao array
dados.dados.locais.push(novoLocal);

// 3. Salvar o objeto completo
TechTrack.salvarDados(dados);
```

**Editar** um local existente — encontrar pelo id e atualizar os campos:

```javascript
for (var i = 0; i < dados.dados.locais.length; i++) {
    if (dados.dados.locais[i].id === idExistente) {
        // Atualiza apenas os campos editáveis
        dados.dados.locais[i].nome = nome;
        dados.dados.locais[i].descricao = descricao;
        // id e criadoEm são preservados automaticamente
        break;
    }
}
TechTrack.salvarDados(dados);
```

**Remover** um local — `filter` cria um novo array sem o item:

```javascript
// filter percorre o array e mantém apenas os itens que passam no teste
dados.dados.locais = dados.dados.locais.filter(function (local) {
    return local.id !== id;  // mantém todos exceto o que tem este id
});
TechTrack.salvarDados(dados);
```

---

#### Como o localStorage mantém os registros

Toda operação segue o mesmo ciclo:

```
carregarDados()       →   modificar o array   →   salvarDados()
(lê o JSON do storage)    (no JavaScript)          (grava o JSON no storage)
```

```javascript
// Exemplo completo do fluxo de cadastro:
function salvarLocal(evento) {
    evento.preventDefault();

    var nome = document.getElementById("local-nome").value.trim();
    if (nome === "") { return; }  // validação

    // 1. Carregar todos os dados atuais
    var dados = TechTrack.carregarDados();

    // 2. Criar e adicionar o novo local
    dados.dados.locais.push({
        id: TechTrack.gerarId(),
        nome: nome,
        descricao: document.getElementById("local-descricao").value.trim(),
        criadoEm: TechTrack.obterDataHoraAtual()
    });

    // 3. Salvar o objeto completo de volta no localStorage
    TechTrack.salvarDados(dados);

    // 4. Atualizar a tabela na tela
    renderizarLocais();
}
```

**Por que carregar e salvar o objeto completo?** O localStorage guarda um único JSON. Precisamos ler tudo, modificar a parte que interessa e gravar tudo de volta. Isso garante que equipamentos, manutenções e outros dados não sejam perdidos quando um local é cadastrado.

---

#### Como os relacionamentos impedem exclusões indevidas

Antes de excluir um local, o código verifica se algum equipamento aponta para ele (campo `localId`). Se houver, a exclusão é bloqueada:

```javascript
function excluirLocal(id) {
    var dados = TechTrack.carregarDados();

    // Percorre todos os equipamentos e conta os que usam este local
    var equipamentosVinculados = 0;
    for (var i = 0; i < dados.dados.equipamentos.length; i++) {
        if (dados.dados.equipamentos[i].localId === id) {
            equipamentosVinculados++;
        }
    }

    if (equipamentosVinculados > 0) {
        // Exibe aviso e interrompe — não exclui nada
        exibirFeedback("feedback-locais",
            "Não é possível excluir: " + equipamentosVinculados + " equipamento(s) associado(s).",
            "aviso");
        return;
    }

    // Sem vínculos: pede confirmação e exclui
    if (!window.confirm("Excluir este local?")) { return; }

    dados.dados.locais = dados.dados.locais.filter(function (l) {
        return l.id !== id;
    });
    TechTrack.salvarDados(dados);
}
```

Para técnicos, a lógica é equivalente: verifica se existe qualquer manutenção cujo `tecnicoId` corresponda ao técnico antes de permitir a exclusão.

A inativação de técnico tem uma regra adicional: bloqueia quando o técnico possui manutenção com estado `"aberta"` ou `"em_andamento"`:

```javascript
var estadosAtivos = ["aberta", "em_andamento"];
for (var j = 0; j < dados.dados.manutencoes.length; j++) {
    var man = dados.dados.manutencoes[j];
    if (man.tecnicoId === id && estadosAtivos.indexOf(man.estado) !== -1) {
        // Bloqueia inativação
        return;
    }
}
```

---

#### Roteiro de demonstração — Locais e Técnicos

**Preparação:** abrir `cadastros.html` via Live Server. O localStorage deve estar limpo ou com dados válidos.

**Demonstrar locais:**

1. Clicar em **Novo local** — o formulário aparece abaixo da tabela.
2. Deixar o nome vazio e clicar em **Salvar** — a mensagem de erro aparece inline no campo.
3. Preencher um nome (ex: "Sala de Servidores") e clicar em **Salvar** — o formulário fecha e a linha aparece na tabela.
4. Clicar em **Editar** — o formulário reabre com os dados atuais.
5. Alterar o nome e salvar — a linha é atualizada.
6. No console do navegador, executar `localStorage.getItem("techtrack:data:v1")` e mostrar o JSON com o local cadastrado.
7. Recarregar a página — o local ainda aparece na tabela (persistência pelo localStorage).
8. Clicar em **Excluir** — confirmar a exclusão; a tabela volta ao estado vazio.

**Demonstrar técnicos:**

1. Cadastrar um técnico com nome e contato.
2. Editar o contato do técnico.
3. Clicar em **Inativar** — confirmar; o botão muda para **Ativar** e a situação na tabela muda para "Inativo".
4. Clicar em **Ativar** — situação volta para "Ativo".
5. Excluir o técnico — confirmar; tabela volta ao estado vazio.

| Conceito da aula | Onde aparece na Etapa 04 |
|---|---|
| Formulários HTML (aula 3) | `<form>`, `<input>`, `<label>`, `<textarea>` em `cadastros.html` |
| `addEventListener` (aula 8.1) | `submit`, `click` nos botões em `cadastros.js` |
| `preventDefault()` (aula 8.1) | Impede recarregamento da página ao salvar formulário |
| `createElement` / `appendChild` (aula 8.2) | Criação das linhas da tabela em `criarLinhaLocal` e `criarLinhaTecnico` |
| `textContent` (aula 8.2) | Exibição segura de dados cadastrados, sem risco de XSS |
| Arrays e objetos (aula 7) | Estrutura dos locais e técnicos; `push`, `filter` para adicionar e remover |
| JSON e localStorage (aulas 9.1 e 9.2) | `carregarDados()` e `salvarDados()` em cada operação |

### 6.5 Equipamentos ✅ Etapa 05

A Etapa 05 implementa o módulo central do TechTrack: o cadastro, edição, consulta detalhada, pesquisa, filtros e histórico automático de equipamentos. O arquivo `js/equipamentos.js` controla tanto a listagem (`equipamentos.html`) quanto a tela de detalhes (`equipamento.html`), detectando na inicialização quais elementos existem na página aberta.

---

#### Como funcionam o formulário e as validações (RN-01, RN-02 e RN-03)

Em `equipamentos.html`, o formulário embutido (`#form-equipamento`) usa `novalidate` para que o JavaScript controle todas as validações e exiba mensagens inline abaixo de cada campo.

Para garantir unicidade de patrimônio (**RN-01**) e número de série (**RN-02**) sem diferenciar maiúsculas de minúsculas nem espaços nas pontas, usamos uma função de normalização apenas na hora de comparar — mantendo o texto original digitado no cadastro:

```javascript
function normalizarParaComparacao(texto) {
    return String(texto || "").trim().toLowerCase();
}
```

Na função `validarDadosEquipamento()`, durante uma edição (`idExistente`), o próprio registro é ignorado para não gerar falso conflito consigo mesmo:

```javascript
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
```

Já para o número de série (opcional), o campo vazio não gera duplicidade — a verificação só executa quando `campos.numeroSerie !== ""`.

---

#### Como o `<select>` de locais é preenchido dinamicamente (RN-03)

Todo equipamento precisa apontar para um local existente (`localId`), cadastrado na Etapa 04. Em vez de deixar opções fixas no HTML, o JavaScript lê `dados.dados.locais` e cria cada `<option>` dinamicamente com `document.createElement` e `textContent`:

```javascript
function preencherSelectComLocais(select, locais, textoOpcaoVazia, valorSelecionado) {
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
```

Quando ainda não há locais cadastrados, a página exibe o aviso `#aviso-sem-locais` com link direto para `cadastros.html` e impede o salvamento sem um `localId` válido.

---

#### Relacionamento por `localId`, exclusão física e descarte (RN-07)

O equipamento guarda apenas o `localId` (por exemplo, `"loc-1"`), e não o nome duplicado do local. Para mostrar o nome na tabela ou na página de detalhes, `obterNomeLocal()` procura o local correspondente no array `dados.dados.locais`. Assim, se o nome da sala for corrigido em Cadastros, todos os equipamentos já exibem o nome atualizado.

Na exclusão (**RN-07**), o sistema verifica se o equipamento possui manutenções (`manutencoes.equipamentoId`) **ou** eventos históricos (`eventos.equipamentoId`):

```javascript
if (qtdManutencoes > 0 || qtdEventos > 0) {
    exibirFeedbackEquipamento(
        "feedback-equipamentos",
        "Não é possível excluir fisicamente o equipamento \"" + equipamento.patrimonio + "\": " +
        "ele possui " + motivos.join(" e ") + ". " +
        "Para retirá-lo de operação mantendo o histórico, clique em Editar e altere a situação administrativa para \"Descartado\".",
        "aviso"
    );
    return;
}
```

**Ponto importante para a apresentação:** como o cadastro registra automaticamente o evento `equipamento_cadastrado`, um equipamento criado normalmente já tem histórico vinculado e **não é excluído fisicamente**. Para tirá-lo de operação preservando a rastreabilidade, altera-se a situação administrativa para **Descartado**. A exclusão física (com `window.confirm`) só é liberada quando não existem manutenções nem eventos ligados ao equipamento.

---

#### Cálculo da situação operacional em tempo de execução (RN-08)

A situação operacional **não é armazenada** no objeto do equipamento. Ela é calculada dinamicamente pela função reutilizável `TechTrack.calcularSituacaoOperacional()` em `js/funcoes.js`:

```javascript
TechTrack.calcularSituacaoOperacional = function (equipamento, manutencoes) {
    if (!equipamento) {
        return "inativo";
    }
    if (equipamento.situacaoAdministrativa === "inativo") {
        return "inativo";
    }
    if (equipamento.situacaoAdministrativa === "descartado") {
        return "descartado";
    }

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
```

Essa mesma função será reaproveitada no CRUD de manutenções (Etapa 06), no Dashboard (Etapa 07) e nos Relatórios (Etapa 08), evitando duplicação de lógica.

---

#### Pesquisa em tempo real e filtros combinados

O campo de busca escuta o evento `input` (reagindo a cada letra digitada) e os três selects de filtro escutam `change`. Todos os critérios são aplicados simultaneamente em `filtrarEquipamentos()`:

```javascript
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
```

A função `renderizarEquipamentos()` diferencia dois estados distintos:
- **Nenhum equipamento cadastrado:** exibe `#msg-sem-equipamentos`.
- **Há equipamentos, mas nenhum atende aos filtros:** exibe `#msg-sem-resultados`.

---

#### CRUD com arrays, registro automático de histórico e gravação única no `localStorage`

No cadastro, o novo objeto equipamento é inserido em `dados.dados.equipamentos` com `push()` e, no mesmo fluxo, o evento `equipamento_cadastrado` é inserido em `dados.dados.eventos`. Tudo é persistido em uma **única chamada** a `TechTrack.salvarDados(dados)` — garantindo que, se a gravação falhar (por exemplo, `localStorage` cheio), nenhuma mensagem de sucesso seja exibida.

Na edição, o sistema preserva `id` e `criadoEm`, atualiza `atualizadoEm` e compara os valores anteriores com os novos em `montarEventosEdicao()` para gerar somente os eventos que realmente aconteceram:

- `equipamento_editado` — quando mudam dados cadastrais gerais (salva `antes` e `depois`).
- `equipamento_transferido` — quando muda o `localId`.
- `equipamento_situacao_alterada` — quando muda `situacaoAdministrativa`.

Se o usuário clicar em **Atualizar** sem alterar nenhum campo, nenhum evento desnecessário é gravado.

---

#### Navegação para detalhes (`equipamento.html`) e proteção contra XSS

Na tabela, o botão **Detalhes** é um link construído com `encodeURIComponent()` para evitar caracteres quebrados na URL:

```javascript
var linkDetalhes = document.createElement("a");
linkDetalhes.href = "equipamento.html?id=" + encodeURIComponent(equipamento.id);
linkDetalhes.className = "btn btn-secundario";
linkDetalhes.textContent = "Detalhes";
```

Ao abrir `equipamento.html`, `inicializarPaginaDetalhes()` lê o identificador com `URLSearchParams`:

```javascript
var parametros = new URLSearchParams(window.location.search || "");
var id = parametros.get("id");
```

Se o `id` não for informado ou não existir, a página mantém a seção de estado inicial com link de retorno para `equipamentos.html`, sem erros no console. Quando o equipamento existe, todas as seções (Identificação, Localização, Situação, Manutenções em modo consulta e Histórico ordenado do mais recente ao mais antigo) são preenchidas usando apenas `textContent` e `createElement`, nunca `innerHTML` — impedindo ataques de *Cross-Site Scripting* (XSS).

---

#### Conceitos das aulas aplicados na Etapa 05

| Conceito da aula | Onde aparece na Etapa 05 |
|---|---|
| Formulários HTML (aula 3) | `<form>`, `<input type="text|date|hidden">`, `<select>`, `<label>` em `equipamentos.html` |
| Grid e responsividade (aulas 5 e 6) | `.form-grade` em 2 colunas no desktop e 1 coluna em telas até 767px |
| Arrays, objetos e funções (aula 7) | CRUD em `dados.dados.equipamentos`, filtros, `calcularSituacaoOperacional()` |
| BOM e URLs (aula 7) | `window.location.search`, `URLSearchParams` e `encodeURIComponent` |
| Eventos do DOM (aula 8.1) | `DOMContentLoaded`, `submit`, `click`, `input` (busca ao digitar) e `change` (filtros) |
| Manipulação do DOM (aula 8.2) | `createElement`, `appendChild`, `removeChild` e `textContent` (segurança contra XSS) |
| JSON e Web Storage (aulas 9.1 e 9.2) | Leitura e gravação atômica via `TechTrack.carregarDados()` e `TechTrack.salvarDados()` |

---

#### Roteiro de demonstração — Equipamentos

**Preparação:** abrir o sistema via Live Server e garantir que existam pelo menos dois locais cadastrados em `cadastros.html` (ex.: "Laboratório de Informática" e "Sala de Servidores").

1. Abrir `equipamentos.html` — mostrar o estado vazio inicial e o filtro de localização já populado com os locais criados na Etapa 04.
2. Clicar em **Novo equipamento** e tentar salvar em branco — mostrar as mensagens de erro inline por campo.
3. Cadastrar um notebook (ex.: patrimônio `TT-0001`, Dell Latitude 5420, série `SN-100`, local "Laboratório de Informática") — mostrar a linha na tabela com badge verde **Operacional**.
4. Tentar cadastrar outro equipamento com patrimônio `tt-0001` (minúsculas) — demonstrar a **RN-01** bloqueando duplicidade.
5. Cadastrar um segundo equipamento (ex.: servidor `TT-0002`, sem número de série, em "Sala de Servidores").
6. Testar a pesquisa digitando `dell` e combinar filtros (categoria + situação + localização); testar uma busca inexistente para mostrar a mensagem "Nenhum equipamento encontrado".
7. Clicar em **Editar** no `TT-0001`, transferir para "Sala de Servidores" e salvar.
8. Clicar em **Detalhes** no `TT-0001` — mostrar `equipamento.html?id=...` com os dados completos e o histórico exibindo o evento de transferência acima do evento de cadastro (mais recente primeiro).
9. Voltar para `equipamentos.html` e clicar em **Excluir** no `TT-0001` — mostrar a **RN-07** bloqueando a exclusão física por existir histórico e orientando o descarte.
10. Editar o `TT-0001` e alterar a situação administrativa para **Descartado** — mostrar o badge **Descartado** na tabela e o novo evento `equipamento_situacao_alterada` nos detalhes.

---

#### Possíveis perguntas do professor e respostas

- **Por que a situação operacional não é salva no `localStorage`?**
  Porque ela depende de duas informações: a situação administrativa do equipamento e se há manutenção aberta/em andamento. Se fosse salva separadamente, poderia ficar desatualizada. Calculá-la em tempo de execução (`calcularSituacaoOperacional`) garante consistência sempre.
- **Por que não é possível excluir um equipamento recém-cadastrado?**
  Pela regra de negócio **RN-07**: todo cadastro gera automaticamente um evento `equipamento_cadastrado` no histórico. Como há histórico vinculado, o sistema impede a exclusão física para não quebrar a auditoria; o caminho correto é marcar o equipamento como **Descartado**.
- **Como a página `equipamento.html` sabe qual equipamento exibir sem backend?**
  O link da listagem passa o ID pela *query string* (`equipamento.html?id=...`). Na página de detalhes, o JavaScript lê esse parâmetro com `URLSearchParams(window.location.search)` e busca o registro correspondente no `localStorage`.
- **Por que usar `textContent` em vez de `innerHTML`?**
  Porque `innerHTML` interpreta tags HTML digitadas pelo usuário como código executável (vulnerabilidade XSS). `textContent` exibe tudo literalmente como texto seguro.

---

#### Limitações atuais (previstas para as próximas etapas)

- O cadastro e acompanhamento de **manutenções** ainda será implementado na **Etapa 06** (na página de detalhes, a tabela de manutenções já funciona em modo somente leitura).
- Os indicadores do **Dashboard** e a visão do **histórico global** serão implementados na **Etapa 07**.
- **Relatórios e backup JSON** ficam na **Etapa 08**, e a geração de **QR Code** na **Etapa 09**.

### 6.6 Manutenções ✅ Etapa 06

A Etapa 06 implementa o gerenciamento completo das ordens de manutenção em `manutencoes.html` e `js/manutencoes.js`, conectando os equipamentos cadastrados na Etapa 05 aos técnicos responsáveis da Etapa 04 e atualizando automaticamente a situação operacional dos ativos.

---

#### Como funcionam o formulário, os `<select>` dinâmicos e o campo custo

Em `manutencoes.html`, o formulário `#form-manutencao` usa `<select>` preenchidos dinamicamente a partir do `localStorage`:

- **No cadastro:** o `<select>` de equipamento lista apenas equipamentos **ativos e sem manutenção ativa** (RN-04 e RN-05), e o `<select>` de técnico lista apenas **técnicos ativos** (RN-06). Quando não existem equipamentos elegíveis ou técnicos ativos, a página exibe avisos com links diretos para `equipamentos.html` e `cadastros.html`.
- **Na edição:** o campo de equipamento fica desabilitado e preservado (pois a ordem pertence àquele patrimônio), o campo **Situação** aparece para permitir a transição entre `aberta`, `em_andamento`, `concluida` e `cancelada`, e caso o técnico atual tenha sido inativado posteriormente, ele permanece selecionável com a indicação `(Inativo)`.

O campo **Custo** é opcional e sempre armazenado como número (`number`), nunca como texto nem `NaN`. Se o usuário limpar o custo na edição, a propriedade `custo` é removida com `delete manutencaoExistente.custo`. Na tabela, o número é formatado apenas na exibição para Real brasileiro (`pt-BR`, `BRL`) com `Intl.NumberFormat`.

---

#### Regras de negócio: RN-04, RN-05 e RN-06

Mesmo com os `<select>` filtrando as opções, todas as regras são validadas novamente em `validarDadosManutencao()` usando os dados mais recentes do `localStorage`:

- **RN-04 (Equipamento elegível):** só permite abrir ou reabrir manutenção para equipamento com `situacaoAdministrativa === "ativo"`. Se o equipamento foi inativado ou descartado depois que a ordem já estava aberta, a edição, conclusão e cancelamento continuam permitidos.
- **RN-05 (Uma manutenção ativa por equipamento):** verifica se existe outra manutenção com estado `aberta` ou `em_andamento` para o mesmo `equipamentoId`, ignorando o próprio `id` na edição:

```javascript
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
```

- **RN-06 (Técnico ativo):** não permite abrir nova manutenção, trocar o técnico ou reabrir serviço para um técnico com `ativo === false`.

---

#### Por que manutenções não são excluídas fisicamente?

Toda manutenção registrada cria eventos históricos (`manutencao_aberta`, `manutencao_atualizada`, `manutencao_concluida`, `manutencao_cancelada`) ligados ao equipamento. Se a manutenção fosse removida do array `dados.dados.manutencoes`, o histórico ficaria com referências órfãs.

Por isso, não existe botão de exclusão física em `manutencoes.html`. Para encerrar um serviço sem executá-lo, o usuário utiliza **Cancelar**, que pede confirmação com `window.confirm()`, altera o estado para `cancelada` e grava o evento `manutencao_cancelada` preservando o registro.

---

#### Cálculo de atraso sem erro de fuso horário (RN-09)

Uma manutenção é considerada atrasada somente quando está `aberta` ou `em_andamento`, possui `prazo` preenchido e esse prazo é anterior à data local atual. Para evitar deslocamentos de fuso causados por `new Date("YYYY-MM-DD")`, montamos a data atual localmente no formato `"YYYY-MM-DD"` e comparamos como texto:

```javascript
function obterDataAtualIsoLocal() {
    var hoje = new Date();
    var ano = hoje.getFullYear();
    var mes = String(hoje.getMonth() + 1).padStart(2, "0");
    var dia = String(hoje.getDate()).padStart(2, "0");
    return ano + "-" + mes + "-" + dia;
}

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
```

Quando `TechTrack.manutencaoEstaAtrasada(manutencao)` retorna `true`, a tabela exibe a badge vermelha `.badge-atrasada` (`Atrasada`) ao lado do prazo. Manutenções concluídas, canceladas, sem prazo ou com prazo igual ao dia de hoje nunca aparecem como atrasadas.

---

#### Eventos históricos e gravação atômica no `localStorage`

Cada operação modifica o array `dados.dados.manutencoes` e adiciona o evento correspondente em `dados.dados.eventos`, salvando tudo em **uma única chamada** a `TechTrack.salvarDados(dados)`:

- **Cadastro:** grava `manutencao_aberta` com `equipamentoId`, `manutencaoId`, tipo, prioridade, técnico e prazo/custo.
- **Edição geral ou mudança para `em_andamento`:** grava `manutencao_atualizada` com `dados.antes` e `dados.depois`. Se nenhum campo mudar, nenhum evento é criado.
- **Mudança para `concluida`:** prioriza um único evento `manutencao_concluida` (evitando redundância com `manutencao_atualizada`), registrando estado anterior, novo estado e custo.
- **Mudança para `cancelada` (edição ou botão Cancelar):** grava `manutencao_cancelada`.

---

#### Integração automática com os equipamentos

Não há nenhum código manual em `manutencoes.js` alterando o campo de situação do equipamento. Como a situação operacional é calculada em tempo de execução por `TechTrack.calcularSituacaoOperacional()` (Etapa 05):

- Assim que uma manutenção é aberta (ou colocada `em_andamento`), o equipamento passa automaticamente a aparecer como **Em manutenção** em `equipamentos.html` e `equipamento.html`.
- Assim que a manutenção é **Concluída** ou **Cancelada**, o equipamento volta automaticamente para **Operacional**, e toda a movimentação já aparece na tabela de manutenções e no histórico de `equipamento.html?id=...`.

---

#### Conceitos das aulas aplicados na Etapa 06

| Conceito da aula | Onde aparece na Etapa 06 |
|---|---|
| Formulários HTML e validação (aula 3) | `<form novalidate>`, `<select>`, `<input type="date|number">`, `<textarea>` e erros inline |
| Flexbox, Grid e Badges CSS (aulas 5 e 6) | `.campo-filtro`, `.form-grade`, `.form-campo-completo`, `.badge-atrasada` |
| Arrays, objetos e funções (aula 7) | Relacionamentos `equipamentoId`/`tecnicoId`, filtros simultâneos e cálculo de atraso |
| Internacionalização e datas (aula 7) | `Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" })` e comparação ISO local |
| Eventos e DOM seguro (aulas 8.1 e 8.2) | `DOMContentLoaded`, `submit`, `click`, `change`, `createElement` e `textContent` (sem `innerHTML`) |
| JSON e Web Storage (aulas 9.1 e 9.2) | Persistência atômica de manutenção + evento via `TechTrack.carregarDados()` e `TechTrack.salvarDados()` |

---

#### Roteiro de demonstração — Manutenções

**Preparação:** ter ao menos um equipamento ativo (Etapa 05) e um técnico ativo (Etapa 04) cadastrados.

1. Abrir `manutencoes.html` e clicar em **Nova manutenção** — mostrar que apenas equipamentos elegíveis e técnicos ativos aparecem nos `<select>`.
2. Registrar uma manutenção corretiva de prioridade **Alta** com prazo passado (ex.: mês anterior) e custo `150.00` — mostrar a linha na tabela com badge **Aberta**, custo `R$ 150,00` e badge **Atrasada**.
3. Clicar no link do equipamento na tabela para abrir `equipamento.html?id=...` — mostrar que a situação operacional mudou automaticamente para **Em manutenção**, a manutenção aparece na tabela da página e o evento `manutencao_aberta` consta no histórico.
4. Voltar a `manutencoes.html`, tentar clicar em **Nova manutenção** — mostrar que aquele equipamento não aparece mais disponível (RN-05).
5. Testar os filtros de **Situação** e **Prioridade** juntos (incluindo combinação sem resultados).
6. Clicar em **Editar**, passar a situação para **Em andamento** e salvar — mostrar a badge atualizada.
7. Editar novamente, informar o custo final `180.00` e alterar a situação para **Concluída** — mostrar que o botão **Cancelar** desaparece e o selo **Atrasada** deixa de ser exibido.
8. Abrir `equipamento.html` novamente — mostrar que o equipamento retornou automaticamente para **Operacional** e que os eventos `manutencao_atualizada` e `manutencao_concluida` foram registrados no histórico.

---

#### Possíveis perguntas do professor e respostas

- **Como o sistema impede duas manutenções ativas no mesmo equipamento?**
  Antes de salvar (no cadastro, edição ou reabertura), `equipamentoPossuiManutencaoAtiva()` percorre `dados.dados.manutencoes` procurando outro registro com o mesmo `equipamentoId` em estado `aberta` ou `em_andamento` (RN-05).
- **Por que o atraso não usa `new Date(manutencao.prazo)` direto?**
  Porque em JavaScript `new Date("2026-12-01")` é interpretado como meia-noite UTC, o que no fuso do Brasil (UTC-3) vira 21h do dia anterior. Comparar strings `"YYYY-MM-DD"` com a data local elimina esse erro.
- **Por que não existe botão Excluir nas manutenções?**
  Para preservar a integridade do histórico do equipamento: cada manutenção gera eventos ligados ao seu ID. Cancelar muda o estado para `cancelada` mantendo o registro consultável.
- **Como a situação do equipamento muda sozinha para "Em manutenção"?**
  Ela nunca é gravada no objeto do equipamento. Tanto a listagem quanto os detalhes chamam `TechTrack.calcularSituacaoOperacional(equipamento, manutencoes)`, que verifica em tempo real se existe manutenção ativa.

---

#### Limitações atuais (previstas para as próximas etapas)

- Os indicadores numéricos do **Dashboard** (incluindo contador de manutenções abertas e atrasadas) e o **histórico global** serão implementados na **Etapa 07**.
- Os **relatórios tabulares** (manutenções por situação, custos totais) e o **backup JSON** entram na **Etapa 08**.
- A geração de **QR Code e etiquetas** entra na **Etapa 09**.

### 6.7 Dashboard e Histórico ✅ Etapa 07

#### O que é um Dashboard e por que os indicadores não são salvos?

O **Dashboard** (`index.html`) é o painel inicial de consulta do TechTrack. Ele resume em poucos números o estado atual do parque de equipamentos, das manutenções e dos alertas de garantia, além de mostrar as 10 atividades mais recentes do sistema.

Uma regra fundamental do projeto é que **nenhum indicador calculado é salvo no `localStorage`**. Se o total de equipamentos ou o número de manutenções atrasadas fosse guardado manualmente, qualquer falha ou mudança de data deixaria os números desatualizados. Em `js/dashboard.js`, tudo é recalculado em tempo real toda vez que `index.html` é carregado, em modo estritamente **somente leitura**.

---

#### Como os indicadores são calculados a partir dos arrays

A função `calcularIndicadoresDashboard()` percorre os arrays `dados.dados.equipamentos` e `dados.dados.manutencoes` reutilizando diretamente as regras centrais de `js/funcoes.js`:

```javascript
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
```

Para os indicadores de manutenção:
- **Abertas (`#total-manut-abertas`):** conta estritamente `manut.estado === "aberta"` (não mistura `em_andamento`).
- **Atrasadas (`#total-manut-atrasadas`):** reutiliza `TechTrack.manutencaoEstaAtrasada(manut)` (**RN-09**).

---

#### Refatoração arquitetural: por que `manutencaoEstaAtrasada()` foi movida para `funcoes.js`

Na Etapa 06, `TechTrack.manutencaoEstaAtrasada()` havia sido criada dentro de `js/manutencoes.js`. Como `index.html` não carrega `manutencoes.js` — e não faz sentido carregar um módulo inteiro de formulário só para reutilizar uma função, nem copiar e colar o código em dois lugares —, a função foi movida para `js/funcoes.js`, que já é carregado em todas as páginas.

Assim, existe uma única fonte de verdade para:
- `TechTrack.calcularSituacaoOperacional()` (**RN-08**)
- `TechTrack.manutencaoEstaAtrasada()` (**RN-09**)
- `TechTrack.garantiaProximaDoVencimento()` (**RN-10**)

---

#### Cálculo de garantias vencendo nos próximos 30 dias (RN-10)

Para evitar erros de fuso horário ao comparar datas civis (`"YYYY-MM-DD"`), `js/funcoes.js` constrói a data local atual com `obterDataAtualIsoLocal()` e calcula o 30º dia com `somarDiasDataIsoLocal(hojeIso, 30)`:

```javascript
TechTrack.garantiaProximaDoVencimento = function (equipamento, dataAtualIso) {
    if (!equipamento || !equipamento.dataGarantia) {
        return false;
    }

    var garantiaTexto = String(equipamento.dataGarantia).trim();
    if (!TechTrack.dataIsoValida(garantiaTexto)) {
        return false;
    }

    var hojeIso = (dataAtualIso && TechTrack.dataIsoValida(dataAtualIso))
        ? dataAtualIso.trim()
        : TechTrack.obterDataAtualIsoLocal();
    var limiteIso = TechTrack.somarDiasDataIsoLocal(hojeIso, 30);

    return garantiaTexto >= hojeIso && garantiaTexto <= limiteIso;
};
```

O intervalo é inclusivo (`hoje <= dataGarantia <= hoje + 30 dias`): inclui quem vence hoje e quem vence exatamente no 30º dia, e exclui garantias já vencidas, além de 30 dias, vazias ou inválidas.

---

#### Ordenação do histórico global, `slice()` e renderização segura

O histórico global lê todos os 8 tipos de evento em `dados.dados.eventos`. Antes de ordenar, criamos uma **cópia** do array para não alterar a ordem original salva no `localStorage`, ordenamos do timestamp mais recente para o mais antigo (desempatando pelo índice original) e limitamos aos **10** registros mais recentes com `.slice(0, limite)`:

```javascript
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
```

Cada atividade é montada com `document.createElement()` e `textContent` (proteção contra XSS). Se o evento possui `equipamentoId` e o equipamento existe na base atual, é gerado um link `equipamento.html?id=...` usando `encodeURIComponent()`; caso o equipamento não exista mais, apenas o texto da descrição e a data formatada são exibidos, sem link quebrado.

---

#### Tratamento de estados vazios e erros com `try/catch`

```javascript
var dados;
try {
    dados = TechTrack.carregarDados();
} catch (erro) {
    exibirErroDashboard("Não foi possível carregar os dados do Dashboard: " + detalhe);
    return;
}
```

- **Sistema vazio, leitura bem-sucedida:** todos os 6 cards exibem `0` e `#msg-sem-atividades` permanece visível.
- **Erro de leitura (JSON corrompido ou `localStorage` indisponível):** o `catch` exibe `#feedback-dashboard` em destaque de erro e **mantém os traços `—`** nos cards, evitando mostrar zeros falsos e preservando o conteúdo original intacto.

---

#### Conceitos das aulas aplicados na Etapa 07

| Conceito da aula | Onde aparece na Etapa 07 |
|---|---|
| Arrays: iteração, `sort()` e `slice()` (aula 7) | Contagem dos indicadores, ordenação sem mutar o original e limite de 10 atividades |
| Reutilização de funções (aula 7) | Centralização de RN-08, RN-09 e RN-10 em `js/funcoes.js` |
| Datas locais e comparações ISO (aula 7) | `obterDataAtualIsoLocal()` e `somarDiasDataIsoLocal()` sem deslocamento de fuso |
| Manipulação segura do DOM (aula 8.2) | Atualização dos cards e construção de `#lista-eventos` com `createElement` e `textContent` |
| Tratamento de exceções (`try/catch`) e Web Storage (aula 9.2) | Leitura somente-consulta via `TechTrack.carregarDados()` com preservação de erros |

---

#### Roteiro de demonstração — Dashboard e Histórico

1. Abrir `index.html` com o sistema limpo — mostrar que todos os 6 indicadores exibem `0` e a mensagem de nenhuma atividade aparece.
2. Cadastrar um local em `cadastros.html` e dois equipamentos em `equipamentos.html` (um com garantia vencendo nos próximos 15 dias e outro sem garantia).
3. Voltar ao Dashboard (`index.html`) — mostrar **Total cadastrado: 2**, **Operacionais: 2**, **Garantias vencem em 30 dias: 1** e os dois eventos `equipamento_cadastrado` no histórico com link para `equipamento.html?id=...`.
4. Abrir uma manutenção atrasada (prazo passado) para um dos equipamentos em `manutencoes.html`.
5. Voltar ao Dashboard — mostrar **Operacionais: 1**, **Em manutenção: 1**, **Abertas: 1**, **Atrasadas: 1** e o evento `manutencao_aberta` no topo das atividades recentes.
6. Concluir a manutenção em `manutencoes.html` e voltar ao Dashboard — mostrar **Operacionais: 2**, **Em manutenção: 0**, **Abertas: 0**, **Atrasadas: 0** e o evento `manutencao_concluida` no topo da lista.

---

#### Possíveis perguntas do professor e respostas

- **Por que o Dashboard não salva os números dos cards no `localStorage`?**
  Porque são dados derivados. Calcular dinamicamente em tempo de leitura garante que os números reflitam sempre o estado real dos arrays e da data de hoje (para atrasos e garantias).
- **Por que `manutencaoEstaAtrasada()` foi movida de `manutencoes.js` para `funcoes.js`?**
  Para evitar duplicação de regra de negócio e evitar que `index.html` precisasse carregar todo o script de CRUD de manutenções apenas para contar atrasos.
- **O que acontece se o `localStorage` estiver corrompido ao abrir o Dashboard?**
  O `try/catch` captura o erro de `TechTrack.carregarDados()`, mostra uma mensagem clara em `#feedback-dashboard`, não sobrescreve o conteúdo salvo e mantém os cards em `—` para não enganar o usuário com zeros falsos.

---

#### Limitações atuais (previstas para as próximas etapas)

- Os **relatórios tabulares** (inventário, categorias, locais, custos e garantias detalhadas) e o **backup em JSON** serão implementados na **Etapa 08**.
- A geração de **QR Code e etiquetas** para os equipamentos será implementada na **Etapa 09**.

### 6.8 Relatórios e Backup ✅ Etapa 08

A Etapa 08 implementa a página `relatorios.html` com o módulo `js/relatorios.js`, reunindo os quatro relatórios gerenciais em modo **somente leitura** e as operações completas de **exportação** e **restauração (importação) de backup JSON**.

---

#### Como as tabelas são renderizadas a partir dos arrays e relacionamentos

Cada relatório lê os dados centralizados via `TechTrack.carregarDados()` e percorre os arrays usando `document.createElement()`, `appendChild()` e `textContent` (sem `innerHTML`, protegendo contra XSS). Como os registros se relacionam por ID, a função auxiliar `buscarPorIdRelatorios()` resolve o nome do local (`localId`), a identificação do equipamento (`equipamentoId`) e o nome do técnico (`tecnicoId`) na hora de montar cada linha:

```javascript
for (var i = 0; i < equipamentos.length; i++) {
    var equip = equipamentos[i];
    var local = buscarPorIdRelatorios(locais, equip.localId);
    var nomeLocal = local ? local.nome : "Local não encontrado";
    var situacaoOp = TechTrack.calcularSituacaoOperacional(equip, manutencoes);
    // monta <tr> com createElement e textContent...
}
```

- **Relatório de equipamentos:** lista todos os ativos (ativos, inativos e descartados) e calcula a situação operacional em tempo de execução (**RN-08**), sem gravar esse valor no equipamento.
- **Relatório de manutenções:** lista todos os estados (`aberta`, `em_andamento`, `concluida` e `cancelada`), exibe `Sem prazo` quando não há data e reutiliza `TechTrack.manutencaoEstaAtrasada()` (**RN-09**) para exibir a badge `.badge-atrasada` somente em ordens ativas vencidas.

---

#### Relatório de custos: soma, BRL e data de conclusão pelo histórico

O relatório de custos percorre `dados.dados.manutencoes` e inclui toda manutenção com `custo` numérico, finito e maior ou igual a zero — **incluindo custo `0`**, sem confundi-lo com custo ausente. O total e a quantidade são derivados em tempo de execução e formatados em Real brasileiro com `Intl.NumberFormat`:

```javascript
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

    return { itens: itens, total: total, quantidade: itens.length };
}
```

Como a entidade Manutenção não possui campo próprio de data de conclusão, `obterTextoConclusaoManutencao()` consulta `dados.dados.eventos` procurando o evento `manutencao_concluida` mais recente com o mesmo `manutencaoId` e formata com `TechTrack.formatarDataHora()` (usando fallbacks `Concluída`, `Cancelada` ou `Não concluída`).

---

#### Classificação de garantias sem duplicar a RN-10

O relatório de garantias inclui apenas equipamentos com `dataGarantia` válida (`TechTrack.dataIsoValida()`), classificando em três estados e reutilizando `TechTrack.garantiaProximaDoVencimento()` (**RN-10**):

```javascript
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
```

---

#### Exportação de backup JSON com `JSON.stringify`, `Blob` e download

A exportação gera o arquivo `techtrack-backup.json` contendo **exatamente o envelope completo** (`versao`, `atualizadoEm` e `dados` com as 5 coleções), sem adicionar indicadores calculados nem alterar os dados armazenados:

```javascript
var conteudoJson = JSON.stringify(dados, null, 2);
var blob = new Blob([conteudoJson], { type: "application/json;charset=utf-8" });
urlTemporaria = URL.createObjectURL(blob);

linkDownload = document.createElement("a");
linkDownload.href = urlTemporaria;
linkDownload.download = "techtrack-backup.json";
linkDownload.hidden = true;

document.body.appendChild(linkDownload);
linkDownload.click();
```

No bloco `finally`, o link temporário é removido do DOM e `URL.revokeObjectURL(urlTemporaria)` libera a memória do navegador.

---

#### Importação assíncrona (`File.text` + `async/await`), validação e `window.confirm()`

Ler um arquivo selecionado pelo usuário no `<input type="file">` é uma operação **genuinamente assíncrona** — diferente do `localStorage`, que é síncrono. Por isso, `importarBackupJson()` usa `async/await` com `await arquivo.text()` (que retorna uma `Promise` com o conteúdo textual do arquivo):

```javascript
async function importarBackupJson() {
    if (importacaoBackupEmAndamento) { return; }
    // ...
    var conteudoTexto = await arquivo.text();
    var objetoImportado = JSON.parse(conteudoTexto);

    var validacao = validarBackupCompleto(objetoImportado);
    if (!validacao.valido) {
        // Rejeita sem tocar nos dados atuais
        return;
    }

    var confirmado = window.confirm(montarMensagemConfirmacaoBackup(objetoImportado));
    if (!confirmado) {
        return;
    }

    TechTrack.salvarDados(objetoImportado);
    // Recarrega e renderiza os quatro relatórios
}
```

**Pontos críticos de segurança e integridade:**

1. **Validação integral antes de salvar (`validarBackupCompleto`):** verifica envelope, versão (`TechTrack.VERSAO_DADOS`), presença das 5 coleções, IDs únicos, campos obrigatórios, enums, datas, unicidade de patrimônio (RN-01) e número de série (RN-02), integridade referencial entre entidades/eventos e regra **RN-05** (sem duas manutenções ativas no mesmo equipamento), sem modificar o objeto analisado.
2. **Substituição integral mediante confirmação:** a importação **substitui integralmente** todos os dados salvos no navegador após validação e confirmação explícita em `window.confirm()`, em uma única chamada a `TechTrack.salvarDados()`. Não existe importação parcial nem mesclagem.
3. **Preservação em caso de erro:** se o JSON estiver malformado, se houver qualquer inconsistência de relacionamento, se o usuário cancelar a confirmação ou se ocorrer `QuotaExceededError`, nenhum dado atual é alterado.
4. **Recuperação de armazenamento corrompido:** mesmo quando `TechTrack.carregarDados()` falha na abertura da página, a área de importação permanece habilitada (enquanto a exportação fica desabilitada), permitindo restaurar o sistema a partir de um backup válido.

---

#### Conceitos das aulas aplicados na Etapa 08

| Conceito da aula | Onde aparece na Etapa 08 |
|---|---|
| Arrays, objetos e funções (aula 7) | Resolução de relacionamentos, agregação de custos, validação de integridade |
| Internacionalização e datas (aula 7) | `Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" })` e datas ISO locais |
| DOM seguro e eventos (aulas 8.1 e 8.2) | `createElement`, `appendChild`, `textContent` (sem `innerHTML`), `addEventListener("click")` |
| JSON (aula 9.1) | `JSON.stringify(dados, null, 2)` na exportação e `JSON.parse()` na importação |
| Web Storage (aula 9.2) | Persistência centralizada com `TechTrack.carregarDados()` e `TechTrack.salvarDados()` |
| File API, Blob, Promises e `async/await` (aula 9.2) | `new Blob()`, `URL.createObjectURL()`, `await arquivo.text()` e tratamento de erros com `try/catch/finally` |

---

#### Roteiro de demonstração — Relatórios e Backup

1. Abrir `relatorios.html` com equipamentos, manutenções (incluindo uma com custo `0` e outra concluída com custo positivo) e garantias cadastradas — mostrar as quatro tabelas populadas, o resumo de custos em Real brasileiro e as badges de garantia (`Vencida`, `Vence em até 30 dias` e `Vigente`).
2. Na seção **Backup e restauração**, clicar em **Exportar backup** — mostrar o download de `techtrack-backup.json` e abrir o arquivo para exibir o envelope JSON indentado com as 5 coleções.
3. Tentar importar um arquivo `.json` corrompido ou com referência quebrada — mostrar a mensagem de erro clara e confirmar que os dados na tela permanecem intactos.
4. Selecionar o `techtrack-backup.json` válido, clicar em **Importar backup** e clicar em **Cancelar** na janela `window.confirm()` — mostrar o aviso de cancelamento sem alterar nada.
5. Repetir clicando em **OK** na confirmação — mostrar a restauração concluída e todos os relatórios atualizados automaticamente.

---

#### Possíveis perguntas do professor e respostas

- **Por que `async/await` foi usado na importação de backup e não no `localStorage`?**
  Porque `localStorage.getItem/setItem` são operações síncronas (executam na hora), enquanto ler um arquivo do disco do usuário com `arquivo.text()` é assíncrono e retorna uma `Promise`. Usar `async/await` deixa o fluxo sequencial e legível com `try/catch`.
- **O que acontece se o arquivo JSON importado tiver um equipamento apontando para um local que não existe?**
  `validarBackupCompleto()` detecta a quebra de integridade referencial, rejeita o arquivo inteiro antes de pedir confirmação e preserva todos os dados atualmente salvos no navegador.
- **A importação junta os dados novos com os antigos?**
  Não. A importação realiza uma **restauração integral** de todas as 5 coleções em uma única gravação em `TechTrack.salvarDados()`, somente após validação completa e confirmação explícita do usuário.
- **Como o relatório de custos descobre a data de conclusão se a manutenção não tem campo `dataConclusao`?**
  Consultando `dados.dados.eventos` em busca do evento `manutencao_concluida` mais recente vinculado àquele `manutencaoId`. Assim não duplicamos informação nem inventamos campos fora do modelo.

---

#### Limitações atuais (previstas para as próximas etapas)

- A geração de **QR Code e etiquetas** para cada equipamento em `equipamento.html` será implementada na **Etapa 09**.
- O refinamento final e preparação da apresentação ficam na **Etapa 10**.

---

#### Ferramenta auxiliar de dados de demonstração (`dev/seed-demonstracao.js`)

Para agilizar testes visuais e a demonstração para o professor sem precisar cadastrar tudo manualmente do zero, existe o script auxiliar `dev/seed-demonstracao.js`. Ele **não é carregado automaticamente** em nenhuma página HTML e não faz parte do produto final — é apenas uma ferramenta de apoio local executada pelo console do navegador.

**Composição dos dados fictícios gerados (com datas dinâmicas relativas ao dia atual):**

| Coleção | Quantidade | Destaques |
|---|---:|---|
| Locais | 3 | Matriz, Unidade Administrativa e Laboratório de Informática |
| Técnicos | 4 | 3 ativos e 1 inativo vinculado a manutenção histórica concluída |
| Equipamentos | 8 | Todas as 5 categorias; 6 ativos (4 operacionais + 2 em manutenção), 1 inativo, 1 descartado; garantias vencida, vencendo hoje, em 15 dias, vigentes e sem garantia |
| Manutenções | 6 | 1 aberta atrasada (sem custo), 1 em andamento futura, 3 concluídas (incluindo equipamento inativo/técnico inativo e equipamento descartado) e 1 cancelada com custo `R$ 0,00` |
| Eventos | 14 | Todos os 8 tipos oficiais, permitindo testar ordenação e limite de 10 atividades no Dashboard e datas de conclusão no relatório de custos |

**Como usar na demonstração local (ex.: `http://127.0.0.1:8000/`):**

1. Abra `index.html` com a base vazia e pressione **F12** (aba **Console**).
2. Injete o script manualmente:
   ```javascript
   var script = document.createElement("script");
   script.src = "/dev/seed-demonstracao.js";
   document.head.appendChild(script);
   ```
3. Execute `TechTrackDemo.verificar()` para confirmar que o ambiente é local e que a base está vazia.
4. Execute `TechTrackDemo.carregar()` e confirme na caixa `window.confirm()`. A página recarrega automaticamente exibindo **8** equipamentos, **4** operacionais, **2** em manutenção, **1** manutenção aberta, **1** atrasada, **2** garantias vencendo em 30 dias e 10 atividades recentes.

> **Segurança:** o bloqueio de host (`localhost` ou `127.0.0.1`) acontece antes de qualquer acesso ao armazenamento; `verificar()` e `carregar()` consultam o estado via `TechTrack.lerDadosSemInicializar()` (sem gravar nem inicializar chave ausente antecipadamente); se houver qualquer registro existente ou dado corrompido a operação é abortada; e o seed só é persistido em uma única chamada a `TechTrack.salvarDados()` **após** a confirmação explícita em `window.confirm()`.

### 6.9 QR Code ✅ Etapa 09

#### O que é um QR Code?

Um **QR Code** (*Quick Response Code*) é um código de barras bidimensional capaz de armazenar texto estruturado (como JSON) em uma matriz de módulos pretos sobre fundo branco. Câmeras de celular conseguem lê-lo instantaneamente graças aos marcadores de posição nos cantos e aos bits de correção de erros — no TechTrack usamos o nível **H** (`QRCode.CorrectLevel.H`), que tolera até ~30% de desgaste na etiqueta impressa.

---

#### Como o TechTrack monta o conteúdo JSON (e por que não usa URL)

Como o TechTrack é 100% frontend e armazena dados no `localStorage` de cada navegador, codificar uma URL como `equipamento.html?id=...` não funcionaria se outro celular lesse a etiqueta: o outro dispositivo não teria acesso ao `localStorage` do computador onde o equipamento foi cadastrado.

Por isso, o QR Code carrega um **payload JSON compacto** diretamente com os dados essenciais de identificação, montado em `js/equipamentos.js`:

```javascript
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
```

O objeto é convertido em texto com `JSON.stringify()`, preservando acentos UTF-8. O QR Code é **derivado em tempo de execução**: não ocupa espaço no `localStorage` e não gera eventos históricos.

---

#### Como a biblioteca local converte o texto em imagem

A biblioteca `qrcode.js` (`davidshimjs/qrcodejs`, licença MIT, commit `04f46c6a0708418cb7b96fc563eacae0fbf77674`) foi incorporada localmente em `js/vendor/qrcode.min.js` (junto à licença em `js/vendor/LICENSE-qrcodejs.txt`) e carregada com `defer` **somente em `equipamento.html`**, sem CDN nem internet.

Ao abrir um equipamento, `renderizarQrCodeEquipamento()` limpa a área anterior sem `innerHTML` e instancia o construtor `QRCode`:

```javascript
new window.QRCode(areaQr, {
    text: payloadTexto,
    width: 180,
    height: 180,
    colorDark: "#000000",
    colorLight: "#FFFFFF",
    correctLevel: nivelCorrecao
});
```

Se a biblioteca falhar ou não estiver carregada, uma mensagem de erro acessível é exibida em `#feedback-qrcode-equipamento`, os botões permanecem desabilitados e o restante da página de detalhes continua funcionando normalmente.

---

#### Como funciona o download em PNG

O botão **Baixar QR Code** lê a imagem real produzida pela biblioteca, priorizando `canvas.toDataURL("image/png")` (com fallback para `<img src="data:image/png...">`), sanitiza o patrimônio para compor um nome de arquivo seguro (ex.: `techtrack-etiqueta-TT-DEMO-001.png`) e aciona um link temporário `<a download>`:

```javascript
var linkDownload = document.createElement("a");
linkDownload.href = dataUrl;
linkDownload.download = nomeArquivo;
linkDownload.hidden = true;
document.body.appendChild(linkDownload);
linkDownload.click();
```

---

#### Como o CSS de impressão (`@media print`) isola a etiqueta

Ao clicar em **Imprimir etiqueta**, o JavaScript aplica uma classe temporária ao `body` (removida no evento `afterprint`) e chama `window.print()`. Em `css/style.css`, a regra `@media print` oculta navegação lateral, cabeçalho, breadcrumbs, demais seções, botões e rodapé, mantendo visível apenas `#etiqueta-equipamento` em dimensões físicas (`80mm × 45mm`, com QR Code `30mm × 30mm` e margem branca):

```css
@media print {
  #nav-principal, .pagina-cabecalho, .pagina-rodape,
  #secao-identificacao, #secao-localizacao, #secao-situacao,
  #secao-manutencoes, #secao-historico, .qrcode-acoes {
    display: none !important;
  }

  #etiqueta-equipamento {
    width: 80mm;
    min-height: 45mm;
    border: 0.4mm solid #000000;
  }

  .area-qrcode-equipamento {
    width: 30mm !important;
    height: 30mm !important;
  }
}
```

---

#### Conceitos aplicados e limitações

| Conceito | Onde aparece na Etapa 09 |
|---|---|
| JSON (`JSON.stringify`) | Serialização do payload compacto de identificação |
| DOM seguro (`createElement`, `textContent`, `querySelector`) | Preenchimento da etiqueta, limpeza e link de download |
| Canvas API (`canvas.toDataURL("image/png")`) | Exportação da imagem PNG gerada no navegador |
| BOM e eventos (`window.print()`, `afterprint`) | Acionamento e restauração do estado de impressão |
| CSS `@media print` e unidades físicas (`mm`, `pt`) | Isolamento e dimensionamento da etiqueta em folha A4 |

**Limitações conhecidas:** a leitura do QR Code pela câmera dentro do TechTrack continua fora do escopo (a etiqueta é lida por qualquer leitor externo), e os dados completos permanecem locais ao navegador em `localStorage`.

---

#### Perguntas prováveis do professor e respostas

- **Por que o QR Code não contém um link direto para `equipamento.html?id=...`?**
  Porque o TechTrack não tem servidor nem banco de dados central. O `localStorage` só existe no navegador onde o cadastro foi feito; colocar os dados básicos em JSON dentro do QR Code permite identificar o equipamento em qualquer celular, mesmo offline.
- **Por que a biblioteca foi baixada em `js/vendor/` em vez de usar CDN?**
  Para atender ao requisito de funcionamento offline e sem dependências externas em tempo de execução (RNF-04), mantendo a licença MIT original no repositório.
- **Como o sistema imprime só a etiqueta sem criar outra página HTML?**
  Com `@media print` no `css/style.css`: as regras escondem os demais elementos na hora da impressão e definem o tamanho físico da etiqueta em milímetros (`80mm × 45mm`).
- **O QR Code é salvo no `localStorage`?**
  Não. Ele é gerado dinamicamente a partir do equipamento aberto na tela, evitando duplicação de dados e consumo desnecessário do limite de ~5 MB do `localStorage`.

---

### 6.10 Testes finais e preparação da apresentação ✅ Etapa 10

Esta seção reúne tudo o que você precisa para conduzir a apresentação acadêmica do TechTrack com segurança, clareza e domínio do código real.

---

#### Roteiro de demonstração sugerido (10 passos)

Antes de começar, abra o projeto via servidor estático local (ex.: `http://127.0.0.1:8000/`) em uma janela anônima/limpa e carregue a base fictícia pelo console com `dev/seed-demonstracao.js` (`TechTrackDemo.verificar()` → `TechTrackDemo.carregar()`), que gera **8** equipamentos, **4** operacionais, **2** em manutenção, **1** manutenção aberta, **1** atrasada, **2** garantias vencendo em 30 dias, **5** custos somando **R$ 640,50** e **14** eventos históricos.

1. **Introdução:** explique o problema (pequenas empresas controlam parque de TI em planilhas soltas) e o objetivo do TechTrack (gestão local, simples e 100% no navegador).
2. **Arquitetura:** mostre a pasta do projeto — 6 páginas HTML (MPA), 1 arquivo `css/style.css`, scripts JS separados por responsabilidade sob `window.TechTrack`, sem frameworks, sem backend e sem CDN.
3. **Cadastros (`cadastros.html`):** mostre os 3 locais e 4 técnicos (incluindo 1 inativo) e demonstre o bloqueio de exclusão por relacionamento (**RN-07**).
4. **Equipamentos (`equipamentos.html` e `equipamento.html`):** demonstre busca em tempo real (`input`), filtros combinados (`change`), validação de patrimônio único (**RN-01**) e abra **Detalhes** para mostrar situação operacional calculada (**RN-08**) e histórico do equipamento.
5. **Dashboard (`index.html`):** mostre os 6 indicadores calculados em tempo de execução e as 10 atividades mais recentes do histórico global.
6. **Manutenções (`manutencoes.html`):** mostre os filtros de situação/prioridade, o selo `.badge-atrasada` (**RN-09**), a restrição de 1 manutenção ativa por equipamento (**RN-05**) e o cancelamento preservando o registro no histórico (sem exclusão física).
7. **Relatórios (`relatorios.html`):** percorra os 4 relatórios — Equipamentos, Manutenções, Custos (destacando o custo `R$ 0,00` contabilizado e a data de conclusão obtida do histórico) e Garantias (`Vencida`, `Vence em até 30 dias` pela **RN-10**, `Vigente`).
8. **Backup (`relatorios.html`):** clique em **Exportar backup** (`techtrack-backup.json`), faça uma edição de teste, importe o backup mostrando a validação completa + `window.confirm()`, e comprove a restauração integral.
9. **QR Code (`equipamento.html`):** abra um equipamento, mostre o QR Code gerado localmente por `js/vendor/qrcode.min.js` (payload JSON UTF-8 sem URL), baixe o PNG (`Baixar QR Code`) e abra a pré-visualização de **Imprimir etiqueta** (`80 mm × 45 mm`).
10. **Encerramento:** destaque as limitações conhecidas (armazenamento local por navegador, sem sincronização entre dispositivos, sem autenticação, sem leitor de câmera) e possíveis evoluções futuras (backend/API REST, banco de dados e autenticação).

---

#### Conceitos da disciplina que você deve relacionar ao código

| Conceito da disciplina | Onde mostrar no código real |
|---|---|
| Estrutura semântica HTML5 | `<nav>`, `<header>`, `<main>`, `<section>`, `<article>`, `<footer>`, `aria-current="page"` nas 6 páginas |
| CSS Box Model | `box-sizing: border-box`, variáveis `--espaco-*`, margens, bordas e paddings em `css/style.css` |
| Flexbox e Grid | `body { display: flex }`, `.lista-indicadores`, `.form-grade`, `.backup-areas`, `.resumo-custos` |
| Position e Media Queries | `#nav-principal { position: sticky }`, breakpoints `1023px`, `767px`, `400px` e `@media print` |
| DOM e manipulação segura | `createElement`, `appendChild`, `removeChild` e `textContent` em todos os módulos (zero `innerHTML` autoral) |
| Eventos (`addEventListener`) | `DOMContentLoaded`, `click`, `submit` (`preventDefault`), `input`, `change` e `afterprint` |
| Arrays, objetos e funções | CRUD sobre as 5 coleções em `dados.dados`, `filter`, `sort`, `slice` e regras em `js/funcoes.js` |
| `JSON.stringify` e `JSON.parse` | Persistência em `js/armazenamento.js`, backup em `js/relatorios.js` e payload QR em `js/equipamentos.js` |
| `localStorage` (Web Storage) | Chave única `techtrack:data:v1`, leitura/escrita centralizada em `js/armazenamento.js` |
| Promises e `async/await` | Leitura assíncrona do arquivo selecionado com `await arquivo.text()` em `importarBackupJson()` |
| Criação dinâmica de arquivos e download | `new Blob()`, `URL.createObjectURL()`, `URL.revokeObjectURL()` e `<a download>` em `relatorios.js` |
| Canvas API (via `QRCode.js`) | `canvas.toDataURL("image/png")` em `obterDataUrlPngQrCode()` (`js/equipamentos.js`) |
| `window.print()` e `afterprint` | `imprimirEtiquetaEquipamento()` e limpeza da classe `imprimindo-etiqueta` no `body` |

---

#### 13 perguntas prováveis do professor e respostas diretas

1. **Por que o projeto não utiliza React ou Vue?**
   Porque o escopo são páginas HTML diretas com cadastros e consultas simples. JavaScript puro com manipulação direta do DOM resolve com menos complexidade e aplica exatamente o que foi estudado na disciplina.
2. **Por que não existe banco de dados?**
   Um banco de dados exige um servidor backend. O TechTrack é uma aplicação 100% frontend (site estático); o `localStorage` do navegador fornece persistência local suficiente para esse escopo.
3. **Qual é a diferença entre frontend e backend?**
   Frontend é tudo que roda no navegador do usuário (HTML, CSS, JavaScript, DOM, `localStorage`). Backend roda em um servidor remoto (APIs, autenticação, banco de dados compartilhado). Mesmo usando Live Server ou `python3 -m http.server`, ele só entrega arquivos estáticos — todo o processamento do TechTrack acontece no navegador.
4. **Como funciona o `localStorage`?**
   É um armazenamento chave-valor persistente por origem (domínio + porta), que guarda apenas texto (strings) até ~5 MB. Diferente de variáveis em memória, os dados continuam salvos após fechar ou recarregar o navegador.
5. **Por que os dados são guardados em um único objeto?**
   Porque um único envelope `{ versao, atualizadoEm, dados: { ... } }` sob a chave `techtrack:data:v1` simplifica leitura/gravação atômica, versionamento da estrutura e exportação/importação integral de backup.
6. **Por que as regras de negócio estão centralizadas?**
   Funções como `calcularSituacaoOperacional()` (RN-08), `manutencaoEstaAtrasada()` (RN-09), `garantiaProximaDoVencimento()` (RN-10) e `dataIsoValida()` ficam em `js/funcoes.js` para garantir uma única fonte de verdade em todas as páginas, evitando divergências entre Dashboard, listagens e Relatórios.
7. **Como a situação operacional é calculada?**
   Nunca é salva no equipamento. Em tempo de execução, `calcularSituacaoOperacional(equipamento, manutencoes)` retorna `inativo` ou `descartado` se essa for a situação administrativa; se for `ativo`, verifica se existe manutenção `aberta` ou `em_andamento` vinculada ao `equipamento.id` (`em_manutencao`), senão `operacional`.
8. **Como funciona a validação de relacionamentos?**
   Cada entidade referencia outra por ID (`localId`, `equipamentoId`, `tecnicoId`). Os formulários e `validarBackupCompleto()` (usando mapas `Object.create(null)`) verificam se os IDs referenciados existem e se exclusões não quebram vínculos (RN-07).
9. **Por que a importação utiliza `async/await`?**
   Porque ler um arquivo escolhido pelo usuário no `<input type="file">` (`arquivo.text()`) é uma operação assíncrona baseada em `Promise` — diferente do `localStorage`, que é síncrono. `async/await` permite tratar leitura, `JSON.parse()` e erros em um fluxo linear com `try/catch/finally`.
10. **Como o backup protege os dados existentes?**
    Nenhum dado é gravado antes de: leitura completa, `JSON.parse()`, validação integral de envelope/entidades/relacionamentos/RN-05 e confirmação explícita em `window.confirm()`. Em qualquer erro ou cancelamento, os dados atuais permanecem intactos; mesmo se o `localStorage` estiver corrompido, a área de importação continua habilitada para recuperação.
11. **Por que o QR Code não contém apenas uma URL?**
    Porque o `localStorage` é local de cada navegador. Um link aberto em outro celular não encontraria os dados daquele equipamento. Codificar os dados básicos em JSON dentro do QR Code permite identificar o ativo em qualquer leitor, mesmo offline.
12. **Como o sistema funciona sem internet?**
    Não há backend, APIs externas nem CDNs. Até a biblioteca `qrcode.min.js` foi incorporada localmente em `js/vendor/` com sua licença MIT.
13. **Quais são as principais limitações da aplicação?**
    Dados restritos ao navegador atual (~5 MB), ausência de sincronização entre dispositivos, ausência de login/permissões, relatórios tabulares sem gráficos elaborados e ausência de leitura de QR Code pela câmera interna.

---

#### Checklist de conferência visual manual (obrigatória antes da apresentação)

Como os testes da Etapa 10 executados pelo agente foram automatizados em Node.js (sem navegador gráfico), execute esta conferência manual no seu navegador usando `dev/seed-demonstracao.js`:

- **Breakpoints em todas as 6 páginas (`index.html`, `equipamentos.html`, `equipamento.html`, `manutencoes.html`, `cadastros.html`, `relatorios.html`):**
  - `1440px` (Desktop): nav lateral fixa, cards alinhados, formulários em 2 colunas, tabelas legíveis.
  - `768px` (Tablet): nav lateral reduzida, espaçamentos equilibrados, sem corte de texto.
  - `400px` e `360px` (Celular): nav horizontal no topo, sem overflow horizontal da página, tabelas rolando apenas dentro de `.tabela-wrapper`, botões com largura confortável.
- **Fluxos interativos no navegador:**
  - Conferir os 6 indicadores do Dashboard (`8`, `4`, `2`, `1`, `1`, `2`) e 10 atividades recentes.
  - Exportar `techtrack-backup.json`, editar um registro, reimportar o backup e confirmar a restauração.
  - Abrir `equipamento.html` de equipamentos de categorias diferentes, baixar o PNG, testar a leitura do QR Code pela câmera do celular e conferir a pré-visualização de **Imprimir etiqueta** (`80 mm × 45 mm`, somente a etiqueta visível).

---

#### Resumo dos testes automatizados da Etapa 10

- **Auditoria estrutural e de segurança:** 6 HTMLs e 9 arquivos JS autorais verificados com **0 achados** (zero `innerHTML` autoral, zero acesso direto a `localStorage` fora de `armazenamento.js`, zero IDs duplicados, zero CDNs).
- **Sintaxe (`node --check`):** aprovada em todos os arquivos JS.
- **Suítes automatizadas (Node.js):** Etapa 09 (`9/9`), Etapas 08.2 e 08.2.1 (`18/18`), Etapas 08 e 08.1 (`25/25`) e Regressões Etapas 05, 06, 07, 10 + colisões globais (`6/6`) — total de **58 blocos aprovados, 0 falhas**.
- *Limitações:* o script original de 60 testes da Etapa 04 não está versionado no repositório; testes visuais em navegador dependem da conferência manual acima.

## 7. Exemplos de código comentados

🔧 *Esta seção será preenchida com exemplos reais do código do projeto, à medida que as funcionalidades forem implementadas. Cada exemplo incluirá comentários explicando o que o código faz e qual conceito da aula ele demonstra.*

---

## 8. Funcionamento do localStorage e JSON

### O que é o localStorage?

O `localStorage` é uma funcionalidade do navegador que permite guardar informações de texto entre sessões. Diferente de uma variável JavaScript (que some quando você fecha a página), os dados no `localStorage` continuam lá até serem apagados manualmente ou pelo código.

### Como o TechTrack usa o localStorage?

Todos os dados do sistema — equipamentos, manutenções, locais, técnicos e histórico — ficam guardados em uma única entrada do `localStorage`, com a chave `techtrack:data:v1`.

O valor armazenado é uma string de texto no formato JSON. JSON é uma forma de representar objetos e arrays JavaScript como texto, que pode ser salvo e recuperado facilmente.

### A estrutura dos dados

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

### Como funciona na prática

🔧 *Exemplos de código reais serão adicionados quando `armazenamento.js` for implementado na etapa 03.*

O princípio geral é:

1. **Ler os dados:** pegar a string do localStorage e converter de volta para objeto JavaScript com `JSON.parse`.
2. **Modificar os dados:** trabalhar com o objeto normalmente (adicionar, editar, remover itens dos arrays).
3. **Salvar os dados:** converter o objeto para string com `JSON.stringify` e guardar no localStorage.

### Por que um único objeto?

Manter todos os dados em um único objeto facilita o backup. Ao exportar, basta pegar esse objeto e salvar como arquivo. Ao importar, basta validar e restaurar esse mesmo objeto. Também simplifica o código de leitura e escrita, pois há uma única função para ler e uma para salvar.

---

## 9. Manipulação do DOM e eventos

### O que é o DOM?

DOM significa *Document Object Model*. É a representação da página HTML como uma estrutura de objetos que o JavaScript consegue ler e modificar. Quando o sistema exibe uma tabela de equipamentos na tela, ele está criando elementos HTML via JavaScript e inserindo-os no DOM.

### Como o TechTrack usa o DOM?

🔧 *Exemplos reais serão adicionados conforme as funcionalidades forem implementadas.*

O projeto utiliza o DOM para:

- Renderizar tabelas com os dados lidos do localStorage.
- Mostrar e esconder formulários e mensagens de erro.
- Preencher campos de um formulário ao editar um registro existente.
- Atualizar os indicadores do dashboard sem precisar recarregar a página.

### Como funcionam os eventos?

Eventos são ações do usuário — clicar em um botão, enviar um formulário, digitar em um campo. O JavaScript "escuta" essas ações com o método `addEventListener` e executa uma função quando elas acontecem.

🔧 *Exemplos de código com `addEventListener` serão adicionados quando os formulários forem implementados nas etapas 04 a 06.*

---

## 10. Regras de negócio

As regras de negócio são as restrições e comportamentos que o sistema garante automaticamente. Conhecê-las é fundamental para explicar o projeto.

### RN-01 — Patrimônio único
Dois equipamentos não podem ter o mesmo número de patrimônio. Antes de salvar, o sistema verifica se já existe outro equipamento com o mesmo valor.

### RN-02 — Número de série único
O número de série é opcional, mas se preenchido, não pode se repetir entre equipamentos.

### RN-03 — Local obrigatório e válido
Todo equipamento precisa estar em um local. Não é possível cadastrar um equipamento sem selecionar um local que já esteja cadastrado no sistema.

### RN-04 — Restrição de manutenção para equipamento inativo ou descartado
Se um equipamento foi desativado ou descartado, o sistema não permite abrir uma nova manutenção para ele.

### RN-05 — Uma manutenção ativa por equipamento
Um equipamento não pode estar em duas manutenções ao mesmo tempo. Antes de permitir uma nova, o sistema verifica se já existe uma em andamento ou aberta.

### RN-06 — Técnico inativo não recebe manutenções
Se um técnico foi inativado, ele não pode receber novas atribuições de manutenção.

### RN-07 — Restrição de exclusão por relacionamento
O sistema não permite apagar um local que tenha equipamentos associados, nem um técnico que tenha manutenções associadas. Isso evita que dados fiquem sem referência válida.

### RN-08 — Situação operacional calculada
O sistema determina automaticamente se um equipamento está "operacional" ou "em manutenção" com base nas manutenções ativas. Esse valor nunca é preenchido manualmente — é sempre calculado.

### RN-09 — Manutenção atrasada
Uma manutenção com prazo definido que ainda não foi concluída e já passou da data limite é marcada automaticamente como atrasada.

### RN-10 — Garantia próxima do vencimento
Quando faltam 30 dias ou menos para a garantia de um equipamento vencer, o dashboard destaca esse equipamento como alerta.

---

## 11. Como o projeto é executado

### O que é um servidor estático local?

Quando você abre um arquivo HTML diretamente pelo sistema de arquivos (clicando duas vezes nele), o navegador usa o protocolo `file://`. Alguns navegadores restringem certas funcionalidades JavaScript nesse modo — por exemplo, leitura de arquivos locais pode se comportar de forma diferente.

Para evitar esses problemas, usa-se um **servidor estático local**: um programa simples que serve os arquivos do projeto como se fosse um site, mas rodando na sua própria máquina. Ele não processa nada no servidor — apenas entrega os arquivos HTML, CSS e JavaScript para o navegador. Todo o processamento ainda acontece no navegador.

### Como executar o TechTrack

🔧 *A ser detalhado quando a estrutura HTML estiver implementada (etapa 01).*

A forma recomendada é usar a extensão **Live Server** do VS Code (ou do Kiro IDE). Ela inicia um servidor estático local automaticamente ao abrir o projeto e atualiza a página quando um arquivo é salvo.

Passos gerais:
1. Abra a pasta do projeto no VS Code ou Kiro IDE.
2. Instale a extensão Live Server, se ainda não estiver instalada.
3. Clique com o botão direito no `index.html` e selecione "Open with Live Server".
4. O navegador abrirá o projeto em `http://localhost:5500` (ou porta similar).

**Importante:** o Live Server é apenas um servidor de arquivos. Ele não representa um backend, não processa dados e não conecta a um banco de dados. O TechTrack continua sendo uma aplicação 100% frontend.

---

## 12. Roteiro de demonstração

🔧 *O roteiro detalhado será elaborado quando as funcionalidades estiverem implementadas. Ele seguirá uma sequência lógica para demonstrar o sistema em funcionamento ao professor.*

### Sequência prevista

1. **Introdução** — apresentar o projeto e o problema que resolve.
2. **Cadastros auxiliares** — criar um local e um técnico responsável.
3. **Equipamentos** — cadastrar dois ou três equipamentos, mostrando as validações em ação.
4. **Dashboard** — mostrar os indicadores sendo calculados automaticamente.
5. **Manutenções** — abrir uma manutenção, mostrar a mudança na situação operacional do equipamento.
6. **Histórico** — mostrar os eventos registrados automaticamente.
7. **Relatórios** — exibir um relatório de equipamentos por categoria.
8. **Backup** — exportar os dados como JSON e importar de volta.
9. **QR Code** — gerar e baixar uma etiqueta. *(funcionalidade adicional)*

---

## 13. Conceitos para entender e explicar

Esta seção apresenta os conceitos técnicos mais importantes do projeto. O objetivo não é decorar respostas — é entender o suficiente para explicar com suas próprias palavras.

---

### Por que não usaram React ou Vue?

React e Vue resolvem problemas de aplicações com muita atualização de estado simultânea — como um feed de redes sociais ou um editor colaborativo. Para páginas HTML com operações simples de cadastro, JavaScript puro é suficiente e mais direto. Além disso, esses frameworks não foram estudados na disciplina.

---

### Por que não há um banco de dados?

Banco de dados exige um servidor rodando em algum lugar para receber e responder requisições. O TechTrack é uma aplicação frontend — todo o processamento acontece no navegador do usuário. Para o volume de dados de uma pequena empresa, o `localStorage` cumpre o papel de persistência sem essa complexidade.

---

### Como os dados não se perdem ao fechar o navegador?

O `localStorage` é diferente das variáveis JavaScript normais. Uma variável existe apenas enquanto a página está aberta. O `localStorage` guarda os dados no próprio navegador e eles continuam lá mesmo depois de fechar e reabrir — até que sejam apagados explicitamente.

---

### O que é o JSON.stringify e o JSON.parse?

O `localStorage` só consegue guardar texto. Os dados do sistema são objetos JavaScript (com arrays, números, booleanos etc.), que não podem ser guardados diretamente. O `JSON.stringify` converte um objeto para texto, permitindo salvá-lo. O `JSON.parse` faz o caminho inverso: converte o texto de volta para um objeto JavaScript para ser usado no código.

---

### Por que há uma versão na chave do localStorage (`v1`)?

Se a estrutura dos dados mudar em versões futuras do sistema, o código consegue detectar que os dados são de uma versão antiga e fazer a migração corretamente. Sem isso, dados antigos poderiam causar erros ou ser perdidos numa atualização.

---

### Por que um único objeto no localStorage em vez de uma chave por entidade?

Com um único objeto, exportar o backup é simples: basta pegar esse objeto e salvar como arquivo. Importar também é simples: validar e restaurar esse mesmo objeto. Se houvesse uma chave por entidade (uma para equipamentos, outra para manutenções etc.), seria necessário ler e escrever várias chaves ao mesmo tempo, e o backup exigiria lógica adicional para reunir tudo.

---

### O que é um servidor estático local e por que é diferente de um backend?

Um servidor estático local (como o Live Server) apenas entrega os arquivos — HTML, CSS e JavaScript — para o navegador. Ele não executa lógica, não acessa banco de dados e não processa dados. É equivalente a abrir o arquivo diretamente no navegador, mas sem as restrições do protocolo `file://`. Todo o processamento do TechTrack acontece no navegador, não no servidor.

---

### Por que o CSS não usa framework?

Usar Bootstrap ou Tailwind geraria o estilo automaticamente, mas o código CSS real ficaria escondido. Para uma disciplina que ensina CSS, faz mais sentido escrever o estilo diretamente — assim você consegue explicar por que um elemento está posicionado de determinada forma, qual propriedade controla o espaçamento e como o layout se adapta a diferentes tamanhos de tela.

---

## 14. Limitações e decisões técnicas

### Limitações conhecidas

| Limitação                           | Motivo                                                                |
|-------------------------------------|-----------------------------------------------------------------------|
| Dados ficam apenas no navegador     | Sem backend, não há sincronização entre dispositivos ou usuários      |
| Sem controle de acesso              | Fora do escopo; qualquer pessoa com acesso ao computador vê os dados  |
| Sem gráficos elaborados             | Relatórios usam tabelas; gráficos demandariam biblioteca extra        |
| Sem leitura de QR Code pela câmera  | Requereria acesso à câmera; fora do escopo desta versão               |
| Limite de ~5 MB no localStorage     | Suficiente para o uso previsto, mas não escalável                     |

### Decisões técnicas

| Decisão                         | Alternativa considerada        | Por que foi escolhida                                        |
|---------------------------------|--------------------------------|--------------------------------------------------------------|
| MPA (múltiplas páginas HTML)    | SPA (página única com JS)      | Mais simples, mais próxima das aulas, mais fácil de explicar |
| Formulários embutidos nas páginas | Páginas separadas por formulário | Menos arquivos, navegação mais direta                      |
| Um único arquivo CSS            | Múltiplos arquivos CSS         | Projeto de porte pequeno; um arquivo é mais simples de manter|
| Um único objeto no localStorage | Uma chave por entidade         | Facilita backup e importação; código mais simples            |
| CSS escrito manualmente         | Bootstrap ou Tailwind          | Exige compreensão real do CSS; exigência do escopo           |
| qrcode.js local                 | CDN ou API de QR Code          | Funciona offline; sem dependência externa                    |

---

## 15. Roadmap

| Etapa | Descrição                                        | Situação       |
|-------|--------------------------------------------------|----------------|
| 00    | Fundação e documentação                          | ✅ Concluída    |
| 00.1  | Alinhamento documental                           | ✅ Concluída    |
| 01    | Estrutura HTML e navegação                       | ✅ Concluída    |
| 02    | Identidade visual e CSS responsivo               | ✅ Concluída    |
| 03    | Modelagem de dados e localStorage                | ✅ Concluída   |
| 03.1  | Refinamento do armazenamento local               | ✅ Concluída   |
| 03.2  | Preservação de conteúdo inválido                 | ✅ Concluída   |
| 04    | CRUD de locais e técnicos                        | ✅ Concluída    |
| 05    | CRUD de equipamentos                             | ✅ Concluída    |
| 06    | CRUD de manutenções                              | ✅ Concluída    |
| 07    | Dashboard e histórico                            | ✅ Concluída    |
| 08    | Relatórios e backup                              | ✅ Concluída   |
| 09    | QR Code e etiquetas                              | ✅ Concluída   |
| 10    | Testes, refinamento e preparação da apresentação | ✅ Concluída   |

---

*Última atualização: Etapa 10 — Testes finais, refinamento e preparação da apresentação.*
*Este documento será expandido a cada etapa de implementação.*
