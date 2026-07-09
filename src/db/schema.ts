import { relations } from 'drizzle-orm';
import { integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

// Define the 'users' table
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(), // Firebase Auth UID
  email: text('email').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// Define the 'workspaces' table with a foreign key to 'users'
export const workspaces = pgTable('workspaces', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  projectName: text('project_name').notNull(),
  prompt: text('prompt').notNull(),
  htmlCode: text('html_code').notNull(),
  files: text('files').notNull(), // JSON-stringified GeneratedFile[]
  explanation: text('explanation').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// Define the 'chats' table for persistent conversation history
export const chats = pgTable('chats', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  sender: text('sender').notNull(), // 'user' or 'ai'
  text: text('text').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// Define relationships for the 'users' table
export const usersRelations = relations(users, ({ many }) => ({
  workspaces: many(workspaces),
  chats: many(chats),
}));

// Define relationships for the 'workspaces' table
export const workspacesRelations = relations(workspaces, ({ one }) => ({
  user: one(users, {
    fields: [workspaces.userId],
    references: [users.id],
  }),
}));

// Define relationships for the 'chats' table
export const chatsRelations = relations(chats, ({ one }) => ({
  user: one(users, {
    fields: [chats.userId],
    references: [users.id],
  }),
}));
