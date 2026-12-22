/** Tryb deweloperski istnieje tylko lokalnie (next dev). W buildzie produkcyjnym ta stała to false, więc przycisku DEV nie ma wcale. */
export const DEV_DOSTEPNY = process.env.NODE_ENV !== "production";
/** Ile ostatnich klatek postaci pamięta kukiełka do przewijania pozy w pauzie (ok. 15 s); tylko lokalnie. */
export const HISTORIA_KLATEK = 900;
