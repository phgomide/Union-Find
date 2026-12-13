#ifndef UNION_FIND_H
#define UNION_FIND_H

typedef struct union_find UnionFind;

UnionFind *uf_create(int n);
/*
Cria uma estrutura Union-Find para n elementos, com índices de 0 a n - 1.
No início, cada elemento é raiz de si mesmo e forma um grupo separado.

Em caso de sucesso, retorna um ponteiro com o endereço da estrutura criada
na memória dinâmica. Em caso de falha, retorna NULL, assim como vimos
em diversas outras estruturas durante o período. A estrutura permanece
válida após a função terminar, até ser liberada por uf_destroy que fará seu free.
*/

void uf_destroy(UnionFind *uf);
/*
Libera os vetores alocados para os pais e os tamanhos e, depois, a própria
estrutura. A quantidade de grupos é um campo da estrutura e não precisa de
um free separado. Liberar os blocos evita vazamento de memória.

A função recebe uma cópia do endereço: depois da liberação, ela não altera
o ponteiro de quem a chamou. Quem chamou deve atribuir NULL à sua variável
se quiser evitar que ela continue guardando um endereço inválido.
*/

int uf_find(UnionFind *uf, int x);
/*
Recebe o endereço da estrutura e o índice x de um elemento dessa estrutura.
Para um índice válido, segue os pais até encontrar e retornar a raiz do
conjunto de x. E como dito anteriormente nos slides, isso acontecerá
quando raiz apontar para si mesma.

Na versão com compressão de caminho, a busca também atualiza os pais dos
elementos percorridos para encurtar buscas futuras. A implementação deve
validar a estrutura e o índice antes de acessar os vetores, e combinamos usar
-1 para indicar uma entrada inválida, pois os índices válidos não são negativos.
*/

int uf_union(UnionFind *uf, int a, int b);
/*
Recebe o endereço de uma estrutura Union-Find e os índices a e b de dois
elementos dessa mesma estrutura. Primeiro encontra a raiz de cada elemento.

Se as raízes forem diferentes, liga a raiz do grupo menor à raiz do maior,
atualiza o tamanho do grupo resultante e diminui a quantidade de grupos.
Se forem iguais, os elementos já estão no mesmo grupo e a contagem não muda.
O Find com compressão ainda pode encurtar caminhos mesmo nesse segundo caso.

Combinamos retornar 1 quando a união é realizada, 0 quando os elementos já
estão conectados e -1 se a estrutura ou algum índice for inválido.
*/

int uf_groups(const UnionFind *uf);
/* Essa aqui vai ser uma função extra, seu papel não será fundamental para a gente
a princípio no algoritmo, ela vai servir apenas para simplificar a apresentação
dos dados no terminal pois ela retorna a quantidade atual de grupos ou -1 se uf for NULL. */

#endif