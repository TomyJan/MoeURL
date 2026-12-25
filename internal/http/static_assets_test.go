package http_test

import (
	"compress/gzip"
	"encoding/xml"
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

func TestStaticDiscoveryFilesAreServedAsTheirOwnTextResources(t *testing.T) {
	directory := t.TempDir()
	files := map[string]string{
		"robots.txt":  "User-agent: *\nAllow: /\nSitemap: https://example.test/sitemap.xml\n",
		"sitemap.xml": `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://example.test/</loc></url></urlset>`,
		"llms.txt":    "# MoeURL\n\n> A self-hosted short-link application.\n",
	}
	for name, content := range files {
		if err := os.WriteFile(filepath.Join(directory, name), []byte(content), 0o600); err != nil {
			t.Fatalf("write %s: %v", name, err)
		}
	}

	router := apphttp.NewRouter(apphttp.Dependencies{StaticDir: directory})
	for path, wantType := range map[string]string{
		"/robots.txt":  "text/plain",
		"/sitemap.xml": "application/xml",
		"/llms.txt":    "text/plain",
	} {
		t.Run(path, func(t *testing.T) {
			response := httptest.NewRecorder()
			router.ServeHTTP(response, httptest.NewRequest(http.MethodGet, path, nil))
			if response.Code != http.StatusOK {
				t.Fatalf("status = %d, want 200; body = %q", response.Code, response.Body.String())
			}
			if got := response.Header().Get("Content-Type"); !strings.HasPrefix(got, wantType) {
				t.Fatalf("Content-Type = %q, want %s", got, wantType)
			}
			if got := response.Body.String(); got != files[strings.TrimPrefix(path, "/")] {
				t.Fatalf("body = %q, want the discovery resource bytes", got)
			}
			if path == "/sitemap.xml" {
				var document struct {
					XMLName xml.Name `xml:"urlset"`
					URLs    []struct {
						Location string `xml:"loc"`
					} `xml:"url"`
				}
				if err := xml.Unmarshal(response.Body.Bytes(), &document); err != nil || document.XMLName.Local != "urlset" || len(document.URLs) != 1 {
					t.Fatalf("sitemap is not a one-URL XML sitemap: document=%#v err=%v", document, err)
				}
			}
		})
	}
}

func TestStaticUnknownPathDoesNotBecomeAnAppShell(t *testing.T) {
	directory := t.TempDir()
	if err := os.WriteFile(filepath.Join(directory, "index.html"), []byte("<!doctype html><html><body>app shell</body></html>"), 0o600); err != nil {
		t.Fatalf("write index: %v", err)
	}
	router := apphttp.NewRouter(apphttp.Dependencies{StaticDir: directory})
	response := httptest.NewRecorder()
	router.ServeHTTP(response, httptest.NewRequest(http.MethodGet, "/not-a-real-public-page", nil))
	if response.Code != http.StatusNotFound {
		t.Fatalf("unknown route status = %d, want 404", response.Code)
	}
	if strings.Contains(response.Body.String(), "app shell") {
		t.Fatal("unknown route returned SPA HTML")
	}
}

func TestStaticAppRoutesMarkOnlyHomepageAsIndexable(t *testing.T) {
	directory := t.TempDir()
	if err := os.WriteFile(filepath.Join(directory, "index.html"), []byte("<!doctype html><title>MoeURL</title>"), 0o600); err != nil {
		t.Fatalf("write index: %v", err)
	}
	router := apphttp.NewRouter(apphttp.Dependencies{StaticDir: directory})
	for _, entry := range []struct {
		path string
		want string
	}{
		{path: "/", want: ""},
		{path: "/login", want: "noindex"},
		{path: "/setup", want: "noindex"},
		{path: "/console", want: "noindex"},
		{path: "/go/example", want: "noindex"},
	} {
		response := httptest.NewRecorder()
		router.ServeHTTP(response, httptest.NewRequest(http.MethodGet, entry.path, nil))
		if response.Code != http.StatusOK {
			t.Fatalf("%s status = %d, want 200", entry.path, response.Code)
		}
		if got := response.Header().Get("X-Robots-Tag"); got != entry.want {
			t.Errorf("%s X-Robots-Tag = %q, want %q", entry.path, got, entry.want)
		}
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
