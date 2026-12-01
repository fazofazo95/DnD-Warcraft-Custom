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

	h := handlers.New(database)

	r := chi.NewRouter()
	r.Use(middleware.Logger)
	r.Use(middleware.Recoverer)
	r.Use(cors.Handler(cors.Options{
		AllowedOrigins: []string{"http://localhost:5173", "http://localhost:8080"},
		AllowedMethods: []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowedHeaders: []string{"Content-Type"},
	}))

	// Ensure uploads directory exists
	os.MkdirAll("uploads", 0755)

	r.Route("/api", func(r chi.Router) {
		r.Get("/characters", h.ListCharacters)
		r.Post("/characters", h.CreateCharacter)
		r.Get("/characters/{id}", h.GetCharacter)
		r.Delete("/characters/{id}", h.DeleteCharacter)
		r.Put("/characters/{id}/equipment", h.UpdateCharacterEquipment)
		r.Put("/characters/{id}/levelup", h.LevelUpCharacter)
		r.Get("/feats", h.ListFeats)
		r.Get("/spells", h.ListSpells)
		r.Get("/classes", h.ListClasses)
		r.Get("/races", h.ListRaces)
		r.Get("/campaigns", h.ListCampaigns)
		r.Post("/campaigns", h.CreateCampaign)
		r.Get("/campaigns/{id}", h.GetCampaign)
		r.Delete("/campaigns/{id}", h.DeleteCampaign)
		r.Post("/campaigns/{id}/image", h.UploadCampaignImage)
		r.Post("/campaigns/{id}/files", h.UploadCampaignFile)
		r.Delete("/campaigns/{id}/files/{fileId}", h.DeleteCampaignFile)
		r.Put("/campaigns/{id}/restrictions", h.UpdateCampaignRestrictions)
		r.Get("/campaigns/{id}/characters", h.ListCampaignCharacters)
	})

	// Serve uploaded files
	fileServer := http.FileServer(http.Dir("uploads"))
	r.Handle("/uploads/*", http.StripPrefix("/uploads", fileServer))

	// Serve built frontend if dist exists (production)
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
