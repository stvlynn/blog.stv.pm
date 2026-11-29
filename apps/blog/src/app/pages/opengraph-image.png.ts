import sharp from 'sharp';
import { PALE_BLUE_DOT, SIGNATURE_HEART, SIGNATURE_SOLID, SIGNATURE_VIEWBOX } from '@stv/home';
import photo from '@stv/home/pale-blue-dot.jpg?inline';

export async function GET() {
  const width = 1200;
  const height = 630;
  const signatureWidth = 470;
  const signatureHeight = signatureWidth * SIGNATURE_VIEWBOX.height / SIGNATURE_VIEWBOX.width;
  const photoHeight = width * PALE_BLUE_DOT.image.height / PALE_BLUE_DOT.image.width;
  const photoTop = height * 0.62 - photoHeight * PALE_BLUE_DOT.earth.y;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <rect width="${width}" height="${height}" fill="#0b1520"/>
    <image href="${photo}" y="${photoTop}" width="${width}" height="${photoHeight}"/>
    <svg x="104" y="${(height - signatureHeight) / 2}" width="${signatureWidth}" height="${signatureHeight}"
      viewBox="0 0 ${SIGNATURE_VIEWBOX.width} ${SIGNATURE_VIEWBOX.height}">
      <path d="${SIGNATURE_SOLID}" fill="#f5f7fb" fill-rule="evenodd"/>
      <path d="${SIGNATURE_HEART}" fill="#f2a1a1"/>
    </svg>
  </svg>`;

  const image = await sharp(Buffer.from(svg)).png().toBuffer();
  return new Response(new Uint8Array(image), { headers: { 'Content-Type': 'image/png' } });
}
