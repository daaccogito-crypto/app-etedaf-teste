require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('../config/dbTurso');

async function seed() {
  const existingUsers = await db.execute('SELECT COUNT(*) AS total FROM users');
  if (Number(existingUsers.rows[0]?.total || 0) === 0) {
    const adminPass = await bcrypt.hash(process.env.SEED_ADMIN_PASSWORD || 'Admin@1234', 10);
    const teacherPass = await bcrypt.hash(
      process.env.SEED_TEACHER_PASSWORD || 'Professor@1234',
      10
    );

    await db.execute({
      sql: 'INSERT INTO users (name, email, password, role, approved) VALUES (?, ?, ?, ?, ?)',
      args: ['Admin Principal', 'admin1@etedaf.edu.br', adminPass, 'admin', 1],
    });
    await db.execute({
      sql: 'INSERT INTO users (name, email, password, role, approved) VALUES (?, ?, ?, ?, ?)',
      args: ['Admin Secundário', 'admin2@etedaf.edu.br', adminPass, 'admin', 1],
    });
    await db.execute({
      sql: 'INSERT INTO users (name, email, password, role, approved) VALUES (?, ?, ?, ?, ?)',
      args: ['Professor Teste', 'professor@etedaf.edu.br', teacherPass, 'teacher', 1],
    });
    console.log('Seeded initial admin and teacher test accounts.');
  } else {
    console.log('Users table already populated, skipping user seed.');
  }

  const existingClasses = await db.execute('SELECT COUNT(*) AS total FROM classes');
  if (Number(existingClasses.rows[0]?.total || 0) === 0) {
    const initialRooms = [
      ['LabMóvel', 'Laboratório móvel com notebooks'],
      ['Laboratório de Informática', 'Computadores de mesa e projetor'],
      ['Auditório', 'Espaço para apresentações e palestras'],
    ];

    for (const [name, description] of initialRooms) {
      await db.execute({
        sql: 'INSERT INTO classes (name, active, description) VALUES (?, 1, ?)',
        args: [name, description],
      });
    }
    console.log('Seeded initial rooms.');
  } else {
    console.log('Classes table already populated, skipping room seed.');
  }
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
