CREATE TYPE "account_type" AS ENUM('checking', 'savings', 'credit');--> statement-breakpoint
CREATE TYPE "transaction_category" AS ENUM('income', 'groceries', 'dining', 'transport', 'utilities', 'shopping', 'entertainment', 'health', 'transfer', 'fees', 'other');--> statement-breakpoint
CREATE TABLE "accounts" (
	"id" serial PRIMARY KEY,
	"name" text NOT NULL,
	"type" "account_type" NOT NULL,
	"mask" text NOT NULL,
	"balance" numeric(12,2) DEFAULT '0' NOT NULL,
	"available" numeric(12,2) DEFAULT '0' NOT NULL,
	"currency" text DEFAULT 'USD' NOT NULL,
	"institution" text DEFAULT 'YourBank' NOT NULL,
	"color" text DEFAULT 'emerald' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "cards" (
	"id" serial PRIMARY KEY,
	"account_id" integer NOT NULL,
	"holder" text NOT NULL,
	"mask" text NOT NULL,
	"brand" text DEFAULT 'visa' NOT NULL,
	"expiry" text NOT NULL,
	"color" text DEFAULT 'slate' NOT NULL,
	"limit" numeric(12,2),
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "payees" (
	"id" serial PRIMARY KEY,
	"name" text NOT NULL,
	"handle" text NOT NULL,
	"bank" text DEFAULT 'YourBank' NOT NULL,
	"last_used" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "transactions" (
	"id" serial PRIMARY KEY,
	"account_id" integer NOT NULL,
	"name" text NOT NULL,
	"merchant" text,
	"category" "transaction_category" DEFAULT 'other'::"transaction_category" NOT NULL,
	"amount" numeric(12,2) NOT NULL,
	"date" timestamp NOT NULL,
	"pending" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "cards" ADD CONSTRAINT "cards_account_id_accounts_id_fkey" FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_account_id_accounts_id_fkey" FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE;