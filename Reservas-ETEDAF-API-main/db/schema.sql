-- Referência do schema atual do banco Turso (LibSQL / SQLite).
-- Este arquivo serve apenas para documentação e criação de ambientes locais/testes.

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
  name TEXT NOT NULL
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
  FOREIGN KEY (classId) REFERENCES classes(id),
  FOREIGN KEY (teacherId) REFERENCES users(id)
);
