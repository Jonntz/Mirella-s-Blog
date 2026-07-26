# Ligando o Notion (última etapa)

Enquanto as env vars `NOTION_*` estiverem vazias, o blog roda com **dados mock**.
Preencha as três variáveis (`.env`) para trocar a fonte para o Notion — nenhuma mudança de código é
necessária: a seleção é automática (`hasNotionEnv()` em [src/lib/data/index.ts](src/lib/data/index.ts)).

## 1. Criar a integração
1. Acesse <https://www.notion.so/my-integrations> → **New integration** (interna).
2. Copie o **Internal Integration Token** → `NOTION_TOKEN`.

## 2. Criar as DUAS bases (databases)

### Base **Categorias**
| Propriedade | Tipo | Observação |
|---|---|---|
| **Name** | Title | Nome da categoria |
| **Slug** | Text (rich_text) | Opcional — se vazio, gerado a partir do nome |
| **Description** | Text | Descrição curta (cards/página da categoria) |
| **Order** | Number | **Ordena o menu** — menor aparece primeiro |
| **Published** | Checkbox | Opcional — desmarcado oculta a categoria |

> A **contagem de posts** por categoria é **derivada** automaticamente (não precisa de propriedade).

### Base **Posts**
| Propriedade | Tipo | Observação |
|---|---|---|
| **Title** | Title | Título do post |
| **Slug** | Text | Opcional — se vazio, gerado do título |
| **Category** | **Relation → Categorias** | Vincula o post a **uma** categoria |
| **Excerpt** | Text | Resumo (hero/cards/lead do artigo) |
| **Cover** | Files & media | Capa (também aceita a *page cover*) |
| **Date** | Date | Data de publicação |
| **Author** | Text ou Person | Autor (padrão: "Mirella Ferraz") |
| **Tags** | Multi-select | Tags exibidas ao final do artigo |
| **Published** | Checkbox | Opcional — desmarcado oculta o post |

O **corpo do artigo** são os blocos da página do Notion (parágrafos, H2/H3, citação, lista, imagem
com legenda, código, divisor). O **TOC** e o **tempo de leitura** são calculados a partir do conteúdo.

> Nomes em **inglês ou português** são aceitos (ex.: `Category`/`Categoria`, `Order`/`Ordem`).
> O adapter também detecta o título por tipo, então o nome da propriedade Title é livre.

> **As duas bases podem ser _inline_ na mesma página** (ex.: uma página "Blog Mirella's" com as
> tabelas Categorias e Posts uma embaixo da outra). Funciona igual — só atente para os passos 3/4 abaixo.

## 3. Compartilhar as bases com a integração
No Notion atual o menu chama-se **Conexões** (não "Connections"):
- **Recomendado (pega as duas de uma vez):** na **página** que contém as tabelas, clique no **•••**
  do canto superior direito (ao lado de *Compartilhar*) → role até **Conexões** → **+ Adicionar conexões**
  → busque o nome da integração → confirme. A conexão **desce para os bancos inline** da página.
- **Por base:** passe o mouse sobre a tabela → **•••** no canto superior direito **do bloco da tabela**
  (não o da página) → **Conexões** → adicione a integração.

Sem isso, a API não enxerga a base. Cada base precisa estar conectada (ou herdar a conexão da página).

## 4. Pegar os IDs das bases
**Jeito fácil (recomendado):** com o `NOTION_TOKEN` já no `.env`, rode:
```bash
yarn notion:check
```
Ele confirma o token e **lista todas as bases visíveis com o ID pronto para colar** no `.env`
(além de validar os IDs já preenchidos). Se uma base não aparecer, falta conectá-la (passo 3).

**Na mão:** abra a tabela como página cheia (ícone **⤢ / Abrir como página**) — o ID é o trecho de
32 caracteres na URL, **antes** do `?v=` (o `?v=` é o id da *visualização*, não serve):
`https://www.notion.so/workspace/<DATABASE_ID>?v=<VIEW_ID>`
- Posts → `NOTION_POSTS_DB_ID`
- Categorias → `NOTION_CATEGORIES_DB_ID`

## 5. Preencher `.env` e rodar
```bash
NOTION_TOKEN=ntn_xxx
NOTION_POSTS_DB_ID=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
NOTION_CATEGORIES_DB_ID=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```
```bash
yarn dev     # agora lê do Notion
```

Ordenar as categorias pelo campo **Order** no Notion reflete no menu; vincular um post a uma
categoria (relation) faz ele aparecer no feed daquela categoria. O conteúdo é cacheado por ISR
(`revalidate: 3600s`) — ajuste em [src/lib/layout-props.ts](src/lib/layout-props.ts).

> **Imagens do Notion expiram** (URLs S3 temporárias). Já há `images.remotePatterns` em
> [next.config.js](next.config.js); para produção, considere proxy/cache das capas (design-system §12).

## Troubleshooting

**`Databases with multiple data sources are not supported in this API version.`**
O banco ficou com **mais de uma fonte de dados** (aparecem abas "Tabela | Tabela" no topo, e o título
some da busca da integração). A API estável (`2022-06-28`) não suporta isso. Conserto:
1. Abra o banco → clique na aba da fonte **extra** (ex.: "New data source").
2. Na setinha ⌄ ao lado do nome da fonte (ou no "•••" → **Gerenciar fontes de dados**) → **Excluir fonte de dados**.
3. Deixe só a fonte que tem suas colunas (Nome/Slug/Description/Order). Rode `yarn notion:check` de novo.

**A integração não aparece na busca de "Conexões".** Integrações internas não são listadas junto dos
conectores (Google Drive, GitHub…). Conecte pela **página-mãe** ("•••" → Conexões) — a conexão desce para
os bancos inline. Se o `yarn notion:check` já lista/valida os bancos, a conexão está OK mesmo sem achar na busca.
