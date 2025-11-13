-- Ensure all required columns exist in the profiles table
-- This script can be run safely multiple times

-- Add horoscope column if it doesn't exist
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS horoscope VARCHAR(20);

-- Add primary_type column if it doesn't exist
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS primary_type VARCHAR(100);

-- Add sub_types column if it doesn't exist
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS sub_types TEXT[] DEFAULT ARRAY[]::TEXT[];

-- Verify columns exist
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'profiles'
  AND column_name IN ('horoscope', 'primary_type', 'sub_types', 'mbti_type', 'interests')
ORDER BY column_name;

