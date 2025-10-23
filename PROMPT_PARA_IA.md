# 🤖 PROMPT COMPLETO PARA IA IMPLEMENTAR A API PIX

Cole este prompt exatamente na IA do seu projeto:

---

Preciso integrar pagamentos PIX no meu projeto usando a API já pronta em **https://paradisepag.shop**

## ENDPOINTS DISPONÍVEIS:

### 1. Criar PIX
- **URL**: `https://paradisepag.shop/api/create-pix`
- **Método**: POST
- **Body**: `{ "value": 2500 }` (valor em CENTAVOS, 2500 = R$ 25,00)
- **Retorna**:
```json
{
  "id": "uuid-da-transacao",
  "value": 2500,
  "status": "pending",
  "qrcode": "https://api.pushinpay.com.br/qr/code/...",
  "brcode": "00020126580014br.gov.bcb.pix...",
  "created_at": "2025-10-23T14:30:00Z"
}
```

### 2. Verificar Status do Pagamento
- **URL**: `https://paradisepag.shop/api/check-status?id={transaction_id}`
- **Método**: GET
- **Retorna**: Mesmo formato acima, mas com `status` atualizado (`pending`, `approved` ou `rejected`)

## O QUE QUERO:

1. **Componente de Pagamento** que:
   - Receba um valor em reais como prop
   - Ao montar, crie automaticamente o PIX chamando `/api/create-pix`
   - Mostre o QR Code usando a URL `qrcode` retornada
   - Mostre o código PIX copia e cola (`brcode`) com botão de copiar
   - Verifique automaticamente o status a cada 5 segundos chamando `/api/check-status`
   - Quando `status` mudar para `approved`, mostre mensagem de sucesso e pare de verificar
   - Tenha um botão "Atualizar Status" para verificação manual

2. **Interface completa** com:
   - QR Code centralizado e bem visível (300x300px mínimo)
   - Campo de texto com o código PIX copia e cola
   - Botão para copiar o código PIX
   - Badge mostrando o status atual (pending/approved/rejected)
   - Valor formatado em reais (ex: R$ 25,50)
   - Loading states durante criação e verificação
   - Mensagens de sucesso/erro usando toast/alert

3. **Conversão de valores**:
   - Sempre multiplique o valor em reais por 100 antes de enviar para a API
   - Exemplo: R$ 25,50 → enviar 2550
   - Ao exibir, divida por 100 e formate: 2550 → R$ 25,50

## EXEMPLO DE CÓDIGO REACT:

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

export default function PagamentoPix({ valorEmReais }: { valorEmReais: number }) {
  const [pix, setPix] = useState<PixData | null>(null);
  const [loading, setLoading] = useState(false);
  const [copiado, setCopiado] = useState(false);

  // Criar PIX ao carregar
  useEffect(() => {
    criarPix();
  }, []);

  // Verificar status a cada 5 segundos se estiver pendente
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
        body: JSON.stringify({ value: Math.round(valorEmReais * 100) }) // Converte para centavos
      });

      const data = await res.json();
      if (res.ok) setPix(data);
    } catch (error) {
      console.error('Erro:', error);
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
          // Aqui você pode: redirecionar, liberar acesso, etc.
        }
      }
    } catch (error) {
      console.error('Erro:', error);
    }
  };

  const copiarCodigo = async () => {
    if (pix) {
      await navigator.clipboard.writeText(pix.brcode);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    }
  };

  if (loading) return <div>Gerando PIX...</div>;
  if (!pix) return <div>Erro ao gerar PIX</div>;

  return (
    <div>
      <h2>Pagar R$ {valorEmReais.toFixed(2)}</h2>

      {/* QR Code */}
      <div style={{ textAlign: 'center', padding: '20px', background: 'white' }}>
        <img src={pix.qrcode} alt="QR Code PIX" width={300} height={300} />
      </div>

      {/* Status */}
      <div>
        <strong>Status:</strong> {pix.status}
        <button onClick={verificarStatus}>🔄 Atualizar</button>
      </div>

      {/* Código Copia e Cola */}
      <div>
        <p>Código PIX:</p>
        <input
          value={pix.brcode}
          readOnly
          onClick={(e) => e.currentTarget.select()}
          style={{ width: '100%', fontFamily: 'monospace', fontSize: '12px' }}
        />
        <button onClick={copiarCodigo}>
          {copiado ? '✓ Copiado!' : '📋 Copiar'}
        </button>
      </div>
    </div>
  );
}
```

## REQUISITOS IMPORTANTES:

1. ✅ SEMPRE envie valores em **centavos** (multiplique por 100)
2. ✅ Mostre o QR Code usando o campo `qrcode` da resposta
3. ✅ Implemente verificação automática de status a cada 5 segundos
4. ✅ Pare a verificação quando status for `approved` ou `rejected`
5. ✅ Adicione botão para copiar o código PIX (`brcode`)
6. ✅ Mostre loading durante operações
7. ✅ Formate valores para exibição (centavos → R$ XX,XX)

## COMO USAR NO MEU PROJETO:

Crie um componente conforme o exemplo acima e use assim:

```tsx
// Exemplo: Pagamento de R$ 50,00
<PagamentoPix valorEmReais={50.00} />

// Exemplo: Produto no carrinho
<PagamentoPix valorEmReais={produto.preco} />
```

## FLUXO COMPLETO:

1. Usuário clica em "Pagar"
2. Componente monta e cria PIX automaticamente
3. Mostra QR Code + código copia e cola
4. Verifica status a cada 5 segundos em background
5. Quando aprovado, executa ação (libera acesso, redireciona, etc)

## EXEMPLO JAVASCRIPT PURO (SEM FRAMEWORK):

```javascript
async function criarPagamentoPix(valorEmReais) {
  // Criar PIX
  const pixRes = await fetch('https://paradisepag.shop/api/create-pix', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ value: valorEmReais * 100 })
  });

  const pix = await pixRes.json();

  // Mostrar QR Code
  document.getElementById('qrcode').src = pix.qrcode;
  document.getElementById('codigo-pix').value = pix.brcode;

  // Verificar status a cada 5 segundos
  const interval = setInterval(async () => {
    const statusRes = await fetch(`https://paradisepag.shop/api/check-status?id=${pix.id}`);
    const dados = await statusRes.json();

    if (dados.status === 'approved') {
      clearInterval(interval);
      alert('✅ Pagamento aprovado!');
      // Redirecionar ou liberar acesso
    }
  }, 5000);

  // Parar após 15 minutos
  setTimeout(() => clearInterval(interval), 15 * 60 * 1000);
}
```

## TESTANDO:

Para testar se funcionou:
1. Abra o componente
2. Você verá o QR Code aparecer
3. Abra o app do seu banco e escaneie o QR Code
4. Pague usando ambiente de teste da PushinPay
5. Status deve mudar para "approved" automaticamente

---

**RESUMO:** Integre pagamentos PIX usando https://paradisepag.shop/api/create-pix e https://paradisepag.shop/api/check-status, mostre o QR Code, implemente verificação automática de status e trate os eventos de pagamento aprovado.
