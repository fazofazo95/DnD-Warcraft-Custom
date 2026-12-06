package db

import (
	"database/sql"
	_ "modernc.org/sqlite"
)

func Init(path string) (*sql.DB, error) {
	database, err := sql.Open("sqlite", path)
	if err != nil {
		return nil, err
	}
	if err := createTables(database); err != nil {
		return nil, err
	}
	migrateCharacters(database)
	migrateAll(database)
	if err := SeedFeats(database); err != nil {
		return nil, err
	}
	if err := SeedSpells(database); err != nil {
		return nil, err
	}
	if err := SeedManeuvers(database); err != nil {
		return nil, err
	}
	return database, nil
}

func migrateAll(database *sql.DB) {
	// Campaign migrations
	database.Exec(`ALTER TABLE campaigns ADD COLUMN creator_id TEXT NOT NULL DEFAULT ''`) //nolint

	// Character migrations
	database.Exec(`ALTER TABLE characters ADD COLUMN user_id TEXT NOT NULL DEFAULT ''`)           //nolint
	database.Exec(`ALTER TABLE characters ADD COLUMN level_up_granted INTEGER NOT NULL DEFAULT 0`) //nolint

	// Campaign file migrations
	database.Exec(`ALTER TABLE campaign_files ADD COLUMN is_hidden INTEGER NOT NULL DEFAULT 1`) //nolint
}

func migrateCharacters(database *sql.DB) {
	// Safe migrations — SQLite ignores errors if columns already exist
	cols := []string{
		`ALTER TABLE characters ADD COLUMN last_name TEXT NOT NULL DEFAULT ''`,
		`ALTER TABLE characters ADD COLUMN lineage TEXT NOT NULL DEFAULT ''`,
		`ALTER TABLE characters ADD COLUMN height_cm REAL NOT NULL DEFAULT 0`,
		`ALTER TABLE characters ADD COLUMN weight_kg REAL NOT NULL DEFAULT 0`,
		`ALTER TABLE characters ADD COLUMN hair_color TEXT NOT NULL DEFAULT ''`,
		`ALTER TABLE characters ADD COLUMN eye_color TEXT NOT NULL DEFAULT ''`,
		`ALTER TABLE characters ADD COLUMN skin_color TEXT NOT NULL DEFAULT ''`,
		`ALTER TABLE characters ADD COLUMN age INTEGER NOT NULL DEFAULT 0`,
		`ALTER TABLE characters ADD COLUMN ability_bonus_plus2 TEXT NOT NULL DEFAULT ''`,
		`ALTER TABLE characters ADD COLUMN ability_bonus_plus1 TEXT NOT NULL DEFAULT ''`,
		`ALTER TABLE characters ADD COLUMN background_story TEXT NOT NULL DEFAULT ''`,
		`ALTER TABLE characters ADD COLUMN feat2 TEXT NOT NULL DEFAULT ''`,
		`ALTER TABLE characters ADD COLUMN armor_type TEXT NOT NULL DEFAULT 'robe'`,
		`ALTER TABLE characters ADD COLUMN weapon TEXT NOT NULL DEFAULT ''`,
		`ALTER TABLE characters ADD COLUMN has_shield INTEGER NOT NULL DEFAULT 0`,
		`ALTER TABLE characters ADD COLUMN has_cape INTEGER NOT NULL DEFAULT 0`,
		`ALTER TABLE characters ADD COLUMN has_cowl INTEGER NOT NULL DEFAULT 0`,
		`ALTER TABLE characters ADD COLUMN ac INTEGER NOT NULL DEFAULT 10`,
		`ALTER TABLE characters ADD COLUMN equipment_slots TEXT NOT NULL DEFAULT '{}'`,
		`ALTER TABLE characters ADD COLUMN campaign_id TEXT NOT NULL DEFAULT ''`,
		`ALTER TABLE characters ADD COLUMN class_levels TEXT NOT NULL DEFAULT '{}'`,
		`ALTER TABLE characters ADD COLUMN spells_known TEXT NOT NULL DEFAULT '[]'`,
		`ALTER TABLE characters ADD COLUMN character_features TEXT NOT NULL DEFAULT '{}'`,
		`ALTER TABLE characters ADD COLUMN inventory TEXT NOT NULL DEFAULT '[]'`,
		`ALTER TABLE characters ADD COLUMN gold INTEGER NOT NULL DEFAULT 0`,
	}
	for _, sql := range cols {
		database.Exec(sql) //nolint — duplicate-column errors are expected and harmless
	}
}

