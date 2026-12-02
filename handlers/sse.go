package handlers

import (
	"encoding/json"
	"fmt"
	"net/http"
	"sync"

	"github.com/go-chi/chi/v5"
)

type CampaignEvent struct {
	Type    string      `json:"type"`
	Payload interface{} `json:"payload"`
}

type eventHub struct {
	mu      sync.Mutex
	clients map[string][]chan CampaignEvent
}

var hub = &eventHub{clients: map[string][]chan CampaignEvent{}}

func (h *eventHub) subscribe(campaignID string) chan CampaignEvent {
	ch := make(chan CampaignEvent, 8)
	h.mu.Lock()
	h.clients[campaignID] = append(h.clients[campaignID], ch)
	h.mu.Unlock()
	return ch
}

func (h *eventHub) unsubscribe(campaignID string, ch chan CampaignEvent) {
	h.mu.Lock()
	defer h.mu.Unlock()
	list := h.clients[campaignID]
	for i, c := range list {
		if c == ch {
			h.clients[campaignID] = append(list[:i], list[i+1:]...)
			break
		}
	}
	close(ch)
}

func (h *eventHub) broadcast(campaignID string, event CampaignEvent) {
	h.mu.Lock()
	defer h.mu.Unlock()
	for _, ch := range h.clients[campaignID] {
		select {
		case ch <- event:
		default: // drop if client is slow
		}
	}
}

func (h *Handler) StreamCampaignEvents(w http.ResponseWriter, r *http.Request) {
	campaignID := chi.URLParam(r, "id")

	flusher, ok := w.(http.Flusher)
	if !ok {
		http.Error(w, "SSE not supported", http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "text/event-stream")
	w.Header().Set("Cache-Control", "no-cache")
	w.Header().Set("Connection", "keep-alive")
	w.Header().Set("X-Accel-Buffering", "no")

	ch := hub.subscribe(campaignID)
	defer hub.unsubscribe(campaignID, ch)

	fmt.Fprintf(w, "event: ping\ndata: {}\n\n")
	flusher.Flush()

	for {
		select {
		case event, ok := <-ch:
			if !ok {
				return
			}
			data, _ := json.Marshal(event)
			fmt.Fprintf(w, "event: campaign\ndata: %s\n\n", data)
			flusher.Flush()
		case <-r.Context().Done():
			return
		}
	}
}
