-- ================================================================
--  SecureGuard Insurance — Policy Catalog & Coupons
--  Run this AFTER 01_schema.sql and 02_seed.sql
-- ================================================================
USE secureguard_db;

-- ── Policy Catalog ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS policy_catalog (
  id               INT            AUTO_INCREMENT PRIMARY KEY,
  type             ENUM('home','auto','life','business','renters','travel') NOT NULL,
  sub_type         VARCHAR(100)   NOT NULL,
  icon             VARCHAR(10)    NOT NULL,
  tagline          VARCHAR(200),
  description      TEXT,
  basic_price      DECIMAL(10,2)  NOT NULL,
  standard_price   DECIMAL(10,2)  NOT NULL,
  premium_price    DECIMAL(10,2)  NOT NULL,
  basic_features   JSON,
  standard_features JSON,
  premium_features JSON,
  popular          TINYINT(1)     DEFAULT 0,
  sort_order       INT            DEFAULT 0,
  is_active        TINYINT(1)     DEFAULT 1,
  created_at       TIMESTAMP      DEFAULT CURRENT_TIMESTAMP
);

-- ── Coupons ──────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS coupons (
  id               INT            AUTO_INCREMENT PRIMARY KEY,
  code             VARCHAR(30)    NOT NULL UNIQUE,
  description      VARCHAR(200)   NOT NULL,
  discount_pct     INT            NOT NULL,
  min_policies     INT            DEFAULT 1,
  valid_from       DATE           NOT NULL,
  valid_until      DATE           NOT NULL,
  is_active        TINYINT(1)     DEFAULT 1,
  usage_count      INT            DEFAULT 0,
  usage_limit      INT            DEFAULT NULL,
  created_at       TIMESTAMP      DEFAULT CURRENT_TIMESTAMP
);

-- ── Catalog Data ─────────────────────────────────────────────────
INSERT INTO policy_catalog
  (type, sub_type, icon, tagline, description, basic_price, standard_price, premium_price,
   basic_features, standard_features, premium_features, popular, sort_order) VALUES

-- HOME
('home','Single Family Home','🏠','Complete protection for your family home.',
 'Comprehensive coverage for single-family homes including structure, personal property, and liability.',
 55.00, 89.00, 145.00,
 '["Dwelling up to $150K","Personal property $20K","Liability $100K","Basic fire & theft"]',
 '["Dwelling up to $300K","Personal property $60K","Liability $200K","Fire, flood & wind","Additional living $15K"]',
 '["Dwelling up to $500K","Personal property $100K","Liability $400K","All perils covered","Additional living $40K","Umbrella included"]',
 1, 1),

('home','Condo Insurance','🏢','Tailored coverage for condo owners.',
 'Protection for your condo unit interior, personal belongings, and personal liability.',
 35.00, 59.00, 95.00,
 '["Interior fixtures $80K","Personal property $15K","Liability $75K","Loss assessment $1K"]',
 '["Interior fixtures $150K","Personal property $40K","Liability $150K","Loss assessment $5K","HOA gap"]',
 '["Interior fixtures $250K","Personal property $80K","Liability $300K","Loss assessment $15K","HOA gap","Umbrella"]',
 0, 2),

('home','Townhouse','🏘️','Smart coverage for townhouse living.',
 'Coverage designed for townhouses with shared walls, including HOA gap and liability.',
 45.00, 75.00, 118.00,
 '["Dwelling up to $180K","Personal property $30K","Liability $100K"]',
 '["Dwelling up to $320K","Personal property $65K","Liability $200K","HOA gap $10K"]',
 '["Dwelling up to $500K","Personal property $120K","Liability $400K","HOA gap $25K","Umbrella"]',
 0, 3),

('home','Vacation Home','🏖️','Protect your home away from home.',
 'Seasonal and year-round coverage for vacation and secondary properties.',
 55.00, 89.00, 145.00,
 '["Dwelling up to $200K","Personal property $25K","Liability $100K"]',
 '["Dwelling up to $400K","Personal property $60K","Liability $200K","Rental loss $10K"]',
 '["Dwelling up to $700K","Personal property $120K","Liability $400K","Rental loss $25K","Flood rider"]',
 0, 4),

-- AUTO
('auto','Personal Car','🚗','Drive with total confidence.',
 'Full personal auto coverage from liability to comprehensive for everyday drivers.',
 22.00, 42.00, 78.00,
 '["Bodily injury $25K","Property damage $25K","Uninsured motorist"]',
 '["Bodily injury $100K","Property damage $50K","Collision","Comprehensive","Roadside"]',
 '["Bodily injury $300K","Property damage $100K","Collision","Comprehensive","Roadside","GAP","Rental car"]',
 1, 5),

