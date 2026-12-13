#include "union_find.h"
#include <stdio.h>

int main(void){
    /* Aqui vamos guardar a quantidade de elementos, ligações e consultas.
    O a e o b vão receber os índices dos dois elementos de cada par. */
    int n, ligacoes, consultas, a, b;

    /* Primeiro precisamos saber quantos elementos existirão na estrutura.
    O scanf retorna quantos valores conseguiu ler: se não for 1, a leitura
    falhou. Também precisamos que n seja positivo para criar os grupos. */
    printf("Quantidade de elementos: ");
    if(scanf("%d", &n) != 1 || n <= 0){
        printf("Informe uma quantidade positiva de elementos.\n");
        return 1;
    }

    // Criamos a estrutura e verificamos se a alocação deu certo antes de usar ela.
    UnionFind *uf = uf_create(n);
    if(uf == NULL){
        printf("Não foi possível criar a estrutura.\n");
        return 1;
    }

    /* No começo cada elemento é seu próprio grupo. Agora perguntamos quantas
    ligações serão feitas, 0 também é válido, pois podemos consultar
    elementos mesmo sem fazer nenhuma união. */
    printf("Grupos iniciais: %d\n", uf_groups(uf));
    printf("Quantidade de ligações: ");
    if(scanf("%d", &ligacoes) != 1 || ligacoes < 0){
        printf("Quantidade de ligações inválida.\n");
        uf_destroy(uf);
        return 1;
    }

    /* Para cada ligação, lemos dois índices e chamamos o Union. Se o scanf
    não ler os dois valores, não chamamos o Union. Se ele retornar -1,
    algum dos índices está fora do intervalo permitido, de 0 até n - 1.
    Antes de encerrar por erro, precisamos liberar a estrutura criada. */
    for(int i = 0; i < ligacoes; i++){
        printf("Ligação %d (a b): ", i + 1);
        if(scanf("%d %d", &a, &b) != 2 || uf_union(uf, a, b) == -1){
            printf("Ligação inválida. Use índices entre 0 e %d.\n", n - 1);
            uf_destroy(uf);
            return 1;
        }
        // Se a ligação for repetida, o Union não diminui a quantidade de grupos.
        printf("Após Union(%d, %d): %d grupos\n", a, b, uf_groups(uf));
    }

    // Depois das ligações, perguntamos quantos pares queremos consultar.
    printf("Quantidade de consultas: ");
    if(scanf("%d", &consultas) != 1 || consultas < 0){
        printf("Quantidade de consultas inválida.\n");
        uf_destroy(uf);
        return 1;
    }

    /* Na consulta, primeiro verificamos se os dois índices são válidos.
    Depois usamos o Find para descobrir a raiz de cada elemento: se as
    raízes forem iguais, os dois estão no mesmo grupo. */
    for(int i = 0; i < consultas; i++){
        printf("Consulta %d (a b): ", i + 1);
        if(scanf("%d %d", &a, &b) != 2 || a < 0 || a >= n || b < 0 || b >= n){
            printf("Consulta inválida. Use índices entre 0 e %d.\n", n - 1);
            uf_destroy(uf);
            return 1;
        }
        int raiz_a = uf_find(uf, a);
        int raiz_b = uf_find(uf, b);
        // O operador ? escolhe a mensagem de acordo com o resultado da comparação.
        printf("%d e %d estão %s.\n", a, b, raiz_a == raiz_b ? "conectados" : "em grupos diferentes");
    }

    // Terminamos as operações, então liberamos a memória antes de sair.
    uf_destroy(uf);
    return 0;
}