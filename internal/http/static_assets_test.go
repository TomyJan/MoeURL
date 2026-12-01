package http_test

import (
	"compress/gzip"
	"io"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"

	apphttp "github.com/TomyJan/MoeURL/internal/http"
)

func TestStaticHasMetadataAndImmutableAssetCaching(t *testing.T) {
	directory := t.TempDir()
	if err := os.Mkdir(filepath.Join(directory, "assets"), 0o755); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(directory, "index.html"), []byte(`<!doctype html><html lang="zh-CN"><head><meta name="description" content="MoeURL short links" /></head><body>app</body></html>`), 0o600); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(directory, "assets", "app-abc.js"), []byte("console.log('app')"), 0o600); err != nil {
		t.Fatal(err)
	}

	router := apphttp.NewRouter(apphttp.Dependencies{StaticDir: directory})
	index := httptest.NewRecorder()
	router.ServeHTTP(index, httptest.NewRequest(http.MethodGet, "/", nil))
	if index.Code != http.StatusOK || index.Header().Get("Content-Type") == "" {
		t.Fatalf("index response = status %d content-type %q", index.Code, index.Header().Get("Content-Type"))
	}
	if body := index.Body.String(); !containsAll(body, `lang="zh-CN"`, `name="description"`) {
		t.Fatalf("index metadata missing: %s", body)
	}

	asset := httptest.NewRecorder()
	router.ServeHTTP(asset, httptest.NewRequest(http.MethodGet, "/assets/app-abc.js", nil))
	if got := asset.Header().Get("Cache-Control"); got != "public, max-age=31536000, immutable" {
		t.Fatalf("asset Cache-Control = %q", got)
	}
}

func TestStaticBuildAssetCachingDoesNotCoverIcons(t *testing.T) {
	directory := t.TempDir()
	if err := os.Mkdir(filepath.Join(directory, "assets"), 0o755); err != nil {
		t.Fatal(err)
	}
	if err := os.Mkdir(filepath.Join(directory, "icons"), 0o755); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(directory, "assets", "app-abc.js"), []byte("app"), 0o600); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(directory, "icons", "icon.svg"), []byte("icon"), 0o600); err != nil {
		t.Fatal(err)
	}
	router := apphttp.NewRouter(apphttp.Dependencies{StaticDir: directory})
	icon := httptest.NewRecorder()
	router.ServeHTTP(icon, httptest.NewRequest(http.MethodGet, "/icons/icon.svg", nil))
	if got := icon.Header().Get("Cache-Control"); got != "" {
		t.Fatalf("icon Cache-Control = %q, want no immutable asset cache", got)
	}
}

func TestStaticAssetsAreCompressedWhenAccepted(t *testing.T) {
	directory := t.TempDir()
	if err := os.Mkdir(filepath.Join(directory, "assets"), 0o755); err != nil {
		t.Fatal(err)
	}
	content := []byte("const repeated = 'compressible static content';\n")
	if err := os.WriteFile(filepath.Join(directory, "assets", "app-abc.js"), content, 0o600); err != nil {
		t.Fatal(err)
	}
	router := apphttp.NewRouter(apphttp.Dependencies{StaticDir: directory})
	request := httptest.NewRequest(http.MethodGet, "/assets/app-abc.js", nil)
	request.Header.Set("Accept-Encoding", "gzip")
	response := httptest.NewRecorder()
	router.ServeHTTP(response, request)
	if got := response.Header().Get("Content-Encoding"); got != "gzip" {
		t.Fatalf("Content-Encoding = %q, want gzip", got)
	}
	reader, err := gzip.NewReader(response.Body)
	if err != nil {
		t.Fatalf("open gzip response: %v", err)
	}
	defer reader.Close()
	decoded, err := io.ReadAll(reader)
	if err != nil {
		t.Fatalf("read gzip response: %v", err)
	}
	if string(decoded) != string(content) {
		t.Fatalf("decoded response = %q, want %q", decoded, content)
	}
	if got := response.Header().Get("Cache-Control"); got != "public, max-age=31536000, immutable" {
		t.Fatalf("compressed asset Cache-Control = %q", got)
	}
}

func containsAll(value string, needles ...string) bool {
	for _, needle := range needles {
		if !strings.Contains(value, needle) {
			return false
		}
	}
	return true
}
