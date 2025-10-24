import { NextRequest, NextResponse } from 'next/server';
import { Telegraf, Markup } from 'telegraf';
import { supabaseAdmin } from '@/lib/supabase';
import { v4 as uuidv4 } from 'uuid';

// Initialize Telegram Bot
const botToken = process.env.TELEGRAM_BOT_TOKEN;

if (!botToken) {
  throw new Error('TELEGRAM_BOT_TOKEN is not defined');
}

const bot = new Telegraf(botToken);

// Bot commands
bot.start(async (ctx) => {
  const chatId = ctx.chat?.id.toString();
  const from = ctx.from;

  if (!chatId || !from) {
    return ctx.reply('Terjadi kesalahan. Silakan coba lagi.');
  }

  try {
    // Check if this account is already linked
    const { data: existingAccount } = await supabaseAdmin
      .from('telegram_accounts')
      .select('*, users!inner(name)')
      .eq('chatId', chatId)
      .eq('isActive', true)
      .single();

    if (existingAccount) {
      return ctx.reply(
        `✅ Akun Anda sudah terhubung dengan BundaHara AI!\n\n` +
        `👤 Nama: ${existingAccount.users?.name || 'User'}\n` +
        `🔗 Terhubung pada: ${new Date(existingAccount.linkedAt).toLocaleString('id-ID')}\n\n` +
        `Gunakan perintah:\n` +
        `• /help - Bantuan\n` +
        `• /unlink - Putuskan hubungan\n` +
        `• /status - Cek status\n\n` +
        `Anda bisa langsung mencatat transaksi, contoh:\n` +
        `• "bakso 15000 dari BCA"\n` +
        `• "gajian 5000000"`
      );
    }

    // Generate unique linking token
    const linkingToken = uuidv4();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    // Generate linking URL
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const linkingUrl = `${baseUrl}/link-telegram?token=${linkingToken}`;

    // Store linking token temporarily
    await supabaseAdmin
      .from('telegram_linking_tokens')
      .insert({
        token: linkingToken,
        chatId: chatId,
        expiresAt: expiresAt.toISOString(),
        createdAt: new Date().toISOString(),
      });

    const welcomeMessage = `🤖 Selamat datang di BundaHara AI Bot!\n\n` +
      `Untuk menghubungkan akun Telegram Anda dengan dashboard web:\n\n` +
      `1️⃣  Buka link berikut:\n${linkingUrl}\n\n` +
      `2️⃣  Login atau daftar di website\n` +
      `3️⃣  Link akun Anda\n\n` +
      `⏰ Link berlaku 24 jam\n\n` +
      `Setelah terhubung, Anda bisa:\n` +
      `• Mencatat transaksi otomatis\n` +
      `• Melihat saldo dan budget\n` +
      `• Mengatur kategori transaksi\n\n` +
      `Ketik /help untuk bantuan lengkap`;

    await ctx.reply(welcomeMessage, {
      parse_mode: 'HTML',
      ...Markup.inlineKeyboard([
        [Markup.button.url('🔗 Hubungkan Sekarang', linkingUrl)]
      ])
    });

  } catch (error) {
    console.error('Error handling /start:', error);
    ctx.reply('Maaf, terjadi kesalahan. Silakan coba lagi nanti.');
  }
});

bot.help((ctx) => {
  const helpMessage = `🤖 BundaHara AI Bot - Bantuan\n\n` +
    `📝 **Mencatat Transaksi:**\n` +
    `• "bakso 15000 dari BCA"\n` +
    `• "gajian 5000000"\n` +
    `• "bayar listrik 250000"\n\n` +
    `🏦 **Transfer Antar Dompet:**\n` +
    `• "transfer 500000 dari BCA ke OVO"\n\n` +
    `📊 **Cek Saldo:**\n` +
    `• "/saldo"\n` +
    `• "/wallet"\n\n` +
    `📋 **Lihat Transaksi:**\n` +
    `• "/transaksi"\n` +
    `• "/history"\n\n` +
    `⚙️ **Pengaturan:**\n` +
    `• "/status" - Cek status akun\n` +
    `• "/unlink" - Putuskan hubungan\n` +
    `• "/help" - Bantuan ini\n\n` +
    `💡 **Tips:**\n` +
    `• Format: "deskripsi jumlah dari/tuju dompet"\n` +
    `• Bot akan otomatis mengenali kategori\n` +
    `• Gunakan kata kunci: "dari" (pengeluaran), "ke" (pemasukan)`;

  ctx.replyWithMarkdown(helpMessage);
});

