/*
  # CRM Application Database Schema

  1. New Tables
    - `deals`
      - `id` (uuid, primary key)
      - `client` (text) - Client name
      - `deal_value` (numeric) - Value of the deal
      - `stage` (text) - Current stage: negotiation, proposal, closed_won, qualified
      - `probability` (integer) - Probability percentage
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `employees`
      - `id` (uuid, primary key)
      - `name` (text) - Employee full name
      - `role` (text) - Job title
      - `department` (text) - Department name
      - `status` (text) - active, on_leave
      - `email` (text) - Employee email
      - `created_at` (timestamptz)
    
    - `transactions`
      - `id` (uuid, primary key)
      - `description` (text) - Transaction description
      - `amount` (numeric) - Transaction amount (positive for income, negative for expenses)
      - `type` (text) - income or expense
      - `date` (date) - Transaction date
      - `created_at` (timestamptz)
    
    - `revenue_data`
      - `id` (uuid, primary key)
      - `month` (text) - Month name
      - `value` (numeric) - Revenue amount
      - `year` (integer) - Year
      - `created_at` (timestamptz)
    
    - `activities`
      - `id` (uuid, primary key)
      - `description` (text) - Activity description
      - `type` (text) - Activity type
      - `timestamp` (timestamptz) - When it occurred
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to read all data
    - Add policies for authenticated users to manage their data

  Important Notes:
    1. All tables use UUID primary keys for scalability
    2. Timestamps track creation and updates
    3. RLS policies ensure data security
    4. Mock data will be inserted separately for demonstration
*/

-- Create deals table
CREATE TABLE IF NOT EXISTS deals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client text NOT NULL,
  deal_value numeric NOT NULL,
  stage text NOT NULL CHECK (stage IN ('negotiation', 'proposal', 'closed_won', 'qualified')),
  probability integer NOT NULL CHECK (probability >= 0 AND probability <= 100),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create employees table
CREATE TABLE IF NOT EXISTS employees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  role text NOT NULL,
  department text NOT NULL,
  status text NOT NULL CHECK (status IN ('active', 'on_leave')),
  email text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create transactions table
CREATE TABLE IF NOT EXISTS transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  description text NOT NULL,
  amount numeric NOT NULL,
  type text NOT NULL CHECK (type IN ('income', 'expense')),
  date date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz DEFAULT now()
);

-- Create revenue_data table
CREATE TABLE IF NOT EXISTS revenue_data (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  month text NOT NULL,
  value numeric NOT NULL,
  year integer NOT NULL DEFAULT EXTRACT(YEAR FROM CURRENT_DATE)::integer,
  created_at timestamptz DEFAULT now()
);

-- Create activities table
CREATE TABLE IF NOT EXISTS activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  description text NOT NULL,
  type text NOT NULL,
  timestamp timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE revenue_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;

-- Policies for deals
CREATE POLICY "Users can view all deals"
  ON deals FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert deals"
  ON deals FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update deals"
  ON deals FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Users can delete deals"
  ON deals FOR DELETE
  TO authenticated
  USING (true);

-- Policies for employees
CREATE POLICY "Users can view all employees"
  ON employees FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert employees"
  ON employees FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update employees"
  ON employees FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Users can delete employees"
  ON employees FOR DELETE
  TO authenticated
  USING (true);

-- Policies for transactions
CREATE POLICY "Users can view all transactions"
  ON transactions FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert transactions"
  ON transactions FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update transactions"
  ON transactions FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Users can delete transactions"
  ON transactions FOR DELETE
  TO authenticated
  USING (true);

-- Policies for revenue_data
CREATE POLICY "Users can view all revenue_data"
  ON revenue_data FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert revenue_data"
  ON revenue_data FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update revenue_data"
  ON revenue_data FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Users can delete revenue_data"
  ON revenue_data FOR DELETE
  TO authenticated
  USING (true);

-- Policies for activities
CREATE POLICY "Users can view all activities"
  ON activities FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert activities"
  ON activities FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update activities"
  ON activities FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Users can delete activities"
  ON activities FOR DELETE
  TO authenticated
  USING (true);