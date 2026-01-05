
import { supabase } from './supabase';

let pendingName: string | null = null;

export const authService = {
  async signUp(name: string, email: string, password: string) {
    pendingName = name;
    // Pass metadata so it's stored in auth.users immediately
    const { data, error } = await supabase.auth.signUp({ 
      email, 
      password,
      options: {
        data: {
          full_name: name
        }
      }
    });

    if (error) {
      return { success: false, error: error.message };
    }
    
    return { success: true };
  },

  async login(email: string, password: string) {
    const { error: loginError } = await supabase.auth.signInWithPassword({ email, password });
    if (loginError) {
      return { success: false, error: loginError.message };
    }

    const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
    if (sessionError || !sessionData.session) {
      return { success: false, error: sessionError ? sessionError.message : "No session found" };
    }

    const user = sessionData.session.user;

    // Check Profile
    const { data: existingProfile, error: profileError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (profileError && profileError.code !== "PGRST116") {
      console.error("Profile fetch error:", profileError);
    }

    let profile = existingProfile;

    if (!existingProfile) {
      const nameToInsert = pendingName || user.user_metadata?.full_name || "Explorer";
      const { error: insertError } = await supabase
        .from("profiles")
        .insert({ id: user.id, name: nameToInsert });
      
      if (insertError) {
        return { success: false, error: "Profile Creation Failed: " + insertError.message };
      }
      
      profile = { id: user.id, name: nameToInsert };
    }

    return { success: true, user, session: sessionData.session, profile };
  },

  async restoreSession() {
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) return null;
    const user = sessionData.session.user;

    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    return profile;
  }
};
