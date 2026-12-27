# CLAUDE.md

Projekt: Ekipa Hello (aplikacja do nauki angielskiego dla dzieci 5–6 lat). Karta projektu: `~/projects/Brain_7224/NEXUS/Vault/Projects/ekipa-hello/index.md`. Plan ogólny: `docs/plan.md`; szablon kolejności i wyglądu scen bajki (czytaj przed nową bajką lub zmianą scen): `docs/szablon-kolejnosci-bajki.md`; spec i plan etapu 1: `docs/superpowers/`; animacja postaci (kukiełka 2D): przed każdą zmianą ruchu postaci (także poprawką gestu Pipa) wczytaj skill `animacje-2d` i przeczytaj `docs/animacja-postaci-przepis.md`; stan: `docs/pip-animacja-warstwy.md`, `docs/mumbo-animacja-warstwy.md`. Zanim pokażesz ruch, obejrzyj go w grze i napisz, co sprawdzone, a co nie.

- Stack: Next.js 16 + React 19 + TypeScript, Tailwind 4, Zod 4, Vitest, Playwright. Układ jak w Monolith: `contexts/bc_*` (pięć plików), UI w `src/features/`, UI importuje z kontekstu tylko `schemas`; pilnuje tego `tests/unit/architecture.static.test.ts` (zmiany testu osobnym commitem).
- Komendy: `npm run dev` (port 3200), `npm run test:run`, `npm run lint`, `npx tsc --noEmit`, `npx playwright test`, `npm run grafiki`.
- Moduły kopiowane z English Agent (`~/projects/English-agent`, tylko do odczytu); nie dodawaj zależności między repo.
- Głos dziecka to dane osobowe (RODO): nie zapisuj nagrań, tylko wyniki. Mikrofon służy tylko do pomiaru głośności w pamięci.
- Przetwarzanie mowy przez prawdziwe API OpenAI kosztuje: `scripts/generuj-mp3.ts` uruchamiaj tylko za zgodą użytkownika (najpierw `--sucho`).
- Z plików `.env` nie odczytuj ani nie wypisuj wartości.
- Wdrożenie (Vercel) i test na iPadzie tylko za osobną zgodą użytkownika.
