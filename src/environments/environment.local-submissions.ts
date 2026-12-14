import type { Environment } from './environment.interface';

export const environment: Environment = {
  appUrl: 'http://localhost:4200',
  supabaseUrl: 'http://127.0.0.1:54321',
  // Supabase CLI's public demo anon key for the local stack.
  supabaseKey:
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0',
  turnstileSiteKey: '1x00000000000000000000AA',
};
