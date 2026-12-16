const db = require('../config/dbTurso');

async function findAll({ onlyActive = false } = {}) {
  const whereClause = onlyActive ? 'WHERE active = 1' : '';
  const result = await db.execute(
    `SELECT id, name, active, description FROM classes ${whereClause} ORDER BY name ASC`
  );
  return result.rows || [];
}

async function findById(id) {
  const result = await db.execute({
    sql: 'SELECT id, name, active, description FROM classes WHERE id = ?',
    args: [id],
  });
  return result.rows[0] || null;
}

async function create({ name, active = 1, description = null }) {
  return db.execute({
    sql: 'INSERT INTO classes (name, active, description) VALUES (?, ?, ?)',
    args: [name, active, description],
  });
}

async function update(id, { name, active, description }) {
  return db.execute({
    sql: 'UPDATE classes SET name = ?, active = ?, description = ? WHERE id = ?',
    args: [name, active, description, id],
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
  update,
};
