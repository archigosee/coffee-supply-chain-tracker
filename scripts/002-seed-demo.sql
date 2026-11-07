-- Demo seed mirroring lib/demo-store.ts + lib/auth.ts (fictional data only).
-- User UUIDs end in the demo-store id: ...0001 = demo user "1" (farmer), etc.
-- password_hash is a placeholder: logins are still the demo cookie session in lib/auth.ts.

INSERT INTO users (id, email, password_hash, full_name, role, organization_name, region, is_verified) VALUES
  ('00000000-0000-0000-0000-000000000001', 'farmer@demo.com',   'demo-not-a-hash', 'Abebe Kebede',              'farmer',                   'Sidamo Highland Farm',              'Sidamo',      true),
  ('00000000-0000-0000-0000-000000000002', 'coop@demo.com',     'demo-not-a-hash', 'Yirgacheffe Coffee Cooperative', 'cooperative_admin',   'Yirgacheffe Coffee Cooperative',    'Yirgacheffe', true),
  ('00000000-0000-0000-0000-000000000003', 'exporter@demo.com', 'demo-not-a-hash', 'Ethiopian Coffee Export PLC', 'exporter',               'Ethiopian Coffee Export PLC',       'Addis Ababa', true),
  ('00000000-0000-0000-0000-000000000004', 'gov@demo.com',      'demo-not-a-hash', 'ECTA Certifier',            'government_certifier',     'Ethiopian Coffee & Tea Authority',  'Addis Ababa', true),
  ('00000000-0000-0000-0000-000000000005', 'admin@demo.com',    'demo-not-a-hash', 'Platform Admin',            'platform_admin',           'Coffee Origins',                    'Addis Ababa', true),
  ('00000000-0000-0000-0000-000000000006', 'washing@demo.com',  'demo-not-a-hash', 'Gedeo Premium Washing Station', 'washing_station_operator', 'Gedeo Premium Washing Station', 'Yirgacheffe', true),
  ('00000000-0000-0000-0000-000000000007', 'importer@demo.com', 'demo-not-a-hash', 'Hamburg Coffee Imports GmbH', 'importer',               'Hamburg Coffee Imports GmbH',       'Hamburg',     true);

INSERT INTO coffee_batches (id, batch_code, farmer_id, current_owner_id, farm_name, region, woreda, kebele, altitude_meters, latitude, longitude,
  variety, processing_method, harvest_date, quantity_kg, current_quantity_kg, grade, cupping_score, status, blockchain_hash) VALUES
  ('10000000-0000-0000-0000-000000000001', 'ETH-SID-2024-001', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001',
   'Sidamo Highland Farm', 'Sidamo', 'Dale', 'Chuko', 1850, 6.7833, 38.2167, 'Heirloom', 'Washed', '2024-11-15', 500, 500, 'Grade 1', 86.5,
   'cooperative_verified', '0x8f7e6d5c4b3a2910e8f7d6c5b4a39281e7f6d5c4b3a29180'),
  ('10000000-0000-0000-0000-000000000002', 'ETH-SID-2024-002', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001',
   'Sidamo Highland Farm', 'Sidamo', 'Dale', 'Chuko', 1850, NULL, NULL, 'Ethiopian Yirgacheffe', 'Natural', '2024-11-20', 350, 350, NULL, NULL,
   'registered', NULL),
  ('10000000-0000-0000-0000-000000000003', 'ETH-YIR-2024-015', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002',
   'Yirgacheffe Cooperative', 'Yirgacheffe', 'Gedeo', NULL, 2000, NULL, NULL, 'Heirloom', 'Washed', '2024-10-28', 1200, 1200, 'Grade 1', 88.0,
   'certified', '0x3a2bc4d5e6f7890123456789abcdef0123456789abcdef01'),
  ('10000000-0000-0000-0000-000000000004', 'ETH-GUJ-2024-008', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000003',
   'Guji Mountain Farm', 'Guji', 'Uraga', NULL, 2100, NULL, NULL, 'Gesha', 'Honey', '2024-10-15', 250, 250, 'Specialty', 91.5,
   'exported', '0x1f2e3d4c5b6a79808f7e6d5c4b3a2910e8f7d6c5b4a39281'),
  ('10000000-0000-0000-0000-000000000005', 'ETH-HAR-2024-003', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001',
   'Harrar Eastern Farm', 'Harrar', 'Kombolcha', NULL, 1750, NULL, NULL, 'Harrar', 'Natural', '2024-11-01', 400, 400, NULL, NULL,
   'processing', NULL);

