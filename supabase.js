// Supabase Client & Database Sync Service for MySESPRI
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const supabase = (supabaseUrl && supabaseAnonKey) 
  ? createClient(supabaseUrl, supabaseAnonKey) 
  : null;

// Convert Supabase agenda row to local App Agenda format
const mapAgendaFromSupabase = (row) => ({
  id: row.id,
  title: row.title,
  date: row.date,
  startTime: row.start_time ? row.start_time.slice(0, 5) : '08:00',
  endTime: row.end_time ? row.end_time.slice(0, 5) : '09:00',
  location: row.location || 'Ruang Rapat Pimpinan',
  isOnline: row.is_online || false,
  meetingUrl: row.meeting_url || '',
  category: row.category || 'Rapat Internal',
  priority: row.priority || 'Sedang',
  status: row.status || 'Mendatang',
  contactIds: row.contact_ids || [],
  notes: row.notes || '',
  recurrenceId: row.recurrence_id || null,
  reminderMinutes: row.reminder_minutes || 15
});

// Convert local App Agenda format to Supabase row format
const mapAgendaToSupabase = (agenda) => {
  const row = {
    title: agenda.title,
    date: agenda.date,
    start_time: agenda.startTime,
    end_time: agenda.endTime,
    location: agenda.location,
    is_online: agenda.isOnline,
    meeting_url: agenda.meetingUrl,
    category: agenda.category,
    priority: agenda.priority,
    status: agenda.status,
    contact_ids: agenda.contactIds || [],
    notes: agenda.notes || '',
    recurrence_id: agenda.recurrenceId || null,
    reminder_minutes: agenda.reminderMinutes || 15
  };
  // Only include UUID if valid UUID, otherwise let Supabase generate UUID
  if (agenda.id && typeof agenda.id === 'string' && agenda.id.includes('-') && agenda.id.length > 20) {
    row.id = agenda.id;
  }
  return row;
};

// Convert Supabase contact row to local App Contact format
const mapContactFromSupabase = (row) => ({
  id: row.id,
  name: row.name,
  agency: row.agency || '',
  position: row.position || '',
  category: row.category || 'Internal',
  phone: row.phone || '',
  email: row.email || '',
  notes: row.notes || '',
  avatar: row.avatar_url || ''
});

// Convert local App Contact format to Supabase row format
const mapContactToSupabase = (contact) => {
  const row = {
    name: contact.name,
    agency: contact.agency,
    position: contact.position,
    category: contact.category,
    phone: contact.phone,
    email: contact.email,
    notes: contact.notes,
    avatar_url: contact.avatar
  };
  if (contact.id && typeof contact.id === 'string' && contact.id.includes('-') && contact.id.length > 20) {
    row.id = contact.id;
  }
  return row;
};

// Convert Supabase user row to local App User format
const mapUserFromSupabase = (row) => ({
  id: row.id,
  name: row.name,
  title: row.title || 'Sespri Utama',
  email: row.email,
  phone: row.phone || '',
  avatar: row.avatar_url || '',
  pimpinanTitle: row.pimpinan_title || 'Bapak Pimpinan',
  department: row.department || 'Sekretariat Utama',
  role: row.role || 'Sespri'
});

const mapUserToSupabase = (user) => {
  const row = {
    name: user.name,
    title: user.title,
    email: user.email,
    phone: user.phone,
    avatar_url: user.avatar,
    pimpinan_title: user.pimpinanTitle,
    department: user.department,
    role: user.role
  };
  if (user.id && typeof user.id === 'string' && user.id.includes('-') && user.id.length > 20) {
    row.id = user.id;
  }
  return row;
};

