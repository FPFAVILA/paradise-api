# 🚀 API ParadisePag - Documentação Completa

## 📋 Visão Geral

API para geração e consulta de PIX usando PushinPay. Deploy em: **https://paradisepag.shop**

---

## 🔑 Autenticação

Todas as requisições usam token PushinPay configurado no backend (você não precisa enviar token).

---

## 📍 Endpoints

### 1️⃣ Criar PIX

**POST** `/api/create-pix`

Gera um novo PIX com QR Code e código copia e cola.

#### Request Body

```json
{
  "value": 1000
}
```

**Parâmetros:**
- `value` (number, obrigatório): Valor em **centavos** (1000 = R$ 10,00)

#### Response Success (200)

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "value": 1000,
  "status": "pending",
  "qrcode": "https://api.pushinpay.com.br/qr/code/550e8400...",
  "brcode": "00020126580014br.gov.bcb.pix...",
  "created_at": "2025-10-23T14:30:00Z"
}
```

**Campos da Resposta:**
- `id`: ID único da transação
- `value`: Valor em centavos
- `status`: Status do pagamento (`pending`, `approved`, `rejected`)
- `qrcode`: URL da imagem do QR Code
- `brcode`: Código PIX copia e cola
- `created_at`: Data/hora de criação

#### Response Error (400/500)

```json
{
  "error": "Descrição do erro"
}
```

---

### 2️⃣ Consultar Status

**GET** `/api/check-status?id={transaction_id}`

Consulta o status de uma transação PIX.

#### Query Parameters

- `id` (string, obrigatório): ID da transação retornado ao criar o PIX

#### Response Success (200)

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "value": 1000,
  "status": "approved",
  "qrcode": "https://api.pushinpay.com.br/qr/code/550e8400...",
  "brcode": "00020126580014br.gov.bcb.pix...",
  "created_at": "2025-10-23T14:30:00Z",
  "paid_at": "2025-10-23T14:35:00Z"
}
```

**Status possíveis:**
- `pending`: Aguardando pagamento
- `approved`: Pagamento aprovado
- `rejected`: Pagamento rejeitado/expirado

---

## 💻 Exemplos de Uso

### JavaScript/TypeScript (Frontend)

```javascript
// Criar PIX de R$ 25,00
async function criarPix() {
  const response = await fetch('https://paradisepag.shop/api/create-pix', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      value: 2500 // R$ 25,00 em centavos
    })
  });

  const data = await response.json();

  if (response.ok) {
    console.log('PIX criado:', data.id);
    console.log('QR Code:', data.qrcode);
    console.log('Código copia e cola:', data.brcode);
    return data;
  } else {
    console.error('Erro:', data.error);
  }
}

// Consultar status do pagamento
async function verificarPagamento(transactionId) {
  const response = await fetch(
    `https://paradisepag.shop/api/check-status?id=${transactionId}`
  );

  const data = await response.json();

  if (response.ok) {
    console.log('Status:', data.status);

    if (data.status === 'approved') {
      console.log('✅ Pagamento aprovado!');
    } else if (data.status === 'pending') {
      console.log('⏳ Aguardando pagamento...');
    }

    return data;
  } else {
    console.error('Erro:', data.error);
  }
}
```

### React/Next.js

```tsx
'use client';

import { useState } from 'react';

export default function PagamentoPix() {
  const [pixData, setPixData] = useState(null);
  const [loading, setLoading] = useState(false);

  const gerarPix = async (valorEmReais) => {
    setLoading(true);

    try {
      const valorEmCentavos = Math.round(valorEmReais * 100);

      const response = await fetch('https://paradisepag.shop/api/create-pix', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ value: valorEmCentavos })
      });

      const data = await response.json();

      if (response.ok) {
        setPixData(data);
      } else {
        alert('Erro: ' + data.error);
      }
    } catch (error) {
      alert('Erro ao criar PIX');
    } finally {
      setLoading(false);
    }
  };

  const verificarStatus = async () => {
    if (!pixData?.id) return;

    const response = await fetch(
      `https://paradisepag.shop/api/check-status?id=${pixData.id}`
    );

    const data = await response.json();

    if (response.ok) {
      setPixData(data);

      if (data.status === 'approved') {
        alert('✅ Pagamento aprovado!');
      }
    }
  };

  return (
    <div>
      <button onClick={() => gerarPix(50.00)} disabled={loading}>
        {loading ? 'Gerando...' : 'Pagar R$ 50,00'}
      </button>

      {pixData && (
        <div>
          <h3>Status: {pixData.status}</h3>

          {/* QR Code */}
          <img src={pixData.qrcode} alt="QR Code PIX" width={300} />

          {/* Código Copia e Cola */}
          <div>
            <p>Código PIX:</p>
            <input
              type="text"
              value={pixData.brcode}
              readOnly
              onClick={(e) => e.target.select()}
            />
            <button onClick={() => navigator.clipboard.writeText(pixData.brcode)}>
              Copiar
            </button>
          </div>

          <button onClick={verificarStatus}>
            🔄 Verificar Pagamento
          </button>
        </div>
      )}
    </div>
  );
}
```

### Node.js (Backend)

```javascript
const axios = require('axios');