bot.command(['saldo', 'balance', 'wallet'], async (ctx) => {
  const chatId = ctx.chat?.id.toString();

  if (!chatId) {
    return ctx.reply('Terjadi kesalahan. Silakan coba lagi.');
  }

  try {
    // Check if account is linked
    const { data: telegramAccount } = await supabaseAdmin
      .from('telegram_accounts')
      .select('userId')
      .eq('chatId', chatId)
      .eq('isActive', true)
      .single();

    if (!telegramAccount?.userId) {
      return ctx.reply(
        '⚠️ Akun Anda belum terhubung.\n\n' +
        'Ketik /start untuk menghubungkan akun Anda.'
      );
    }

    // Get user's wallets
    const { data: wallets } = await supabaseAdmin
      .from('wallets')
      .select('*')
      .eq('userId', telegramAccount.userId)
      .eq('isActive', true);

    if (!wallets || wallets.length === 0) {
      return ctx.reply('Belum ada dompet yang tersedia.');
    }

    let message = '💰 **Daftar Saldo Dompet:**\n\n';
    let totalBalance = 0;

    wallets.forEach((wallet, index) => {
      const balance = parseFloat(wallet.balance || '0');
      totalBalance += balance;

      const icon = wallet.isDefault ? '⭐' : '💳';
      message += `${icon} **${wallet.name}**\n`;
      message += `   Rp ${balance.toLocaleString('id-ID')}\n`;
      message += `   Type: ${wallet.type}\n\n`;
    });

    message += `💵 **Total Saldo:** Rp ${totalBalance.toLocaleString('id-ID')}`;

    await ctx.replyWithMarkdown(message);

    // Update last activity
    await supabaseAdmin
      .from('telegram_accounts')
      .update({
        lastActivity: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      })
      .eq('chatId', chatId);

  } catch (error) {
    console.error('Error checking balance:', error);
    ctx.reply('Maaf, terjadi kesalahan. Silakan coba lagi nanti.');
  }
});

bot.command(['status', 'info'], async (ctx) => {
  const chatId = ctx.chat?.id.toString();

  if (!chatId) {
    return ctx.reply('Terjadi kesalahan. Silakan coba lagi.');
  }

  try {
    // Check if account is linked
    const { data: telegramAccount } = await supabaseAdmin
      .from('telegram_accounts')
      .select('*, users!inner(name, email)')
      .eq('chatId', chatId)
      .eq('isActive', true)
      .single();

    if (!telegramAccount) {
      return ctx.reply(
        '❌ **Status:** Tidak Terhubung\n\n' +
        'Akun Telegram Anda belum terhubung dengan BundaHara AI.\n\n' +
        'Ketik /start untuk menghubungkan akun Anda.'
      );
    }

    const linkedDate = new Date(telegramAccount.linkedAt).toLocaleString('id-ID');
    const lastActivity = telegramAccount.lastActivity
      ? new Date(telegramAccount.lastActivity).toLocaleString('id-ID')
      : 'Tidak ada aktivitas';

    const message = `✅ **Status:** Terhubung\n\n` +
      `👤 **Nama:** ${telegramAccount.users?.name || 'Unknown'}\n` +
      `📧 **Email:** ${telegramAccount.users?.email || 'Unknown'}\n` +
      `🔗 **Terhubung pada:** ${linkedDate}\n` +
      `⏰ **Aktifitas terakhir:** ${lastActivity}\n` +
      `💬 **Chat ID:** ${chatId}`;

    await ctx.replyWithMarkdown(message);

    // Update last activity
    await supabaseAdmin
      .from('telegram_accounts')
      .update({
        lastActivity: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      })
      .eq('chatId', chatId);

  } catch (error) {
    console.error('Error checking status:', error);
    ctx.reply('Maaf, terjadi kesalahan. Silakan coba lagi nanti.');
  }
});

