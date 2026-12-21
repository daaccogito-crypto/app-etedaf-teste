const db = require('../config/dbTurso');

async function findAll({ onlyActive = false, type } = {}) {
  const filters = [];
  const args = [];

  if (onlyActive) {
    filters.push('active = 1');
  }

  if (type === 'projector' || type === 'speaker') {
    filters.push('type = ?');
    args.push(type);
  }

  const whereClause = filters.length ? `WHERE ${filters.join(' AND ')}` : '';
  const result = await db.execute({
    sql: `
      SELECT id, code, name, type, active, description
      FROM equipments
      ${whereClause}
      ORDER BY type ASC, code ASC, name ASC
    `,
    args,
  });

  return result.rows || [];
}

async function findById(id) {
  const result = await db.execute({
    sql: 'SELECT id, code, name, type, active, description FROM equipments WHERE id = ?',
    args: [id],
  });
  return result.rows[0] || null;
}

async function findByCode(code) {
  const result = await db.execute({
    sql: 'SELECT id, code, name, type, active, description FROM equipments WHERE UPPER(code) = UPPER(?)',
    args: [code],
  });
  return result.rows[0] || null;
}

async function create({ code, name, type, active = 1, description = null }) {
  return db.execute({
    sql: 'INSERT INTO equipments (code, name, type, active, description) VALUES (?, ?, ?, ?, ?)',
    args: [code, name, type, active, description],
  });
}

async function update(id, { code, name, type, active, description }) {
  return db.execute({
    sql: 'UPDATE equipments SET code = ?, name = ?, type = ?, active = ?, description = ? WHERE id = ?',
    args: [code, name, type, active, description, id],
  });
}

async function deleteById(id) {
  return db.execute({
    sql: 'DELETE FROM equipments WHERE id = ?',
    args: [id],
  });
}

module.exports = {
  create,
  deleteById,
  findAll,
  findByCode,
  findById,
  update,
};
