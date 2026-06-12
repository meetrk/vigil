import {
  pgTable,
  uuid,
  text,
  timestamp,
  real,
  integer,
} from 'drizzle-orm/pg-core'

export const farms = pgTable('farms', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  created_at: timestamp('created_at').defaultNow().notNull(),
})

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  role: text('role').notNull(), // 'leader' | 'worker'
  farm_id: uuid('farm_id')
    .notNull()
    .references(() => farms.id),
  created_at: timestamp('created_at').defaultNow().notNull(),
})

export const greenhouses = pgTable('greenhouses', {
  id: uuid('id').primaryKey().defaultRandom(),
  farm_id: uuid('farm_id')
    .notNull()
    .references(() => farms.id),
  name: text('name').notNull(),
  created_at: timestamp('created_at').defaultNow().notNull(),
})

export const floor_plans = pgTable('floor_plans', {
  id: uuid('id').primaryKey().defaultRandom(),
  greenhouse_id: uuid('greenhouse_id')
    .notNull()
    .references(() => greenhouses.id),
  blob_url: text('blob_url').notNull(),
  created_at: timestamp('created_at').defaultNow().notNull(),
})

export const zones = pgTable('zones', {
  id: uuid('id').primaryKey().defaultRandom(),
  greenhouse_id: uuid('greenhouse_id')
    .notNull()
    .references(() => greenhouses.id),
  floor_plan_id: uuid('floor_plan_id').references(() => floor_plans.id),
  tag_code: text('tag_code').notNull().unique(),
  label: text('label').notNull(),
  x: real('x').notNull(),
  y: real('y').notNull(),
  w: real('w').notNull(),
  h: real('h').notNull(),
  assigned_to: text('assigned_to'), // worker display name; null = unassigned
})

export const detections = pgTable('detections', {
  id: uuid('id').primaryKey().defaultRandom(),
  zone_id: uuid('zone_id')
    .notNull()
    .references(() => zones.id),
  confirmed_by: text('confirmed_by').notNull(), // display name for demo
  species: text('species').notNull(),
  confidence: real('confidence').notNull(),
  severity: text('severity').notNull(), // 'low' | 'medium' | 'high'
  photo_url: text('photo_url'),
  voice_note_url: text('voice_note_url'),
  ts: timestamp('ts').defaultNow().notNull(),
})

export const treatment_tasks = pgTable('treatment_tasks', {
  id: uuid('id').primaryKey().defaultRandom(),
  zone_id: uuid('zone_id')
    .notNull()
    .references(() => zones.id),
  assigned_to: text('assigned_to').notNull(),
  assigned_by: text('assigned_by').notNull(),
  pest: text('pest').notNull(),
  product: text('product').notNull(),
  priority: text('priority').notNull(), // 'urgent' | 'normal'
  status: text('status').notNull().default('pending'), // 'pending' | 'in_progress' | 'completed'
  created_at: timestamp('created_at').defaultNow().notNull(),
})

export const treatment_logs = pgTable('treatment_logs', {
  id: uuid('id').primaryKey().defaultRandom(),
  task_id: uuid('task_id')
    .notNull()
    .references(() => treatment_tasks.id),
  applied_by: text('applied_by').notNull(),
  zone_id: uuid('zone_id')
    .notNull()
    .references(() => zones.id),
  photo_url: text('photo_url'),
  ts: timestamp('ts').defaultNow().notNull(),
  // P3 compliance fields (EU Regulation 2023/564)
  product_name: text('product_name'),
  dose: text('dose'),
  eppo_code: text('eppo_code'),
  bbch_stage: text('bbch_stage'),
})

export const forecast_snapshots = pgTable('forecast_snapshots', {
  id: uuid('id').primaryKey().defaultRandom(),
  zone_id: uuid('zone_id')
    .notNull()
    .references(() => zones.id),
  species: text('species').notNull(),
  threshold_eta: integer('threshold_eta').notNull(),
  computed_at: timestamp('computed_at').defaultNow().notNull(),
})

export const pesticide_inventory = pgTable('pesticide_inventory', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  chemical: text('chemical').notNull(),
  target: text('target').notNull(),
  category: text('category').notNull(), // Fungicide | Insecticide | Acaricide | Biocontrol
  unit: text('unit').notNull().default('L'),
  used: real('used').notNull().default(0),
  limit_amount: real('limit_amount').notNull(),
  price: real('price').notNull().default(0),
  last_applied_at: timestamp('last_applied_at'),
  last_applied_zone_id: uuid('last_applied_zone_id').references(() => zones.id),
  created_at: timestamp('created_at').defaultNow().notNull(),
})