export const supabaseDb = {
  isConfigured: () => Boolean(supabase),

  // Agendas
  async getAgendas() {
    if (!supabase) return null;
    try {
      const { data, error } = await supabase.from('agendas').select('*').order('date', { ascending: true });
      if (error) {
        console.error('Supabase fetch agendas error:', error);
        return null;
      }
      return data.map(mapAgendaFromSupabase);
    } catch (e) {
      console.error('Supabase exception:', e);
      return null;
    }
  },

  async saveAgenda(agenda) {
    if (!supabase) return null;
    try {
      const payload = mapAgendaToSupabase(agenda);
      const { data, error } = await supabase.from('agendas').upsert(payload).select();
      if (error) {
        console.error('Supabase save agenda error:', error);
        return null;
      }
      return mapAgendaFromSupabase(data[0]);
    } catch (e) {
      console.error('Supabase save agenda exception:', e);
      return null;
    }
  },

  async deleteAgenda(id) {
    if (!supabase) return false;
    try {
      const { error } = await supabase.from('agendas').delete().eq('id', id);
      if (error) {
        console.error('Supabase delete agenda error:', error);
        return false;
      }
      return true;
    } catch (e) {
      console.error('Supabase delete agenda exception:', e);
      return false;
    }
  },

  // Contacts
  async getContacts() {
    if (!supabase) return null;
    try {
      const { data, error } = await supabase.from('contacts').select('*').order('name', { ascending: true });
      if (error) {
        console.error('Supabase fetch contacts error:', error);
        return null;
      }
      return data.map(mapContactFromSupabase);
    } catch (e) {
      console.error('Supabase contacts exception:', e);
      return null;
    }
  },

  async saveContact(contact) {
    if (!supabase) return null;
    try {
      const payload = mapContactToSupabase(contact);
      const { data, error } = await supabase.from('contacts').upsert(payload).select();
      if (error) {
        console.error('Supabase save contact error:', error);
        return null;
      }
      return mapContactFromSupabase(data[0]);
    } catch (e) {
      console.error('Supabase save contact exception:', e);
      return null;
    }
  },

  async deleteContact(id) {
    if (!supabase) return false;
    try {
      const { error } = await supabase.from('contacts').delete().eq('id', id);
      if (error) {
        console.error('Supabase delete contact error:', error);
        return false;
      }
      return true;
    } catch (e) {
      console.error('Supabase delete contact exception:', e);
      return false;
    }
  },

  // Users
  async getUsers() {
    if (!supabase) return null;
    try {
      const { data, error } = await supabase.from('users').select('*');
      if (error) {
        console.error('Supabase fetch users error:', error);
        return null;
      }
      return data.map(mapUserFromSupabase);
    } catch (e) {
      console.error('Supabase users exception:', e);
      return null;
    }
  },

  async updateUser(user) {
    if (!supabase) return null;
    try {
      const payload = mapUserToSupabase(user);
      const { data, error } = await supabase.from('users').upsert(payload).select();
      if (error) {
        console.error('Supabase update user error:', error);
        return null;
      }
      return mapUserFromSupabase(data[0]);
    } catch (e) {
      console.error('Supabase update user exception:', e);
      return null;
    }
  },

  // Seed default data to Supabase if tables are empty
  async seedIfEmpty(defaultUsers, defaultContacts, defaultAgendas) {
    if (!supabase) return;
    try {
      const { data: users } = await supabase.from('users').select('id').limit(1);
      if (!users || users.length === 0) {
        console.log('Seeding initial users to Supabase...');
        for (const u of defaultUsers) {
          await supabase.from('users').insert({
            email: u.email,
            password_hash: 'password123',
            name: u.name,
            title: u.title,
            pimpinan_title: u.pimpinanTitle,
            department: u.department,
            phone: u.phone,
            avatar_url: u.avatar,
            role: u.role === 'Pimpinan' ? 'pimpinan' : 'sespri'
          });
        }
      }

      const { data: contacts } = await supabase.from('contacts').select('id').limit(1);
      if (!contacts || contacts.length === 0) {
        console.log('Seeding initial contacts to Supabase...');
        for (const c of defaultContacts) {
          await supabase.from('contacts').insert(mapContactToSupabase(c));
        }
      }

      const { data: agendas } = await supabase.from('agendas').select('id').limit(1);
      if (!agendas || agendas.length === 0) {
        console.log('Seeding initial agendas to Supabase...');
        for (const a of defaultAgendas) {
          await supabase.from('agendas').insert(mapAgendaToSupabase(a));
        }
      }
    } catch (e) {
      console.error('Error during Supabase seedIfEmpty:', e);
    }
  },

  // Realtime listener
  subscribeRealtime(tableName, callback) {
    if (!supabase) return () => {};
    const channel = supabase
      .channel(`public:${tableName}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: tableName }, () => {
        callback();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }
};
