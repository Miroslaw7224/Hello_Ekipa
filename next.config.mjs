/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Misje czytamy z plików przez fs; na Vercelu trzeba je dołączyć do funkcji jawnie.
  outputFileTracingIncludes: { "/api/missions/*": ["./content/missions/**/*.json"] },
  async headers() {
    // Pliki gry się nie zmieniają po wdrożeniu, więc przeglądarka może je trzymać długo.
    return [
          {
                "source": "/postacie/:path*",
                "headers": [
                      {
                            "key": "Cache-Control",
                            "value": "public, max-age=31536000, immutable"
                      }
                ]
          },
          {
                "source": "/glosy/:path*",
                "headers": [
                      {
                            "key": "Cache-Control",
                            "value": "public, max-age=31536000, immutable"
                      }
                ]
          },
          {
                "source": "/przedmioty/:path*",
                "headers": [
                      {
                            "key": "Cache-Control",
                            "value": "public, max-age=31536000, immutable"
                      }
                ]
          },
          {
                "source": "/tla/:path*",
                "headers": [
                      {
                            "key": "Cache-Control",
                            "value": "public, max-age=31536000, immutable"
                      }
                ]
          }
    ];
  },
};
export default nextConfig;
