.data
input_buffer: .space 64
output_buffer: .space 65              # 64 characters plus the terminator
input_pos: .quad 0
output_pos: .quad 0

.text
.global inImage
inImage:
    subq $8, %rsp
    leaq input_buffer(%rip), %rdi
    movl $64, %esi
    movq stdin(%rip), %rdx
    call fgets
    addq $8, %rsp
    testq %rax, %rax
    jne .Lreset_input
    movb $0, input_buffer(%rip)
.Lreset_input:
    movq $0, input_pos(%rip)
    ret

.global getInt
getInt:
    subq $24, %rsp
.Lint_next:
    leaq input_buffer(%rip), %rdi
    addq input_pos(%rip), %rdi
.Lint_skip_space:
    movzbl (%rdi), %ecx
    testl %ecx, %ecx
    je .Lint_refill
    cmpb $32, %cl
    je .Lint_space
    cmpb $9, %cl
    jb .Lint_parse
    cmpb $13, %cl
    ja .Lint_parse
.Lint_space:
    incq %rdi
    jmp .Lint_skip_space
.Lint_parse:
    movq %rdi, 8(%rsp)
    movq %rsp, %rsi                  # strtol writes the end pointer here
    movl $10, %edx
    call strtol
    movq (%rsp), %rcx
    cmpq 8(%rsp), %rcx
    jne .Lint_save
    incq %rcx                        # Skip a character on invalid input.
.Lint_save:
    leaq input_buffer(%rip), %rdx
    subq %rdx, %rcx
    movq %rcx, input_pos(%rip)
    addq $24, %rsp
    ret
.Lint_refill:
    call inImage
    testq %rax, %rax
    jne .Lint_next
    addq $24, %rsp
    ret

.global getChar
getChar:
    leaq input_buffer(%rip), %rdx
    movq input_pos(%rip), %rcx
    movzbl (%rdx,%rcx), %eax
    testl %eax, %eax
    jne .Lchar_advance
    subq $8, %rsp
    call inImage
    addq $8, %rsp
    movzbl input_buffer(%rip), %eax
    testl %eax, %eax
    je .Lchar_done
.Lchar_advance:
    incq input_pos(%rip)
.Lchar_done:
    ret

.global getText
getText:
    pushq %r12
    pushq %r13
    pushq %r14
    movq %rdi, %r12
    movq %rsi, %r13
    xorq %r14, %r14
.Lget_text_loop:
    cmpq %r13, %r14
    jge .Lget_text_done
    call getChar
    testb %al, %al
    je .Lget_text_done
    movb %al, (%r12,%r14)
    incq %r14
    jmp .Lget_text_loop
.Lget_text_done:
    movb $0, (%r12,%r14)
    movq %r14, %rax
    popq %r14
    popq %r13
    popq %r12
    ret

.global getInPos
getInPos:
    movq input_pos(%rip), %rax
    ret

.global setInPos
setInPos:
    xorq %rax, %rax
    cmpq %rax, %rdi
    cmovl %rax, %rdi
    movq $63, %rax
    cmpq %rax, %rdi
    cmovg %rax, %rdi
    movq %rdi, input_pos(%rip)
    ret

.global outImage
outImage:
    subq $8, %rsp
    leaq output_buffer(%rip), %rdi
    movq output_pos(%rip), %rax
    movb $0, (%rdi,%rax)
    call puts
    movq $0, output_pos(%rip)
    addq $8, %rsp
    ret

.global putChar
putChar:
    pushq %rdi
    cmpq $64, output_pos(%rip)
    jb .Lput_char
    call outImage
.Lput_char:
    popq %rdi
    leaq output_buffer(%rip), %rdx
    movq output_pos(%rip), %rcx
    movb %dil, (%rdx,%rcx)
    incq output_pos(%rip)
    ret

.global putText
putText:
    pushq %r12
    movq %rdi, %r12
.Lput_text_loop:
    movzbl (%r12), %edi
    testl %edi, %edi
    je .Lput_text_done
    call putChar
    incq %r12
    jmp .Lput_text_loop
.Lput_text_done:
    popq %r12
    ret

.global putInt
putInt:
    subq $40, %rsp
    leaq 39(%rsp), %rcx
    movb $0, (%rcx)
    movq %rdi, %rax
    testq %rax, %rax
    jns .Lint_digits
    negq %rax                        # Unsigned magnitude also represents INT64_MIN.
.Lint_digits:
    movq $10, %rsi
.Lint_digit:
    xorq %rdx, %rdx
    divq %rsi
    decq %rcx
    addb $48, %dl
    movb %dl, (%rcx)
    testq %rax, %rax
    jne .Lint_digit
    testq %rdi, %rdi
    jns .Lint_print
    decq %rcx
    movb $45, (%rcx)
.Lint_print:
    movq %rcx, %rdi
    call putText
    addq $40, %rsp
    ret

.global getOutPos
getOutPos:
    movq output_pos(%rip), %rax
    ret

.global setOutPos
setOutPos:
    xorq %rax, %rax
    cmpq %rax, %rdi
    cmovl %rax, %rdi
    movq $64, %rax
    cmpq %rax, %rdi
    cmovg %rax, %rdi
    movq %rdi, output_pos(%rip)
    ret

.section .note.GNU-stack,"",@progbits
