"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Bot,
  Database,
  Shield,
  Zap,
  Smartphone,
  PieChart,
  MessageSquare,
  Wallet,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";

export default function Home() {
  const { isSignedIn } = useUser();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Hero Section */}
      <div className="text-center py-12 sm:py-16 relative px-4">
        <div className="absolute top-4 right-4 sm:top-6 sm:right-6">
          <ThemeToggle />
        </div>

        <div className="flex flex-col items-center justify-center gap-4 mb-6">
          <div className="text-6xl sm:text-7xl">💰</div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold bg-gradient-to-r from-blue-600 via-purple-500 to-pink-500 bg-clip-text text-transparent font-parkinsans">
            BundaHara AI
          </h1>
        </div>
        <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto px-4 mb-8">
          Aplikasi keuangan personal hybrid dengan AI. Input cepat via Telegram, dashboard lengkap di web.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          {isSignedIn ? (
            <Link href="/dashboard">
              <Button size="lg" className="w-full sm:w-auto">
                Buka Dashboard →
              </Button>
            </Link>
          ) : (
            <>
              <Link href="/sign-up">
                <Button size="lg" className="w-full sm:w-auto">
                  Mulai Sekarang
                </Button>
              </Link>
              <Link href="/sign-in">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  Masuk
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>

      <main className="container mx-auto px-4 sm:px-6 pb-12 sm:pb-8 max-w-5xl">
        {/* Feature Overview */}
        <div className="text-center mb-12">
          <div className="text-4xl sm:text-5xl mb-4">🚀</div>
          <div className="font-bold text-lg sm:text-xl mb-2">Cara Kerja Hybrid (Telegram-First)</div>
          <div className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto">
            Sistem yang memisahkan input (Telegram) dan tampilan (Web) untuk pengalaman pengelolaan keuangan yang optimal
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {/* Telegram Integration */}
          <Card className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/10 dark:to-indigo-900/10 border-blue-200/50 dark:border-blue-700/30">
            <div className="flex items-center gap-3 mb-4">
              <MessageSquare className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              <h3 className="font-semibold text-lg">🤖 Telegram Bot</h3>
            </div>
            <p className="text-sm text-muted-foreground mb-3">
              Catat transaksi harian dengan cepat via Telegram bot
            </p>
            <ul className="space-y-1 text-xs text-muted-foreground">
              <li>• Input teks: "bakso 10rb dari BCA"</li>
              <li>• Input suara dengan speech-to-text</li>
              <li>• Input foto struk dengan OCR</li>
              <li>• Konfirmasi budget otomatis</li>
            </ul>
          </Card>

          {/* Web Dashboard */}
          <Card className="p-6 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/10 dark:to-pink-900/10 border-purple-200/50 dark:border-purple-700/30">
            <div className="flex items-center gap-3 mb-4">
              <PieChart className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              <h3 className="font-semibold text-lg">📊 Dashboard Web</h3>
            </div>
            <p className="text-sm text-muted-foreground mb-3">
              Visualisasi lengkap dan pengaturan mendalam di web app
            </p>
            <ul className="space-y-1 text-xs text-muted-foreground">
              <li>• Grafik pengeluaran dan pemasukan</li>
              <li>• Manajemen dompet dan kategori</li>
              <li>• Setup budget dan target menabung</li>
              <li>• Laporan bulanan dan tahunan</li>
            </ul>
          </Card>

          {/* AI Processing */}
          <Card className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/10 dark:to-emerald-900/10 border-green-200/50 dark:border-green-700/30">
            <div className="flex items-center gap-3 mb-4">
              <Bot className="w-6 h-6 text-green-600 dark:text-green-400" />
              <h3 className="font-semibold text-lg">🧠 AI-Powered</h3>
            </div>
            <p className="text-sm text-muted-foreground mb-3">
              Pemrosesan cerdas dengan Gemini AI
            </p>
            <ul className="space-y-1 text-xs text-muted-foreground">
              <li>• NLU: pahami bahasa alami</li>
              <li>• Kategorisasi otomatis</li>
              <li>• OCR untuk struk belanja</li>
              <li>• Speech-to-text untuk voice note</li>
            </ul>
          </Card>

          {/* Security */}
          <Card className="p-6 bg-gradient-to-br from-cyan-50 to-blue-50 dark:from-cyan-900/10 dark:to-blue-900/10 border-cyan-200/50 dark:border-cyan-700/30">
            <div className="flex items-center gap-3 mb-4">
              <Shield className="w-6 h-6 text-cyan-600 dark:text-cyan-400" />
              <h3 className="font-semibold text-lg">🔐 Keamanan</h3>
            </div>
            <p className="text-sm text-muted-foreground mb-3">
              Proteksi data finansial Anda
            </p>
            <ul className="space-y-1 text-xs text-muted-foreground">
              <li>• Clerk authentication</li>
              <li>• Row Level Security (RLS)</li>
              <li>• Enkripsi data end-to-end</li>
              <li>• Validasi saldo ketat</li>
            </ul>
          </Card>

          {/* Financial Features */}
          <Card className="p-6 bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-900/10 dark:to-red-900/10 border-orange-200/50 dark:border-orange-700/30">
            <div className="flex items-center gap-3 mb-4">
              <Wallet className="w-6 h-6 text-orange-600 dark:text-orange-400" />
              <h3 className="font-semibold text-lg">💸 Fitur Lengkap</h3>
            </div>
            <p className="text-sm text-muted-foreground mb-3">
              Manajemen keuangan komprehensif
            </p>
            <ul className="space-y-1 text-xs text-muted-foreground">
              <li>• Multi-wallet support</li>
              <li>• Tracking utang/piutang</li>
              <li>• Split bill calculation</li>
              <li>• Savings goals tracking</li>
            </ul>
          </Card>

          {/* Mobile */}
          <Card className="p-6 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/10 dark:to-purple-900/10 border-indigo-200/50 dark:border-indigo-700/30">
            <div className="flex items-center gap-3 mb-4">
              <Smartphone className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
              <h3 className="font-semibold text-lg">📱 Cross-Platform</h3>
            </div>
            <p className="text-sm text-muted-foreground mb-3">
              Akses dimana saja, kapan saja
            </p>
            <ul className="space-y-1 text-xs text-muted-foreground">
              <li>• Telegram: Mobile-first input</li>
              <li>• Web: Desktop visualization</li>
              <li>• Real-time synchronization</li>
              <li>• Responsive design</li>
            </ul>
          </Card>
        </div>

        {/* Getting Started */}
        <Card className="p-8 bg-gradient-to-r from-slate-50 to-gray-50 dark:from-slate-900/50 dark:to-gray-900/50">
          <h3 className="font-bold text-xl mb-6 flex items-center gap-2 justify-center">
            <Zap className="w-5 h-5 text-yellow-500" />
            Cara Mulai
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="bg-blue-100 dark:bg-blue-900/20 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4">
                <span className="text-blue-600 dark:text-blue-400 font-bold">1</span>
              </div>
              <h4 className="font-semibold mb-2">Daftar</h4>
              <p className="text-sm text-muted-foreground">
                Buat akun baru di web dashboard
              </p>
            </div>
            <div className="text-center">
              <div className="bg-purple-100 dark:bg-purple-900/20 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4">
                <span className="text-purple-600 dark:text-purple-400 font-bold">2</span>
              </div>
              <h4 className="font-semibold mb-2">Hubungkan</h4>
              <p className="text-sm text-muted-foreground">
                Link akun Telegram Anda di dashboard
              </p>
            </div>
            <div className="text-center">
              <div className="bg-green-100 dark:bg-green-900/20 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4">
                <span className="text-green-600 dark:text-green-400 font-bold">3</span>
              </div>
              <h4 className="font-semibold mb-2">Mulai</h4>
              <p className="text-sm text-muted-foreground">
                Input transaksi via Telegram, lihat di dashboard
              </p>
            </div>
          </div>
        </Card>
      </main>
    </div>
  );
}
