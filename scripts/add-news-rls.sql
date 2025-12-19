-- Add Row Level Security policies for news table

-- Enable RLS on news table (if not already enabled)
ALTER TABLE news ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Anyone can view published news" ON news;
DROP POLICY IF EXISTS "Staff can view all news" ON news;
DROP POLICY IF EXISTS "Staff can create news" ON news;
DROP POLICY IF EXISTS "Staff can update news" ON news;
DROP POLICY IF EXISTS "Staff can delete news" ON news;

-- Public can view published news articles
CREATE POLICY "Anyone can view published news" ON news
  FOR SELECT
  USING (status = 'published');

-- Staff and admins can view all news articles
CREATE POLICY "Staff can view all news" ON news
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE id = auth.uid()
      AND role IN ('admin', 'staff')
    )
  );

-- Staff and admins can create news articles
CREATE POLICY "Staff can create news" ON news
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE id = auth.uid()
      AND role IN ('admin', 'staff')
    )
  );

-- Staff and admins can update news articles
CREATE POLICY "Staff can update news" ON news
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE id = auth.uid()
      AND role IN ('admin', 'staff')
    )
  );

-- Staff and admins can delete news articles
CREATE POLICY "Staff can delete news" ON news
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE id = auth.uid()
      AND role IN ('admin', 'staff')
    )
  );
