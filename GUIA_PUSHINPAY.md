# 🚀 Guia Completo - Backend PushinPay API

Este guia contém todas as instruções para configurar, fazer deploy e testar o backend de integração com a API PushinPay.

## 📋 Índice

1. [Configuração Inicial](#configuração-inicial)
2. [Deploy na Vercel](#deploy-na-vercel)
3. [Configuração de Variáveis de Ambiente](#configuração-de-variáveis-de-ambiente)
4. [Endpoints Disponíveis](#endpoints-disponíveis)
5. [Como Testar](#como-testar)
6. [Troubleshooting](#troubleshooting)

---

## 🔧 Configuração Inicial

### Pré-requisitos

- Node.js 18+ instalado
- Conta na Vercel
- Token da API PushinPay

### Estrutura do Projeto

O backend possui 3 endpoints principais:

```
app/api/
├── create-pix/route.ts    # Criação de PIX
├── webhook/route.ts        # Recebimento de notificações
└── check-status/route.ts   # Consulta de status
```

---

## 🌐 Deploy na Vercel

### Passo 1: Preparar o Repositório

```bash
# Inicializar git (se ainda não foi feito)
git init
git add .
git commit -m "Backend PushinPay completo"

# Criar repositório no GitHub e fazer push
git remote add origin <URL_DO_SEU_REPOSITORIO>
git push -u origin main
```

### Passo 2: Fazer o Deploy Inicial

1. Acesse [vercel.com](https://vercel.com)
2. Clique em "Add New Project"
3. Importe seu repositório do GitHub
4. **NÃO configure as variáveis ainda** - apenas clique em "Deploy"

### Passo 3: Anotar a URL do Deploy

Após o deploy, você receberá uma URL como:
- `https://seu-projeto.vercel.app`
- ou `https://seu-projeto-xyz123.vercel.app`

**⚠️ IMPORTANTE:** Anote esta URL exata!

### Passo 4: Configurar Variáveis de Ambiente

Agora que você tem a URL:

1. Vá em **Settings** > **Environment Variables**
2. Adicione as variáveis conforme descrito na seção [Configuração de Variáveis de Ambiente](#configuração-de-variáveis-de-ambiente)
3. Use a URL exata que você anotou no passo 3 para `NEXT_PUBLIC_APP_URL`
4. Faça um **Redeploy** do projeto para aplicar as variáveis

---

## 🔐 Configuração de Variáveis de Ambiente

### Na Vercel (Produção)

1. No dashboard da Vercel, vá em **Settings** > **Environment Variables**
2. Adicione as seguintes variáveis:

   **Variável 1:**
   - **Name:** `PUSHINPAY_TOKEN`
   - **Value:** `51354|cScXSmXQV0xw1fphd8H9ITQczZTPRZQH2H8LxWDVd8098c47`
   - **Environments:** Marque todas (Production, Preview, Development)

   **Variável 2:**
   - **Name:** `NEXT_PUBLIC_APP_URL`
   - **Value:** `https://seu-projeto.vercel.app` (substitua pela sua URL real após o deploy)
   - **Environments:** Marque todas (Production, Preview, Development)

3. Clique em **Save**
4. Faça um novo deploy (em Deployments > ... > Redeploy)

### Localmente (Desenvolvimento)

O arquivo `.env` já está configurado com:

```env
PUSHINPAY_TOKEN=51354|cScXSmXQV0xw1fphd8H9ITQczZTPRZQH2H8LxWDVd8098c47
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Para testar localmente:

```bash
npm run dev
```

O servidor estará disponível em `http://localhost:3000`

**⚠️ IMPORTANTE:** A variável `NEXT_PUBLIC_APP_URL` deve ser:
- `http://localhost:3000` para desenvolvimento local
- `https://seu-projeto.vercel.app` para produção (após o deploy)

---

## 📡 Endpoints Disponíveis

### 1. POST /api/create-pix

Cria um novo PIX e retorna o QR Code.

**Request:**
```json
{
  "value": 1000
}
```

**Response (Sucesso):**
```json
{
  "id": "123456",
  "qr_code": "00020126...",
  "qr_code_base64": "data:image/png;base64,iVBOR...",
  "status": "pending",
  "value": 1000,
  "created_at": "2025-10-23T12:00:00Z"
}
```

### 2. POST /api/webhook

Recebe notificações de pagamento da PushinPay (chamado automaticamente).

**Response:**
```json
{
  "received": true
}
```

### 3. GET /api/check-status?id=123456

Consulta o status de uma transação.

**Response:**
```json
{
  "id": "123456",
  "status": "paid",
  "value": 1000,
  "paid_at": "2025-10-23T12:05:00Z"
}
```

---

## 🧪 Como Testar

### Teste 1: Criar um PIX

**Com curl:**
```bash
curl -X POST https://SEU-PROJETO.vercel.app/api/create-pix \
  -H "Content-Type: application/json" \
  -d '{"value": 100}'
```

**Com Postman/Insomnia:**
- Method: `POST`
- URL: `https://SEU-PROJETO.vercel.app/api/create-pix`
- Body (JSON):
```json
{
  "value": 100
}
```

**Resultado esperado:**
- Status: 200 OK
- Corpo: JSON com `id`, `qr_code`, `qr_code_base64`

**⚠️ Salve o `id` retornado para os próximos testes!**

---

### Teste 2: Consultar Status

**Com curl:**
```bash
curl "https://SEU-PROJETO.vercel.app/api/check-status?id=SEU_ID_AQUI"
```

**Com Postman/Insomnia:**
- Method: `GET`
- URL: `https://SEU-PROJETO.vercel.app/api/check-status?id=SEU_ID_AQUI`

**Resultado esperado:**
- Status: 200 OK
- Corpo: JSON com detalhes da transação

---

### Teste 3: Webhook (Automático)

O webhook é chamado automaticamente pela PushinPay quando um PIX é pago.

**Para testar:**

1. Crie um PIX usando o endpoint `/api/create-pix`
2. Use o `qr_code` ou `qr_code_base64` para gerar um QR Code visual
3. Pague o PIX usando um app bancário
4. Vá para o dashboard da Vercel > **Logs** para ver o webhook:

```
💰 Webhook recebido da PushinPay:
{
  "id": "123456",
  "status": "paid",
  "value": 100,
  "paid_at": "2025-10-23T12:05:00Z"
}
```

---

## 🔍 Verificando os Logs

### Na Vercel

1. Acesse seu projeto na Vercel
2. Vá em **Logs** ou **Functions**
3. Você verá logs como:
   - `🔄 Criando PIX com valor: 100 centavos`
   - `✅ PIX criado com sucesso: 123456`
   - `💰 Webhook recebido da PushinPay: {...}`

### Localmente

Todos os logs aparecem no terminal onde você executou `npm run dev`

---

## ❌ Troubleshooting

### Erro: "Token de autenticação não configurado"

**Solução:**
1. Verifique se as variáveis `PUSHINPAY_TOKEN` e `NEXT_PUBLIC_APP_URL` estão configuradas na Vercel
2. Confirme que `NEXT_PUBLIC_APP_URL` está com a URL completa (ex: `https://seu-projeto.vercel.app`)
3. Faça um redeploy do projeto

### Erro: "Erro ao criar PIX"

**Possíveis causas:**
1. Token inválido ou expirado
2. API da PushinPay fora do ar
3. Valor inválido (deve ser número inteiro positivo)

**Solução:**
- Verifique os logs para detalhes do erro
- Teste com valores diferentes (ex: 100, 500, 1000)

### Webhook não está sendo recebido

**Possíveis causas:**
1. O PIX não foi pago
2. A URL do webhook está incorreta
3. A variável `NEXT_PUBLIC_APP_URL` não foi configurada

**Solução:**
1. Verifique os logs da criação do PIX para ver a `webhook_url` gerada
2. Confirme que a URL está no formato: `https://SEU-PROJETO.vercel.app/api/webhook`
3. Verifique se `NEXT_PUBLIC_APP_URL` está configurada corretamente na Vercel
4. Se necessário, faça um redeploy após configurar as variáveis
5. Pague o PIX e aguarde alguns segundos

### Erro 404 nos endpoints

**Solução:**
1. Verifique se o deploy foi concluído com sucesso
2. Confirme que a estrutura de pastas está correta:
   ```
   app/api/create-pix/route.ts
   app/api/webhook/route.ts
   app/api/check-status/route.ts
   ```

---

## 📱 Testando Fluxo Completo

### Passo a Passo

1. **Criar PIX:**
```bash
curl -X POST https://SEU-PROJETO.vercel.app/api/create-pix \
  -H "Content-Type: application/json" \
  -d '{"value": 100}'
```

2. **Salvar o ID retornado** (exemplo: `123456`)

3. **Verificar status inicial:**
```bash
curl "https://SEU-PROJETO.vercel.app/api/check-status?id=123456"
```
Deve retornar `status: "pending"`

4. **Pagar o PIX** usando o QR Code retornado

5. **Aguardar webhook** (verificar logs na Vercel)

6. **Verificar status final:**
```bash
curl "https://SEU-PROJETO.vercel.app/api/check-status?id=123456"
```
Deve retornar `status: "paid"`

---

## 🎯 Resumo Rápido

| Endpoint | Método | Propósito |
|----------|--------|-----------|
| `/api/create-pix` | POST | Criar novo PIX |
| `/api/webhook` | POST | Receber notificação de pagamento |
| `/api/check-status?id=X` | GET | Consultar status |

**URL Base:** `https://SEU-PROJETO.vercel.app`

**Variáveis Obrigatórias:**
- `PUSHINPAY_TOKEN` - Token de autenticação da API
- `NEXT_PUBLIC_APP_URL` - URL completa do seu projeto (ex: `https://seu-projeto.vercel.app`)

---

## 📞 Suporte

Se encontrar problemas:

1. Verifique os logs na Vercel
2. Confirme que as variáveis `PUSHINPAY_TOKEN` e `NEXT_PUBLIC_APP_URL` estão configuradas
3. Teste localmente com `npm run dev`
4. Verifique se o token da PushinPay está ativo

---

**✅ Projeto pronto para produção!**

Todos os endpoints foram implementados com:
- ✅ Tratamento de erros robusto
- ✅ Logs detalhados para debugging
- ✅ Validação de dados
- ✅ Respostas consistentes
- ✅ Configuração dinâmica de webhook URL
