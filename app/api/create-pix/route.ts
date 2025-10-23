import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const token = process.env.PUSHINPAY_TOKEN;

    if (!token) {
      return NextResponse.json(
        { error: 'Token de autenticação não configurado' },
        { status: 500 }
      );
    }

    const body = await request.json();
    const { value } = body;

    if (!value || typeof value !== 'number' || value <= 0) {
      return NextResponse.json(
        { error: 'O campo "value" é obrigatório e deve ser um número positivo' },
        { status: 400 }
      );
    }

    console.log('🔄 Criando PIX com valor:', value, 'centavos');

    const response = await fetch('https://api.pushinpay.com.br/api/pix/cashIn', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        value,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('❌ Erro na API PushinPay:', response.status, errorData);
      return NextResponse.json(
        {
          error: 'Erro ao criar PIX',
          details: errorData,
          status: response.status
        },
        { status: response.status }
      );
    }

    const data = await response.json();
    console.log('✅ PIX criado com sucesso:', data.id);

    return NextResponse.json(data);
  } catch (error) {
    console.error('❌ Erro ao processar requisição:', error);
    return NextResponse.json(
      { error: 'Erro interno ao processar requisição' },
      { status: 500 }
    );
  }
}
