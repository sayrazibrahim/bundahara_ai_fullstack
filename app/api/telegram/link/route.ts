import { NextRequest, NextResponse } from 'next/server';
import { clerkClient } from '@/lib/clerk';
import { supabaseAdmin } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  try {
    const { token, clerkUserId } = await req.json();

    if (!token || !clerkUserId) {
      return NextResponse.json(
        { error: 'Token and clerk user ID are required' },
        { status: 400 }
      );
    }

    // Get current time
    const now = new Date();

    // Validate token and get chatId
    const { data: tokenData, error: tokenError } = await supabaseAdmin
      .from('telegram_linking_tokens')
      .select('chatId, expiresAt')
      .eq('token', token)
      .single();

    if (tokenError || !tokenData) {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 400 }
      );
    }

    // Check if token is expired
    const expiresAt = new Date(tokenData.expiresAt);
    if (now > expiresAt) {
      // Clean up expired token
      await supabaseAdmin
        .from('telegram_linking_tokens')
        .delete()
        .eq('token', token);

      return NextResponse.json(
        { error: 'Token expired' },
        { status: 400 }
      );
    }

    // Get user info from Clerk
    const clerkUser = await clerkClient.users.getUser(clerkUserId);
    if (!clerkUser) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Check if user exists in our database
    const { data: userData, error: userError } = await supabaseAdmin
      .from('users')
      .select('*')
      .eq('clerkUserId', clerkUserId)
      .single();

    if (userError || !userData) {
      return NextResponse.json(
        { error: 'User not found in database' },
        { status: 404 }
      );
    }

    const chatId = tokenData.chatId;

    // Check if this chatId is already linked to another user
    const { data: existingLink } = await supabaseAdmin
      .from('telegram_accounts')
      .select('*')
      .eq('chatId', chatId)
      .eq('isActive', true)
      .single();

    if (existingLink && existingLink.userId !== userData.id) {
      return NextResponse.json(
        { error: 'This Telegram account is already linked to another user' },
        { status: 400 }
      );
    }

    // Update or create Telegram account link
    if (existingLink) {
      // Update existing link to the new user
      await supabaseAdmin
        .from('telegram_accounts')
        .update({
          userId: userData.id,
          isActive: true,
          updatedAt: now.toISOString(),
        })
        .eq('chatId', chatId);
    } else {
      // Create new link
      await supabaseAdmin
        .from('telegram_accounts')
        .insert({
          id: crypto.randomUUID(),
          userId: userData.id,
          chatId: chatId,
          isActive: true,
          linkedAt: now.toISOString(),
          lastActivity: now.toISOString(),
          updatedAt: now.toISOString(),
        });
    }

    // Delete the used token
    await supabaseAdmin
      .from('telegram_linking_tokens')
      .delete()
      .eq('token', token);

    // Send confirmation message to Telegram bot
    try {
      const botToken = process.env.TELEGRAM_BOT_TOKEN;
      if (botToken) {
        await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            chat_id: chatId,
            text: `🎉 **Selamat! Akun Berhasil Terhubung!**\n\n` +
              `👤 Nama: ${clerkUser.firstName || 'User'} ${clerkUser.lastName || ''}\n` +
              `📧 Email: ${clerkUser.emailAddresses[0]?.emailAddress || 'Unknown'}\n\n` +
              `✅ Akun Telegram Anda sekarang terhubung dengan BundaHara AI!\n\n` +
              `Anda bisa mulai mencatat transaksi:\n` +
              `• "bakso 15000 dari BCA"\n` +
              `• "gajian 5000000"\n` +
              `• "bayar listrik 250000"\n\n` +
              `Ketik /help untuk bantuan lengkap`,
            parse_mode: 'Markdown',
          }),
        });
      }
    } catch (botError) {
      console.error('Error sending confirmation to Telegram:', botError);
      // Don't fail the response if bot message fails
    }

    return NextResponse.json({
      success: true,
      message: 'Telegram account linked successfully',
      userId: userData.id,
      chatId: chatId,
    });

  } catch (error) {
    console.error('Error linking Telegram account:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Handle GET requests for checking linking status
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const token = searchParams.get('token');

  if (!token) {
    return NextResponse.json(
      { error: 'Token is required' },
      { status: 400 }
    );
  }

  try {
    const { data: tokenData } = await supabaseAdmin
      .from('telegram_linking_tokens')
      .select('expiresAt')
      .eq('token', token)
      .single();

    if (!tokenData) {
      return NextResponse.json(
        { valid: false, error: 'Token not found' },
        { status: 404 }
      );
    }

    const expiresAt = new Date(tokenData.expiresAt);
    const now = new Date();

    return NextResponse.json({
      valid: now <= expiresAt,
      expiresAt: tokenData.expiresAt,
    });

  } catch (error) {
    console.error('Error checking token:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}