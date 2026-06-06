/**
 * setup-neon-db.js
 * شغّله مرة واحدة بعد إنشاء الـ Neon database
 * node setup-neon-db.js
 */
const { neon } = require('@neondatabase/serverless');
require('dotenv').config();

async function setup() {
  const sql = neon(process.env.DATABASE_URL);
  console.log('🔧 Creating tables...');

  await sql`CREATE EXTENSION IF NOT EXISTS "pgcrypto"`;

  await sql`
    CREATE TABLE IF NOT EXISTS users (
      id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      email         VARCHAR(255) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      name          VARCHAR(100) NOT NULL,
      created_at    TIMESTAMPTZ DEFAULT NOW()
    )`;

  await sql`
    CREATE TABLE IF NOT EXISTS user_profiles (
      user_id           UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      gender            VARCHAR(10),
      age               INT,
      weight            NUMERIC(5,1),
      height            INT,
      goal_weight       NUMERIC(5,1),
      activity          VARCHAR(20),
      goal              VARCHAR(20),
      diet              VARCHAR(20),
      health_conditions JSONB DEFAULT '[]',
      diet_problems     JSONB DEFAULT '[]',
      workout_type      VARCHAR(30),
      gym_split         VARCHAR(30),
      meal_count        INT DEFAULT 4,
      train_days        INT DEFAULT 4,
      cardio_days       INT DEFAULT 2,
      updated_at        TIMESTAMPTZ DEFAULT NOW()
    )`;

  await sql`
    CREATE TABLE IF NOT EXISTS meal_plans (
      id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      plan_data    JSONB NOT NULL,
      diet         VARCHAR(20),
      total_cals   INT,
      generated_at TIMESTAMPTZ DEFAULT NOW()
    )`;

  await sql`CREATE INDEX IF NOT EXISTS idx_plans_user ON meal_plans(user_id, generated_at DESC)`;

  await sql`
    CREATE TABLE IF NOT EXISTS user_food_pools (
      user_id    UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      pool_data  JSONB NOT NULL DEFAULT '{}',
      updated_at TIMESTAMPTZ DEFAULT NOW()
    )`;

  await sql`
    CREATE TABLE IF NOT EXISTS daily_logs (
      id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      log_date   DATE NOT NULL,
      meal_type  VARCHAR(20) NOT NULL,
      foods      JSONB NOT NULL,
      total_cals NUMERIC(6,1),
      total_pro  NUMERIC(5,1),
      total_carb NUMERIC(5,1),
      total_fat  NUMERIC(5,1),
      created_at TIMESTAMPTZ DEFAULT NOW()
    )`;

  await sql`CREATE INDEX IF NOT EXISTS idx_logs_user ON daily_logs(user_id, log_date DESC)`;

  console.log('✅ All tables created successfully!');
  process.exit(0);
}

setup().catch(err => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});
