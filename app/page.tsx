'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, QrCode, Copy, Check, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

export default function Home() {
  const [value, setValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(false);
  const [pixData, setPixData] = useState<any>(null);
  const [copied, setCopied] = useState(false);

  const handleCreatePix = async () => {
    if (!value || parseFloat(value) <= 0) {
      toast.error('Digite um valor válido');
      return;
    }

    setLoading(true);
    try {
      const valueInCents = Math.round(parseFloat(value) * 100);

      const response = await fetch('/api/create-pix', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ value: valueInCents }),
      });

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.error || 'Erro ao criar PIX');
        return;
      }

      setPixData(data);
      toast.success('PIX criado com sucesso!');
    } catch (error) {
      toast.error('Erro ao criar PIX');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckStatus = async () => {
    if (!pixData?.id) return;

    setChecking(true);
    try {
      const response = await fetch(`/api/check-status?id=${pixData.id}`);
      const data = await response.json();

      if (!response.ok) {
        toast.error(data.error || 'Erro ao consultar status');
        return;
      }

      setPixData(data);

      if (data.status === 'approved') {
        toast.success('Pagamento aprovado!');
      } else if (data.status === 'pending') {
        toast.info('Pagamento ainda pendente');
      } else {
        toast.info(`Status: ${data.status}`);
      }
    } catch (error) {
      toast.error('Erro ao consultar status');
    } finally {
      setChecking(false);
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success('Código copiado!');
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error('Erro ao copiar');
    }
  };

  const formatCurrency = (cents: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(cents / 100);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-500';
      case 'pending': return 'bg-yellow-500';
      case 'rejected': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">ParadisePag</h1>
          <p className="text-slate-600">Teste da API PushinPay - PIX</p>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Criar novo PIX</CardTitle>
            <CardDescription>
              Digite o valor em reais para gerar um novo PIX
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-3">
              <div className="relative flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600">R$</span>
                <Input
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="0,00"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  className="pl-10"
                  disabled={loading}
                />
              </div>
              <Button onClick={handleCreatePix} disabled={loading} size="lg">
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Criando...
                  </>
                ) : (
                  <>
                    <QrCode className="mr-2 h-4 w-4" />
                    Gerar PIX
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {pixData && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>PIX Gerado</CardTitle>
                  <CardDescription>ID: {pixData.id}</CardDescription>
                </div>
                <Badge className={getStatusColor(pixData.status)}>
                  {pixData.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-slate-50 p-4 rounded-lg border">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-slate-600">Valor:</span>
                    <p className="font-semibold text-lg">{formatCurrency(pixData.value)}</p>
                  </div>
                  <div>
                    <span className="text-slate-600">Status:</span>
                    <p className="font-semibold capitalize">{pixData.status}</p>
                  </div>
                  {pixData.created_at && (
                    <div className="col-span-2">
                      <span className="text-slate-600">Criado em:</span>
                      <p className="font-semibold">
                        {new Date(pixData.created_at).toLocaleString('pt-BR')}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {pixData.qrcode && (
                <div className="space-y-3">
                  <div className="flex justify-center p-6 bg-white rounded-lg border">
                    <img
                      src={pixData.qrcode}
                      alt="QR Code PIX"
                      className="w-64 h-64"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">
                      Código PIX Copia e Cola
                    </label>
                    <div className="flex gap-2">
                      <Input
                        value={pixData.brcode}
                        readOnly
                        className="font-mono text-xs"
                      />
                      <Button
                        onClick={() => copyToClipboard(pixData.brcode)}
                        variant="outline"
                        size="icon"
                      >
                        {copied ? (
                          <Check className="h-4 w-4 text-green-600" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              <Button
                onClick={handleCheckStatus}
                disabled={checking}
                variant="secondary"
                className="w-full"
              >
                {checking ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Consultando...
                  </>
                ) : (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Atualizar Status
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        )}

        <div className="mt-6 text-center text-sm text-slate-500">
          <p>Domínio: paradisepag.shop</p>
        </div>
      </div>
    </div>
  );
}
