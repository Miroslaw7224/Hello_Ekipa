/** Tryb deweloperski istnieje tylko lokalnie (next dev). W buildzie produkcyjnym ta stała to false, więc przycisku DEV nie ma wcale. */
export const DEV_DOSTEPNY = process.env.NODE_ENV !== "production";
