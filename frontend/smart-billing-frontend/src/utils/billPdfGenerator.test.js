import { TextDecoder, TextEncoder } from "util";

if (!global.TextEncoder) {
    global.TextEncoder = TextEncoder;
}
if (!global.TextDecoder) {
    global.TextDecoder = TextDecoder;
}

const { createBillPdfDocument } = require("./billPdfGenerator");

describe("billPdfGenerator", () => {
    const sampleBill = {
        billId: 11,
        invoiceNumber: "INV-20261208001",
        billDate: "2026-12-08T11:30:00",
        customerName: "Rahul Kumar",
        customerPhone: "9876543210",
        subtotal: 799,
        gstAmount: 143.82,
        discount: 0,
        totalAmount: 942.82,
        paidAmount: 500,
        dueAmount: 442.82,
        dueDate: "2026-12-15",
        creditNote: "Will pay next week",
        paymentMethod: "UPI",
        paymentStatus: "PARTIAL",
        items: [
            {
                productName: "Formal Shirt",
                quantity: 1,
                price: 799,
                gst: 18,
                total: 942.82
            }
        ]
    };

    test("creates valid PDF bytes containing shop branding, totals, Udhar due, and lowercase qenzio contact", () => {
        const { doc, fileName } = createBillPdfDocument(
            sampleBill,
            {
                shopName: "Royal Garments",
                shopTagline: "Menswear",
                shopPhone: "9822001122",
                shopAddress: "MG Road, Pune",
                shopGstin: "27ABCDE1234F1Z5"
            },
            {
                brandEmail: "support@qenzio.com",
                brandPhone: "+91 9988776655"
            }
        );

        expect(fileName).toBe("INV-20261208001.pdf");

        const buffer = doc.output("arraybuffer");
        const bytes = new Uint8Array(buffer);
        // Verify %PDF header signature
        const signature = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
        expect(signature).toBe("%PDF");

        const pageContent = (doc.internal.pages[1] || []).join("\n");
        expect(pageContent).toContain("Royal Garments");
        expect(pageContent).toContain("9822001122");
        expect(pageContent).toContain("INV-20261208001");
        expect(pageContent).toContain("Formal Shirt");
        expect(pageContent).toContain("Balance Due");
        expect(pageContent).toContain("qenzio");
        expect(pageContent).toContain("support@qenzio.com");
    });
});
