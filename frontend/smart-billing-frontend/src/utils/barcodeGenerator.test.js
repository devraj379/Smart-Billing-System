import {
    BarcodeFormat,
    BinaryBitmap,
    DecodeHintType,
    HybridBinarizer,
    MultiFormatReader,
    RGBLuminanceSource
} from "@zxing/library";
import {
    computeEan13CheckDigit,
    encodeCode128B,
    generateUniqueBarcode
} from "./barcodeGenerator";

const decodeBarsWithZxing = (encoded) => {
    const scale = 3;
    const width = encoded.totalWidth * scale;
    const height = 40;
    const pixels = new Uint8ClampedArray(width * height);

    // Fill white background (255 luminance)
    pixels.fill(255);

    // Draw black bars (0 luminance)
    for (const bar of encoded.bars) {
        const xStart = bar.x * scale;
        const xEnd = (bar.x + bar.width) * scale;
        for (let y = 4; y < height - 4; y += 1) {
            for (let x = xStart; x < xEnd; x += 1) {
                pixels[y * width + x] = 0;
            }
        }
    }

    const luminance = new RGBLuminanceSource(pixels, width, height);
    const bitmap = new BinaryBitmap(new HybridBinarizer(luminance));
    const reader = new MultiFormatReader();
    const hints = new Map();
    hints.set(DecodeHintType.TRY_HARDER, true);
    hints.set(DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.CODE_128]);
    return reader.decode(bitmap, hints).getText();
};

describe("barcodeGenerator", () => {
    test("generateUniqueBarcode produces valid 13-digit EAN-13 avoiding existing codes", () => {
        const existing = new Set(["2001234567893"]);
        const code = generateUniqueBarcode(existing);

        expect(code).toMatch(/^200\d{10}$/);
        expect(code[12]).toBe(computeEan13CheckDigit(code.slice(0, 12)));
        expect(existing.has(code)).toBe(false);
    });

    test("encodeCode128B output decodes cleanly with ZXing MultiFormatReader", () => {
        const samples = ["890103000001", "2001234567893", "SHIRT-001", "QENZIO-99"];
        for (const sample of samples) {
            const encoded = encodeCode128B(sample, 10);
            expect(encoded).not.toBeNull();
            expect(decodeBarsWithZxing(encoded)).toBe(sample);
        }
    });
});