// Criar PIX
async function criarPix(valorEmReais) {
  try {
    const valorEmCentavos = Math.round(valorEmReais * 100);

    const response = await axios.post('https://paradisepag.shop/api/create-pix', {
      value: valorEmCentavos
    });

    return response.data;
  } catch (error) {
    console.error('Erro:', error.response?.data || error.message);
    throw error;
  }
}

// Consultar status
async function consultarStatus(transactionId) {
  try {
    const response = await axios.get(
      `https://paradisepag.shop/api/check-status?id=${transactionId}`
    );

    return response.data;
  } catch (error) {
    console.error('Erro:', error.response?.data || error.message);
    throw error;
  }
}

// Exemplo de uso
async function processarPagamento() {
  // Criar PIX de R$ 100,00
  const pix = await criarPix(100.00);
  console.log('PIX ID:', pix.id);
  console.log('QR Code:', pix.qrcode);

  // Aguardar 10 segundos e verificar
  setTimeout(async () => {
    const status = await consultarStatus(pix.id);
    console.log('Status atual:', status.status);
  }, 10000);
}
```

### Python

```python
import requests

BASE_URL = "https://paradisepag.shop"

def criar_pix(valor_reais):
    """Cria um PIX"""
    valor_centavos = int(valor_reais * 100)

    response = requests.post(
        f"{BASE_URL}/api/create-pix",
        json={"value": valor_centavos}
    )

    if response.ok:
        data = response.json()
        print(f"PIX ID: {data['id']}")
        print(f"QR Code: {data['qrcode']}")
        print(f"Código: {data['brcode']}")
        return data
    else:
        print(f"Erro: {response.json()}")
        return None

def consultar_status(transaction_id):
    """Consulta status do pagamento"""
    response = requests.get(
        f"{BASE_URL}/api/check-status",
        params={"id": transaction_id}
    )

    if response.ok:
        data = response.json()
        print(f"Status: {data['status']}")
        return data
    else:
        print(f"Erro: {response.json()}")
        return None

# Exemplo
pix = criar_pix(75.00)  # R$ 75,00
if pix:
    import time
    time.sleep(10)
    consultar_status(pix['id'])
```

### cURL

```bash
# Criar PIX de R$ 15,00 (1500 centavos)
curl -X POST https://paradisepag.shop/api/create-pix \
  -H "Content-Type: application/json" \
  -d '{"value": 1500}'

# Consultar status
curl https://paradisepag.shop/api/check-status?id=550e8400-e29b-41d4-a716-446655440000
```

---

## 🎯 Fluxo de Pagamento Completo

```javascript
async function fluxoPagamentoCompleto() {
  // 1. Criar PIX
  const pix = await fetch('https://paradisepag.shop/api/create-pix', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ value: 5000 }) // R$ 50,00
  }).then(r => r.json());

  console.log('PIX criado:', pix.id);

  // 2. Mostrar QR Code para o usuário
  document.getElementById('qrcode').src = pix.qrcode;
  document.getElementById('brcode').value = pix.brcode;

  // 3. Verificar status a cada 5 segundos
  const intervalo = setInterval(async () => {
    const status = await fetch(
      `https://paradisepag.shop/api/check-status?id=${pix.id}`
    ).then(r => r.json());

    console.log('Status:', status.status);

    if (status.status === 'approved') {
      clearInterval(intervalo);
      alert('✅ Pagamento aprovado!');
      // Liberar acesso, entregar produto, etc.
    } else if (status.status === 'rejected') {
      clearInterval(intervalo);
      alert('❌ Pagamento rejeitado/expirado');
    }
  }, 5000);

  // 4. Parar verificação após 15 minutos
  setTimeout(() => clearInterval(intervalo), 15 * 60 * 1000);
}
```

---

## 🎨 Componente React Completo (Copy & Paste)

```tsx
'use client';

import { useState, useEffect } from 'react';

interface PixData {
  id: string;
  value: number;
  status: string;
  qrcode: string;
  brcode: string;
}

