# TechTrack

Sistema web de gerenciamento de equipamentos de informática e manutenções de TI.

---

## Objetivo acadêmico

Projeto desenvolvido para a disciplina de **Desenvolvimento Web** da **UTFPR**.

O objetivo é construir uma aplicação web funcional, organizada e com boa apresentação, aplicando os conteúdos estudados na disciplina: HTML5, CSS3, JavaScript, DOM, eventos, localStorage e JSON.

---

## Tecnologias

- HTML5
- CSS3 (Flexbox, Grid, Media Queries)
- JavaScript puro
- localStorage (Web Storage)
- JSON

Sem frameworks, sem backend, sem dependências externas em tempo de execução (sem CDN).
A biblioteca `qrcode.js` (`davidshimjs/qrcodejs`, licença MIT) está incorporada localmente em `js/vendor/`.

---

## Estrutura de diretórios

```
TechTrack/
│
├── index.html              # Dashboard (página inicial)
├── equipamentos.html       # Inventário e cadastro de equipamentos
├── equipamento.html        # Detalhes de um equipamento
├── manutencoes.html        # Gerenciamento de manutenções
├── cadastros.html          # Locais e técnicos
├── relatorios.html         # Relatórios e backup
│
├── css/
│   └── style.css           # Estilos globais, layout e responsividade ✅
│
├── js/
│   ├── dados.js            # Estrutura global, constantes, estrutura inicial e validação ✅
│   ├── funcoes.js          # gerarId(), datas locais, RN-08, RN-09 (atrasos) e RN-10 (garantias) ✅
│   ├── armazenamento.js    # carregarDados() e salvarDados() ✅
│   ├── cadastros.js        # CRUD de locais e técnicos ✅
│   ├── equipamentos.js     # CRUD de equipamentos, filtros, histórico e detalhes ✅
│   ├── manutencoes.js      # CRUD de manutenções, atrasos, filtros e histórico ✅
│   ├── dashboard.js        # Indicadores calculados do painel e atividades recentes ✅
│   ├── relatorios.js       # Relatórios gerenciais e backup JSON ✅
│   └── vendor/
│       ├── qrcode.min.js         # Biblioteca local QRCode.js (MIT) ✅
│       └── LICENSE-qrcodejs.txt  # Licença MIT da biblioteca QRCode.js ✅
│
└── assets/
    └── imagens/
```

---

## Módulos

| Módulo              | Página               | Descrição                                                        |
|---------------------|----------------------|------------------------------------------------------------------|
| Dashboard           | `index.html`         | Indicadores calculados automaticamente e atividades recentes     |
| Equipamentos        | `equipamentos.html`  | Inventário com pesquisa, filtros e formulário de cadastro/edição |
| Detalhe             | `equipamento.html`   | Dados completos, histórico e manutenções do equipamento          |
| Manutenções         | `manutencoes.html`   | Lista e formulário de manutenções                                |
| Cadastros           | `cadastros.html`     | Gerenciamento de locais e técnicos responsáveis                  |
| Relatórios e Backup | `relatorios.html`    | Relatórios tabulares, exportação e importação de dados           |

---

## Prioridades das funcionalidades

**Essenciais:** dashboard, CRUD de equipamentos, manutenções, locais, técnicos, histórico, pesquisa, filtros e persistência.

**Complementares:** relatórios tabulares, alertas de garantia e atraso, backup JSON.

**Adicionais:** geração de QR Code e download de etiquetas.

---

## Roadmap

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

## Como executar

A aplicação é um site estático — não há servidor de aplicação, banco de dados ou processamento fora do navegador.

A forma recomendada é usar um servidor estático local, como a extensão **Live Server** do VS Code:

1. Abra a pasta do projeto no VS Code ou Kiro IDE.
2. Clique com o botão direito em `index.html`.
3. Selecione **"Open with Live Server"**.
4. O navegador abrirá o projeto em `http://localhost:5500` (ou porta similar).

> O Live Server apenas serve os arquivos para o navegador. Ele não representa um backend nem processa dados. O TechTrack continua sendo 100% frontend.

