CREATE TABLE "players" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nickname" varchar(24) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "runs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"player_id" uuid NOT NULL,
	"seed" varchar(64) NOT NULL,
	"engine_version" varchar(16) NOT NULL,
	"score" integer NOT NULL,
	"status" varchar(16) NOT NULL,
	"total_chips_earned" integer NOT NULL,
	"deck_size" integer NOT NULL,
	"rooms_cleared" integer NOT NULL,
	"relics" integer NOT NULL,
	"log" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "runs" ADD CONSTRAINT "runs_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "players_nickname_unique" ON "players" USING btree ("nickname");--> statement-breakpoint
CREATE INDEX "runs_score_index" ON "runs" USING btree ("score" DESC NULLS LAST);--> statement-breakpoint
CREATE UNIQUE INDEX "runs_player_seed_unique" ON "runs" USING btree ("player_id","seed");