INSERT INTO ownership_transfers (id, batch_id, from_user_id, to_user_id, from_role, to_role, quantity_kg, price_per_kg, currency, price_visible, notes,
  blockchain_tx_hash, confirmed_at, created_at) VALUES
  ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002',
   'farmer', 'cooperative_admin', 500, 85, 'ETB', true, 'Premium quality heirloom beans from November harvest',
   '0x8f7e6d5c4b3a2910e8f7d6c5b4a39281e7f6d5c4b3a29180', NOW() - INTERVAL '2 days', NOW() - INTERVAL '3 days'),
  ('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000006',
   'cooperative_admin', 'washing_station_operator', 1200, 95, 'ETB', false, NULL,
   '0x3a2bc4d5e6f7890123456789abcdef0123456789abcdef01', NOW() - INTERVAL '5 days', NOW() - INTERVAL '6 days'),
  ('20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002',
   'farmer', 'cooperative_admin', 350, NULL, 'ETB', false, 'Natural process Yirgacheffe',
   NULL, NULL, NOW() - INTERVAL '1 day'),
  ('20000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000007',
   'exporter', 'importer', 250, 320, 'USD', true, 'Specialty grade Gesha - 91.5 cupping score',
   '0x1f2e3d4c5b6a79808f7e6d5c4b3a2910e8f7d6c5b4a39281', NOW() - INTERVAL '10 days', NOW() - INTERVAL '12 days');

INSERT INTO certifications (id, batch_id, certification_type, issuer_id, issuer_organization, certificate_number, issued_date, expiry_date,
  document_hash, document_url, blockchain_hash, is_valid) VALUES
  ('30000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'organic', '00000000-0000-0000-0000-000000000004',
   'Ethiopian Coffee & Tea Authority', 'ORG-2024-0156', CURRENT_DATE - 60, CURRENT_DATE + 305, '0x9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b',
   '/certificates/ORG-2024-0156.pdf', '0x8f7e6d5c4b3a2910e8f7d6c5b4a39281e7f6d5c4b3a29180', true),
  ('30000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', 'fair_trade', '00000000-0000-0000-0000-000000000004',
   'Fair Trade International', 'FT-ETH-2024-0089', CURRENT_DATE - 59, CURRENT_DATE + 306, '0x1a2b3c4d5e6f7890abcdef0123456789abcdef01',
   NULL, '0x3a2bc4d5e6f7890123456789abcdef0123456789abcdef01', true),
  ('30000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000003', 'specialty_grade', '00000000-0000-0000-0000-000000000004',
   'Specialty Coffee Association', 'SCA-SPE-2024-0234', CURRENT_DATE - 65, CURRENT_DATE + 117, '0x2b3c4d5e6f7890abcdef0123456789abcdef0123',
   NULL, '0x1f2e3d4c5b6a79808f7e6d5c4b3a2910e8f7d6c5b4a39281', true),
  ('30000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000004', 'export_grade', '00000000-0000-0000-0000-000000000004',
   'Ethiopian Coffee & Tea Authority', 'EXP-2024-0567', CURRENT_DATE - 53, CURRENT_DATE + 129, NULL,
   NULL, '0x4d5e6f7890abcdef0123456789abcdef01234567', true),
  ('30000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000002', 'organic', '00000000-0000-0000-0000-000000000004',
   'Ethiopian Coffee & Tea Authority', NULL, CURRENT_DATE, NULL, NULL,
   NULL, NULL, false);
