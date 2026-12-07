ALTER TABLE "reports" ADD COLUMN "admin_note" text;--> statement-breakpoint
ALTER TABLE "reports" ALTER COLUMN "report_number" SET DATA TYPE varchar(32) USING "report_number"::varchar(32);--> statement-breakpoint
ALTER TABLE "reports" ALTER COLUMN "user_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "reports" ALTER COLUMN "category_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "reports" ALTER COLUMN "title" SET DATA TYPE varchar(120) USING "title"::varchar(120);--> statement-breakpoint
ALTER TABLE "reports" ALTER COLUMN "description" SET DATA TYPE text USING "description"::text;--> statement-breakpoint
ALTER TABLE "reports" ALTER COLUMN "description" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "reports" ALTER COLUMN "photo_alt" SET DATA TYPE varchar(160) USING "photo_alt"::varchar(160);--> statement-breakpoint
ALTER TABLE "reports" ALTER COLUMN "address" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "reports" ALTER COLUMN "area" SET DATA TYPE varchar(120) USING "area"::varchar(120);--> statement-breakpoint
ALTER TABLE "reports" ALTER COLUMN "status" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "reports" ALTER COLUMN "is_public" SET NOT NULL;