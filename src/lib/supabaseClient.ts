import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || '';

// The Supabase client is imported by the server-render bundle, which runs
// without the browser environment variables. Creating a client with an empty
// URL throws at import time and would break prerendering, so fall back to a
// placeholder client when the variables are missing. Queries against the
// placeholder fail at call time, exactly as they would without credentials,
// and no Supabase call runs during a server render.
export const supabase = supabaseUrl && supabaseKey
  ? createClient(supabaseUrl, supabaseKey)
  : createClient("https://placeholder.supabase.co", "placeholder-key");
