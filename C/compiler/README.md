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

```mermaid
flowchart LR
    Source["MiniJava source"] --> Scanner["Flex scanner"]
    Scanner --> Parser["Bison parser"]
    Parser --> AST["Abstract syntax tree"]
    AST --> Semantics["Symbol table and semantic checks"]
    Semantics --> TAC["Three-address code generation"]
    TAC --> Interpreter["Coursework interpreter"]
```

In a local verification run, all three stages built after regenerating the scanner and parser and accepted a small MiniJava input. The check covered the documented toolchain and sample program.

The stage directories are self-contained coursework snapshots. Each stage has its own build instructions.
