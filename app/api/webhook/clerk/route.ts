import { NextRequest, NextResponse } from 'next/server';
import { Webhook } from 'svix';
import { headers } from 'next/headers';
import { supabaseAdmin } from '@/lib/supabase';
import { v4 as uuidv4 } from 'uuid';

const webhookSecret = process.env.CLERK_WEBHOOK_SECRET;

export async function POST(req: NextRequest) {
  const headerPayload = headers();
  const svixHeaders = {
    'svix-id': headerPayload.get('svix-id')!,
    'svix-timestamp': headerPayload.get('svix-timestamp')!,
    'svix-signature': headerPayload.get('svix-signature')!,
  };

  const payload = await req.json();
  const body = JSON.stringify(payload);

  if (!webhookSecret) {
    console.error('CLERK_WEBHOOK_SECRET is not defined');
    return new NextResponse('Webhook secret not configured', { status: 500 });
  }

  const wh = new Webhook(webhookSecret);
  let event: any;

  try {
    event = wh.verify(body, svixHeaders);
  } catch (err) {
    console.error('Error verifying webhook:', err);
    return new NextResponse('Invalid webhook signature', { status: 400 });
  }

  const eventType = event.type;

  try {
    switch (eventType) {
      case 'user.created': {
        const { id, email_addresses, first_name, last_name } = event.data;
        const primaryEmail = email_addresses.find((email: any) => email.id === event.data.primary_email_address_id);

        // Create user in our database
        const { error } = await supabaseAdmin
          .from('users')
          .insert({
            id: id,
            clerkUserId: id,
            email: primaryEmail.email_address,
            name: `${first_name || ''} ${last_name || ''}`.trim() || primaryEmail.email_address,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });

        if (error) {
          console.error('Error creating user in database:', error);
          return new NextResponse('Error creating user', { status: 500 });
        }

        // Create a default wallet for the user
        const { error: walletError } = await supabaseAdmin
          .from('wallets')
          .insert({
            id: uuidv4(),
            userId: id,
            name: 'Dompet Utama',
            type: 'cash',
            balance: '0',
            isDefault: true,
            isActive: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });

        if (walletError) {
          console.error('Error creating default wallet:', walletError);
        }

        console.log(`User ${id} created successfully`);
        break;
      }

      case 'user.updated': {
        const { id, email_addresses, first_name, last_name } = event.data;
        const primaryEmail = email_addresses.find((email: any) => email.id === event.data.primary_email_address_id);

        // Update user in our database
        const { error } = await supabaseAdmin
          .from('users')
          .update({
            email: primaryEmail.email_address,
            name: `${first_name || ''} ${last_name || ''}`.trim() || primaryEmail.email_address,
            updatedAt: new Date().toISOString(),
          })
          .eq('clerkUserId', id);

        if (error) {
          console.error('Error updating user in database:', error);
          return new NextResponse('Error updating user', { status: 500 });
        }

        console.log(`User ${id} updated successfully`);
        break;
      }

      case 'user.deleted': {
        const { id } = event.data;

        // Delete user from our database (this will cascade delete all related data)
        const { error } = await supabaseAdmin
          .from('users')
          .delete()
          .eq('clerkUserId', id);

        if (error) {
          console.error('Error deleting user from database:', error);
          return new NextResponse('Error deleting user', { status: 500 });
        }

        console.log(`User ${id} deleted successfully`);
        break;
      }

      default:
        console.log(`Unhandled event type: ${eventType}`);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error processing webhook:', error);
    return new NextResponse('Internal server error', { status: 500 });
  }
}