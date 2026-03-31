export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          name: string | null;
          avatar_url: string | null;
          upload_count: number;
          download_credits: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          name?: string | null;
          avatar_url?: string | null;
          upload_count?: number;
          download_credits?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          name?: string | null;
          avatar_url?: string | null;
          upload_count?: number;
          download_credits?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      documents: {
        Row: {
          id: string;
          title: string;
          description: string | null;
          category: string;
          file_type: string;
          file_url: string;
          preview_url: string | null;
          uploader_id: string | null;
          uploader_name: string | null;
          rating_avg: number;
          rating_count: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          description?: string | null;
          category: string;
          file_type: string;
          file_url: string;
          preview_url?: string | null;
          uploader_id?: string | null;
          uploader_name?: string | null;
          rating_avg?: number;
          rating_count?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          description?: string | null;
          category?: string;
          file_type?: string;
          file_url?: string;
          preview_url?: string | null;
          uploader_id?: string | null;
          uploader_name?: string | null;
          rating_avg?: number;
          rating_count?: number;
          created_at?: string;
        };
      };
      ratings: {
        Row: {
          id: string;
          document_id: string | null;
          user_id: string | null;
          rating: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          document_id?: string | null;
          user_id?: string | null;
          rating: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          document_id?: string | null;
          user_id?: string | null;
          rating?: number;
          created_at?: string;
        };
      };
      downloads: {
        Row: {
          id: string;
          user_id: string | null;
          document_id: string | null;
          downloaded_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          document_id?: string | null;
          downloaded_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string | null;
          document_id?: string | null;
          downloaded_at?: string;
        };
      };
    };
  };
}
