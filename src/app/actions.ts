'use server';

import { createClient } from '@supabase/supabase-js';

export async function getRemainingSpots() {
  try {
    // Create a Supabase admin client to access auth.users
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    );

    // List all users from the auth schema
    const { data: { users }, error } = await supabaseAdmin.auth.admin.listUsers();
    
    if (error) {
      console.error('Error fetching users:', error);
      return 100; // Fallback
    }

    const registeredCount = users.length;
    const limit = 100;
    
    // Calculate remaining spots, minimum 0
    return Math.max(0, limit - registeredCount);
  } catch (err) {
    console.error('Failed to get remaining spots:', err);
    return 100; // Fallback on error
  }
}