bot.command(['unlink', 'disconnect'], async (ctx) => {
  const chatId = ctx.chat?.id.toString();

  if (!chatId) {
    return ctx.reply('Terjadi kesalahan. Silakan coba lagi.');
  }

  try {
    // Check if account is linked
    const { data: telegramAccount } = await supabaseAdmin
      .from('telegram_accounts')
      .select('*')
      .eq('chatId', chatId)
      .eq('isActive', true)
      .single();

    if (!telegramAccount) {
      return ctx.reply(
        '❌ Akun Anda belum terhubung dengan BundaHara AI.'
      );
    }

    await ctx.reply(
      '⚠️ **Konfirmasi Putus Hubungan**\n\n' +
      'Apakah Anda yakin ingin memutuskan hubungan akun Telegram?\n\n' +
      'Ini akan menghentikan akses bot untuk mencatat transaksi.\n\n' +
      'Ketik: **YA** untuk konfirmasi',
      { parse_mode: 'Markdown' }
    );

    // Store unlink request for confirmation
    // In a real implementation, you'd want to track this state

  } catch (error) {
    console.error('Error handling unlink:', error);
    ctx.reply('Maaf, terjadi kesalahan. Silakan coba lagi nanti.');
  }
});

// Handle transaction input (text messages without commands)
bot.on('text', async (ctx) => {
  const message = ctx.message?.text || '';
  const chatId = ctx.chat?.id.toString();

  if (!chatId || message.startsWith('/')) {
    return; // Ignore commands and empty messages
  }

  try {
    // Check if account is linked
    const { data: telegramAccount } = await supabaseAdmin
      .from('telegram_accounts')
      .select('userId')
      .eq('chatId', chatId)
      .eq('isActive', true)
      .single();

    if (!telegramAccount?.userId) {
      return ctx.reply(
        '⚠️ Akun Anda belum terhubung.\n\n' +
        'Ketik /start untuk menghubungkan akun Anda.'
      );
    }

    // For now, just acknowledge the transaction
    // The full AI processing will be implemented in the next task
    await ctx.reply(
      `📝 **Transaksi Diterima:**\n\n` +
      `"${message}"\n\n` +
      `🤖 AI sedang memproses transaksi Anda...\n\n` +
      `*Fitur lengkap akan segera tersedia setelah implementasi AI processing.*`,
      { parse_mode: 'Markdown' }
    );

    // Update last activity
    await supabaseAdmin
      .from('telegram_accounts')
      .update({
        lastActivity: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      })
      .eq('chatId', chatId);

  } catch (error) {
    console.error('Error handling transaction:', error);
    ctx.reply('Maaf, terjadi kesalahan. Silakan coba lagi nanti.');
  }
});

// Handle unknown commands
bot.on('message', async (ctx) => {
  // Only respond to text messages that aren't commands
  if (ctx.message?.text && !ctx.message.text.startsWith('/')) {
    return; // Let the text handler above deal with it
  }

  if (ctx.message?.text?.startsWith('/')) {
    await ctx.reply(
      '❓ Perintah tidak dikenal.\n\n' +
      'Ketik /help untuk melihat daftar perintah yang tersedia.'
    );
  }
});

// Export the webhook handler
export async function POST(req: NextRequest) {
  try {
    const body = await req.text();
    const update = JSON.parse(body);

    // Handle the update with Telegraf
    await bot.handleUpdate(update);

    return NextResponse.json({ status: 'ok' });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json({ error: 'Webhook error' }, { status: 500 });
  }
}

// Handle webhook setup endpoint (optional)
export async function GET() {
  return NextResponse.json({
    status: 'Telegram webhook is active',
    bot: 'BundaHara AI Bot'
  });
}