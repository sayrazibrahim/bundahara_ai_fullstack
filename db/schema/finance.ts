import {
  pgTable,
  text,
  decimal,
  timestamp,
  boolean,
  integer,
  uuid,
  pgEnum,
  primaryKey,
  index
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// Enums for categorical data
export const transactionTypeEnum = pgEnum("transaction_type", ["income", "expense", "transfer"]);
export const transactionStatusEnum = pgEnum("transaction_status", ["pending", "confirmed", "cancelled"]);
export const goalStatusEnum = pgEnum("goal_status", ["active", "completed", "paused"]);

// Users table - extends Clerk user data
export const users = pgTable("users", {
  id: text("id").primaryKey(), // This will be the Clerk user ID
  clerkUserId: text("clerk_user_id").notNull().unique(),
  email: text("email").notNull(),
  name: text("name").notNull(),
  age: integer("age"),
  avatar: text("avatar"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  clerkIdx: index("idx_user_clerk_id").on(table.clerkUserId),
  emailIdx: index("idx_user_email").on(table.email),
}));

// Wallets/Dompet - User's financial accounts
export const wallets = pgTable("wallets", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(), // e.g., "BCA", "Cash", "OVO"
  type: text("type").notNull(), // e.g., "bank", "cash", "ewallet"
  balance: decimal("balance", { precision: 15, scale: 2 }).default("0").notNull(),
  isDefault: boolean("is_default").default(false).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_wallet_user_id").on(table.userId),
}));

// Transaction categories
export const categories = pgTable("categories", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(), // e.g., "Makan Diluar", "Transportasi"
  emoji: text("emoji"), // e.g., "🍔", "🚗"
  color: text("color"), // hex color code
  isDefault: boolean("is_default").default(false).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_category_user_id").on(table.userId),
}));

// Transactions - Core financial records
export const transactions = pgTable("transactions", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  categoryId: uuid("category_id").references(() => categories.id, { onDelete: "set null" }),
  fromWalletId: uuid("from_wallet_id").references(() => wallets.id, { onDelete: "restrict" }),
  toWalletId: uuid("to_wallet_id").references(() => wallets.id, { onDelete: "restrict" }),
  amount: decimal("amount", { precision: 15, scale: 2 }).notNull(),
  description: text("description"),
  notes: text("notes"),
  type: transactionTypeEnum("type").notNull(),
  status: transactionStatusEnum("status").default("confirmed").notNull(),

  // AI processing fields
  originalInput: text("original_input"), // Raw input from user
  processedBy: text("processed_by").default("ai"), // "ai" or "manual"

  // Metadata
  date: timestamp("date").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_transaction_user_id").on(table.userId),
  categoryIdIdx: index("idx_transaction_category_id").on(table.categoryId),
  fromWalletIdIdx: index("idx_transaction_from_wallet_id").on(table.fromWalletId),
  toWalletIdIdx: index("idx_transaction_to_wallet_id").on(table.toWalletId),
  dateIdx: index("idx_transaction_date").on(table.date),
}));

// Budgets - Monthly spending limits
export const budgets = pgTable("budgets", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  categoryId: uuid("category_id").references(() => categories.id, { onDelete: "cascade" }),
  amount: decimal("amount", { precision: 15, scale: 2 }).notNull(),
  period: text("period").notNull().default("monthly"), // "monthly", "weekly", "yearly"
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_budget_user_id").on(table.userId),
  categoryIdIdx: index("idx_budget_category_id").on(table.categoryId),
}));

// Savings Goals
export const savingsGoals = pgTable("savings_goals", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(), // e.g., "Dana Darurat", "Liburan ke Jepang"
  targetAmount: decimal("target_amount", { precision: 15, scale: 2 }).notNull(),
  currentAmount: decimal("current_amount", { precision: 15, scale: 2 }).default("0").notNull(),
  deadline: timestamp("deadline"),
  status: goalStatusEnum("status").default("active").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_savings_goal_user_id").on(table.userId),
}));

// Debt/Loan tracking
export const debts = pgTable("debts", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  personName: text("person_name").notNull(), // Name of person owed/owing
  amount: decimal("amount", { precision: 15, scale: 2 }).notNull(),
  type: text("type").notNull(), // "owed_to_me" or "i_owe"
  description: text("description"),
  dueDate: timestamp("due_date"),
  isSettled: boolean("is_settled").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_debt_user_id").on(table.userId),
  personNameIdx: index("idx_debt_person_name").on(table.personName),
}));

