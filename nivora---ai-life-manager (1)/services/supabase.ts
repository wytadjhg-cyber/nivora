
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://ayiloqfgkhwopkdlxbcc.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF5aWxvcWZna2h3b3BrZGx4YmNjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc0Mjg5MDUsImV4cCI6MjA4MzAwNDkwNX0.WmGiGIKhXiA_cN8vcik9icDeg5yqj6LLFbQo_6Snak0";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
