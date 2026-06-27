// Hand-maintained to mirror supabase/migrations/001_initial_schema.sql.
// In a live project, regenerate with:
//   npx supabase gen types typescript --project-id YOUR_PROJECT_ID > lib/supabase/types.ts

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      user_profiles: {
        Row: {
          user_id: string;
          updated_at: string | null;
          email: string | null;
          nationality: string | null;
          full_name: string | null;
          nric_last4: string | null;
          email_alerts: boolean;
          push_alerts: boolean;
          alert_days_before: number[];
        };
        Insert: {
          user_id: string;
          updated_at?: string | null;
          email?: string | null;
          nationality?: string | null;
          full_name?: string | null;
          nric_last4?: string | null;
          email_alerts?: boolean;
          push_alerts?: boolean;
          alert_days_before?: number[];
        };
        Update: Partial<Database["public"]["Tables"]["user_profiles"]["Insert"]>;
        Relationships: [];
      };
      passes: {
        Row: {
          id: string;
          user_id: string;
          created_at: string | null;
          updated_at: string | null;
          pass_type: string;
          pass_holder_name: string;
          relationship: string | null;
          pass_number: string | null;
          issue_date: string | null;
          expiry_date: string;
          status: string;
          employer_name: string | null;
          uen: string | null;
          renewal_submitted_at: string | null;
          renewal_approved_at: string | null;
          notes: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          created_at?: string | null;
          updated_at?: string | null;
          pass_type: string;
          pass_holder_name: string;
          relationship?: string | null;
          pass_number?: string | null;
          issue_date?: string | null;
          expiry_date: string;
          status?: string;
          employer_name?: string | null;
          uen?: string | null;
          renewal_submitted_at?: string | null;
          renewal_approved_at?: string | null;
          notes?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["passes"]["Insert"]>;
        Relationships: [];
      };
      deadline_alerts: {
        Row: {
          id: string;
          pass_id: string;
          user_id: string;
          scheduled_date: string;
          days_before: number;
          alert_type: string | null;
          sent_at: string | null;
          status: string;
        };
        Insert: {
          id?: string;
          pass_id: string;
          user_id: string;
          scheduled_date: string;
          days_before: number;
          alert_type?: string | null;
          sent_at?: string | null;
          status?: string;
        };
        Update: Partial<Database["public"]["Tables"]["deadline_alerts"]["Insert"]>;
        Relationships: [];
      };
      qa_conversations: {
        Row: {
          id: string;
          user_id: string;
          created_at: string | null;
          messages: Json;
          title: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          created_at?: string | null;
          messages?: Json;
          title?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["qa_conversations"]["Insert"]>;
        Relationships: [];
      };
      document_checklists: {
        Row: {
          id: string;
          user_id: string;
          pass_id: string | null;
          created_at: string | null;
          checklist_type: string | null;
          title: string | null;
          checklist_items: Json;
          is_complete: boolean;
        };
        Insert: {
          id?: string;
          user_id: string;
          pass_id?: string | null;
          created_at?: string | null;
          checklist_type?: string | null;
          title?: string | null;
          checklist_items: Json;
          is_complete?: boolean;
        };
        Update: Partial<Database["public"]["Tables"]["document_checklists"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
