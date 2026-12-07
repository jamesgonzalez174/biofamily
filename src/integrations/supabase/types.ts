export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      admin_audit_log: {
        Row: {
          action: string
          actor_email: string | null
          actor_user_id: string
          created_at: string
          details: NonNullable<Json>
          id: string
          target_id: string | null
          target_label: string | null
          target_type: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_email?: string | null
          actor_user_id: string
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          target_id?: string | null
          target_label?: string | null
          target_type?: string | null
        }
        Update: {
          action?: string
          actor_email?: string | null
          actor_user_id?: string
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          target_id?: string | null
          target_label?: string | null
          target_type?: string | null
        }
        Relationships: []
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      invoices: {
        Row: {
          balance: number | null
          created_at: string
          currency_code: string | null
          due_date: string | null
          id: string
          invoice_date: string | null
          invoice_number: string | null
          last_synced_at: string
          pharmacy_id: string | null
          points_distributed_at: string | null
          points_given: boolean
          raw: Json | null
          status: string | null
          tickets_distributed_at: string | null
          total: number | null
          total_points: number | null
          total_tickets: number
          updated_at: string
          zoho_contact_id: string | null
          zoho_invoice_id: string
          zoho_tickets: number
        }
        ComputedFields: never
        Insert: {
          balance?: number | null
          created_at?: string
          currency_code?: string | null
          due_date?: string | null
          id?: string
          invoice_date?: string | null
          invoice_number?: string | null
          last_synced_at?: string
          pharmacy_id?: string | null
          points_distributed_at?: string | null
          points_given?: boolean
          raw?: Json | null
          status?: string | null
          tickets_distributed_at?: string | null
          total?: number | null
          total_points?: number | null
          total_tickets?: number
          updated_at?: string
          zoho_contact_id?: string | null
          zoho_invoice_id: string
          zoho_tickets?: number
        }
        Update: {
          balance?: number | null
          created_at?: string
          currency_code?: string | null
          due_date?: string | null
          id?: string
          invoice_date?: string | null
          invoice_number?: string | null
          last_synced_at?: string
          pharmacy_id?: string | null
          points_distributed_at?: string | null
          points_given?: boolean
          raw?: Json | null
          status?: string | null
          tickets_distributed_at?: string | null
          total?: number | null
          total_points?: number | null
          total_tickets?: number
          updated_at?: string
          zoho_contact_id?: string | null
          zoho_invoice_id?: string
          zoho_tickets?: number
        }
        Relationships: [
          {
            foreignKeyName: "invoices_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "pharmacies"
            referencedColumns: ["id"]
          },
        ]
      }
      pharmacies: {
        Row: {
          address: string | null
          created_at: string
          history_points: number
          id: string
          invoice_references: string[]
          is_active: boolean
          loyalty_points: number
          name: string
          tickets: number
          updated_at: string
          zoho_contact_id: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          created_at?: string
          history_points?: number
          id?: string
          invoice_references?: string[]
          is_active?: boolean
          loyalty_points?: number
          name: string
          tickets?: number
          updated_at?: string
          zoho_contact_id?: string | null
        }
        Update: {
          address?: string | null
          created_at?: string
          history_points?: number
          id?: string
          invoice_references?: string[]
          is_active?: boolean
          loyalty_points?: number
          name?: string
          tickets?: number
          updated_at?: string
          zoho_contact_id?: string | null
        }
        Relationships: []
      }
      pharmacy_directory: {
        Row: {
          address: string | null
          id: string
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          id: string
          name: string
          updated_at?: string
        }
        Update: {
          address?: string | null
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pharmacy_directory_id_fkey"
            columns: ["id"]
            isOneToOne: true
            referencedRelation: "pharmacies"
            referencedColumns: ["id"]
          },
        ]
      }
      points_ledger: {
        Row: {
          created_at: string
          delta: number
          id: string
          reason: string
          reference: string | null
          source: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          delta: number
          id?: string
          reason: string
          reference?: string | null
          source?: string
          user_id: string
        }
        Update: {
          created_at?: string
          delta?: number
          id?: string
          reason?: string
          reference?: string | null
          source?: string
          user_id?: string
        }
        Relationships: []
      }
      prizes: {
        Row: {
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          is_active: boolean
          name: string
          point_cost: number
          stock: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          name: string
          point_cost: number
          stock?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          name?: string
          point_cost?: number
          stock?: number
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string
          full_name: string | null
          id: string
          lifetime_points: number
          pharmacy_id: string | null
          phone: string | null
          points_balance: number
          referral_source: string | null
          requested_pharmacy_id: string | null
          sales_rep_id: string | null
          tickets: number
          tier: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email: string
          full_name?: string | null
          id: string
          lifetime_points?: number
          pharmacy_id?: string | null
          phone?: string | null
          points_balance?: number
          referral_source?: string | null
          requested_pharmacy_id?: string | null
          sales_rep_id?: string | null
          tickets?: number
          tier?: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string
          full_name?: string | null
          id?: string
          lifetime_points?: number
          pharmacy_id?: string | null
          phone?: string | null
          points_balance?: number
          referral_source?: string | null
          requested_pharmacy_id?: string | null
          sales_rep_id?: string | null
          tickets?: number
          tier?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "pharmacies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_requested_pharmacy_id_fkey"
            columns: ["requested_pharmacy_id"]
            isOneToOne: false
            referencedRelation: "pharmacies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_sales_rep_id_fkey"
            columns: ["sales_rep_id"]
            isOneToOne: false
            referencedRelation: "sales_reps"
            referencedColumns: ["id"]
          },
        ]
      }
      redemptions: {
        Row: {
          contact_phone: string | null
          created_at: string
          id: string
          notes: string | null
          points_spent: number
          prize_id: string
          prize_name: string
          shipping_address: string | null
          status: Database["public"]["Enums"]["redemption_status"]
          tracking_info: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          contact_phone?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          points_spent: number
          prize_id: string
          prize_name: string
          shipping_address?: string | null
          status?: Database["public"]["Enums"]["redemption_status"]
          tracking_info?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          contact_phone?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          points_spent?: number
          prize_id?: string
          prize_name?: string
          shipping_address?: string | null
          status?: Database["public"]["Enums"]["redemption_status"]
          tracking_info?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "redemptions_prize_id_fkey"
            columns: ["prize_id"]
            isOneToOne: false
            referencedRelation: "prizes"
            referencedColumns: ["id"]
          },
        ]
      }
      sales_reps: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
        }
        Relationships: []
      }
      settings: {
        Row: {
          enable_invoice_total_fallback: boolean
          id: number
          invoice_sync_start_date: string
          points_expire_at: string | null
          points_per_dollar: number
          sync_all_invoices: boolean
          sync_hour: number
          sync_minute: number
          sync_points_invoices: boolean
          sync_timezone: string
          tickets_enabled: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          enable_invoice_total_fallback?: boolean
          id?: number
          invoice_sync_start_date?: string
          points_expire_at?: string | null
          points_per_dollar?: number
          sync_all_invoices?: boolean
          sync_hour?: number
          sync_minute?: number
          sync_points_invoices?: boolean
          sync_timezone?: string
          tickets_enabled?: boolean
          updated_at?: string
        }
        Update: {
          enable_invoice_total_fallback?: boolean
          id?: number
          invoice_sync_start_date?: string
          points_expire_at?: string | null
          points_per_dollar?: number
          sync_all_invoices?: boolean
          sync_hour?: number
          sync_minute?: number
          sync_points_invoices?: boolean
          sync_timezone?: string
          tickets_enabled?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      sku_points: {
        Row: {
          created_at: string
          id: string
          image_url: string | null
          is_active: boolean
          name: string | null
          points_per_unit: number
          sku: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          image_url?: string | null
          is_active?: boolean
          name?: string | null
          points_per_unit?: number
          sku: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          image_url?: string | null
          is_active?: boolean
          name?: string | null
          points_per_unit?: number
          sku?: string
          updated_at?: string
        }
        Relationships: []
      }
      status_views: {
        Row: {
          status_id: string
          user_id: string
          viewed_at: string
        }
        ComputedFields: never
        Insert: {
          status_id: string
          user_id: string
          viewed_at?: string
        }
        Update: {
          status_id?: string
          user_id?: string
          viewed_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "status_views_status_id_fkey"
            columns: ["status_id"]
            isOneToOne: false
            referencedRelation: "statuses"
            referencedColumns: ["id"]
          },
        ]
      }
      statuses: {
        Row: {
          caption: string | null
          created_at: string
          created_by: string
          expires_at: string
          id: string
          image_url: string
        }
        ComputedFields: never
        Insert: {
          caption?: string | null
          created_at?: string
          created_by: string
          expires_at?: string
          id?: string
          image_url: string
        }
        Update: {
          caption?: string | null
          created_at?: string
          created_by?: string
          expires_at?: string
          id?: string
          image_url?: string
        }
        Relationships: []
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      ticket_ledger: {
        Row: {
          created_at: string
          id: string
          invoice_id: string
          is_backfill: boolean
          member_count: number
          pharmacy_id: string | null
          tickets: number
          user_id: string
          zoho_tickets: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          invoice_id: string
          is_backfill?: boolean
          member_count: number
          pharmacy_id?: string | null
          tickets: number
          user_id: string
          zoho_tickets: number
        }
        Update: {
          created_at?: string
          id?: string
          invoice_id?: string
          is_backfill?: boolean
          member_count?: number
          pharmacy_id?: string | null
          tickets?: number
          user_id?: string
          zoho_tickets?: number
        }
        Relationships: [
          {
            foreignKeyName: "ticket_ledger_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ticket_ledger_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "pharmacies"
            referencedColumns: ["id"]
          },
        ]
      }
      user_pharmacy_access: {
        Row: {
          created_at: string
          pharmacy_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          pharmacy_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          pharmacy_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_pharmacy_access_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "pharmacies"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      zoho_connections: {
        Row: {
          access_token: string
          connected_at: string
          connected_by: string | null
          expires_at: string
          id: string
          refresh_token: string
          region: string
          updated_at: string
          zoho_org_id: string
          zoho_org_name: string | null
        }
        ComputedFields: never
        Insert: {
          access_token: string
          connected_at?: string
          connected_by?: string | null
          expires_at: string
          id?: string
          refresh_token: string
          region: string
          updated_at?: string
          zoho_org_id: string
          zoho_org_name?: string | null
        }
        Update: {
          access_token?: string
          connected_at?: string
          connected_by?: string | null
          expires_at?: string
          id?: string
          refresh_token?: string
          region?: string
          updated_at?: string
          zoho_org_id?: string
          zoho_org_name?: string | null
        }
        Relationships: []
      }
      zoho_customers: {
        Row: {
          company_name: string | null
          created_at: string
          email: string | null
          full_name: string | null
          history_points: number | null
          id: string
          last_synced_at: string
          loyalty_points: number | null
          raw: Json | null
          zoho_contact_id: string
        }
        ComputedFields: never
        Insert: {
          company_name?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          history_points?: number | null
          id?: string
          last_synced_at?: string
          loyalty_points?: number | null
          raw?: Json | null
          zoho_contact_id: string
        }
        Update: {
          company_name?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          history_points?: number | null
          id?: string
          last_synced_at?: string
          loyalty_points?: number | null
          raw?: Json | null
          zoho_contact_id?: string
        }
        Relationships: []
      }
      zoho_events: {
        Row: {
          created_at: string
          customer_email: string | null
          error: string | null
          event_id: string | null
          event_type: string | null
          id: string
          payload: NonNullable<Json>
          points_awarded: number | null
          processed: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_email?: string | null
          error?: string | null
          event_id?: string | null
          event_type?: string | null
          id?: string
          payload: NonNullable<Json>
          points_awarded?: number | null
          processed?: boolean
        }
        Update: {
          created_at?: string
          customer_email?: string | null
          error?: string | null
          event_id?: string | null
          event_type?: string | null
          id?: string
          payload?: NonNullable<Json>
          points_awarded?: number | null
          processed?: boolean
        }
        Relationships: []
      }
      zoho_oauth_states: {
        Row: {
          created_at: string
          state: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          state: string
          user_id: string
        }
        Update: {
          created_at?: string
          state?: string
          user_id?: string
        }
        Relationships: []
      }
      zoho_sync_runs: {
        Row: {
          errors: NonNullable<Json>
          fetched: number
          finished_at: string | null
          id: string
          notified_count: number
          ok: boolean
          pages: number
          source: string
          started_at: string
          triggered_by: string | null
          truncated: boolean
          upserted: number
        }
        ComputedFields: never
        Insert: {
          errors?: NonNullable<Json>
          fetched?: number
          finished_at?: string | null
          id?: string
          notified_count?: number
          ok?: boolean
          pages?: number
          source?: string
          started_at?: string
          triggered_by?: string | null
          truncated?: boolean
          upserted?: number
        }
        Update: {
          errors?: NonNullable<Json>
          fetched?: number
          finished_at?: string | null
          id?: string
          notified_count?: number
          ok?: boolean
          pages?: number
          source?: string
          started_at?: string
          triggered_by?: string | null
          truncated?: boolean
          upserted?: number
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      adjust_member_tickets: {
        Args: {
          _delta: number
          _reason: string
          _request_id: string
          _user_id: string
        }
        Returns: Json
      }
      admin_list_pharmacies: {
        Args: { _limit?: number; _offset?: number; _search?: string }
        Returns: {
          address: string
          history_points: number
          id: string
          invoice_references: string[]
          is_active: boolean
          loyalty_points: number
          member_count: number
          member_history: number
          member_loyalty: number
          name: string
          total_count: number
          zoho_contact_id: string
        }[]
      }
      admin_points_totals: {
        Args: Record<PropertyKey, never>
        Returns: {
          issued: number
          spent: number
        }[]
      }
      admin_set_member_pharmacy: {
        Args: { _pharmacy_id: string; _user_id: string }
        Returns: undefined
      }
      cancel_redemption: {
        Args: { _red_id: string }
        Returns: {
          contact_phone: string | null
          created_at: string
          id: string
          notes: string | null
          points_spent: number
          prize_id: string
          prize_name: string
          shipping_address: string | null
          status: Database["public"]["Enums"]["redemption_status"]
          tracking_info: string | null
          updated_at: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "redemptions"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      create_redemption:
        | {
            Args: { _prize_id: string; _user_id: string }
            Returns: {
              contact_phone: string | null
              created_at: string
              id: string
              notes: string | null
              points_spent: number
              prize_id: string
              prize_name: string
              shipping_address: string | null
              status: Database["public"]["Enums"]["redemption_status"]
              tracking_info: string | null
              updated_at: string
              user_id: string
            }
            SetofOptions: {
              from: "*"
              to: "redemptions"
              isOneToOne: true
              isSetofReturn: false
            }
          }
        | {
            Args: {
              _contact_phone?: string
              _prize_id: string
              _shipping_address?: string
              _user_id: string
            }
            Returns: {
              contact_phone: string | null
              created_at: string
              id: string
              notes: string | null
              points_spent: number
              prize_id: string
              prize_name: string
              shipping_address: string | null
              status: Database["public"]["Enums"]["redemption_status"]
              tracking_info: string | null
              updated_at: string
              user_id: string
            }
            SetofOptions: {
              from: "*"
              to: "redemptions"
              isOneToOne: true
              isSetofReturn: false
            }
          }
      delete_own_account: {
        Args: { _confirmation: string }
        Returns: undefined
      }
      distribute_invoice_points_once: {
        Args: { _invoice_id: string }
        Returns: Json
      }
      distribute_invoice_tickets_once: {
        Args: { _invoice_id: string }
        Returns: Json
      }
      get_member_settings: {
        Args: Record<PropertyKey, never>
        Returns: {
          points_expire_at: string
          tickets_enabled: boolean
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      list_status_viewers: {
        Args: { _status_id: string }
        Returns: {
          email: string
          full_name: string
          user_id: string
          viewed_at: string
        }[]
      }
      reschedule_zoho_sync: {
        Args: {
          _secret: string
          _url: string
          _utc_hour: number
          _utc_minute: number
        }
        Returns: number
      }
      retry_dlq_message: { Args: { _message_id: string }; Returns: Json }
      run_points_expiration: { Args: Record<PropertyKey, never>; Returns: Json }
    }
    Enums: {
      app_role: "admin" | "user"
      redemption_status: "pending" | "shipped" | "claimed" | "cancelled"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
      redemption_status: ["pending", "shipped", "claimed", "cancelled"],
    },
  },
} as const
