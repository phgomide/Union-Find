#include "union_find.h"
#include <stdio.h>

int main(void){
    // Para a apresentação, mantenha somente um dos blocos abaixo ativo.

    // ETAPA 1: FIND COM UM ÚNICO ELEMENTO
    // {
    //     UnionFind *uf = uf_create(1);
    //     if(uf == NULL){
    //         printf("Não foi possível criar a estrutura.\n");
    //         return 1;
    //     }

    //     printf("\nFIND: ELEMENTO ÚNICO\n");
    //     printf("Criamos o elemento 0, que começa apontando para si mesmo.\n");
    //     printf("\nBusca de 0. Raiz encontrada: %d\n", uf_find(uf, 0));
    //     uf_destroy(uf);
    // }

    // ETAPA 2: FIND COM CAMINHO DE VÁRIOS ELEMENTOS
    // {
    //     UnionFind *uf = uf_create(6);
    //     if(uf == NULL){
    //         printf("Não foi possível criar a estrutura.\n");
    //         return 1;
    //     }

    //     // Preparação: forma o caminho 3 -> 2 -> 0.
    //     printf("\nPreparando os grupos com Union:\n");
    //     uf_union(uf, 0, 1);
    //     uf_union(uf, 2, 3);
    //     uf_union(uf, 0, 2);

    //     printf("\nPrimeira busca de 3:\n");
    //     int raiz = uf_find(uf, 3);
    //     printf("Raiz: %d\n", raiz);
    //     printf("\nSegunda busca de 3 na mesma estrutura:\n");
    //     raiz = uf_find(uf, 3);
    //     printf("Raiz: %d\n", raiz);
    //     uf_destroy(uf);
    // }
    // FIM DA ETAPA 2

    // ETAPA 3: UNION E QUANTIDADE DE GRUPOS
    {
        UnionFind *uf = uf_create(6);
        if(uf == NULL){
            printf("Não foi possível criar a estrutura.\n");
            return 1;
        }

        printf("Grupos iniciais: %d\n", uf_groups(uf));
        uf_union(uf, 0, 1);
        printf("Após Union(0, 1): %d grupos\n", uf_groups(uf));
        uf_union(uf, 1, 2);
        printf("Após Union(1, 2): %d grupos\n", uf_groups(uf));
        uf_union(uf, 3, 4);
        printf("Após Union(3, 4): %d grupos\n", uf_groups(uf));
        uf_union(uf, 0, 2);
        printf("Após Union(0, 2), repetida: %d grupos\n", uf_groups(uf));
        uf_destroy(uf);
    }
    // FIM DA ETAPA 3

    return 0;
}