// Telegram accounts linking
export const telegramAccounts = pgTable("telegram_accounts", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id").references(() => users.id, { onDelete: "cascade" }),
  chatId: text("chat_id").notNull().unique(),
  username: text("username"),
  firstName: text("first_name"),
  lastName: text("last_name"),
  isActive: boolean("is_active").default(false).notNull(),
  linkedAt: timestamp("linked_at").defaultNow().notNull(),
  lastActivity: timestamp("last_activity"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_telegram_user_id").on(table.userId),
  chatIdIdx: index("idx_telegram_chat_id").on(table.chatId),
}));

// Telegram linking tokens (temporary tokens for account linking)
export const telegramLinkingTokens = pgTable("telegram_linking_tokens", {
  token: text("token").primaryKey(),
  chatId: text("chat_id").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  tokenIdx: index("idx_telegram_linking_token").on(table.token),
  chatIdIdx: index("idx_telegram_linking_chat_id").on(table.chatId),
  expiresAtIdx: index("idx_telegram_linking_expires_at").on(table.expiresAt),
}));

// Split bill groups
export const splitBills = pgTable("split_bills", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  transactionId: uuid("transaction_id").references(() => transactions.id, { onDelete: "cascade" }),
  totalAmount: decimal("total_amount", { precision: 15, scale: 2 }).notNull(),
  description: text("description").notNull(),
  participantCount: integer("participant_count").notNull(),
  myShare: decimal("my_share", { precision: 15, scale: 2 }).notNull(),
  participants: text("participants").notNull(), // JSON array of participant names
  isSettled: boolean("is_settled").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_split_bill_user_id").on(table.userId),
  transactionIdIdx: index("idx_split_bill_transaction_id").on(table.transactionId),
}));

// Relations definitions
export const usersRelations = relations(users, ({ many }) => ({
  wallets: many(wallets),
  categories: many(categories),
  transactions: many(transactions),
  budgets: many(budgets),
  savingsGoals: many(savingsGoals),
  debts: many(debts),
  telegramAccounts: many(telegramAccounts),
  splitBills: many(splitBills),
}));

export const walletsRelations = relations(wallets, ({ one, many }) => ({
  user: one(users, {
    fields: [wallets.userId],
    references: [users.id],
  }),
  fromTransactions: many(transactions),
  toTransactions: many(transactions),
}));

export const categoriesRelations = relations(categories, ({ one, many }) => ({
  user: one(users, {
    fields: [categories.userId],
    references: [users.id],
  }),
  transactions: many(transactions),
  budgets: many(budgets),
}));

export const transactionsRelations = relations(transactions, ({ one }) => ({
  user: one(users, {
    fields: [transactions.userId],
    references: [users.id],
  }),
  category: one(categories, {
    fields: [transactions.categoryId],
    references: [categories.id],
  }),
  fromWallet: one(wallets, {
    fields: [transactions.fromWalletId],
    references: [wallets.id],
  }),
  toWallet: one(wallets, {
    fields: [transactions.toWalletId],
    references: [wallets.id],
  }),
  splitBill: one(splitBills, {
    fields: [splitBills.transactionId],
    references: [transactions.id],
  }),
}));

export const budgetsRelations = relations(budgets, ({ one }) => ({
  user: one(users, {
    fields: [budgets.userId],
    references: [users.id],
  }),
  category: one(categories, {
    fields: [budgets.categoryId],
    references: [categories.id],
  }),
}));

export const savingsGoalsRelations = relations(savingsGoals, ({ one }) => ({
  user: one(users, {
    fields: [savingsGoals.userId],
    references: [users.id],
  }),
}));

export const debtsRelations = relations(debts, ({ one }) => ({
  user: one(users, {
    fields: [debts.userId],
    references: [users.id],
  }),
}));

export const telegramAccountsRelations = relations(telegramAccounts, ({ one }) => ({
  user: one(users, {
    fields: [telegramAccounts.userId],
    references: [users.id],
  }),
}));

export const splitBillsRelations = relations(splitBills, ({ one }) => ({
  user: one(users, {
    fields: [splitBills.userId],
    references: [users.id],
  }),
  transaction: one(transactions, {
    fields: [splitBills.transactionId],
    references: [transactions.id],
  }),
}));