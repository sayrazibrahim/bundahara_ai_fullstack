import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { supabaseAdmin } from '@/lib/supabase';

export default async function DashboardPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect('/sign-in');
  }

  // Get user data from our database
  const { data: user, error: userError } = await supabaseAdmin
    .from('users')
    .select('*')
    .eq('clerkUserId', userId)
    .single();

  if (userError || !user) {
    console.error('Error fetching user data:', userError);
    return <div>Error loading user data</div>;
  }

  // Check if user has linked Telegram account
  const { data: telegramAccount, error: telegramError } = await supabaseAdmin
    .from('telegram_accounts')
    .select('*')
    .eq('userId', user.id)
    .eq('isActive', true)
    .single();

  const isTelegramLinked = !!telegramAccount && !telegramError;

  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Selamat datang kembali, {user.name}! 👋
          </p>
        </div>
      </div>

      {/* Welcome Card */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border bg-card text-card-foreground shadow">
          <div className="flex flex-col space-y-1.5 p-6">
            <h3 className="font-semibold leading-none tracking-tight">Total Saldo</h3>
            <p className="text-2xl font-bold text-green-600">Rp 0</p>
            <p className="text-xs text-muted-foreground">Update dashboard dengan data real</p>
          </div>
        </div>

        <div className="rounded-xl border bg-card text-card-foreground shadow">
          <div className="flex flex-col space-y-1.5 p-6">
            <h3 className="font-semibold leading-none tracking-tight">Pengeluaran Bulan Ini</h3>
            <p className="text-2xl font-bold text-red-600">Rp 0</p>
            <p className="text-xs text-muted-foreground">Dari 0 transaksi</p>
          </div>
        </div>

        <div className="rounded-xl border bg-card text-card-foreground shadow">
          <div className="flex flex-col space-y-1.5 p-6">
            <h3 className="font-semibold leading-none tracking-tight">Pemasukan Bulan Ini</h3>
            <p className="text-2xl font-bold text-blue-600">Rp 0</p>
            <p className="text-xs text-muted-foreground">Dari 0 transaksi</p>
          </div>
        </div>

        <div className="rounded-xl border bg-card text-card-foreground shadow">
          <div className="flex flex-col space-y-1.5 p-6">
            <h3 className="font-semibold leading-none tracking-tight">Telegram Status</h3>
            <p className="text-2xl font-bold">
              {isTelegramLinked ? (
                <span className="text-green-600">✅</span>
              ) : (
                <span className="text-orange-600">⚠️</span>
              )}
            </p>
            <p className="text-xs text-muted-foreground">
              {isTelegramLinked ? 'Terhubung' : 'Belum terhubung'}
            </p>
          </div>
        </div>
      </div>

      {/* Feature Cards */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border bg-card text-card-foreground shadow">
          <div className="p-6">
            <h3 className="text-lg font-semibold mb-4">🤖 Integrasi Telegram</h3>
            {isTelegramLinked ? (
              <div className="space-y-4">
                <p className="text-muted-foreground">
                  Akun Telegram Anda terhubung dengan BundaHara AI!
                </p>
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">Status:</span>
                    <span className="text-green-600 font-medium">Terhubung</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">Chat ID:</span>
                    <span className="font-mono">{telegramAccount?.chatId}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">Username:</span>
                    <span className="font-medium">
                      {telegramAccount?.username ? `@${telegramAccount.username}` : 'N/A'}
                    </span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <a
                    href="https://t.me/bundahara_bot"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ring-offset-background bg-primary text-primary-foreground hover:bg-primary/90 h-10 py-2 px-4"
                  >
                    Buka Bot
                  </a>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-muted-foreground">
                  Hubungkan akun Telegram Anda untuk mencatat transaksi dengan mudah melalui bot.
                </p>
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">Status:</span>
                    <span className="text-orange-600 font-medium">Belum terhubung</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <a
                    href="https://t.me/bundahara_bot"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ring-offset-background bg-primary text-primary-foreground hover:bg-primary/90 h-10 py-2 px-4"
                  >
                    Hubungkan Telegram
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="rounded-xl border bg-card text-card-foreground shadow">
          <div className="p-6">
            <h3 className="text-lg font-semibold mb-4">📊 Quick Stats</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Total Dompet</span>
                <span className="font-medium">1</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Total Kategori</span>
                <span className="font-medium">0</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Target Menabung</span>
                <span className="font-medium">0</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Utang Aktif</span>
                <span className="font-medium">0</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Transactions Placeholder */}
      <div className="rounded-xl border bg-card text-card-foreground shadow">
        <div className="p-6">
          <h3 className="text-lg font-semibold mb-4">📋 Transaksi Terkini</h3>
          <div className="text-center py-8 text-muted-foreground">
            <p>Belum ada transaksi</p>
            <p className="text-sm">
              Mulai mencatat transaksi melalui Telegram bot atau dashboard
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}