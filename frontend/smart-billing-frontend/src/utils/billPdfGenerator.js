import { jsPDF } from "jspdf";
import { formatWhatsAppPhone } from "./whatsappHelper";

const money = (value) =>
    Number(value || 0).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

const safeImageFormat = (dataUrl) => {
    if (!dataUrl || typeof dataUrl !== "string") return null;
    if (dataUrl.startsWith("data:image/jpeg") || dataUrl.startsWith("data:image/jpg")) {
        return "JPEG";
    }
    if (dataUrl.startsWith("data:image/webp")) {
        return "WEBP";
    }
    return "PNG";
};

/**
 * Generates a formatted A4 PDF invoice/bill document using jsPDF.
 */
export const createBillPdfDocument = (
    bill,
    shopProfile = {},
    brandSettings = {}
) => {
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 14;
    const rightEdge = pageWidth - margin;

    // Top sea-blue header bar
    doc.setFillColor(2, 132, 199);
    doc.rect(0, 0, pageWidth, 6, "F");

    let headerLeftX = margin;
    let headerY = 16;

    // Optional Shop Logo
    if (shopProfile?.shopLogo) {
        const format = safeImageFormat(shopProfile.shopLogo);
        if (format) {
            try {
                doc.addImage(shopProfile.shopLogo, format, margin, 12, 20, 20);
                headerLeftX = margin + 24;
            } catch (_) {
                // Ignore invalid logo image safely
            }
        }
    }

    // Shop Header (Left)
    const shopName = shopProfile?.shopName?.trim() || "SMART BILLING";
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.setTextColor(15, 23, 42);
    doc.text(shopName, headerLeftX, headerY);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(71, 85, 105);

    let leftMetaY = headerY + 5.5;
    if (shopProfile?.shopTagline?.trim()) {
        doc.text(shopProfile.shopTagline.trim(), headerLeftX, leftMetaY);
        leftMetaY += 4.5;
    }
    if (shopProfile?.shopAddress?.trim()) {
        const addressLines = doc.splitTextToSize(shopProfile.shopAddress.trim(), 92);
        doc.text(addressLines, headerLeftX, leftMetaY);
        leftMetaY += addressLines.length * 4.2;
    }
    if (shopProfile?.shopPhone?.trim()) {
        doc.text(`Mobile: ${shopProfile.shopPhone.trim()}`, headerLeftX, leftMetaY);
        leftMetaY += 4.5;
    }
    if (shopProfile?.shopGstin?.trim()) {
        doc.text(`GSTIN: ${shopProfile.shopGstin.trim()}`, headerLeftX, leftMetaY);
        leftMetaY += 4.5;
    }

    // Invoice Metadata (Right)
    doc.setFont("helvetica", "bold");
    doc.setFontSize(15);
    doc.setTextColor(3, 105, 161);
    doc.text("BILL / INVOICE", rightEdge, headerY, { align: "right" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(51, 65, 85);
    doc.text(`No: ${bill?.invoiceNumber || "-"}`, rightEdge, headerY + 6, {
        align: "right"
    });
    doc.text(
        `Date: ${bill?.billDate ? new Date(bill.billDate).toLocaleString("en-IN") : "-"}`,
        rightEdge,
        headerY + 11,
        { align: "right" }
    );

    let y = Math.max(leftMetaY, 38) + 4;
    doc.setDrawColor(186, 230, 253);
    doc.line(margin, y, rightEdge, y);
    y += 7;

    // Customer & Payment Summary Box
    doc.setFillColor(240, 249, 255);
    doc.roundedRect(margin, y, pageWidth - margin * 2, 18, 2, 2, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text(`Customer: ${bill?.customerName || "Walk-in Customer"}`, margin + 4, y + 6.5);

    doc.setFont("helvetica", "normal");
    doc.setTextColor(71, 85, 105);
    doc.text(
        `Phone: ${bill?.customerPhone || "-"}`,
        margin + 4,
        y + 12.5
    );

    doc.setFont("helvetica", "bold");
    doc.setTextColor(15, 23, 42);
    doc.text(
        `Payment: ${bill?.paymentMethod || "CASH"}`,
        rightEdge - 4,
        y + 6.5,
        { align: "right" }
    );
    doc.text(
        `Status: ${bill?.paymentStatus || "PAID"}`,
        rightEdge - 4,
        y + 12.5,
        { align: "right" }
    );

    y += 24;

    // Table Header
    const drawTableHeader = (rowY) => {
        doc.setFillColor(3, 105, 161);
        doc.rect(margin, rowY, pageWidth - margin * 2, 8, "F");
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9);
        doc.setTextColor(255, 255, 255);
        doc.text("#", margin + 3, rowY + 5.5);
        doc.text("Product", margin + 12, rowY + 5.5);
        doc.text("Qty", 112, rowY + 5.5, { align: "right" });
        doc.text("Price", 138, rowY + 5.5, { align: "right" });
        doc.text("GST", 162, rowY + 5.5, { align: "right" });
        doc.text("Total", rightEdge - 3, rowY + 5.5, { align: "right" });
        return rowY + 8;
    };

    y = drawTableHeader(y);

    // Table Rows
    const items = Array.isArray(bill?.items) ? bill.items : [];
    doc.setFontSize(9);

    items.forEach((item, index) => {
        const nameLines = doc.splitTextToSize(String(item.productName || "Item"), 82);
        const rowHeight = Math.max(8, nameLines.length * 4.5 + 3.5);

        if (y + rowHeight > pageHeight - 55) {
            doc.addPage();
            y = drawTableHeader(16);
        }

        if (index % 2 === 1) {
            doc.setFillColor(248, 250, 252);
            doc.rect(margin, y, pageWidth - margin * 2, rowHeight, "F");
        }

        doc.setFont("helvetica", "normal");
        doc.setTextColor(15, 23, 42);
        doc.text(String(index + 1), margin + 3, y + 5.2);
        doc.text(nameLines, margin + 12, y + 5.2);
        doc.text(String(item.quantity || 0), 112, y + 5.2, { align: "right" });
        doc.text(`Rs. ${money(item.price)}`, 138, y + 5.2, { align: "right" });
        doc.text(`${Number(item.gst || 0)}%`, 162, y + 5.2, { align: "right" });

        doc.setFont("helvetica", "bold");
        doc.text(`Rs. ${money(item.total)}`, rightEdge - 3, y + 5.2, {
            align: "right"
        });

        doc.setDrawColor(226, 232, 240);
        doc.line(margin, y + rowHeight, rightEdge, y + rowHeight);
        y += rowHeight;
    });

    if (y > pageHeight - 62) {
        doc.addPage();
        y = 18;
    }

    y += 8;

    // Totals Block (Right Aligned)
    const labelX = 128;
    const drawSummaryRow = (label, value, isBold = false, color = [51, 65, 85]) => {
        doc.setFont("helvetica", isBold ? "bold" : "normal");
        doc.setFontSize(isBold ? 10.5 : 9.5);
        doc.setTextColor(color[0], color[1], color[2]);
        doc.text(label, labelX, y);
        doc.text(value, rightEdge - 3, y, { align: "right" });
        y += isBold ? 6.5 : 5.5;
    };

    drawSummaryRow("Subtotal", `Rs. ${money(bill?.subtotal)}`);
    drawSummaryRow("GST", `Rs. ${money(bill?.gstAmount)}`);
    drawSummaryRow("Discount", `- Rs. ${money(bill?.discount)}`);

    doc.setDrawColor(186, 230, 253);
    doc.line(labelX, y - 1.5, rightEdge, y - 1.5);
    y += 3;

    drawSummaryRow("Grand Total", `Rs. ${money(bill?.totalAmount)}`, true, [3, 105, 161]);
    drawSummaryRow(
        "Amount Paid",
        `Rs. ${money(bill?.paidAmount ?? bill?.totalAmount)}`,
        false,
        [21, 128, 61]
    );

    const due = Number(bill?.dueAmount || 0);
    if (due > 0) {
        drawSummaryRow("Balance Due (Udhar)", `Rs. ${money(due)}`, true, [180, 83, 9]);
        if (bill?.dueDate) {
            drawSummaryRow("Due Date", String(bill.dueDate), false, [120, 53, 15]);
        }
        if (bill?.creditNote) {
            drawSummaryRow("Note", String(bill.creditNote).slice(0, 32), false, [120, 53, 15]);
        }
    }

    // Footer + lowercase qenzio attribution
    const footerY = Math.max(y + 12, pageHeight - 20);
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, footerY - 6, rightEdge, footerY - 6);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text("Thank you for shopping with us!", pageWidth / 2, footerY, {
        align: "center"
    });

    const brandParts = ["qenzio"];
    if (brandSettings?.brandEmail?.trim()) {
        brandParts.push(brandSettings.brandEmail.trim());
    }
    if (brandSettings?.brandPhone?.trim()) {
        brandParts.push(brandSettings.brandPhone.trim());
    }
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(3, 105, 161);
    doc.text(brandParts.join("  •  "), pageWidth / 2, footerY + 5, {
        align: "center"
    });

    const safeNumber = String(bill?.invoiceNumber || "Bill").replace(/[^a-zA-Z0-9_-]/g, "_");
    const fileName = `${safeNumber}.pdf`;

    let blob = null;
    try {
        blob = doc.output("blob");
    } catch (_) {
        blob = null;
    }

    return { doc, fileName, blob };
};

/**
 * Downloads the generated PDF invoice directly.
 */
export const downloadBillPdf = (bill, shopProfile, brandSettings) => {
    const { doc, fileName } = createBillPdfDocument(bill, shopProfile, brandSettings);
    doc.save(fileName);
    return { fileName };
};

/**
 * Sends the bill PDF via native Share Sheet (where file sharing is supported)
 * or downloads the PDF + opens WhatsApp chat ready to attach on desktop browsers.
 */
export const shareOrSendBillPdf = async (bill, shopProfile, brandSettings) => {
    const { doc, fileName, blob } = createBillPdfDocument(
        bill,
        shopProfile,
        brandSettings
    );

    if (
        blob &&
        typeof File !== "undefined" &&
        typeof navigator !== "undefined" &&
        typeof navigator.share === "function" &&
        typeof navigator.canShare === "function"
    ) {
        const pdfFile = new File([blob], fileName, { type: "application/pdf" });
        try {
            if (navigator.canShare({ files: [pdfFile] })) {
                await navigator.share({
                    title: `Bill ${bill?.invoiceNumber || ""}`.trim(),
                    text: `Please find attached bill PDF (${fileName}).`,
                    files: [pdfFile]
                });
                return { mode: "shared", fileName };
            }
        } catch (shareErr) {
            if (shareErr?.name === "AbortError") {
                return { mode: "cancelled", fileName };
            }
            // Fall through to desktop download + WhatsApp chat
        }
    }

    doc.save(fileName);
    const whatsappPhone = formatWhatsAppPhone(bill?.customerPhone);
    const shopTitle = shopProfile?.shopName?.trim() || "QENZIO Smart Billing";
    const due = Number(bill?.dueAmount || 0);
    const captionLines = [
        `*${shopTitle}*`,
        `Hello ${bill?.customerName || "Customer"}, please find attached your bill PDF (*${fileName}*).`,
        `Total: ₹${money(bill?.totalAmount)} | Status: ${bill?.paymentStatus || "PAID"}${due > 0 ? ` | Due: ₹${money(due)}` : ""}`
    ];
    const encodedCaption = encodeURIComponent(captionLines.join("\n"));
    const whatsappUrl =
        whatsappPhone.length >= 10
            ? `https://wa.me/${whatsappPhone}?text=${encodedCaption}`
            : `https://wa.me/?text=${encodedCaption}`;
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    return { mode: "downloaded_whatsapp", fileName };
};