func createTables(database *sql.DB) error {
	_, err := database.Exec(`
		CREATE TABLE IF NOT EXISTS feats (
			id          TEXT PRIMARY KEY,
			name        TEXT NOT NULL UNIQUE,
			category    TEXT NOT NULL,
			prerequisite TEXT NOT NULL DEFAULT '',
			asi_options TEXT NOT NULL DEFAULT '[]',
			asi_amount  INTEGER NOT NULL DEFAULT 1,
			source      TEXT NOT NULL,
			description TEXT NOT NULL,
			repeatable  INTEGER NOT NULL DEFAULT 0
		);
		CREATE TABLE IF NOT EXISTS spells (
			id            TEXT PRIMARY KEY,
			name          TEXT NOT NULL UNIQUE,
			level         INTEGER NOT NULL DEFAULT 0,
			school        TEXT NOT NULL,
			casting_time  TEXT NOT NULL,
			range         TEXT NOT NULL,
			components    TEXT NOT NULL DEFAULT '[]',
			material      TEXT NOT NULL DEFAULT '',
			duration      TEXT NOT NULL,
			concentration INTEGER NOT NULL DEFAULT 0,
			ritual        INTEGER NOT NULL DEFAULT 0,
			classes       TEXT NOT NULL DEFAULT '[]',
			source        TEXT NOT NULL,
			description   TEXT NOT NULL
		);
		CREATE TABLE IF NOT EXISTS characters (
			id TEXT PRIMARY KEY,
			name TEXT NOT NULL,
			last_name TEXT NOT NULL DEFAULT '',
			species TEXT NOT NULL,
			lineage TEXT NOT NULL DEFAULT '',
			class TEXT NOT NULL,
			background TEXT NOT NULL,
			level INTEGER NOT NULL DEFAULT 1,
			str_score INTEGER NOT NULL,
			dex_score INTEGER NOT NULL,
			con_score INTEGER NOT NULL,
			int_score INTEGER NOT NULL,
			wis_score INTEGER NOT NULL,
			cha_score INTEGER NOT NULL,
			hp INTEGER NOT NULL,
			proficiency_bonus INTEGER NOT NULL DEFAULT 2,
			skill_proficiencies TEXT NOT NULL,
			saving_throw_proficiencies TEXT NOT NULL,
			feat TEXT NOT NULL,
			feat2 TEXT NOT NULL DEFAULT '',
			equipment TEXT NOT NULL,
			armor_type TEXT NOT NULL DEFAULT 'robe',
			weapon TEXT NOT NULL DEFAULT '',
			has_shield INTEGER NOT NULL DEFAULT 0,
			has_cape INTEGER NOT NULL DEFAULT 0,
			has_cowl INTEGER NOT NULL DEFAULT 0,
			ac INTEGER NOT NULL DEFAULT 10,
			equipment_slots TEXT NOT NULL DEFAULT '{}',
			height_cm REAL NOT NULL DEFAULT 0,
			weight_kg REAL NOT NULL DEFAULT 0,
			hair_color TEXT NOT NULL DEFAULT '',
			eye_color TEXT NOT NULL DEFAULT '',
			skin_color TEXT NOT NULL DEFAULT '',
			age INTEGER NOT NULL DEFAULT 0,
			ability_bonus_plus2 TEXT NOT NULL DEFAULT '',
			ability_bonus_plus1 TEXT NOT NULL DEFAULT '',
			background_story TEXT NOT NULL DEFAULT '',
			created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
			campaign_id TEXT NOT NULL DEFAULT '',
			class_levels TEXT NOT NULL DEFAULT '{}',
			spells_known TEXT NOT NULL DEFAULT '[]',
			character_features TEXT NOT NULL DEFAULT '{}',
			inventory TEXT NOT NULL DEFAULT '[]',
			gold INTEGER NOT NULL DEFAULT 0,
			user_id TEXT NOT NULL DEFAULT ''
		);
		CREATE TABLE IF NOT EXISTS campaigns (
			id TEXT PRIMARY KEY,
			name TEXT NOT NULL,
			starting_level INTEGER NOT NULL DEFAULT 1,
			summary TEXT NOT NULL DEFAULT '',
			image_path TEXT NOT NULL DEFAULT '',
			creator_id TEXT NOT NULL DEFAULT '',
			created_at DATETIME DEFAULT CURRENT_TIMESTAMP
		);
		CREATE TABLE IF NOT EXISTS campaign_files (
			id TEXT PRIMARY KEY,
			campaign_id TEXT NOT NULL,
			filename TEXT NOT NULL,
			file_type TEXT NOT NULL DEFAULT '',
			file_path TEXT NOT NULL DEFAULT '',
			created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
			FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE
		);
		CREATE TABLE IF NOT EXISTS campaign_restrictions (
			id TEXT PRIMARY KEY,
			campaign_id TEXT NOT NULL,
			type TEXT NOT NULL,
			value TEXT NOT NULL,
			FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE
		);
		CREATE TABLE IF NOT EXISTS users (
			id           TEXT PRIMARY KEY,
			username     TEXT NOT NULL UNIQUE,
			password_hash TEXT NOT NULL,
			role         TEXT NOT NULL DEFAULT 'player',
			created_at   DATETIME DEFAULT CURRENT_TIMESTAMP
		);
		CREATE TABLE IF NOT EXISTS campaign_members (
			campaign_id TEXT NOT NULL,
			user_id     TEXT NOT NULL,
			username    TEXT NOT NULL,
			joined_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
			PRIMARY KEY (campaign_id, user_id),
			FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE
		);
		CREATE TABLE IF NOT EXISTS campaign_join_requests (
			id          TEXT PRIMARY KEY,
			campaign_id TEXT NOT NULL,
			user_id     TEXT NOT NULL,
			username    TEXT NOT NULL,
			status      TEXT NOT NULL DEFAULT 'pending',
			created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
			FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE
		)
	`)
	return err
}
