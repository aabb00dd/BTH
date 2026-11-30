# Bytecode Interpreter for TAC (Three-Address Code)

This project implements a **stack-based interpreter** for a simplified bytecode language inspired by Java Virtual Machine instructions. It supports core arithmetic, logic, control flow, method calls, and stack manipulation operations.

---

## Features

- Reads and executes instructions from a `.bc` (bytecode) file.
- Handles basic arithmetic and logical expressions.
- Supports conditional and unconditional jumps.
- Supports method invocations and returns via an **activation stack**.
- Maintains a **variable store per method** using hash maps.
- Emits runtime output using a simulated `print` instruction.
- Includes a full set of **TAC-style opcodes**.

## Build

Use GNU Flex, Bison, and C++17. From this folder, run `bison -d -o parser.tab.cc parser.yy`, `flex -o lex.yy.c lexer.flex`, and `g++ -std=c++17 main.cc parser.tab.cc lex.yy.c semantic_analysis.cc symbol_table.cc -o interpreter`. The driver includes [all_in_one.h](all_in_one.h). [interpreter_file.cc](interpreter_file.cc) preserves a separate coursework implementation. Use a scratch directory for generated outputs.
