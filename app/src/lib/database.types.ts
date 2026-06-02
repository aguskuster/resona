// ⚠️ HAND-WRITTEN stand-in mirroring supabase/migrations/0001_init.sql.
// Replace via `supabase gen types typescript --linked > app/src/lib/database.types.ts`
// once SUPABASE_ACCESS_TOKEN / CLI auth is configured. Do NOT edit manually after that
// — the auto-generated file is the source of truth.

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          name: string;
          role: string | null;
          about: string | null;
          avatar_url: string | null;
          lang: 'es' | 'en';
          created_at: string;
        };
        Insert: {
          id: string;
          name: string;
          role?: string | null;
          about?: string | null;
          avatar_url?: string | null;
          lang?: 'es' | 'en';
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          role?: string | null;
          about?: string | null;
          avatar_url?: string | null;
          lang?: 'es' | 'en';
          created_at?: string;
        };
        Relationships: [];
      };
      meetings: {
        Row: {
          id: string;
          owner: string;
          status: 'pending' | 'transcribing' | 'extracting' | 'done' | 'error';
          status_step: number;
          error_msg: string | null;
          audio_path: string | null;
          duration_secs: number | null;
          duration: string | null;
          title_es: string | null;
          title_en: string | null;
          summary_es: string | null;
          summary_en: string | null;
          key_points_es: Json | null;
          key_points_en: Json | null;
          next_steps_es: Json | null;
          next_steps_en: Json | null;
          tags_es: Json | null;
          tags_en: Json | null;
          transcript_es: Json | null;
          transcript_en: Json | null;
          sentiment: 'pos' | 'neu' | 'warn' | null;
          meeting_date: string | null;
          client_name: string | null;
          client_company: string | null;
          client_role: string | null;
          client_email: string | null;
          client_phone: string | null;
          context: string | null;
          loaded: string;
          is_new: boolean;
          processing_log: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner: string;
          status?: 'pending' | 'transcribing' | 'extracting' | 'done' | 'error';
          status_step?: number;
          error_msg?: string | null;
          audio_path?: string | null;
          duration_secs?: number | null;
          duration?: string | null;
          title_es?: string | null;
          title_en?: string | null;
          summary_es?: string | null;
          summary_en?: string | null;
          key_points_es?: Json | null;
          key_points_en?: Json | null;
          next_steps_es?: Json | null;
          next_steps_en?: Json | null;
          tags_es?: Json | null;
          tags_en?: Json | null;
          transcript_es?: Json | null;
          transcript_en?: Json | null;
          sentiment?: 'pos' | 'neu' | 'warn' | null;
          meeting_date?: string | null;
          client_name?: string | null;
          client_company?: string | null;
          client_role?: string | null;
          client_email?: string | null;
          client_phone?: string | null;
          context?: string | null;
          loaded?: string;
          is_new?: boolean;
          processing_log?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          owner?: string;
          status?: 'pending' | 'transcribing' | 'extracting' | 'done' | 'error';
          status_step?: number;
          error_msg?: string | null;
          audio_path?: string | null;
          duration_secs?: number | null;
          duration?: string | null;
          title_es?: string | null;
          title_en?: string | null;
          summary_es?: string | null;
          summary_en?: string | null;
          key_points_es?: Json | null;
          key_points_en?: Json | null;
          next_steps_es?: Json | null;
          next_steps_en?: Json | null;
          tags_es?: Json | null;
          tags_en?: Json | null;
          transcript_es?: Json | null;
          transcript_en?: Json | null;
          sentiment?: 'pos' | 'neu' | 'warn' | null;
          meeting_date?: string | null;
          client_name?: string | null;
          client_company?: string | null;
          client_role?: string | null;
          client_email?: string | null;
          client_phone?: string | null;
          context?: string | null;
          loaded?: string;
          is_new?: boolean;
          processing_log?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
}
