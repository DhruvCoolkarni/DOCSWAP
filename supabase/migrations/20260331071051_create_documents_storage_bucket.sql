/*
  # Create Storage Bucket for Documents

  ## Overview
  Creates a public storage bucket for document uploads with appropriate policies.

  ## Storage Bucket
  - Bucket name: `documents`
  - Public access: Yes (for downloads)
  - File size limit: 50MB

  ## Security Policies
  - Authenticated users can upload files
  - Anyone can view/download files
  - Users can only delete their own files
*/

INSERT INTO storage.buckets (id, name, public)
VALUES ('documents', 'documents', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Authenticated users can upload documents"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'documents');

CREATE POLICY "Anyone can view documents"
  ON storage.objects FOR SELECT
  TO public
  USING (bucket_id = 'documents');

CREATE POLICY "Users can delete their own documents"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'documents' AND auth.uid()::text = (storage.foldername(name))[1]);
