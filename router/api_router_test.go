package router

import (
	"net/http"
	"testing"

	"github.com/gin-gonic/gin"
)

func hasRoute(routes gin.RoutesInfo, method, path string) bool {
	for _, route := range routes {
		if route.Method == method && route.Path == path {
			return true
		}
	}
	return false
}

func TestSetApiRouterRegistersQuotaDataRoutes(t *testing.T) {
	gin.SetMode(gin.TestMode)

	engine := gin.New()
	SetApiRouter(engine)

	routes := engine.Routes()
	if !hasRoute(routes, http.MethodGet, "/api/data/") {
		t.Fatalf("expected GET /api/data/ to be registered")
	}
	if !hasRoute(routes, http.MethodGet, "/api/data/self/") {
		t.Fatalf("expected GET /api/data/self/ to be registered")
	}
}
