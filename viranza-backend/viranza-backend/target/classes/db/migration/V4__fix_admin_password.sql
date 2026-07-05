-- ═══════════════════════════════════════════════════════════════════
--  VIRANZA — Reset the seeded admin password to a known, valid BCrypt hash
--  Migration: V4__fix_admin_password.sql
--
--  The V2 seed shipped a placeholder BCrypt hash that did not correspond to
--  any password, so the admin could never log in. This sets a real hash
--  (cost 12) for the password:  Admin@1234
--  Also ensures the admin user exists, is verified and active.
-- ═══════════════════════════════════════════════════════════════════

INSERT IGNORE INTO users (email, password_hash, full_name, role, is_verified, is_active)
VALUES ('admin@viranza.com',
        '$2a$12$ylqTpLWNHs3VnnM96XFscORbCJQw6JkXO8g8yxGobSIdF4UwZOhMq',
        'VIRANZA Admin', 'ADMIN', 1, 1);

UPDATE users
SET password_hash = '$2a$12$ylqTpLWNHs3VnnM96XFscORbCJQw6JkXO8g8yxGobSIdF4UwZOhMq',
    role = 'ADMIN',
    is_verified = 1,
    is_active = 1
WHERE email = 'admin@viranza.com';
