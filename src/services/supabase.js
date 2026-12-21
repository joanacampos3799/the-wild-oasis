import { createClient } from "@supabase/supabase-js";
export const supabaseUrl = "https://xizbfdypqmgupmjggcsc.supabase.co";
const supabaseKey = "sb_publishable_ASCsQevrHcr3Czfwq5ygGQ_nWl3_PlJ";
const supabase = createClient(supabaseUrl, supabaseKey);

export default supabase;
