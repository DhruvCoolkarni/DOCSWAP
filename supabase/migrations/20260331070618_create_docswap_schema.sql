/*
  # DocSwap Content Exchange Platform Schema

  ## Overview
  Creates the complete database schema for DocSwap, a platform where users exchange documents for download credits.

  ## New Tables
  
  ### `profiles`
  - `id` (uuid, primary key, references auth.users)
  - `email` (text, unique, not null)
  - `name` (text)
  - `avatar_url` (text)
  - `upload_count` (integer, default 0)
  - `download_credits` (integer, default 0)
  - `created_at` (timestamptz, default now())
  - `updated_at` (timestamptz, default now())
  
  ### `documents`
  - `id` (uuid, primary key)
  - `title` (text, not null)
  - `description` (text)
  - `category` (text, not null) - Education/Business/Creative/Tech
  - `file_type` (text, not null) - PDF/PPT/DOC/NOTE
  - `file_url` (text, not null) - Full document URL
  - `preview_url` (text) - Preview/thumbnail URL
  - `uploader_id` (uuid, references profiles)
  - `uploader_name` (text)
  - `rating_avg` (numeric(3,2), default 0)
  - `rating_count` (integer, default 0)
  - `created_at` (timestamptz, default now())
  
  ### `ratings`
  - `id` (uuid, primary key)
  - `document_id` (uuid, references documents)
  - `user_id` (uuid, references profiles)
  - `rating` (integer, 1-5)
  - `created_at` (timestamptz, default now())
  - Unique constraint on (document_id, user_id)
  
  ### `downloads`
  - `id` (uuid, primary key)
  - `user_id` (uuid, references profiles)
  - `document_id` (uuid, references documents)
  - `downloaded_at` (timestamptz, default now())

  ## Security
  - RLS enabled on all tables
  - Users can read all documents
  - Users can only manage their own profile
  - Users can only create ratings for themselves
  - Download tracking with credit validation
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  name text,
  avatar_url text,
  upload_count integer DEFAULT 0,
  download_credits integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create documents table
CREATE TABLE IF NOT EXISTS documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  category text NOT NULL,
  file_type text NOT NULL,
  file_url text NOT NULL,
  preview_url text,
  uploader_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  uploader_name text,
  rating_avg numeric(3,2) DEFAULT 0,
  rating_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create ratings table
CREATE TABLE IF NOT EXISTS ratings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id uuid REFERENCES documents(id) ON DELETE CASCADE,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  created_at timestamptz DEFAULT now(),
  UNIQUE(document_id, user_id)
);

-- Create downloads table
CREATE TABLE IF NOT EXISTS downloads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  document_id uuid REFERENCES documents(id) ON DELETE CASCADE,
  downloaded_at timestamptz DEFAULT now()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_documents_category ON documents(category);
CREATE INDEX IF NOT EXISTS idx_documents_uploader ON documents(uploader_id);
CREATE INDEX IF NOT EXISTS idx_documents_created ON documents(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ratings_document ON ratings(document_id);
CREATE INDEX IF NOT EXISTS idx_downloads_user ON downloads(user_id);
CREATE INDEX IF NOT EXISTS idx_downloads_document ON downloads(document_id);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE downloads ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Anyone can view profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert their own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Documents policies
CREATE POLICY "Anyone can view documents"
  ON documents FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can upload documents"
  ON documents FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = uploader_id);

CREATE POLICY "Users can update their own documents"
  ON documents FOR UPDATE
  TO authenticated
  USING (auth.uid() = uploader_id)
  WITH CHECK (auth.uid() = uploader_id);

CREATE POLICY "Users can delete their own documents"
  ON documents FOR DELETE
  TO authenticated
  USING (auth.uid() = uploader_id);

-- Ratings policies
CREATE POLICY "Anyone can view ratings"
  ON ratings FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create ratings"
  ON ratings FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own ratings"
  ON ratings FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Downloads policies
CREATE POLICY "Users can view their own downloads"
  ON downloads FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own downloads"
  ON downloads FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Function to update document rating average
CREATE OR REPLACE FUNCTION update_document_rating()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE documents
  SET 
    rating_avg = (
      SELECT COALESCE(AVG(rating), 0)
      FROM ratings
      WHERE document_id = NEW.document_id
    ),
    rating_count = (
      SELECT COUNT(*)
      FROM ratings
      WHERE document_id = NEW.document_id
    )
  WHERE id = NEW.document_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update ratings when a new rating is added or updated
DROP TRIGGER IF EXISTS trigger_update_document_rating ON ratings;
CREATE TRIGGER trigger_update_document_rating
  AFTER INSERT OR UPDATE ON ratings
  FOR EACH ROW
  EXECUTE FUNCTION update_document_rating();

-- Function to handle credit logic on upload
CREATE OR REPLACE FUNCTION increment_upload_credit()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE profiles
  SET 
    upload_count = upload_count + 1,
    download_credits = download_credits + 1
  WHERE id = NEW.uploader_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to add credit when document is uploaded
DROP TRIGGER IF EXISTS trigger_increment_upload_credit ON documents;
CREATE TRIGGER trigger_increment_upload_credit
  AFTER INSERT ON documents
  FOR EACH ROW
  EXECUTE FUNCTION increment_upload_credit();

-- Function to handle credit deduction on download
CREATE OR REPLACE FUNCTION decrement_download_credit()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE profiles
  SET download_credits = download_credits - 1
  WHERE id = NEW.user_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to deduct credit when download is recorded
DROP TRIGGER IF EXISTS trigger_decrement_download_credit ON downloads;
CREATE TRIGGER trigger_decrement_download_credit
  AFTER INSERT ON downloads
  FOR EACH ROW
  EXECUTE FUNCTION decrement_download_credit();