-- =================================================================
-- SKEMA DATABASE SUPABASE UNTUK APLIKASI MySESPRI
-- Jalankan skrip ini di SQL Editor pada Supabase Dashboard Anda.
-- =================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. TABEL: users (Pengguna / Sespri & Pimpinan)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL, -- Atau gunakan Supabase Auth (auth.users)
  name TEXT NOT NULL,
  title TEXT,                  -- Jabatan: Sespri Utama, Sekretaris, dll
  pimpinan_title TEXT,         -- Gelar/Panggilan Pimpinan: Gubernur, Bapak Menteri, dll
  department TEXT,             -- Instansi / Biro / Divisi
  phone TEXT,
  avatar_url TEXT,
  role TEXT DEFAULT 'sespri' CHECK (role IN ('sespri', 'pimpinan', 'admin')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. TABEL: contacts (Manajemen Kontak & Tamu VIP)
CREATE TABLE IF NOT EXISTS public.contacts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  position TEXT,               -- Jabatan
  agency TEXT,                 -- Instansi / Organisasi
  category TEXT DEFAULT 'Internal' CHECK (category IN ('VIP', 'Internal', 'Eksternal', 'Media', 'Protokol')),
  phone TEXT,
  email TEXT,
  notes TEXT,
  is_vip BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. TABEL: agenda_recurrences (Konfigurasi Jadwal Berulang)
CREATE TABLE IF NOT EXISTS public.agenda_recurrences (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  frequency TEXT NOT NULL CHECK (frequency IN ('Harian', 'Mingguan', 'Bulanan', 'Tahunan')),
  interval INTEGER DEFAULT 1,  -- Setiap N hari/minggu/bulan
  days_of_week INTEGER[],      -- Misal: [1, 3, 5] untuk Senin, Rabu, Jumat
  end_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. TABEL: agendas (Manajemen Agenda Pimpinan)
CREATE TABLE IF NOT EXISTS public.agendas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  location TEXT DEFAULT 'Ruang Rapat Pimpinan',
  category TEXT DEFAULT 'Rapat Internal' CHECK (category IN ('Rapat Internal', 'Audiensi / Tamu', 'Kunjungan Kerja', 'Acara Seremonial', 'Pribadi / Lainnya')),
  priority TEXT DEFAULT 'Sedang' CHECK (priority IN ('Rendah', 'Sedang', 'Tinggi')),
  status TEXT DEFAULT 'Mendatang' CHECK (status IN ('Mendatang', 'Berlangsung', 'Selesai', 'Dibatalkan')),
  is_online BOOLEAN DEFAULT FALSE,
  meeting_url TEXT,
  reminder_minutes INTEGER DEFAULT 15,
  recurrence_id UUID REFERENCES public.agenda_recurrences(id) ON DELETE SET NULL,
  contact_ids UUID[],          -- Array UUID kontak pendamping / peserta
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agenda_recurrences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agendas ENABLE ROW LEVEL SECURITY;

-- Kebijakan Akses (Public Read/Write untuk kemudahan integrasi awal, atau sesuaikan dengan Auth)
CREATE POLICY "Public Read Users" ON public.users FOR SELECT USING (true);
CREATE POLICY "Public Read Contacts" ON public.contacts FOR SELECT USING (true);
CREATE POLICY "Public Write Contacts" ON public.contacts FOR ALL USING (true);
CREATE POLICY "Public Read Agendas" ON public.agendas FOR SELECT USING (true);
CREATE POLICY "Public Write Agendas" ON public.agendas FOR ALL USING (true);
CREATE POLICY "Public Read Recurrences" ON public.agenda_recurrences FOR SELECT USING (true);
CREATE POLICY "Public Write Recurrences" ON public.agenda_recurrences FOR ALL USING (true);

-- 7. TRIGGER AUTOMATIC UPDATED_AT
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = NOW();
   RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_contacts_updated_at BEFORE UPDATE ON public.contacts FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_agendas_updated_at BEFORE UPDATE ON public.agendas FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

-- =================================================================
-- SEED DATA AWAL (OPSIONAL)
-- =================================================================
INSERT INTO public.users (email, password_hash, name, title, pimpinan_title, department, phone, role)
VALUES 
  ('sespri@pimpinan.go.id', 'password123', 'Sari Rahmayanti, S.STP', 'Sespri Utama', 'Bapak Kepala Dinas', 'Sekretariat Pimpinan Utama', '081234567890', 'sespri'),
  ('pimpinan@pimpinan.go.id', 'password123', 'Dr. H. Ahmad Subagyo, M.Si', 'Kepala Dinas', 'Bapak Kepala Dinas', 'Pimpinan Utama', '081198765432', 'pimpinan')
ON CONFLICT (email) DO NOTHING;
