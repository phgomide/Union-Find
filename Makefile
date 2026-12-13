CC = gcc
CFLAGS = -std=c17 -Wall -Wextra -Wpedantic -Werror

.PHONY: run

run:
	mkdir -p output
	$(CC) $(CFLAGS) main.c union_find.c -o output/union_find
	./output/union_find
