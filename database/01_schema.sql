-- ================================================================
--  SecureGuard Insurance — MySQL Schema
-- ================================================================

CREATE DATABASE IF NOT EXISTS secureguard_db;
USE secureguard_db;

-- ── Agents ───────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS agents (
  id            VARCHAR(10)    PRIMARY KEY,
  name          VARCHAR(150)   NOT NULL,
  email         VARCHAR(255)   NOT NULL UNIQUE,
  phone         VARCHAR(60)    NOT NULL,
  specialization VARCHAR(100)  NOT NULL,
  region        VARCHAR(100)   NOT NULL,
  avatar        VARCHAR(5)     NOT NULL,
  avatar_color  VARCHAR(10)    NOT NULL,
  policy_count  INT            DEFAULT 0,
  active_claims INT            DEFAULT 0,
  rating        DECIMAL(3,1)   DEFAULT 4.5,
  created_at    TIMESTAMP      DEFAULT CURRENT_TIMESTAMP
);

-- ── Customers ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS customers (
  id             VARCHAR(10)   PRIMARY KEY,
  first_name     VARCHAR(100)  NOT NULL,
  last_name      VARCHAR(100)  NOT NULL,
  email          VARCHAR(255)  NOT NULL UNIQUE,
  phone          VARCHAR(40)   NOT NULL,
  dob            DATE          NOT NULL,
  gender         ENUM('Male','Female','Other') NOT NULL,
  address        TEXT          NOT NULL,
  ssn            VARCHAR(20)   NOT NULL,
  occupation     VARCHAR(150)  NOT NULL,
  annual_income  DECIMAL(14,2) NOT NULL DEFAULT 0,
  join_date      DATE          NOT NULL,
  status         ENUM('active','inactive') NOT NULL DEFAULT 'active',
  avatar         VARCHAR(5)    NOT NULL,
  avatar_color   VARCHAR(10)   NOT NULL,
  created_at     TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ── Policies ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS policies (
  id               VARCHAR(10)   PRIMARY KEY,
  customer_id      VARCHAR(10)   NOT NULL,
  agent_id         VARCHAR(10)   NOT NULL,
  type             ENUM('home','auto','life','business','renters','travel') NOT NULL,
  sub_type         VARCHAR(100)  NOT NULL,
  icon             VARCHAR(10)   NOT NULL,
  coverage         ENUM('Basic','Standard','Premium') NOT NULL DEFAULT 'Standard',
  start_date       DATE          NOT NULL,
  end_date         DATE          NOT NULL,
  premium          DECIMAL(10,2) NOT NULL,
  deductible       DECIMAL(10,2) NOT NULL DEFAULT 0,
  coverage_amount  DECIMAL(15,2) NOT NULL,
  status           ENUM('active','expired','cancelled') NOT NULL DEFAULT 'active',
  description      TEXT,
  coverage_details JSON,
  created_at       TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
  FOREIGN KEY (agent_id)    REFERENCES agents(id)    ON DELETE RESTRICT
);

-- ── Claims ───────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS claims (
  id               VARCHAR(10)   PRIMARY KEY,
  policy_id        VARCHAR(10)   NOT NULL,
  customer_id      VARCHAR(10)   NOT NULL,
  type             VARCHAR(100)  NOT NULL,
  description      TEXT          NOT NULL,
  date_of_loss     DATE          NOT NULL,
  date_filed       DATE          NOT NULL,
  amount           DECIMAL(14,2) NOT NULL DEFAULT 0,
  approved_amount  DECIMAL(14,2) DEFAULT NULL,
  status           ENUM('pending','under_review','approved','paid','denied') NOT NULL DEFAULT 'pending',
  adjuster_id      VARCHAR(10),
  priority         ENUM('low','medium','high') NOT NULL DEFAULT 'medium',
  notes            TEXT,
  documents        JSON,
  created_at       TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (policy_id)    REFERENCES policies(id)  ON DELETE CASCADE,
  FOREIGN KEY (customer_id)  REFERENCES customers(id) ON DELETE CASCADE,
  FOREIGN KEY (adjuster_id)  REFERENCES agents(id)    ON DELETE SET NULL
);

-- ── Indexes ───────────────────────────────────────────────────────
CREATE INDEX idx_policies_customer  ON policies (customer_id);
CREATE INDEX idx_policies_status    ON policies (status);
CREATE INDEX idx_policies_type      ON policies (type);
CREATE INDEX idx_policies_end_date  ON policies (end_date);
CREATE INDEX idx_claims_customer    ON claims   (customer_id);
CREATE INDEX idx_claims_policy      ON claims   (policy_id);
CREATE INDEX idx_claims_status      ON claims   (status);
CREATE INDEX idx_claims_priority    ON claims   (priority);
