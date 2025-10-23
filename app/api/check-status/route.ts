import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const token = process.env.PUSHINPAY_TOKEN;

    if (!token) {
      return NextResponse.json(
        { error: 'Token de autenticação não configurado' },
        { status: 500 }
      );
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'O parâmetro "id" é obrigatório' },
        { status: 400 }
      );
    }

    console.log('🔍 Consultando status da transação:', id);

    const response = await fetch(`https://api.pushinpay.com.br/api/pix/${id}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json',
      },
      next: { revalidate: 0 },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('❌ Erro na API PushinPay:', response.status, errorData);
      return NextResponse.json(
        {
          error: 'Erro ao consultar status',
          details: errorData,
          status: response.status
        },
        { status: response.status }
      );
    }

    const data = await response.json();
    console.log('✅ Status consultado:', data.status);

    return NextResponse.json(data);
  } catch (error) {
    console.error('❌ Erro ao processar requisição:', error);
    return NextResponse.json(
      { error: 'Erro interno ao processar requisição' },
      { status: 500 }
    );
  }
}
