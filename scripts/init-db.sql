BEGIN;

-- Table for IMPLEMENTASI SPS4
CREATE TABLE IF NOT EXISTS implementasi_sps4 (
  id SERIAL PRIMARY KEY,
  report_date DATE NOT NULL,
  shift VARCHAR(20) NOT NULL,
  report_number VARCHAR(100) NOT NULL,
  subject TEXT NOT NULL,
  address TEXT NOT NULL,
  officer_1 VARCHAR(100) NOT NULL,
  officer_2 VARCHAR(100) NOT NULL,
  post VARCHAR(50) NOT NULL,
  team VARCHAR(100) NOT NULL,
  reported_via VARCHAR(50) NOT NULL,
  materials JSONB NOT NULL DEFAULT '[]'::jsonb,
  safety_flyer_evidences JSONB DEFAULT '[]'::jsonb,
  star_rating_evidence TEXT,
  sps4_execution_evidences JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Table for FORM PEMAKAIAN MATERIAL
CREATE TABLE IF NOT EXISTS pemakaian_material (
  id SERIAL PRIMARY KEY,
  outage_number VARCHAR(100) NOT NULL,
  address TEXT NOT NULL,
  post VARCHAR(50) NOT NULL,
  officer VARCHAR(100) NOT NULL,
  usage_date DATE NOT NULL,
  customer_id VARCHAR(100) NOT NULL,
  material_used VARCHAR(150) NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1,
  lg_number VARCHAR(100) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for optimal querying
CREATE INDEX IF NOT EXISTS idx_sps4_report_date ON implementasi_sps4(report_date);
CREATE INDEX IF NOT EXISTS idx_sps4_post ON implementasi_sps4(post);
CREATE INDEX IF NOT EXISTS idx_sps4_shift ON implementasi_sps4(shift);

CREATE INDEX IF NOT EXISTS idx_mat_usage_date ON pemakaian_material(usage_date);
CREATE INDEX IF NOT EXISTS idx_mat_post ON pemakaian_material(post);

COMMIT;
