import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const katalog = fileURLToPath(new URL("../public/przedmioty/", import.meta.url));

const palety = {
  zielona: { kontur: "#254238", kolor: "#69b84c", jasny: "#a7e16e", cien: "#378644" },
  niebieska: { kontur: "#253e5d", kolor: "#53a9dc", jasny: "#9ae4f5", cien: "#2c70ac" },
  czerwona: { kontur: "#632c2b", kolor: "#ed6450", jasny: "#ffa582", cien: "#bc4137" },
};

function konewka({ kontur, kolor, jasny, cien }) {
  const korpus = "M90 105 C113 92 160 91 183 105 L191 160 C196 186 177 201 138 201 C99 201 77 191 80 165 Z";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="832" height="512" viewBox="11 58 244 150">
    <defs>
      <clipPath id="korpus"><path d="${korpus}"/></clipPath>
    </defs>
    <g stroke="${kontur}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M173 116 C207 86 244 97 248 129 C251 154 228 179 188 176 L183 158 C213 164 232 147 231 130 C229 114 207 113 184 133 Z" fill="${cien}"/>
      <path d="M203 108 C221 101 238 108 241 123" fill="none" stroke="${kolor}" stroke-width="4"/>
      <path d="M90 137 C68 126 53 110 39 85 L25 95 C33 125 55 155 85 169 Z" fill="${kolor}"/>
      <path d="M35 104 C45 124 59 141 75 150" fill="none" stroke="${jasny}" stroke-width="4"/>
      <path d="M21 88 L34 71 C39 66 44 66 48 71 L54 79 C56 82 54 86 51 89 L34 104 C30 107 25 106 22 102 Z" fill="${kolor}"/>
      <ellipse cx="28" cy="84" rx="8" ry="17" transform="rotate(39 28 84)" fill="${jasny}"/>
      <path d="M28 79 L29 78 M24 85 L25 84 M26 90 L27 89" fill="none" stroke-width="2.6"/>
      <path d="${korpus}" fill="${kolor}" stroke="none"/>
      <g clip-path="url(#korpus)" stroke="none">
        <path d="M165 102 C174 131 170 168 148 179 C117 194 93 178 77 168 L77 206 H196 V100 Z" fill="${cien}"/>
        <path d="M99 127 C102 119 111 121 110 129 C108 139 103 151 102 161 C101 167 93 167 93 161 C92 150 94 137 99 127 Z" fill="${jasny}"/>
      </g>
      <path d="${korpus}" fill="none"/>
      <ellipse cx="137" cy="105" rx="47" ry="14" fill="${jasny}"/>
      <ellipse cx="137" cy="105" rx="33" ry="7" fill="${cien}" stroke-width="3"/>
    </g>
  </svg>`;
}

await mkdir(katalog, { recursive: true });

for (const [kolor, paleta] of Object.entries(palety)) {
  const plik = `konewka-${kolor}.png`;
  await sharp(Buffer.from(konewka(paleta))).png().toFile(join(katalog, plik));
  console.log(plik);
}
