-- Bear Alert Sapporo Database Schema

-- Create extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  username VARCHAR(100) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  phone_number VARCHAR(20),
  role VARCHAR(20) DEFAULT 'citizen' CHECK (role IN ('citizen', 'admin', 'hunter', 'volunteer')),
  avatar_url TEXT,
  fcm_token TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Bear sightings table
CREATE TABLE IF NOT EXISTS sightings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  description TEXT,
  photo_url TEXT,
  sighting_time TIMESTAMP NOT NULL,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'verified', 'rejected', 'resolved')),
  trust_score INTEGER DEFAULT 1 CHECK (trust_score >= 1 AND trust_score <= 10),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Sighting confirmations (when other users confirm a sighting)
CREATE TABLE IF NOT EXISTS confirmations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sighting_id UUID REFERENCES sightings(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(sighting_id, user_id)
);

-- Registered areas (home, school, workplace)
CREATE TABLE IF NOT EXISTS registered_areas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  radius INTEGER DEFAULT 1000, -- meters
  created_at TIMESTAMP DEFAULT NOW()
);

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  sighting_id UUID REFERENCES sightings(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  body TEXT NOT NULL,
  alert_level VARCHAR(20) DEFAULT 'caution' CHECK (alert_level IN ('caution', 'warning', 'danger')),
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Educational content
CREATE TABLE IF NOT EXISTS educational_content (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255) NOT NULL,
  content_type VARCHAR(50) CHECK (content_type IN ('article', 'video', 'quiz', 'infographic')),
  content_url TEXT,
  description TEXT,
  category VARCHAR(100),
  view_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_sightings_time ON sightings(sighting_time DESC);
CREATE INDEX idx_sightings_location ON sightings(latitude, longitude);
CREATE INDEX idx_sightings_status ON sightings(status);
CREATE INDEX idx_notifications_user ON notifications(user_id, created_at DESC);
CREATE INDEX idx_registered_areas_user ON registered_areas(user_id);

-- Create a view for recent high-priority sightings
CREATE OR REPLACE VIEW recent_danger_sightings AS
SELECT 
  s.*,
  u.username,
  COUNT(DISTINCT c.id) as confirmation_count
FROM sightings s
LEFT JOIN users u ON s.user_id = u.id
LEFT JOIN confirmations c ON s.id = c.sighting_id
WHERE 
  s.sighting_time >= NOW() - INTERVAL '24 hours'
  AND s.status = 'verified'
  AND s.trust_score >= 3
GROUP BY s.id, u.username
ORDER BY s.sighting_time DESC;