('auto','SUV / Truck','🚐','Big vehicle, big protection.',
 'Extended coverage for SUVs, trucks, and large vehicles including towing and off-road.',
 32.00, 58.00, 99.00,
 '["Bodily injury $25K","Property damage $25K","Basic liability"]',
 '["Bodily injury $150K","Property damage $75K","Collision","Comprehensive","Towing"]',
 '["Bodily injury $300K","Property damage $150K","All perils","GAP","Roadside","Off-road rider"]',
 0, 6),

('auto','Motorcycle','🏍️','Freedom covered, mile by mile.',
 'Specialized motorcycle insurance including custom parts and gear coverage.',
 18.00, 32.00, 55.00,
 '["Bodily injury $25K","Property damage $15K","Liability only"]',
 '["Bodily injury $75K","Property damage $40K","Collision","Comprehensive","Gear $500"]',
 '["Bodily injury $150K","Property damage $75K","All perils","Custom parts $5K","Gear $2K","Trip interruption"]',
 0, 7),

('auto','Classic Car','🏎️','Agreed-value coverage for collectors.',
 'Specialized classic and collector car insurance with agreed value and exhibition coverage.',
 35.00, 65.00, 115.00,
 '["Agreed value $30K","Liability $25K","Limited mileage"]',
 '["Agreed value $100K","Liability $100K","Roadside","Spare parts $2K"]',
 '["Agreed value $250K","Liability $300K","Roadside","Spare parts $10K","Exhibition coverage","Transport coverage"]',
 0, 8),

-- LIFE
('life','Term Life','📅','Affordable coverage for any stage of life.',
 'Pure life insurance protection for a set term — ideal for income replacement and family security.',
 14.00, 29.00, 55.00,
 '["Coverage $100K","10-year term","Fixed premium","Renewable"]',
 '["Coverage $500K","20-year term","Fixed premium","Renewable","Convertible"]',
 '["Coverage $1M","30-year term","Fixed premium","Renewable","Convertible","Accidental rider","Waiver of premium"]',
 1, 9),

('life','Whole Life','♾️','Lifetime protection with cash value.',
 'Permanent life insurance that builds tax-deferred cash value and pays dividends.',
 39.00, 79.00, 149.00,
 '["Coverage $50K","Cash value accumulation","Dividend eligible","Loan option"]',
 '["Coverage $250K","Cash value","Dividend paid-up option","Loan option","Waiver of premium"]',
 '["Coverage $500K","Accelerated cash value","Max dividend option","Policy loan","Long-term care rider","Waiver of premium"]',
 0, 10),

('life','Universal Life','🔄','Flexible protection that adapts to you.',
 'Flexible permanent life insurance with adjustable premiums and death benefit.',
 29.00, 59.00, 109.00,
 '["Coverage $100K","Flexible premium","Cash value","Adjustable benefit"]',
 '["Coverage $400K","Flexible premium","Cash value","Index option","Waiver of premium"]',
 '["Coverage $1M","Flexible premium","Cash value","Multiple index options","Chronic illness rider","Waiver of premium"]',
 0, 11),

-- BUSINESS
('business','Small Business','🏪','Essential coverage for growing businesses.',
 'Core business insurance for small businesses including general liability and property.',
 69.00, 119.00, 199.00,
 '["General liability $300K","Business property $50K","Products liability"]',
 '["General liability $1M","Business property $200K","Products liability","Business interruption $50K"]',
 '["General liability $2M","Business property $500K","Products liability","Business interruption $200K","Cyber $100K","EPLI"]',
 0, 12),

('business','LLC / Corp','🏛️','Enterprise-grade protection for corporations.',
 'Comprehensive coverage for LLCs and corporations with multi-line protection.',
 119.00, 199.00, 349.00,
 '["General liability $500K","Property $150K","D&O basic"]',
 '["General liability $1M","Property $500K","D&O $1M","Business interruption $300K","Cyber $200K"]',
 '["General liability $2M","Property $1M","D&O $2M","Business interruption $500K","Cyber $500K","EPLI","Umbrella $5M"]',
 1, 13),

('business','Contractor','🔧','Built tough for the construction industry.',
 'Specialized contractor insurance including tools, equipment, and workers comp.',
 89.00, 149.00, 249.00,
 '["General liability $500K","Tools $5K","Completed operations"]',
 '["General liability $1M","Tools $25K","Completed operations","Workers comp basic","Equipment breakdown"]',
 '["General liability $2M","Tools $75K","Completed operations","Workers comp $1M","Equipment breakdown","Umbrella $2M"]',
 0, 14),

