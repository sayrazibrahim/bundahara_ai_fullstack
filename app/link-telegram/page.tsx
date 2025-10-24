'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useUser } from '@clerk/nextjs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, CheckCircle, XCircle, Link2, MessageCircle } from 'lucide-react';

function LinkTelegramContent() {
  const { isSignedIn, user } = useUser();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [status, setStatus] = useState<'loading' | 'success' | 'error' | 'expired'>('loading');
  const [message, setMessage] = useState('');

  const token = searchParams.get('token');

  useEffect(() => {
    const linkTelegramAccount = async () => {
      if (!token) {
        setStatus('error');
        setMessage('Token linking tidak ditemukan');
        return;
      }

      if (!isSignedIn || !user?.id) {
        setStatus('error');
        setMessage('Anda harus login terlebih dahulu');
        return;
      }

      try {
        const response = await fetch('/api/telegram/link', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            token,
            clerkUserId: user.id,
          }),
        });

        const data = await response.json();

        if (response.ok) {
          setStatus('success');
          setMessage('Akun Telegram berhasil terhubung! Anda sekarang dapat menggunakan bot untuk mencatat transaksi.');
        } else {
          if (data.error === 'Token expired') {
            setStatus('expired');
            setMessage('Token telah kadaluarsa. Silakan mulai kembali dari Telegram bot.');
          } else {
            setStatus('error');
            setMessage(data.error || 'Gagal menghubungkan akun Telegram');
          }
        }
      } catch (error) {
        console.error('Error linking Telegram:', error);
        setStatus('error');
        setMessage('Terjadi kesalahan saat menghubungkan akun. Silakan coba lagi.');
      }
    };

    if (isSignedIn !== null) {
      linkTelegramAccount();
    }
  }, [token, isSignedIn, user?.id]);

  const getStatusIcon = () => {
    switch (status) {
      case 'loading':
        return <Loader2 className="h-8 w-8 animate-spin text-blue-600" />;
      case 'success':
        return <CheckCircle className="h-8 w-8 text-green-600" />;
      case 'error':
        return <XCircle className="h-8 w-8 text-red-600" />;
      case 'expired':
        return <XCircle className="h-8 w-8 text-orange-600" />;
      default:
        return <Link2 className="h-8 w-8 text-blue-600" />;
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'loading':
        return 'border-blue-200 bg-blue-50';
      case 'success':
        return 'border-green-200 bg-green-50';
      case 'error':
        return 'border-red-200 bg-red-50';
      case 'expired':
        return 'border-orange-200 bg-orange-50';
      default:
        return 'border-gray-200 bg-gray-50';
    }
  };

  const getTitle = () => {
    switch (status) {
      case 'loading':
        return 'Menghubungkan...';
      case 'success':
        return '✅ Berhasil Terhubung!';
      case 'error':
        return '❌ Gagal Menghubungkan';
      case 'expired':
        return '⏰ Token Kadaluarsa';
      default:
        return 'Hubungkan Telegram';
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold flex items-center justify-center gap-2">
              <XCircle className="h-6 w-6 text-red-600" />
              Error
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Alert variant="destructive">
              <AlertDescription>
                Token linking tidak ditemukan. Silakan mulai dari Telegram bot.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!isSignedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold">Login Diperlukan</CardTitle>
            <CardDescription>
              Anda harus login terlebih dahulu untuk menghubungkan akun Telegram
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              onClick={() => router.push(`/sign-in?redirect_url=/link-telegram?token=${encodeURIComponent(token)}`)}
              className="w-full"
            >
              Login Sekarang
            </Button>
            <Button
              variant="outline"
              onClick={() => router.push('/')}
              className="w-full"
            >
              Kembali ke Beranda
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <Card className={`w-full max-w-md border-2 ${getStatusColor()}`}>
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            {getStatusIcon()}
          </div>
          <CardTitle className="text-2xl font-bold">
            {getTitle()}
          </CardTitle>
          <CardDescription>
            {status === 'loading'
              ? 'Sedang menghubungkan akun Telegram Anda...'
              : 'Proses linking akun Telegram'
            }
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {status === 'loading' && (
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-4">
                Mohon tunggu sebentar...
              </p>
            </div>
          )}

          {status === 'success' && (
            <div className="space-y-4">
              <Alert className="border-green-200 bg-green-50">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-800">
                  {message}
                </AlertDescription>
              </Alert>

              <div className="space-y-2">
                <h4 className="font-medium">🎉 Selamat!</h4>
                <p className="text-sm text-muted-foreground">
                  Akun Telegram Anda sekarang terhubung dengan BundaHara AI. Anda bisa:
                </p>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Mencatat transaksi via Telegram bot</li>
                  <li>• Melihat saldo dan budget</li>
                  <li>• Menerima notifikasi transaksi</li>
                </ul>
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={() => window.open('https://t.me/bundahara_bot', '_blank')}
                  variant="outline"
                  className="flex-1"
                >
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Buka Bot
                </Button>
                <Button
                  onClick={() => router.push('/dashboard')}
                  className="flex-1"
                >
                  Dashboard
                </Button>
              </div>
            </div>
          )}

          {(status === 'error' || status === 'expired') && (
            <div className="space-y-4">
              <Alert variant="destructive">
                <XCircle className="h-4 w-4" />
                <AlertDescription>
                  {message}
                </AlertDescription>
              </Alert>

              {status === 'expired' && (
                <div className="text-sm text-muted-foreground">
                  <p className="mb-2">Token yang Anda gunakan telah kadaluarsa (berlaku 24 jam).</p>
                  <p>Silakan buka kembali Telegram bot dan mulai proses linking dari awal.</p>
                </div>
              )}

              <div className="flex gap-2">
                <Button
                  onClick={() => window.open('https://t.me/bundahara_bot', '_blank')}
                  variant="outline"
                  className="flex-1"
                >
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Buka Bot
                </Button>
                <Button
                  onClick={() => router.push('/dashboard')}
                  className="flex-1"
                >
                  Dashboard
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function LinkTelegramPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    }>
      <LinkTelegramContent />
    </Suspense>
  );
}