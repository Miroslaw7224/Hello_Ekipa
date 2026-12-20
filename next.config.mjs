/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Pliki route.dev.ts to adresy tylko lokalne: w buildzie produkcyjnym Next ich nie widzi.
  pageExtensions: process.env.NODE_ENV === "production" ? ["tsx", "ts"] : ["dev.ts", "tsx", "ts"],
  // Misje czytamy z plików przez fs; na Vercelu trzeba je dołączyć do funkcji jawnie.
  outputFileTracingIncludes: { "/api/missions/*": ["./content/missions/**/*.json"] },
  async headers() {
    // Pliki gry się nie zmieniają po wdrożeniu, więc przeglądarka może je trzymać długo.
    // Lokalnie (dev) bez tego: podmienione klipy i nagrania muszą być widoczne od razu po odświeżeniu.
    if (process.env.NODE_ENV !== "production") return [];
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
