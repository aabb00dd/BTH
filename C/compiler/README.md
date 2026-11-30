# MiniJava Compiler – School Project

This project is a **MiniJava compiler** built for educational purposes. It covers all major phases of a compiler, including:

- Lexical Analysis (via **Flex**)
- Syntax Analysis (via **Bison**)
- Semantic Analysis (Symbol Table, Type Checking)
- Intermediate Code Generation (Three-Address Code - TAC)
- Bytecode Interpretation (Virtual Machine-style execution)
## Compiler stages

- [Syntax analysis](syntax_analysis/) builds the parse tree from tokens.
- [Semantic analysis](semantic_analysis/) builds symbol tables and checks declarations and expressions.
- [Interpretation](code_interpretation/) generates and executes three-address code.

The stage directories are self-contained coursework snapshots. Each stage has its own build instructions.
