# Symbol Table for MiniJava Compiler

This module implements a hierarchical **Symbol Table** for a MiniJava-like language. It is responsible for storing, organizing, and resolving identifiers such as variables, methods, parameters, and classes during **semantic analysis**.

---

## Overview

The symbol table enables the compiler to:

- Manage **nested scopes** (class scope, method scope, block scope).
- Detect **duplicate declarations**.
- Resolve identifiers during **type checking**.
- Track **types**, **line numbers**, and **record kinds** (Variable, Method, Class).
- Generate a **symbol table visualization** (`table.dot`).

It is tightly integrated with the AST (`Node`) and used during both symbol collection and semantic analysis.

## Build

The checked-in parser and scanner can be compiled with `g++ -std=c++17 main.cc parser.tab.cc lex.yy.c semantic_analysis.cc symbol_table.cc -o semantic-check`. Run the program on MiniJava source through standard input. See the [symbol-table diagram](table.pdf), [syntax tree](tree.pdf), and [semantic-analysis notes](semantic-analysis-notes.md) for coursework examples.