A abertura direta via `file://` (clicando duas vezes no arquivo) pode funcionar na maioria dos navegadores, mas o comportamento do localStorage pode variar. Recomenda-se o servidor estático local para evitar inconsistências.

> **Situação final (Etapa 10 concluída — validação automatizada e documentação):** todas as funcionalidades essenciais, complementares e adicionais do TechTrack estão implementadas 100% no frontend via `localStorage` — cadastros auxiliares (`cadastros.js`), equipamentos e detalhes com QR Code/etiqueta (`equipamentos.js` + `js/vendor/qrcode.min.js`), manutenções (`manutencoes.js`), Dashboard com histórico global (`dashboard.js`), Relatórios gerenciais com backup JSON (`relatorios.js`) e ferramenta auxiliar de demonstração (`dev/seed-demonstracao.js`). Os testes automatizados e a auditoria de código foram concluídos com sucesso; a conferência visual manual em navegador (incluindo breakpoints `1440px`, `768px`, `400px`, `360px` e pré-visualização de impressão) deve ser realizada pelo responsável antes da apresentação.

### Limitações conhecidas

- Os dados ficam armazenados localmente no navegador (`localStorage`, limite ~5 MB por origem), sem sincronização entre dispositivos ou usuários.
- Sem backend, banco de dados remoto ou autenticação.
- Relatórios apresentados em tabelas e indicadores numéricos (sem biblioteca de gráficos).
- A leitura de QR Code pela câmera dentro da aplicação está fora do escopo (a etiqueta é lida por qualquer leitor externo).

---

## Ferramenta local de dados de demonstração (desenvolvimento)

Para facilitar testes visuais e apresentações locais, o repositório inclui o script auxiliar `dev/seed-demonstracao.js`. Ele **não faz parte das funcionalidades do produto** e **não é carregado por nenhuma página HTML**.

### Como carregar manualmente pelo console do navegador

1. Inicie um servidor estático local (por exemplo, em `http://127.0.0.1:8000/`) e abra o Dashboard (`index.html`).
2. Abra o **Console** das ferramentas do desenvolvedor (**F12**) e carregue o script:

```javascript
var script = document.createElement("script");
script.src = "/dev/seed-demonstracao.js";
document.head.appendChild(script);
```

3. Verifique o estado atual do ambiente e da base (somente leitura):

```javascript
TechTrackDemo.verificar();
```

4. Se o ambiente for local e todas as cinco coleções estiverem vazias, carregue os dados fictícios:

```javascript
TechTrackDemo.carregar();
```

### Restrições e proteções

- O bloqueio de host (`localhost` ou `127.0.0.1`) ocorre **antes de qualquer acesso ao armazenamento**.
- `TechTrackDemo.verificar()` usa `TechTrack.lerDadosSemInicializar()`: nunca grava dados e não cria a chave vazia caso ela ainda não exista.
- `TechTrackDemo.carregar()` só permite gravação quando a chave não existe ou todas as cinco coleções (`equipamentos`, `manutencoes`, `locais`, `tecnicos`, `eventos`) estão vazias — nunca sobrescreve, mescla ou apaga dados existentes ou corrompidos.
- O carregamento exige confirmação explícita via `window.confirm()` e só persiste o seed após essa confirmação, em uma única chamada a `TechTrack.salvarDados()`. Se o usuário cancelar, nenhuma gravação ocorre e uma chave inexistente continua ausente.
- Gera 3 locais, 4 técnicos, 8 equipamentos, 6 manutenções e 14 eventos com datas relativas ao dia atual.

---

## Documentação

| Arquivo                    | Conteúdo                                                        |
|----------------------------|-----------------------------------------------------------------|
| `PROJECT_SPEC.md`          | Especificação técnica e funcional completa                      |
| `GUIA_DE_APRESENTACAO.md`  | Guia didático para o aluno estudar e apresentar o projeto       |

---

## Repositório

[github.com/VictorGHss/TechTracker-WebClienteUTFPR](https://github.com/VictorGHss/TechTracker-WebClienteUTFPR)
