CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

DO $$ BEGIN
  CREATE TYPE document_type AS ENUM ('E_FATURA', 'E_ARSIV', 'E_ADISYON', 'E_SMM', 'E_MM');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE document_status AS ENUM ('DRAFT', 'SENT', 'CANCELLED', 'FAILED');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

CREATE TABLE IF NOT EXISTS documents (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  document_no text NOT NULL UNIQUE,
  type document_type NOT NULL,
  status document_status NOT NULL DEFAULT 'DRAFT',
  scenario text NOT NULL DEFAULT 'BASIC',
  issue_date date NOT NULL,
  currency text NOT NULL DEFAULT 'TRY',
  supplier jsonb NOT NULL,
  customer jsonb NOT NULL,
  notes text,
  sub_total numeric(18,2) NOT NULL DEFAULT 0,
  tax_total numeric(18,2) NOT NULL DEFAULT 0,
  grand_total numeric(18,2) NOT NULL DEFAULT 0,
  external_tracking_id text,
  external_response jsonb,
  cancellation_reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS document_lines (
  id bigserial PRIMARY KEY,
  document_id uuid NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  line_no integer NOT NULL,
  item_name text NOT NULL,
  quantity numeric(18,4) NOT NULL,
  unit_code text NOT NULL DEFAULT 'C62',
  unit_price numeric(18,4) NOT NULL,
  tax_percent numeric(5,2) NOT NULL DEFAULT 20,
  line_total numeric(18,2) NOT NULL,
  tax_amount numeric(18,2) NOT NULL,
  grand_total numeric(18,2) NOT NULL,
  UNIQUE(document_id, line_no)
);

CREATE TABLE IF NOT EXISTS document_status_history (
  id bigserial PRIMARY KEY,
  document_id uuid NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  old_status document_status,
  new_status document_status NOT NULL,
  reason text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS ix_documents_type_status ON documents(type, status);
CREATE INDEX IF NOT EXISTS ix_documents_issue_date ON documents(issue_date);
CREATE INDEX IF NOT EXISTS ix_document_lines_document_id ON document_lines(document_id);
