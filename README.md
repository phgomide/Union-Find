
# Union-Find em C

Projeto desenvolvido para a disciplina de Estrutura de Dados I da UFPB. A proposta é implementar a estrutura Union-Find e mostrar, no terminal e em um visualizador interativo, como os elementos são organizados em conjuntos disjuntos.

O repositório também inclui os slides usados para explicar o algoritmo e suas aplicações.

## Como funciona

No início, cada elemento pertence a um grupo separado e é sua própria raiz. A operação Find encontra a raiz de um elemento; Union une dois grupos quando suas raízes são diferentes. Dois elementos pertencem ao mesmo grupo quando têm a mesma raiz.

A implementação em C usa duas otimizações:

- **União por tamanho:** a raiz do grupo menor passa a apontar para a raiz do grupo maior.
- **Compressão de caminho:** após encontrar a raiz, a busca atualiza os elementos percorridos para apontarem diretamente para ela.

Com as duas otimizações, uma sequência de operações tem custo amortizado de O(α(N)) por operação, em que α é a função inversa de Ackermann. A criação da estrutura custa O(N) em tempo e espaço.

## Executando o programa em C

São necessários GCC com suporte a C17 e Make. Na pasta do projeto, execute:

```sh
make run
```

O comando compila os arquivos `main.c` e `union_find.c`, gera `output/union_find` e executa o programa. O exemplo ativo começa com seis grupos, realiza quatro chamadas de Union e termina com três grupos. A última união é repetida, então a contagem não muda. As buscas também imprimem no terminal os caminhos percorridos até as raízes.

O arquivo `main.c` contém outras duas etapas comentadas: uma busca em um único elemento e uma demonstração da compressão de caminho. Para executá-las, deixe apenas o bloco desejado ativo e compile novamente.

## Visualizador interativo

Abra `visualizador/index.html` em um navegador. A interface permite criar e mover vértices, selecionar elementos, executar Find e Union e comparar grupos. Também é possível acompanhar os vetores de pais e tamanhos, escolher exemplos da apresentação e avançar pelas operações passo a passo.

O visualizador permite alternar a compressão de caminho e a política de união para comparar comportamentos. Ele executa uma simulação em JavaScript, não o código C. Por isso, as variantes sem essas otimizações servem para estudo e diferem da implementação em `union_find.c`. A adição e a remoção de vértices são recursos do visualizador, não operações do TAD em C. As fontes da interface são carregadas pelo Google Fonts quando há conexão.

## Funções da implementação

As funções públicas estão declaradas em `union_find.h`. Os elementos são identificados por índices de `0` a `n - 1`.

| Função | Descrição |
| --- | --- |
| `uf_create(n)` | Cria a estrutura para `n` elementos. Retorna `NULL` se `n` não for positivo ou se houver falha de alocação. |
| `uf_find(uf, x)` | Retorna a raiz de `x`, imprime o caminho percorrido e aplica compressão. Retorna `-1` para entrada inválida. |
| `uf_union(uf, a, b)` | Une os grupos e retorna `1`; retorna `0` se já pertencem ao mesmo grupo ou `-1` para entrada inválida. |
| `uf_groups(uf)` | Retorna a quantidade de grupos ou `-1` se a estrutura for `NULL`. |
| `uf_destroy(uf)` | Libera a memória da estrutura. O ponteiro de quem chamou não é alterado automaticamente. |

## Arquivos do projeto

```text
.
├── main.c                     Exemplos executados no terminal
├── union_find.c               Implementação da estrutura
├── union_find.h               Interface das funções
├── Makefile                   Compilação e execução
├── visualizador/              Interface interativa em HTML, CSS e JavaScript
└── apresentacao/              Slides em PDF e HTML, notas, fontes e imagens
```

Os slides estão em `apresentacao/Union_Find_Aula.pdf` e as notas de apoio em `apresentacao/Notas_Aula.md`.
