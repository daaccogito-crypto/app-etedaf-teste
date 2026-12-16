-- Schema completo do banco Turso (LibSQL / SQLite) - Reservas ETEDAF (On Lab)

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'teacher',
  approved INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS refresh_tokens (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  token TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS classes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1,
  description TEXT
);

CREATE TABLE IF NOT EXISTS class_reservations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  classId INTEGER NOT NULL,
  date TEXT NOT NULL,
  time TEXT NOT NULL,
  teacherId INTEGER NOT NULL,
  subject TEXT NOT NULL,
  classYear TEXT NOT NULL,
  objective TEXT NOT NULL,
  createdAt TEXT,
  updated_at TEXT,
  updated_by INTEGER,
  FOREIGN KEY (classId) REFERENCES classes(id),
  FOREIGN KEY (teacherId) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS reservation_slots (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reservation_id INTEGER NOT NULL,
  class_id INTEGER NOT NULL,
  date TEXT NOT NULL,
  slot TEXT NOT NULL,
  UNIQUE(class_id, date, slot),
  FOREIGN KEY (reservation_id) REFERENCES class_reservations(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS reservation_cancellations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reservation_id INTEGER NOT NULL,
  class_id INTEGER NOT NULL,
  date TEXT NOT NULL,
  time TEXT NOT NULL,
  teacher_id INTEGER NOT NULL,
  cancelled_by INTEGER NOT NULL,
  cancelled_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_reservations_class_date ON class_reservations(classId, date);
CREATE INDEX IF NOT EXISTS idx_reservations_teacher ON class_reservations(teacherId);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_token ON refresh_tokens(token);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_expires ON refresh_tokens(expires_at);
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_reservation_slots_res ON reservation_slots(reservation_id);
