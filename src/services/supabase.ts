import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://sruvjikblqidwgapqeab.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNydXZqaWtibHFpZHdnYXBxZWFiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM3NDYzODMsImV4cCI6MjA3OTMyMjM4M30.SreKbibuzuAsYR7j8l0SWIThkuCuk0V0JxYdZj_OVkQ';

export const supabase = createClient(supabaseUrl, supabaseKey);