export default function ComponentePagamentoPix({ valorEmReais }: { valorEmReais: number }) {
  const [pix, setPix] = useState<PixData | null>(null);
  const [loading, setLoading] = useState(false);
  const [copiado, setCopiado] = useState(false);

  // Criar PIX ao montar componente
  useEffect(() => {
    criarPix();
  }, []);

  // Verificar status a cada 5 segundos
  useEffect(() => {
    if (!pix || pix.status !== 'pending') return;

    const interval = setInterval(verificarStatus, 5000);
    return () => clearInterval(interval);
  }, [pix]);

  const criarPix = async () => {
    setLoading(true);

    try {
      const res = await fetch('https://paradisepag.shop/api/create-pix', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ value: Math.round(valorEmReais * 100) })
      });

      const data = await res.json();
      if (res.ok) setPix(data);
    } catch (error) {
      console.error('Erro ao criar PIX:', error);
    } finally {
      setLoading(false);
    }
  };

  const verificarStatus = async () => {
    if (!pix) return;

    try {
      const res = await fetch(`https://paradisepag.shop/api/check-status?id=${pix.id}`);
      const data = await res.json();

      if (res.ok) {
        setPix(data);

        if (data.status === 'approved') {
          alert('✅ Pagamento aprovado!');
        }
      }
    } catch (error) {
      console.error('Erro ao verificar status:', error);
    }
  };

  const copiarCodigo = () => {
    if (pix) {
      navigator.clipboard.writeText(pix.brcode);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    }
  };

  if (loading) return <div>Gerando PIX...</div>;
  if (!pix) return <div>Erro ao gerar PIX</div>;

  return (
    <div style={{ textAlign: 'center', padding: '20px' }}>
      <h2>Pague R$ {valorEmReais.toFixed(2)}</h2>

      <div style={{
        display: 'inline-block',
        padding: '20px',
        background: 'white',
        borderRadius: '10px',
        marginBottom: '20px'
      }}>
        <img src={pix.qrcode} alt="QR Code PIX" width={300} height={300} />
      </div>

      <div style={{ marginBottom: '20px' }}>
        <p><strong>Status:</strong> {pix.status}</p>
        <button
          onClick={verificarStatus}
          style={{
            padding: '10px 20px',
            background: '#0070f3',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          🔄 Atualizar Status
        </button>
      </div>

      <div>
        <p><strong>Código PIX Copia e Cola:</strong></p>
        <input
          type="text"
          value={pix.brcode}
          readOnly
          onClick={(e) => (e.target as HTMLInputElement).select()}
          style={{
            width: '100%',
            maxWidth: '500px',
            padding: '10px',
            marginBottom: '10px',
            fontSize: '12px',
            fontFamily: 'monospace'
          }}
        />
        <br />
        <button
          onClick={copiarCodigo}
          style={{
            padding: '10px 20px',
            background: copiado ? '#10b981' : '#6b7280',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          {copiado ? '✓ Copiado!' : '📋 Copiar Código'}
        </button>
      </div>
    </div>
  );
}
```

---

## ⚙️ Conversão de Valores

**IMPORTANTE:** A API trabalha com centavos!

```javascript
// Converter reais para centavos
const reais = 25.50;
const centavos = Math.round(reais * 100); // 2550

// Converter centavos para reais
const centavos = 2550;
const reais = centavos / 100; // 25.50

// Formatar para exibição
const formatarMoeda = (centavos) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(centavos / 100);
};

console.log(formatarMoeda(2550)); // "R$ 25,50"
```

---

## 🔍 Códigos de Erro

| Código | Descrição |
|--------|-----------|
| 400 | Parâmetros inválidos ou faltando |
| 500 | Erro no servidor ou token não configurado |

---

## 📝 Notas Importantes

1. **Valores em centavos**: Sempre envie valores em centavos (1000 = R$ 10,00)
2. **Polling**: Para verificar pagamentos, consulte o status a cada 5-10 segundos
3. **Timeout**: PIX geralmente expira em 15 minutos
4. **CORS**: A API permite requisições de qualquer origem
5. **Rate Limit**: Sem limite de requisições atualmente

---

## 🚀 Deploy e Configuração

Para usar essa API no seu projeto:

1. **Copie o endpoint**: `https://paradisepag.shop`
2. **Não precisa de token**: A autenticação é feita no backend
3. **Pronto para usar**: Basta fazer requisições HTTP

---

## 💡 Casos de Uso

- ✅ E-commerce
- ✅ Doações
- ✅ Assinaturas
- ✅ Ingressos
- ✅ Serviços digitais
- ✅ Marketplace
- ✅ SaaS

---

## 🆘 Suporte

Problemas? Verifique:
1. Token configurado na Vercel
2. Valor enviado em centavos
3. Status code da resposta
4. Console do navegador para erros

---

**Desenvolvido com ❤️ usando Next.js + PushinPay**
