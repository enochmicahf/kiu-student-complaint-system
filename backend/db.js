const knex = require('knex');
const path = require('path');

const db = knex({
  client: 'sqlite3',
  connection: {
    filename: path.join(__dirname, 'database.sqlite')
  },
  useNullAsDefault: true
});

async function initDb() {
  if (!await db.schema.hasTable('users')) {
    await db.schema.createTable('users', table => {
      table.increments('id');
      table.string('username').unique().notNullable();
      table.string('email').unique().notNullable();
      table.string('password_hash').notNullable();
      table.enum('role', ['student', 'staff', 'admin']).notNullable();
      table.timestamp('created_at').defaultTo(db.fn.now());
    });
  }

  if (!await db.schema.hasTable('categories')) {
    await db.schema.createTable('categories', table => {
      table.increments('id');
      table.string('name').notNullable();
      table.text('description');
    });
    // Seed categories
    await db('categories').insert([
      { name: 'Academic', description: 'Issues related to lectures, exams, etc.' },
      { name: 'Accommodation', description: 'Hostel and housing issues.' },
      { name: 'Finance', description: 'Fees and payments.' },
      { name: 'Facilities', description: 'Water, electricity, etc.' }
    ]);
  }

  if (!await db.schema.hasTable('complaints')) {
    await db.schema.createTable('complaints', table => {
      table.increments('id');
      table.integer('student_id').references('users.id');
      table.integer('category_id').references('categories.id');
      table.string('title').notNullable();
      table.text('description').notNullable();
      table.enum('status', ['pending', 'in-progress', 'resolved', 'closed']).defaultTo('pending');
      table.string('supporting_file_url');
      table.timestamp('created_at').defaultTo(db.fn.now());
      table.timestamp('updated_at').defaultTo(db.fn.now());
    });
  }

  if (!await db.schema.hasTable('feedback')) {
    await db.schema.createTable('feedback', table => {
      table.increments('id');
      table.integer('complaint_id').references('complaints.id');
      table.integer('rating');
      table.text('comments');
      table.timestamp('created_at').defaultTo(db.fn.now());
    });
  }

  if (!await db.schema.hasTable('notifications')) {
    await db.schema.createTable('notifications', table => {
      table.increments('id');
      table.integer('user_id').references('users.id');
      table.text('message').notNullable();
      table.boolean('is_read').defaultTo(false);
      table.timestamp('created_at').defaultTo(db.fn.now());
    });
  }
}

module.exports = { db, initDb };
