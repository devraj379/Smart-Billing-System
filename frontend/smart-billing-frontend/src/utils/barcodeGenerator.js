// ISO/IEC 15417 Code 128 bar/space width patterns (indices 0..106)
const CODE128_PATTERNS = [
    "212222", "222122", "222221", "121223", "121322", "131222", "122213", "122312", "132212", "221213",
    "221312", "231212", "112232", "122132", "122231", "113222", "123122", "123221", "223211", "221132",
    "221231", "213212", "223112", "312131", "311222", "321122", "321221", "312212", "322112", "322211",
    "212123", "212321", "232121", "111323", "131123", "131321", "112313", "132113", "132311", "211313",
    "231113", "231311", "112133", "112331", "132131", "113123", "113321", "133121", "313121", "211331",
    "231131", "213113", "213311", "213131", "311123", "311321", "331121", "312113", "312311", "332111",
    "314111", "221411", "431111", "111224", "111422", "121124", "121421", "141122", "141221", "112214",
    "112412", "122114", "122411", "142112", "142211", "241211", "221114", "413111", "241112", "134111",
    "111242", "121142", "121241", "114212", "124112", "124211", "411212", "421112", "421211", "212141",
    "214121", "412121", "111143", "111341", "131141", "114113", "114311", "411113", "411311", "113141",
    "114131", "311141", "411131", "211412", "211214", "211232", "2331112"
];

const START_CODE_B = 104;
const STOP_CODE = 106;

/**
 * Compute GS1 Modulo-10 check digit for a 12-digit EAN-13 payload.
 */
export const computeEan13CheckDigit = (first12Digits) => {
    const digits = String(first12Digits).replace(/\D/g, "").slice(0, 12);
    if (digits.length !== 12) {
        return "0";
    }

    let sum = 0;
    for (let i = 0; i < 12; i += 1) {
        const num = Number(digits[i]);
        sum += i % 2 === 0 ? num : num * 3;
    }

    return String((10 - (sum % 10)) % 10);
};

/**
 * Generate a unique 13-digit store-internal EAN-13 barcode (prefix 200).
 */
export const generateUniqueBarcode = (existingBarcodes = new Set()) => {
    for (let attempt = 0; attempt < 50; attempt += 1) {
        const timePart = String(Date.now()).slice(-6);
        const randomPart = String(Math.floor(Math.random() * 1000)).padStart(3, "0");
        const base12 = `200${timePart}${randomPart}`;
        const candidate = `${base12}${computeEan13CheckDigit(base12)}`;

        if (!existingBarcodes.has(candidate)) {
            return candidate;
        }
    }

    const fallbackBase = `200${String(Math.floor(100000000 + Math.random() * 900000000)).slice(0, 9)}`;
    return `${fallbackBase}${computeEan13CheckDigit(fallbackBase)}`;
};

/**
 * Encode printable ASCII text into Code 128B bars.
 * Returns { bars: Array<{ x, width }>, totalWidth, text } or null if unsupported/empty.
 */
export const encodeCode128B = (rawText, quietModules = 10) => {
    const text = String(rawText || "").trim();
    if (!text) {
        return null;
    }

    const values = [START_CODE_B];
    let checksum = START_CODE_B;

    for (let i = 0; i < text.length; i += 1) {
        const charCode = text.charCodeAt(i);
        // Restrict to printable ASCII supported by Code Set B (32..126)
        if (charCode < 32 || charCode > 126) {
            return null;
        }
        const value = charCode - 32;
        values.push(value);
        checksum += (i + 1) * value;
    }

    values.push(checksum % 103);
    values.push(STOP_CODE);

    const bars = [];
    let cursor = quietModules;

    for (const symbolValue of values) {
        const pattern = CODE128_PATTERNS[symbolValue];
        for (let i = 0; i < pattern.length; i += 1) {
            const width = Number(pattern[i]);
            if (i % 2 === 0) {
                bars.push({ x: cursor, width });
            }
            cursor += width;
        }
    }

    return {
        bars,
        totalWidth: cursor + quietModules,
        text
    };
};

/**
 * Draw a printable product barcode sticker PNG onto a canvas and return a data URL.
 */
export const renderBarcodeStickerDataUrl = ({
    code,
    productName = "",
    sku = "",
    price = ""
}) => {
    const encoded = encodeCode128B(code, 10);
    if (!encoded) {
        return "";
    }

    const canvasWidth = 640;
    const canvasHeight = 320;
    const canvas = document.createElement("canvas");
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
        return "";
    }

    // Crisp white sticker background
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 2;
    ctx.strokeRect(8, 8, canvasWidth - 16, canvasHeight - 16);

    // Header: Product Name + Price
    const displayTitle = productName.trim() || "Product Barcode Label";
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 22px Arial, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(displayTitle.slice(0, 28), 28, 48);

    const hasPrice = price !== "" && price !== null && price !== undefined && !Number.isNaN(Number(price));
    if (hasPrice) {
        ctx.fillStyle = "#0369a1";
        ctx.font = "bold 22px Arial, sans-serif";
        ctx.textAlign = "right";
        ctx.fillText(`Rs. ${Number(price).toLocaleString("en-IN")}`, canvasWidth - 28, 48);
    }

    if (sku.trim()) {
        ctx.fillStyle = "#64748b";
        ctx.font = "15px Arial, sans-serif";
        ctx.textAlign = "left";
        ctx.fillText(`SKU: ${sku.trim().slice(0, 32)}`, 28, 74);
    }

    // Barcode bars centered
    const drawableWidth = canvasWidth - 64;
    const moduleWidth = Math.max(2, Math.floor(drawableWidth / encoded.totalWidth));
    const barcodeRenderWidth = encoded.totalWidth * moduleWidth;
    const startX = Math.floor((canvasWidth - barcodeRenderWidth) / 2);
    const barTop = 96;
    const barHeight = 148;

    ctx.fillStyle = "#000000";
    for (const bar of encoded.bars) {
        ctx.fillRect(
            startX + bar.x * moduleWidth,
            barTop,
            bar.width * moduleWidth,
            barHeight
        );
    }

    // Human-readable barcode digits below bars
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 24px 'Courier New', monospace";
    ctx.textAlign = "center";
    ctx.fillText(encoded.text, canvasWidth / 2, barTop + barHeight + 36);

    return canvas.toDataURL("image/png");
};
