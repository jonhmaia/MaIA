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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      article_projects: {
        Row: {
          article_id: number
          project_id: number
        }
        Insert: {
          article_id: number
          project_id: number
        }
        Update: {
          article_id?: number
          project_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "article_projects_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "articles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "article_projects_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      article_tags: {
        Row: {
          article_id: number
          tag_id: number
        }
        Insert: {
          article_id: number
          tag_id: number
        }
        Update: {
          article_id?: number
          tag_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "article_tags_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "articles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "article_tags_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "tags"
            referencedColumns: ["id"]
          },
        ]
      }
      article_translations: {
        Row: {
          article_id: number
          content: string
          created_at: string
          excerpt: string | null
          id: number
          language: Database["public"]["Enums"]["content_language"]
          meta_description: string | null
          summary: string | null
          title: string
          updated_at: string
        }
        Insert: {
          article_id: number
          content: string
          created_at?: string
          excerpt?: string | null
          id?: never
          language: Database["public"]["Enums"]["content_language"]
          meta_description?: string | null
          summary?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          article_id?: number
          content?: string
          created_at?: string
          excerpt?: string | null
          id?: never
          language?: Database["public"]["Enums"]["content_language"]
          meta_description?: string | null
          summary?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "article_translations_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "articles"
            referencedColumns: ["id"]
          },
        ]
      }
      articles: {
        Row: {
          author_id: string
          category_id: number | null
          content: string
          cover_image_url: string | null
          created_at: string
          excerpt: string | null
          id: number
          language: Database["public"]["Enums"]["content_language"]
          meta_description: string | null
          meta_keywords: string[] | null
          published_at: string | null
          reading_time_minutes: number | null
          slug: string
          status: Database["public"]["Enums"]["article_status"]
          summary: string | null
          title: string
          updated_at: string
          views_count: number
        }
        Insert: {
          author_id: string
          category_id?: number | null
          content: string
          cover_image_url?: string | null
          created_at?: string
          excerpt?: string | null
          id?: never
          language?: Database["public"]["Enums"]["content_language"]
          meta_description?: string | null
          meta_keywords?: string[] | null
          published_at?: string | null
          reading_time_minutes?: number | null
          slug: string
          status?: Database["public"]["Enums"]["article_status"]
          summary?: string | null
          title: string
          updated_at?: string
          views_count?: number
        }
        Update: {
          author_id?: string
          category_id?: number | null
          content?: string
          cover_image_url?: string | null
          created_at?: string
          excerpt?: string | null
          id?: never
          language?: Database["public"]["Enums"]["content_language"]
          meta_description?: string | null
          meta_keywords?: string[] | null
          published_at?: string | null
          reading_time_minutes?: number | null
          slug?: string
          status?: Database["public"]["Enums"]["article_status"]
          summary?: string | null
          title?: string
          updated_at?: string
          views_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "articles_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "articles_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          color_hex: string
          created_at: string
          description: string | null
          display_order: number
          id: number
          name: string
          slug: string
        }
        Insert: {
          color_hex?: string
          created_at?: string
          description?: string | null
          display_order?: number
          id?: never
          name: string
          slug: string
        }
        Update: {
          color_hex?: string
          created_at?: string
          description?: string | null
          display_order?: number
          id?: never
          name?: string
          slug?: string
        }
        Relationships: []
      }
      category_translations: {
        Row: {
          category_id: number
          created_at: string
          description: string | null
          id: number
          language: Database["public"]["Enums"]["content_language"]
          name: string
          updated_at: string
        }
        Insert: {
          category_id: number
          created_at?: string
          description?: string | null
          id?: never
          language: Database["public"]["Enums"]["content_language"]
          name: string
          updated_at?: string
        }
        Update: {
          category_id?: number
          created_at?: string
          description?: string | null
          id?: never
          language?: Database["public"]["Enums"]["content_language"]
          name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "category_translations_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      homepage_data: {
        Row: {
          about_subtitle_en: string | null
          about_subtitle_pt: string | null
          about_title_en: string | null
          about_title_pt: string | null
          avatar_url: string | null
          bio_en: string | null
          bio_pt: string | null
          created_at: string
          email: string | null
          github_url: string | null
          id: number
          linkedin_url: string | null
          location_en: string | null
          location_pt: string | null
          name_en: string | null
          name_pt: string | null
          role_en: string | null
          role_pt: string | null
          updated_at: string
        }
        Insert: {
          about_subtitle_en?: string | null
          about_subtitle_pt?: string | null
          about_title_en?: string | null
          about_title_pt?: string | null
          avatar_url?: string | null
          bio_en?: string | null
          bio_pt?: string | null
          created_at?: string
          email?: string | null
          github_url?: string | null
          id?: number
          linkedin_url?: string | null
          location_en?: string | null
          location_pt?: string | null
          name_en?: string | null
          name_pt?: string | null
          role_en?: string | null
          role_pt?: string | null
          updated_at?: string
        }
        Update: {
          about_subtitle_en?: string | null
          about_subtitle_pt?: string | null
          about_title_en?: string | null
          about_title_pt?: string | null
          avatar_url?: string | null
          bio_en?: string | null
          bio_pt?: string | null
          created_at?: string
          email?: string | null
          github_url?: string | null
          id?: number
          linkedin_url?: string | null
          location_en?: string | null
          location_pt?: string | null
          name_en?: string | null
          name_pt?: string | null
          role_en?: string | null
          role_pt?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          created_at: string
          email: string | null
          full_name: string
          github_url: string | null
          id: string
          linkedin_url: string | null
          updated_at: string
          website_url: string | null
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          email?: string | null
          full_name: string
          github_url?: string | null
          id: string
          linkedin_url?: string | null
          updated_at?: string
          website_url?: string | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          email?: string | null
          full_name?: string
          github_url?: string | null
          id?: string
          linkedin_url?: string | null
          updated_at?: string
          website_url?: string | null
        }
        Relationships: []
      }
      project_images: {
        Row: {
          caption: string | null
          created_at: string
          display_order: number
          id: number
          image_url: string
          project_id: number
        }
        Insert: {
          caption?: string | null
          created_at?: string
          display_order?: number
          id?: never
          image_url: string
          project_id: number
        }
        Update: {
          caption?: string | null
          created_at?: string
          display_order?: number
          id?: never
          image_url?: string
          project_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "project_images_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      project_tags: {
        Row: {
          project_id: number
          tag_id: number
        }
        Insert: {
          project_id: number
          tag_id: number
        }
        Update: {
          project_id?: number
          tag_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "project_tags_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_tags_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "tags"
            referencedColumns: ["id"]
          },
        ]
      }
      project_technologies: {
        Row: {
          project_id: number
          technology_id: number
        }
        Insert: {
          project_id: number
          technology_id: number
        }
        Update: {
          project_id?: number
          technology_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "project_technologies_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_technologies_technology_id_fkey"
            columns: ["technology_id"]
            isOneToOne: false
            referencedRelation: "technologies"
            referencedColumns: ["id"]
          },
        ]
      }
      project_translations: {
        Row: {
          created_at: string
          diagrams: Json | null
          downloads: Json | null
          full_description: string | null
          id: number
          language: Database["public"]["Enums"]["content_language"]
          meta_description: string | null
          project_id: number
          short_description: string | null
          subtitle: string | null
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          diagrams?: Json | null
          downloads?: Json | null
          full_description?: string | null
          id?: never
          language: Database["public"]["Enums"]["content_language"]
          meta_description?: string | null
          project_id: number
          short_description?: string | null
          subtitle?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          diagrams?: Json | null
          downloads?: Json | null
          full_description?: string | null
          id?: never
          language?: Database["public"]["Enums"]["content_language"]
          meta_description?: string | null
          project_id?: number
          short_description?: string | null
          subtitle?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_translations_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          cover_image_url: string | null
          created_at: string
          deploy_url: string | null
          display_order: number
          full_description: string | null
          id: number
          is_active: boolean
          is_featured: boolean
          language: Database["public"]["Enums"]["content_language"]
          meta_description: string | null
          meta_keywords: string[] | null
          repo_url: string | null
          short_description: string | null
          slug: string
          status: Database["public"]["Enums"]["project_status"]
          subtitle: string | null
          title: string
          updated_at: string
          views_count: number
        }
        Insert: {
          cover_image_url?: string | null
          created_at?: string
          deploy_url?: string | null
          display_order?: number
          full_description?: string | null
          id?: never
          is_active?: boolean
          is_featured?: boolean
          language?: Database["public"]["Enums"]["content_language"]
          meta_description?: string | null
          meta_keywords?: string[] | null
          repo_url?: string | null
          short_description?: string | null
          slug: string
          status?: Database["public"]["Enums"]["project_status"]
          subtitle?: string | null
          title: string
          updated_at?: string
          views_count?: number
        }
        Update: {
          cover_image_url?: string | null
          created_at?: string
          deploy_url?: string | null
          display_order?: number
          full_description?: string | null
          id?: never
          is_active?: boolean
          is_featured?: boolean
          language?: Database["public"]["Enums"]["content_language"]
          meta_description?: string | null
          meta_keywords?: string[] | null
          repo_url?: string | null
          short_description?: string | null
          slug?: string
          status?: Database["public"]["Enums"]["project_status"]
          subtitle?: string | null
          title?: string
          updated_at?: string
          views_count?: number
        }
        Relationships: []
      }
      projetos_maia: {
        Row: {
          created_at: string
          desafio: string | null
          display_order: number
          dominio_mercado: string | null
          embed_url: string | null
          id: number
          imagem_url: string | null
          is_active: boolean
          logo_url: string | null
          marca: string
          media_type: Database["public"]["Enums"]["projeto_maia_media_type"]
          resultado: string | null
          site_url: string | null
          slug: string
          solucao: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          desafio?: string | null
          display_order?: number
          dominio_mercado?: string | null
          embed_url?: string | null
          id?: never
          imagem_url?: string | null
          is_active?: boolean
          logo_url?: string | null
          marca: string
          media_type?: Database["public"]["Enums"]["projeto_maia_media_type"]
          resultado?: string | null
          site_url?: string | null
          slug: string
          solucao?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          desafio?: string | null
          display_order?: number
          dominio_mercado?: string | null
          embed_url?: string | null
          id?: never
          imagem_url?: string | null
          is_active?: boolean
          logo_url?: string | null
          marca?: string
          media_type?: Database["public"]["Enums"]["projeto_maia_media_type"]
          resultado?: string | null
          site_url?: string | null
          slug?: string
          solucao?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      resume_data: {
        Row: {
          created_at: string
          education: Json
          experiences: Json
          featured_projects: Json
          id: number
          language: Database["public"]["Enums"]["content_language"]
          languages: Json
          pdf_url: string | null
          role: string
          skills: Json
          summary: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          education?: Json
          experiences?: Json
          featured_projects?: Json
          id?: never
          language?: Database["public"]["Enums"]["content_language"]
          languages?: Json
          pdf_url?: string | null
          role: string
          skills?: Json
          summary: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          education?: Json
          experiences?: Json
          featured_projects?: Json
          id?: never
          language?: Database["public"]["Enums"]["content_language"]
          languages?: Json
          pdf_url?: string | null
          role?: string
          skills?: Json
          summary?: string
          updated_at?: string
        }
        Relationships: []
      }
      skills: {
        Row: {
          color: string
          created_at: string
          display_order: number
          icon_type: string
          icon_value: string | null
          id: number
          name: string
          progress: number
          updated_at: string
        }
        Insert: {
          color?: string
          created_at?: string
          display_order?: number
          icon_type?: string
          icon_value?: string | null
          id?: never
          name: string
          progress: number
          updated_at?: string
        }
        Update: {
          color?: string
          created_at?: string
          display_order?: number
          icon_type?: string
          icon_value?: string | null
          id?: never
          name?: string
          progress?: number
          updated_at?: string
        }
        Relationships: []
      }
      tag_translations: {
        Row: {
          created_at: string
          id: number
          language: Database["public"]["Enums"]["content_language"]
          name: string
          tag_id: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: never
          language?: Database["public"]["Enums"]["content_language"]
          name: string
          tag_id: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: never
          language?: Database["public"]["Enums"]["content_language"]
          name?: string
          tag_id?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tag_translations_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "tags"
            referencedColumns: ["id"]
          },
        ]
      }
      tags: {
        Row: {
          color_hex: string
          created_at: string
          id: number
          name: string
          slug: string
        }
        Insert: {
          color_hex?: string
          created_at?: string
          id?: never
          name: string
          slug: string
        }
        Update: {
          color_hex?: string
          created_at?: string
          id?: never
          name?: string
          slug?: string
        }
        Relationships: []
      }
      technologies: {
        Row: {
          category: Database["public"]["Enums"]["technology_category"]
          color_hex: string
          created_at: string
          icon_class: string | null
          id: number
          is_active: boolean
          name: string
          slug: string
        }
        Insert: {
          category?: Database["public"]["Enums"]["technology_category"]
          color_hex?: string
          created_at?: string
          icon_class?: string | null
          id?: never
          is_active?: boolean
          name: string
          slug: string
        }
        Update: {
          category?: Database["public"]["Enums"]["technology_category"]
          color_hex?: string
          created_at?: string
          icon_class?: string | null
          id?: never
          is_active?: boolean
          name?: string
          slug?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      calculate_reading_time: { Args: { content: string }; Returns: number }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      increment_article_views: {
        Args: { article_id: number }
        Returns: undefined
      }
      increment_project_views: {
        Args: { project_id: number }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin" | "user"
      article_status: "draft" | "published"
      content_language: "pt-BR" | "en"
      project_status: "dev" | "concluido" | "pausado" | "arquivado"
      projeto_maia_media_type: "site" | "imagem"
      technology_category:
        | "language"
        | "framework"
        | "lib"
        | "db"
        | "tool"
        | "other"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"])
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"])
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"])
    : never = never,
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
      article_status: ["draft", "published"],
      content_language: ["pt-BR", "en"],
      project_status: ["dev", "concluido", "pausado", "arquivado"],
      projeto_maia_media_type: ["site", "imagem"],
      technology_category: [
        "language",
        "framework",
        "lib",
        "db",
        "tool",
        "other",
      ],
    },
  },
} as const
