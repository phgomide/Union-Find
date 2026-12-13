# Union-Find — notas da aula

Os blocos de código são fragmentos literais de `union_find.c`, sem comentários. Cada legenda indica a função e o recorte; validações e partes não mostradas permanecem no arquivo C. O projeto usa Find iterativo com compressão e Union por tamanho.

## Página 1 — Capa
Union-Find acompanha grupos que recebem conexões ao longo do tempo.

## Página 2 / 01 — Conexões dinâmicas
Uma ligação nova pode unir duas equipes. Não precisamos guardar cada par de pessoas conectadas.

## Página 3 / 02 — O contrato
`uf_create(n)` inicializa os n elementos de índices 0 a n − 1 em grupos separados; `uf_find(uf, x)` devolve o elemento raiz; `uf_union(uf, a, b)` só une conjuntos com raízes diferentes. Raízes iguais significam mesmo conjunto. O representante pode mudar numa união.

## Página 4 / 03 — Empresa e grupos
Tecnologia tem raiz A, Design tem raiz B. A e B são representantes algorítmicos, não necessariamente chefes reais. Ligações de pai não preservam um organograma; responsável e nome do departamento são dados separados.

## Página 5 / 04 — Árvore no vetor
O vetor armazena pais imediatos: `uf->parent[3]=2`, `uf->parent[2]=0` e `uf->parent[0]=0`. A raiz aponta para si. Um mapa separado pode associar nomes a índices; a árvore não exige nós alocados individualmente.

## Página 6 / 05 — Iniciar e buscar
`uf_create(n)` inicializa todos os n elementos separados, não adiciona um elemento a uma estrutura existente. Para n=1, `uf->parent[0] = 0`, `uf->size[0] = 1` e `uf->groups = 1`. `uf_find(uf, 0)` mostra `Caminho: 0` e retorna 0; o primeiro `while` não executa porque 0 já é raiz. Em seguida, a página 7 mostra buscas em árvores com vários elementos. O fragmento de `uf_create` inicializa `uf->parent[i] = i` e `uf->size[i] = 1`. O fragmento de `uf_find` preserva `x` em `root`, percorre os pais e imprime o caminho; depois vem a compressão mostrada na página 8. As validações e o restante das funções não aparecem no slide.

## Página 7 / 06 — Encontrar a raiz
A busca de Pedro percorre Pedro → Pleno → Sênior → A. A busca de Duda retorna B. Portanto, estão em grupos diferentes. A busca básica não muda as setas. Compressão, vista a seguir, pode mudá-las.

## Página 8 / 07 — Compressão
Exemplo independente: antes, parent=[0,0,0,2,0,4,4,6]. O primeiro laço de `uf_find(uf, 7)` percorre 7 → 6 → 4 → 0 e encontra root=0, mantendo x=7. O segundo laço, mostrado no slide, guarda em next o pai antigo, aponta o nó atual para root e avança para next. Assim, só os nós do caminho são ajustados; parent[4] já era 0. Depois, parent=[0,0,0,2,0,4,0,0]. Os nós 3 e 5 não foram visitados e continuam apontando para 2 e 4. No código real, uf->parent é o vetor pai do desenho; o trecho omite validação, primeiro laço e retorno de root.

## Página 9 / 08 — Unir as raízes
O fragmento de `uf_union`, após as validações, encontra as raízes usando o Find real. Se forem iguais, retorna 0 sem união nem redução da contagem; as buscas podem ter comprimido caminhos. Caso contrário, liga a raiz menor à maior, soma tamanhos na raiz sobrevivente, decrementa `groups` e retorna 1. No empate, `ra` permanece raiz.

## Página 10 / 09 — Unir departamentos
A união dos grupos de Pedro e Duda encontra A e B. A equipe A tem cinco pessoas e B, quatro; por tamanho, B aponta para A. Todos passam a ter representante A, sem mover cada pessoa individualmente. O desenho usa busca sem compressão, mantendo as demais ligações. A política por tamanho será formalizada adiante.

## Página 11 / 10 — Quando vira fila
Exemplo hipotético sem heurísticas: com parent[raizB]=raizA, uniões conceituais (1,0), (2,1), (3,2) geram parent=[1,2,3,3]. A busca de 0 segue 0 → 1 → 2 → 3. Essa política não é a do programa; sem heurísticas, Find e Union podem levar O(N) no pior caso.

## Página 12 / 11 — União por tamanho
Tamanho é o número de elementos do conjunto e é mantido nas raízes; inicialmente cada raiz tem tamanho 1. Aqui a raiz 0 representa três elementos e a raiz 4 representa quatro. Faça `uf->parent[0]=4`, `uf->size[4]=7` e reduza `uf->groups` em 1. Em empate, esta convenção mantém a primeira raiz. Para raízes iguais, não some tamanhos nem reduza grupos. Rank é uma alternativa opcional à política por tamanho, não uma exigência nem uma segunda política a somar a ela.

## Página 13 / 12 — Custo por operação
Sem heurísticas, pior caso O(N). Apenas união por tamanho (ou, alternativamente, rank) limita o pior caso a O(log N). Com compressão e uma dessas políticas, o custo é O(α(N)) amortizado por operação em uma sequência, sob as hipóteses usuais; não é uma garantia constante por chamada. Inicialização custa O(N).

## Página 14 / 13 — Onde usar
Redes: componentes conectados. Imagens: unir pixels de primeiro plano vizinhos segundo a vizinhança escolhida. Kruskal: processar arestas por peso e aceitar as que ligam raízes distintas; Union-Find é apenas parte do algoritmo. A estrutura não desfaz ligações arbitrárias nem enumera membros sozinha; para listar funcionários, percorra os elementos ou mantenha dados adicionais.

## Página 15 / 14 — Ligações e raízes
Retome: Find devolve a raiz, Union liga raízes diferentes; tamanho e compressão atuam em momentos diferentes. A raiz não precisa ser o chefe real. Se as raízes já forem iguais, a quantidade de grupos permanece igual. Os blocos apresentados são recortes literais do código real, sem comentários.
