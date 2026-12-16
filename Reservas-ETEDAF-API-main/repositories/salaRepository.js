const db = require('../config/dbTurso');

async function findAll() {
  const result = await db.execute('SELECT id, name FROM classes ORDER BY name ASC');
  return result.rows || [];
}

async function findById(id) {
  const result = await db.execute({
    sql: 'SELECT id, name FROM classes WHERE id = ?',
    args: [id],
  });
  return result.rows[0] || null;
}

async function create(name) {
  return db.execute({
    sql: 'INSERT INTO classes (name) VALUES (?)',
    args: [name],
  });
}

async function updateName(id, name) {
  return db.execute({
    sql: 'UPDATE classes SET name = ? WHERE id = ?',
    args: [name, id],
  });
}

async function deleteById(id) {
  return db.execute({
    sql: 'DELETE FROM classes WHERE id = ?',
    args: [id],
  });
}

module.exports = {
  create,
  deleteById,
  findAll,
  findById,
  updateName,
};
