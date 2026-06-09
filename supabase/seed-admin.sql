-- Promote default admin account to admin role (run after first admin login/signup)
-- Admin Email: landagopal98@gmail.com

UPDATE public.profiles
SET role = 'admin', full_name = 'Admin'
WHERE email = 'landagopal98@gmail.com';
