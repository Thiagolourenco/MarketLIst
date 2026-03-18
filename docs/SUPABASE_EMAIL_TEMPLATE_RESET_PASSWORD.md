# Template de email: Reset Password com código (OTP)

Para o usuário **receber o código de 6 dígitos** no email e digitar no app, edite o template **Reset password** no Supabase.

## Onde editar

1. **Dashboard** do Supabase → **Authentication** → **Email Templates**.
2. Selecione o template **"Reset password"**.

---

## Assunto (Subject)

```
Redefinir sua senha – código de verificação
```

---

## Corpo (Body) – copie no modo **Source**

Substitua todo o conteúdo do Body por este HTML (template melhorado, em português):

```html
<table
  width="100%"
  cellpadding="0"
  cellspacing="0"
  style="max-width: 480px; margin: 0 auto; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; font-size: 16px; line-height: 1.5; color: #374151;"
>
  <tr>
    <td style="padding: 32px 24px;">
      <h1
        style="margin: 0 0 8px 0; font-size: 22px; font-weight: 700; color: #111827;"
      >
        Redefinir senha
      </h1>
      <p style="margin: 0 0 24px 0; color: #6B7280;">
        Você solicitou a redefinição de senha. Use o código abaixo no app para
        continuar.
      </p>
      <table
        width="100%"
        cellpadding="0"
        cellspacing="0"
        style="background: #F0FDF4; border-radius: 12px; border: 1px solid #BBF7D0;"
      >
        <tr>
          <td style="padding: 16px 24px; text-align: center;">
            <p
              style="margin: 0 0 6px 0; font-size: 12px; color: #6B7280; text-transform: uppercase; letter-spacing: 0.5px;"
            >
              Seu código
            </p>
            <p
              style="margin: 0; font-size: 18px; font-weight: 700; letter-spacing: 2px; color: #166534;"
            >
              {{ .Token }}
            </p>
          </td>
        </tr>
      </table>
      <p style="margin: 24px 0 0 0; font-size: 14px; color: #9CA3AF;">
        Este código tem validade limitada. Se não foi você quem solicitou,
        ignore este email.
      </p>
      <p style="margin: 32px 0 0 0; font-size: 12px; color: #9CA3AF;">
        Enviado para {{ .Email }}
      </p>
    </td>
  </tr>
</table>
```

### O que esse template faz

- **Título e texto** em português.
- **Código em destaque** em uma caixa verde clara (`#F0FDF4`), com tamanho reduzido (18px) para não ficar excessivo no email.
- **Variável `{{ .Token }}`** exibe o código de 6 dígitos que o usuário digita no app.
- **`{{ .Email }}`** mostra o email que recebeu o código (confirmação para o usuário).
- Layout em **tabela** para funcionar bem na maioria dos clientes de email.

### Variáveis Supabase usadas

| Variável       | Uso no template                       |
| -------------- | ------------------------------------- |
| `{{ .Token }}` | Código de 6 dígitos – **obrigatório** |
| `{{ .Email }}` | Email do destinatário (opcional)      |

Depois de colar no **Source** do Body, salve o template. Faça um novo “Enviar código” no app e confira o email.

---

## Erro: "Failed to update email templates: failed to retrieve project"

Esse erro vem do **Supabase** (Dashboard/API), não do seu código. Tente na ordem:

1. **Atualizar a página** do Dashboard (F5) e fazer login de novo se a sessão tiver expirado.
2. **Verificar o projeto:** no canto superior esquerdo, confirme que o projeto correto está selecionado. Se o projeto estiver pausado (plano free inativo), reative em [Supabase Dashboard](https://supabase.com/dashboard).
3. **Abrir em aba anônima ou outro navegador** para descartar cache ou extensão bloqueando a API.
4. **Conferir a rede:** VPN ou firewall podem bloquear as chamadas do Dashboard ao Supabase. Teste em outra rede ou desative a VPN.
5. **Salvar em partes:** altere só o **Subject** primeiro e salve; depois altere o **Body** e salve de novo.
6. **Status do Supabase:** veja se há incidentes em [status.supabase.com](https://status.supabase.com).

Se ainda falhar, use o **template curto** abaixo (menos HTML) para testar se o problema é tamanho ou caractere.

### Template curto (alternativa para testar)

Se o template completo der erro ao salvar, use este no Body:

```html
<h2>Redefinir senha</h2>
<p>Use o código abaixo no app:</p>
<p style="font-size: 18px; font-weight: bold; letter-spacing: 2px;">
  {{ .Token }}
</p>
<p style="font-size: 12px; color: #9CA3AF;">Enviado para {{ .Email }}</p>
```
