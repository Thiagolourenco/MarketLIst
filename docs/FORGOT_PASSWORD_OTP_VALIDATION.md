# Validação: Reset de senha com código (OTP) no app

## Conclusão: **Sim, é possível** com o Supabase que você já usa.

O Supabase suporta envio de **código de 6 dígitos (OTP)** no email de reset e a verificação desse código no app, sem depender do usuário clicar em um link.

---

## Como o Supabase suporta isso

### 1. Template de email (Dashboard)

- Em **Authentication → Email Templates**, o template **"Reset password"** pode usar a variável **`{{ .Token }}`**: um código de **6 dígitos** (OTP).
- Hoje o template padrão usa `{{ .ConfirmationURL }}` (link). Basta alterar o template para destacar o código, por exemplo:

  - Assunto: "Redefinir senha - seu código"
  - Corpo: "Seu código para redefinir a senha: **{{ .Token }}**. Use este código no app."

- O mesmo email de recovery que já é enviado por `resetPasswordForEmail()` passa a conter esse código; não é necessário outro endpoint.

### 2. Verificação do código no app

- API usada: **`supabase.auth.verifyOtp()`** com `type: 'recovery'`.
- Exemplo:

```ts
const { data, error } = await supabase.auth.verifyOtp({
  email: emailDoUsuario,
  token: codigoDe6Digitos,
  type: 'recovery',
});
```

- Se o código estiver correto e dentro do prazo de validade, o Supabase retorna uma **sessão** (usuário “logado” em contexto de recovery).

### 3. Atualização da senha

- Com essa sessão ativa, o usuário já está autenticado. Para definir a nova senha:

```ts
const { data, error } = await supabase.auth.updateUser({
  password: novaSenha,
});
```

- Depois disso, pode fazer `signOut()` e redirecionar para o login, para o usuário entrar com a nova senha.

---

## Fluxo sugerido no app

| Passo | Tela / Ação |
|-------|-------------|
| 1 | **Forgot Password (atual)** – Usuário informa o email e toca em “Enviar link”. Chamamos `resetPasswordForEmail(email)`. |
| 2 | **Nova tela: “Código”** – Mensagem do tipo “Digite o código de 6 dígitos que enviamos para [email]”. Input numérico de 6 dígitos + botão “Validar”. Ao validar: `verifyOtp({ email, token, type: 'recovery' })`. Em sucesso, guardamos que o usuário está em “recovery” e seguimos. |
| 3 | **Nova tela: “Nova senha”** – Campos “Nova senha” e “Confirmar senha” + botão “Redefinir senha”. Validações (igual senha, 6–8 caracteres como no cadastro). Chamamos `updateUser({ password })`. Em sucesso: `signOut()` (opcional) e redirecionamento para a tela de login. |

---

## Pontos de atenção

1. **Template de email**  
   No Supabase Dashboard, é preciso editar o template **Reset password** para mostrar **`{{ .Token }}`** de forma clara. Enquanto não alterar, o email continuará com o link; após alterar, o mesmo `resetPasswordForEmail()` passará a enviar o código no corpo do email.

2. **Expiração do OTP**  
   O código tem tempo de vida limitado (configurável no Supabase). Se expirar, o usuário precisa pedir um novo código (voltar à tela de email e reenviar).

3. **Prefetch de link**  
   Usar OTP em vez de link evita problemas com “prefetch” de links em clientes de email (que podem consumir o token antes do usuário).

4. **Segurança**  
   O fluxo é o padrão do Supabase: `resetPasswordForEmail` → email com OTP → `verifyOtp` (recovery) → `updateUser({ password })`. Não é necessário expor senha ou código em URL.

---

## Resumo

- **Envio de código:** o mesmo `resetPasswordForEmail(email)` que você já usa; só precisa ajustar o **template de email** no Supabase para exibir `{{ .Token }}`.
- **Validação no app:** `verifyOtp({ email, token, type: 'recovery' })`.
- **Reset da senha:** `updateUser({ password: novaSenha })` com a sessão obtida após o `verifyOtp`.

Se quiser, o próximo passo é implementar as telas “Código” e “Nova senha” e as chamadas no app (e opcionalmente um guia passo a passo para editar o template no Dashboard).
