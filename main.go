package main

import (
	"log"
	"net/http"
	"os"
	"path/filepath"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
	"github.com/go-chi/cors"

	"dnd-warcraft/db"
	"dnd-warcraft/handlers"
)

func main() {
	database, err := db.Init("characters.db")
	if err != nil {
		log.Fatal("Failed to init database:", err)
	}
	defer database.Close()

	jwtSecret := os.Getenv("JWT_SECRET")
	if jwtSecret == "" {
		jwtSecret = "dnd-warcraft-dev-secret-change-in-production"
	}

	h := handlers.New(database, jwtSecret)

	r := chi.NewRouter()
	r.Use(middleware.Logger)
	r.Use(middleware.Recoverer)
	r.Use(cors.Handler(cors.Options{
		AllowedOrigins:   []string{"http://localhost:5173", "http://localhost:8080"},
		AllowedMethods:   []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowedHeaders:   []string{"Content-Type"},
		AllowCredentials: true,
	}))

	os.MkdirAll("uploads", 0755)

	r.Route("/api", func(r chi.Router) {
		// Auth — public
		r.Post("/auth/signup", h.Signup)
		r.Post("/auth/login", h.Login)
		r.Post("/auth/logout", h.Logout)
		r.With(h.OptionalAuth).Get("/auth/me", h.Me)

		// Characters — auth-aware
		r.With(h.OptionalAuth).Get("/characters", h.ListCharacters)
		r.With(h.OptionalAuth).Post("/characters", h.CreateCharacter)
		r.With(h.OptionalAuth).Get("/characters/{id}", h.GetCharacter)
		r.With(h.OptionalAuth).Delete("/characters/{id}", h.DeleteCharacter)
		r.With(h.RequireAuth).Put("/characters/{id}/equipment", h.UpdateCharacterEquipment)
		r.With(h.RequireAuth).Put("/characters/{id}/levelup", h.LevelUpCharacter)
		r.With(h.RequireAuth).Put("/characters/{id}/dm-edit", h.DMEditCharacter)
		r.With(h.RequireAuth).Put("/characters/{id}/grant-levelup", h.GrantLevelUp)
		r.With(h.RequireAuth).Post("/characters/{id}/long-rest", h.LongRest)
		r.With(h.RequireAuth).Post("/characters/{id}/short-rest", h.ShortRest)
		r.With(h.RequireAuth).Post("/characters/{id}/prepare-spells", h.ConfirmSpellPreparation)
		r.With(h.RequireAuth).Put("/characters/{id}/companion-hp", h.UpdateCompanionHP)
		r.With(h.RequireAuth).Post("/campaigns/{id}/long-rest", h.CampaignLongRest)
		r.With(h.RequireAuth).Post("/campaigns/{id}/short-rest", h.CampaignShortRest)

		// Item library — DM-managed
		r.With(h.OptionalAuth).Get("/item-library", h.ListItemLibrary)
		r.With(h.OptionalAuth).Post("/item-library", h.SaveItemLibrary)
		r.With(h.OptionalAuth).Delete("/item-library/{id}", h.DeleteItemLibrary)

		// Creature library
		r.With(h.OptionalAuth).Get("/creatures", h.ListCreatures)
		r.With(h.OptionalAuth).Post("/creatures", h.SaveCreature)
		r.With(h.OptionalAuth).Delete("/creatures/{id}", h.DeleteCreature)

		// Battles
		r.With(h.OptionalAuth).Post("/campaigns/{id}/battles", h.StartBattle)
		r.With(h.OptionalAuth).Get("/campaigns/{id}/battles/active", h.GetActiveBattle)
		r.With(h.OptionalAuth).Put("/battles/{battleId}", h.UpdateBattle)
		r.With(h.OptionalAuth).Delete("/battles/{battleId}", h.EndBattle)
		r.With(h.OptionalAuth).Put("/battles/{battleId}/hp", h.UpdateBattleHP)

		// Reference data — public
		r.Get("/feats", h.ListFeats)
		r.Get("/spells", h.ListSpells)
		r.Get("/classes", h.ListClasses)
		r.Get("/races", h.ListRaces)
		r.Get("/maneuvers", h.ListManeuvers)

		// Campaigns — auth-aware
		r.With(h.OptionalAuth).Get("/campaigns", h.ListCampaigns)
		r.With(h.OptionalAuth).Post("/campaigns", h.CreateCampaign)
		r.With(h.OptionalAuth).Get("/campaigns/{id}", h.GetCampaign)
		r.With(h.OptionalAuth).Delete("/campaigns/{id}", h.DeleteCampaign)
		r.With(h.OptionalAuth).Post("/campaigns/{id}/image", h.UploadCampaignImage)
		r.With(h.OptionalAuth).Post("/campaigns/{id}/files", h.UploadCampaignFile)
		r.With(h.OptionalAuth).Delete("/campaigns/{id}/files/{fileId}", h.DeleteCampaignFile)
		r.With(h.OptionalAuth).Patch("/campaigns/{id}/files/{fileId}", h.UpdateCampaignFileVisibility)
		r.With(h.OptionalAuth).Put("/campaigns/{id}/restrictions", h.UpdateCampaignRestrictions)
		r.With(h.OptionalAuth).Get("/campaigns/{id}/characters", h.ListCampaignCharacters)
		r.With(h.OptionalAuth).Get("/campaigns/{id}/archive", h.ListArchive)
		r.With(h.OptionalAuth).Post("/campaigns/{id}/archive", h.CreateArchiveEntry)

		// Campaign join flow — require auth
		r.With(h.RequireAuth).Post("/campaigns/{id}/request-join", h.RequestJoin)
		r.With(h.RequireAuth).Post("/campaigns/{id}/approve/{userId}", h.ApproveJoin)
		r.With(h.RequireAuth).Post("/campaigns/{id}/reject/{userId}", h.RejectJoin)

		// SSE — live campaign events
		r.With(h.OptionalAuth).Get("/campaigns/{id}/events", h.StreamCampaignEvents)
	})

	fileServer := http.FileServer(http.Dir("uploads"))
	r.Handle("/uploads/*", http.StripPrefix("/uploads", fileServer))

	distPath := "frontend/dist"
	if _, err := os.Stat(distPath); err == nil {
		r.Get("/*", func(w http.ResponseWriter, r *http.Request) {
			path := filepath.Join(distPath, r.URL.Path)
			if _, err := os.Stat(path); os.IsNotExist(err) {
				http.ServeFile(w, r, filepath.Join(distPath, "index.html"))
				return
			}
			http.FileServer(http.Dir(distPath)).ServeHTTP(w, r)
		})
	}

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	log.Printf("Server listening on http://localhost:%s", port)
	log.Fatal(http.ListenAndServe(":"+port, r))
}
