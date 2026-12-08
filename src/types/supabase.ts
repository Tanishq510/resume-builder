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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      ai_usage: {
        Row: {
          action: string
          cached_input_tokens: number | null
          cost_usd: number | null
          created_at: string
          error: string | null
          finished_at: string | null
          id: string
          input_hash: string
          input_tokens: number | null
          model: string | null
          output_tokens: number | null
          plan: string | null
          result: Json | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          cached_input_tokens?: number | null
          cost_usd?: number | null
          created_at?: string
          error?: string | null
          finished_at?: string | null
          id?: string
          input_hash: string
          input_tokens?: number | null
          model?: string | null
          output_tokens?: number | null
          plan?: string | null
          result?: Json | null
          status?: string
          user_id: string
        }
        Update: {
          action?: string
          cached_input_tokens?: number | null
          cost_usd?: number | null
          created_at?: string
          error?: string | null
          finished_at?: string | null
          id?: string
          input_hash?: string
          input_tokens?: number | null
          model?: string | null
          output_tokens?: number | null
          plan?: string | null
          result?: Json | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      billing_customers: {
        Row: {
          created_at: string
          dodo_customer_id: string
          email: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dodo_customer_id: string
          email?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          dodo_customer_id?: string
          email?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      billing_passes: {
        Row: {
          created_at: string
          ends_at: string
          payment_id: string
          revoked_at: string | null
          starts_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          ends_at: string
          payment_id: string
          revoked_at?: string | null
          starts_at: string
          user_id: string
        }
        Update: {
          created_at?: string
          ends_at?: string
          payment_id?: string
          revoked_at?: string | null
          starts_at?: string
          user_id?: string
        }
        Relationships: []
      }
      billing_payments: {
        Row: {
          currency: string | null
          dodo_customer_id: string | null
          paid_at: string
          payment_id: string
          plan: string | null
          product_id: string | null
          refunded_at: string | null
          status: string
          subscription_id: string | null
          total_amount: number | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          currency?: string | null
          dodo_customer_id?: string | null
          paid_at: string
          payment_id: string
          plan?: string | null
          product_id?: string | null
          refunded_at?: string | null
          status: string
          subscription_id?: string | null
          total_amount?: number | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          currency?: string | null
          dodo_customer_id?: string | null
          paid_at?: string
          payment_id?: string
          plan?: string | null
          product_id?: string | null
          refunded_at?: string | null
          status?: string
          subscription_id?: string | null
          total_amount?: number | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      billing_subscriptions: {
        Row: {
          cancel_at_next_billing_date: boolean
          created_at: string
          dodo_customer_id: string | null
          last_event_at: string
          next_billing_date: string | null
          plan: string | null
          product_id: string
          revoked_at: string | null
          status: string
          subscription_id: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          cancel_at_next_billing_date?: boolean
          created_at?: string
          dodo_customer_id?: string | null
          last_event_at: string
          next_billing_date?: string | null
          plan?: string | null
          product_id: string
          revoked_at?: string | null
          status: string
          subscription_id: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          cancel_at_next_billing_date?: boolean
          created_at?: string
          dodo_customer_id?: string | null
          last_event_at?: string
          next_billing_date?: string | null
          plan?: string | null
          product_id?: string
          revoked_at?: string | null
          status?: string
          subscription_id?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      billing_webhook_events: {
        Row: {
          received_at: string
          result: string | null
          type: string
          webhook_id: string
        }
        ComputedFields: never
        Insert: {
          received_at?: string
          result?: string | null
          type: string
          webhook_id: string
        }
        Update: {
          received_at?: string
          result?: string | null
          type?: string
          webhook_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          drive_refresh_token: string | null
          email: string | null
          full_name: string | null
          id: string
          welcome_email_sent_at: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          drive_refresh_token?: string | null
          email?: string | null
          full_name?: string | null
          id: string
          welcome_email_sent_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          drive_refresh_token?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          welcome_email_sent_at?: string | null
        }
        Relationships: []
      }
      resumes: {
        Row: {
          created_at: string
          data: NonNullable<Json>
          heading_overrides: NonNullable<Json>
          id: string
          section_order: NonNullable<Json>
          template_id: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data?: NonNullable<Json>
          heading_overrides?: NonNullable<Json>
          id?: string
          section_order?: NonNullable<Json>
          template_id?: string
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          data?: NonNullable<Json>
          heading_overrides?: NonNullable<Json>
          id?: string
          section_order?: NonNullable<Json>
          template_id?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      ai_begin: {
        Args: {
          p_action: string
          p_input_hash: string
          p_limits: Json
          p_per_minute?: number
          p_user: string
        }
        Returns: Json
      }
      ai_finish: {
        Args: {
          p_cached_input_tokens?: number
          p_cost_usd?: number
          p_error?: string
          p_input_tokens?: number
          p_model?: string
          p_ok: boolean
          p_output_tokens?: number
          p_result?: Json
          p_usage_id: string
        }
        Returns: undefined
      }
      billing_apply_event: {
        Args: {
          p_data: Json
          p_occurred_at: string
          p_plan: string
          p_type: string
          p_webhook_id: string
        }
        Returns: string
      }
      billing_plan_for: {
        Args: { p_user: string }
        Returns: {
          access_until: string
          cancel_at_period_end: boolean
          plan: string
          source: string
        }[]
      }
      my_billing_plan: {
        Args: Record<PropertyKey, never>
        Returns: {
          access_until: string
          cancel_at_period_end: boolean
          plan: string
          source: string
        }[]
      }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
