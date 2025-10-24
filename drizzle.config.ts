import 'dotenv/config';
import { defineConfig } from 'drizzle-kit';

// For Supabase, we need to construct the full connection string
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabasePassword = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabasePassword) {
  throw new Error('Supabase credentials are not defined in environment variables');
}

// Extract the project reference and construct the PostgreSQL connection string
const projectRef = supabaseUrl.match(/https:\/\/([^.]+)/)?.[1];
if (!projectRef) {
  throw new Error('Invalid Supabase URL format');
}

const connectionString = `postgresql://postgres.${projectRef}:${supabasePassword}@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres`;

export default defineConfig({
    out: './drizzle',
    schema: './db/schema/index.ts',
    dialect: 'postgresql',
    dbCredentials: {
        url: connectionString,
    },
});
