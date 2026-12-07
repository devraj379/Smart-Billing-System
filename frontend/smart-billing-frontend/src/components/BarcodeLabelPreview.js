import React, { useMemo } from "react";
import {
    encodeCode128B,
    renderBarcodeStickerDataUrl
} from "../utils/barcodeGenerator";

/**
 * Displays a scannable Code 128B barcode sticker preview with Download PNG and Print Sticker actions.
 */
const BarcodeLabelPreview = ({
    code,
    productName = "",
    sku = "",
    price = ""
}) => {
    const encoded = useMemo(() => encodeCode128B(code, 10), [code]);

    if (!code?.trim()) {
        return null;
    }

    if (!encoded) {
        return (
            <div className="barcode-sticker-warning">
                Barcode preview supports standard ASCII characters (letters, digits, symbols).
            </div>
        );
    }

    const handleDownloadPng = () => {
        const dataUrl = renderBarcodeStickerDataUrl({
            code,
            productName,
            sku,
            price
        });
        if (!dataUrl) {
            return;
        }

        const safeFileCode = encoded.text.replace(/[^a-zA-Z0-9_-]/g, "_");
        const link = document.createElement("a");
        link.href = dataUrl;
        link.download = `barcode-${safeFileCode}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handlePrintSticker = () => {
        const dataUrl = renderBarcodeStickerDataUrl({
            code,
            productName,
            sku,
            price
        });
        if (!dataUrl) {
            return;
        }

        const printWindow = window.open("", "_blank", "width=520,height=400");
        if (!printWindow) {
            return;
        }

        printWindow.document.write(`<!DOCTYPE html>
<html>
<head>
<title>Print Barcode Sticker</title>
<style>
  body {
    margin: 0;
    padding: 24px;
    display: flex;
    justify-content: center;
    align-items: center;
    font-family: Arial, sans-serif;
    background: #ffffff;
  }
  img {
    max-width: 340px;
    width: 100%;
    height: auto;
    display: block;
  }
  @media print {
    body { padding: 0; }
  }
</style>
</head>
<body>
  <img id="barcode-sticker-img" src="${dataUrl}" alt="Barcode Label" />
  <script>
    const img = document.getElementById("barcode-sticker-img");
    img.onload = function () {
      window.focus();
      window.print();
    };
  </script>
</body>
</html>`);
        printWindow.document.close();
    };

    return (
        <div className="barcode-sticker-card">
            <div className="barcode-sticker-header">
                <div>
                    <span className="barcode-sticker-badge">Printable Sticker</span>
                    <strong className="barcode-sticker-title">
                        {productName?.trim() || "Product Barcode Label"}
                    </strong>
                </div>
                {price !== "" && !Number.isNaN(Number(price)) && (
                    <span className="barcode-sticker-price">
                        ₹{Number(price).toLocaleString("en-IN")}
                    </span>
                )}
            </div>

            <div className="barcode-svg-wrapper">
                <svg
                    viewBox={`0 0 ${encoded.totalWidth} 64`}
                    preserveAspectRatio="none"
                    className="barcode-svg"
                    role="img"
                    aria-label={`Barcode ${encoded.text}`}
                >
                    <rect
                        x="0"
                        y="0"
                        width={encoded.totalWidth}
                        height="64"
                        fill="#ffffff"
                    />
                    {encoded.bars.map((bar, index) => (
                        <rect
                            key={`${bar.x}-${index}`}
                            x={bar.x}
                            y="4"
                            width={bar.width}
                            height="56"
                            fill="#000000"
                        />
                    ))}
                </svg>
                <div className="barcode-human-text">{encoded.text}</div>
            </div>

            <div className="barcode-sticker-actions">
                <button
                    type="button"
                    className="barcode-action-btn secondary"
                    onClick={handleDownloadPng}
                >
                    ⬇ Download PNG
                </button>
                <button
                    type="button"
                    className="barcode-action-btn primary"
                    onClick={handlePrintSticker}
                >
                    🖨 Print Sticker
                </button>
            </div>
        </div>
    );
};

export default BarcodeLabelPreview;