-- RENTERS
('renters','Apartment','🔑','Affordable coverage for apartment life.',
 'Essential renters insurance protecting your belongings and personal liability.',
 14.00, 22.00, 38.00,
 '["Personal property $10K","Liability $50K","Loss of use $2K"]',
 '["Personal property $25K","Liability $100K","Loss of use $5K","Medical payments $1K","Identity theft"]',
 '["Personal property $50K","Liability $300K","Loss of use $10K","Medical payments $5K","Jewelry rider $5K","Identity theft"]',
 1, 15),

('renters','Studio Apartment','🛋️','Compact coverage for studio living.',
 'Budget-friendly renters insurance tailored for studio and micro apartments.',
 12.00, 18.00, 30.00,
 '["Personal property $8K","Liability $40K","Loss of use $1.5K"]',
 '["Personal property $15K","Liability $75K","Loss of use $3K","Medical payments $500"]',
 '["Personal property $30K","Liability $200K","Loss of use $6K","Electronics rider $3K","Identity theft"]',
 0, 16),

-- TRAVEL
('travel','International Trip','✈️','Travel the world without worry.',
 'Comprehensive international travel insurance for medical, cancellation, and baggage.',
 15.00, 29.00, 55.00,
 '["Medical $25K","Trip cancellation $2K","Baggage $500","24/7 assistance"]',
 '["Medical $100K","Medical evacuation $250K","Trip cancellation $5K","Baggage $1.5K","Delay $300"]',
 '["Medical $500K","Medical evacuation $1M","Trip cancellation $10K","Baggage $3K","Delay $500","Cancel for any reason","Adventure sports"]',
 1, 17),

('travel','Annual Multi-Trip','🌍','One plan, unlimited adventures.',
 'Annual travel policy covering unlimited trips up to 30 days each, worldwide.',
 19.00, 35.00, 65.00,
 '["Medical $25K/trip","Unlimited trips","Baggage $300/trip","Cancellation basic"]',
 '["Medical $100K/trip","Unlimited trips","Medical evac","Baggage $1K/trip","Cancel $3K/trip"]',
 '["Medical $500K/trip","Unlimited trips","Medical evac $500K","Baggage $3K/trip","Cancel $8K/trip","Business cover","Concierge"]',
 0, 18),

('travel','Cruise Coverage','🛳️','All-inclusive cruise protection.',
 'Specialized cruise insurance covering medical at sea, cabin confinement, and itinerary changes.',
 12.00, 22.00, 42.00,
 '["Medical onboard $15K","Missed departure $500","Baggage $500","Itinerary change"]',
 '["Medical onboard $50K","Missed departure $2K","Baggage $1.5K","Itinerary change $3K","Cabin confinement $500"]',
 '["Medical onboard $150K","Medical evac","Missed departure $5K","Baggage $3K","Itinerary change $6K","Cabin confinement $2K","Cancel any reason"]',
 0, 19);

-- ── Coupons Data ──────────────────────────────────────────────────
INSERT INTO coupons (code, description, discount_pct, min_policies, valid_from, valid_until, is_active, usage_limit) VALUES
('BUNDLE20',   '20% off when you bundle 2 or more policies',        20, 2, '2024-01-01', '2025-12-31', 1, NULL),
('NEWCLIENT',  '15% welcome discount for new customers',            15, 1, '2024-01-01', '2025-12-31', 1, 500),
('SAVE10',     '10% loyalty discount for existing customers',       10, 1, '2024-01-01', '2025-12-31', 1, NULL),
('SUMMER25',   '25% summer special — limited time offer',           25, 1, '2025-06-01', '2025-08-31', 1, 200),
('FAMILY15',   '15% off for adding family members to existing plan',15, 2, '2024-01-01', '2025-12-31', 1, NULL),
('FIRSTHOME',  '12% off your first home insurance policy',         12, 1, '2024-01-01', '2025-12-31', 1, 300),
('AUTOPLUS',   '10% off when adding auto to any existing policy',   10, 2, '2024-01-01', '2025-12-31', 1, NULL),
('SENIOR20',   '20% senior citizen discount (age 60+)',             20, 1, '2024-01-01', '2025-12-31', 1, NULL),
('MILITARY10', '10% military & veterans appreciation discount',     10, 1, '2024-01-01', '2025-12-31', 1, NULL),
('REFER25',    '25% off when referred by an existing customer',     25, 1, '2024-06-01', '2025-06-30', 1, 100);
