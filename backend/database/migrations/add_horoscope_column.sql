-- Migration: Add horoscope column to profiles table
-- Run this if the horoscope column doesn't exist

ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS horoscope VARCHAR(20);

-- Verify the column was added
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'profiles' AND column_name = 'horoscope';

