
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://wrknyszqnwnnqzcarodo.supabase.co';
const supabaseKey = 'sb_publishable_-fbqBoe-lBaNda2ii1dWxg_WDq2E8us';

export const supabase = createClient(supabaseUrl, supabaseKey);
