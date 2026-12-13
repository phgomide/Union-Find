#include "union_find.h"
#include <stdlib.h>
#include <stdio.h>

struct union_find{
    int *parent; // Aponta para o vetor de inteiro que é o pai
    int *size; // Aponta para o tamanho de cada grupo dado todos os elementos
    int count; // Quando elementos existem
    int groups; // Quantos grupos existem
};

UnionFind *uf_create(int n){
    // Primeiro verificar se o n é positivo, afinal para demonstrar o algoritmo
    // Precisamos ter pelo menos 1 elemento para visualizar
    if(n <= 0){
        return NULL;
    }

    // Hora de criar no heap o espaço para alocar os dados e retornar o endereço
    UnionFind *uf = malloc(sizeof(UnionFind));
    
    // Agora verificamos se o malloc conseguiu reserver a memória
    if(uf == NULL){
        return NULL;
    }

    // Alocação n inteiros de espaço no vetor dos pais
    uf->parent = malloc(n * sizeof(int));
    if(uf->parent == NULL){
        free(uf); // Primeiro liberamos o heap para nao causar vazamento de memória
        return NULL; // Agora sim retornamos NULL
    }

    uf->size = malloc(n * sizeof(int));
    if(uf->size == NULL){
        free(uf->parent);
        /*
        Um breve comentário sobre o pq damos free(uf->parent):
            Basiscamente para que a gente possa criar o conjunto Universo que
            terá todos os dados/grupos/elementos que vamos manipular depois,
            precisamos que essa sequência de alocações funcione, mas caso no
            size ele falhe, por exemplo, teríamos que ir voltando nossos passos
            e liberando a memória que havia sido alocada anteriormente,
            só poderemos dar a criação como feita se todas as etapas derem OK!
        */
        free(uf);
        return NULL;
    }

    uf->count = n;
    // Inicialmente temos sempre n elementos

    uf->groups = n;
    // Inicialmente temos sempre n grupos, pois cada elemento é seu próprio grupo

    /* Agora que toda a estrutura foi alocada na memória, precisamos
    popular os dados em sequencia na memoria: */
    for(int i = 0; i < n; i++){
        uf->parent[i] = i; // O pai de cada elemento no inicio é ele mesmo
        uf->size[i] = 1; // Todo conjunto começa com apenas ele mesmo de elemento
    }

    return uf;
}

void uf_destroy(UnionFind *uf){
    if(uf == NULL){
        return;
        //Se já for NULL, não tem o que ser feito em limpeza
    }
    free(uf->parent);
    free(uf->size);
    free(uf);
}

int uf_find(UnionFind *uf, int x){
    if(uf == NULL || x < 0 || x >= uf->count){
        return -1;
    }
    /*Explicando esse parte do código, basicamente eu preciso verificar 3 coisas
    antes de usar o algoritmo do find que já foi apresentado nos slides:
    1: Se o ponteiro for NULL nem tem o que fazer pq não temos nada de dados para usar
    2 e 3: Precisamos verificar se o x passado é positivo ou 0, pq como teremos índices de 0
    até o n - 1, que foi instanciado anteriormente no uf_create, os índices negativos
    acabariam quebrando o código ao tentar acessar índices inválidos e também
    não podemos ter índices maiores ou iguais a n se não estaríamos acessando dados de fora
    da memória que definimos anteiormente, que pode ou dar erro ou pegar lixo de memória */

    int root = x; // Adicionando uma var auxiliar para evitar perder o x
    printf("Caminho: ");
    while(uf->parent[root] != root){
        printf("%d -> ", root);
        root = uf->parent[root]; // Agora o root vai receber o valor do pai do elemento
    }
    printf("%d\n", root); // Mostra a raiz, inclusive quando x já é raiz.

    // Agora comprimimos o caminho percorrido até a raiz.
    while(x != root){
        int next = uf->parent[x]; // Guarda o pai antigo antes de alterar a ligação.
        uf->parent[x] = root; // Faz o elemento apontar diretamente para a raiz.
        x = next; // Continua pelo caminho antigo.
    }

    return root; // Retorna justamente o nó raiz do grupo
}

int uf_union(UnionFind *uf, int a, int b){
    // Verifica se o endereço de memória não é nulo
    if(uf == NULL){
        return -1;
    }

    // Verifica se a está dentro do intervalo permitido
    if (a < 0 || a >= uf->count){
        return -1;
    }

    // Verifica se b está dentro do intervalo permitido
    if (b < 0 || b >= uf->count){
        return -1;
    }
    
    int ra = uf_find(uf, a); // Vamos achar a raiz de A
    int rb = uf_find(uf, b); // Vamos achar a raiz de B
    if(ra == rb){ // Já estão no mesmo grupo; a contagem não muda.
        return 0;
    }

    if(uf->size[ra] < uf->size[rb]){
        uf->parent[ra] = rb; // Liga a raiz menor à raiz maior.
        uf->size[rb] += uf->size[ra]; // Atualiza o tamanho na raiz que permaneceu.
    } else {
        uf->parent[rb] = ra; // No empate, mantém ra como raiz.
        uf->size[ra] += uf->size[rb]; // Atualiza o tamanho na raiz que permaneceu.
    }
    uf->groups--; // Duas raízes diferentes agora representam um único grupo, logo precisamos subtrair.
    return 1;
}

int uf_groups(const UnionFind *uf){
    if(uf == NULL){
        return -1;
    }
    return uf->groups; // Aqui retorna o número de grupos
}