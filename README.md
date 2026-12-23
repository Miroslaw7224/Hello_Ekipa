# Ekipa Hello

Aplikacja do nauki angielskiego dla dzieci 5–6 lat: misje z ekipą zwierzaków z wyspy, bez czytania, przez głos i obrazek.

Plan: [docs/plan.md](docs/plan.md). Pierwszy etap: prototyp świąteczny (Pip i Mumbo), grudzień 2026.

## Uruchomienie

```
npm install
npm run dev        # http://127.0.0.1:3200 (w Chrome mikrofon działa na localhost)
npm run test:run && npm run lint && npx tsc --noEmit
npx playwright test
npm run grafiki    # wycina grafiki z Downloads/Ekipa do public/
```

Tryb szybki do testów: `/?szybko=1`. Ekran testu mikrofonu dla rodzica: przytrzymaj lewy górny róg 3 sekundy.
Treść bajek: `content/missions/bajka-pokoj.json` i `bajka-podworko.json` (stara, długa misja w `archiwum/porzadki-2026-12-22/assets-zrodlowe/_stare/swieta-2026.json`, tylko lokalnie). Podmiana grafiki = podmiana pliku w `public/`.
