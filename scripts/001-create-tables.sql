-- Coffee Origins Tracker Database Schema
-- Version: 1.0.0
-- Ethiopian Coffee Supply Chain Tracking System

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- User Roles Enum
CREATE TYPE user_role AS ENUM (
  'farmer',
  'cooperative_admin',
  'washing_station_operator',
  'exporter',
  'importer',
  'roaster',
  'retailer',
  'government_certifier',
  'platform_admin'
);

-- Batch Status Enum
CREATE TYPE batch_status AS ENUM (
  'registered',
  'cooperative_verified',
  'processing',
  'processed',
  'quality_tested',
  'certified',
  'packaged',
  'exported',
  'in_transit',
  'imported',
  'roasted',
  'retail_ready',
  'sold'
);

-- Certification Type Enum
CREATE TYPE certification_type AS ENUM (
  'organic',
  'fair_trade',
  'rainforest_alliance',
  'specialty_grade',
  'export_grade',
  'government_approved'
);

-- Users Table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  role user_role NOT NULL,
  organization_name VARCHAR(255),
  phone VARCHAR(50),
  region VARCHAR(100),
  woreda VARCHAR(100),
  kebele VARCHAR(100),
  license_number VARCHAR(100),
  is_active BOOLEAN DEFAULT true,
  is_verified BOOLEAN DEFAULT false,
  mfa_enabled BOOLEAN DEFAULT false,
  mfa_secret VARCHAR(255),
  last_login_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  deleted_at TIMESTAMP WITH TIME ZONE
);

-- Coffee Batches Table
CREATE TABLE coffee_batches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  batch_code VARCHAR(50) UNIQUE NOT NULL,
  farmer_id UUID NOT NULL REFERENCES users(id),
  current_owner_id UUID NOT NULL REFERENCES users(id),
  
  -- Origin Details
  farm_name VARCHAR(255),
  region VARCHAR(100) NOT NULL,
  woreda VARCHAR(100) NOT NULL,
  kebele VARCHAR(100),
  altitude_meters INTEGER,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  
  -- Coffee Details
  variety VARCHAR(100) NOT NULL,
  processing_method VARCHAR(100),
  harvest_date DATE NOT NULL,
  quantity_kg DECIMAL(10, 2) NOT NULL,
  current_quantity_kg DECIMAL(10, 2) NOT NULL,
  grade VARCHAR(50),
  cupping_score DECIMAL(4, 2),
  
  -- Status & Tracking
  status batch_status DEFAULT 'registered',
  blockchain_hash VARCHAR(255),
  qr_code_url VARCHAR(500),
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  deleted_at TIMESTAMP WITH TIME ZONE
);

-- Ownership Transfers Table
CREATE TABLE ownership_transfers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  batch_id UUID NOT NULL REFERENCES coffee_batches(id),
  from_user_id UUID NOT NULL REFERENCES users(id),
  to_user_id UUID NOT NULL REFERENCES users(id),
  from_role user_role NOT NULL,
  to_role user_role NOT NULL,
  quantity_kg DECIMAL(10, 2) NOT NULL,
  price_per_kg DECIMAL(10, 2),
  currency VARCHAR(10) DEFAULT 'ETB',
  price_visible BOOLEAN DEFAULT false,
  notes TEXT,
  blockchain_tx_hash VARCHAR(255),
  confirmed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Certifications Table
CREATE TABLE certifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  batch_id UUID NOT NULL REFERENCES coffee_batches(id),
  certification_type certification_type NOT NULL,
  issuer_id UUID NOT NULL REFERENCES users(id),
  issuer_organization VARCHAR(255) NOT NULL,
  certificate_number VARCHAR(100),
  issued_date DATE NOT NULL,
  expiry_date DATE,
  document_hash VARCHAR(255),
  document_url VARCHAR(500),
  blockchain_hash VARCHAR(255),
  is_valid BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Processing Records Table
CREATE TABLE processing_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  batch_id UUID NOT NULL REFERENCES coffee_batches(id),
  processor_id UUID NOT NULL REFERENCES users(id),
  process_type VARCHAR(100) NOT NULL,
  input_quantity_kg DECIMAL(10, 2) NOT NULL,
  output_quantity_kg DECIMAL(10, 2) NOT NULL,
  moisture_content DECIMAL(5, 2),
  defect_percentage DECIMAL(5, 2),
  notes TEXT,
  started_at TIMESTAMP WITH TIME ZONE NOT NULL,
  completed_at TIMESTAMP WITH TIME ZONE,
  blockchain_hash VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Quality Tests Table
CREATE TABLE quality_tests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  batch_id UUID NOT NULL REFERENCES coffee_batches(id),
  tester_id UUID NOT NULL REFERENCES users(id),
  test_type VARCHAR(100) NOT NULL,
  cupping_score DECIMAL(4, 2),
  moisture_content DECIMAL(5, 2),
  screen_size VARCHAR(50),
  defect_count INTEGER,
  flavor_notes TEXT[],
  aroma_notes TEXT[],
  acidity_level VARCHAR(50),
  body_level VARCHAR(50),
  report_url VARCHAR(500),
  report_hash VARCHAR(255),
  tested_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Audit Logs Table (Immutable)
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id),
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(100) NOT NULL,
  entity_id UUID NOT NULL,
  old_state JSONB,
  new_state JSONB,
  ip_address INET,
  user_agent TEXT,
  device_info JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Sessions Table
CREATE TABLE sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id),
  token_hash VARCHAR(255) NOT NULL,
  refresh_token_hash VARCHAR(255),
  ip_address INET,
  user_agent TEXT,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_batches_farmer ON coffee_batches(farmer_id);
CREATE INDEX idx_batches_owner ON coffee_batches(current_owner_id);
CREATE INDEX idx_batches_status ON coffee_batches(status);
CREATE INDEX idx_batches_region ON coffee_batches(region);
CREATE INDEX idx_transfers_batch ON ownership_transfers(batch_id);
CREATE INDEX idx_certifications_batch ON certifications(batch_id);
CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_sessions_user ON sessions(user_id);

-- Trigger for updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER users_updated_at BEFORE UPDATE ON users
FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER batches_updated_at BEFORE UPDATE ON coffee_batches
FOR EACH ROW EXECUTE FUNCTION update_updated_at();
