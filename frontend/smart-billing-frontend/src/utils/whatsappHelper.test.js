import {
    buildBillWhatsAppText,
    buildBillWhatsAppUrl,
    formatWhatsAppPhone
} from "./whatsappHelper";

describe("whatsappHelper", () => {
    test("formatWhatsAppPhone formats 10-digit Indian numbers and preserves country code", () => {
        expect(formatWhatsAppPhone("9876543210")).toBe("919876543210");
        expect(formatWhatsAppPhone("09876543210")).toBe("919876543210");
        expect(formatWhatsAppPhone("+91 98765-43210")).toBe("919876543210");
        expect(formatWhatsAppPhone("")).toBe("");
    });

    test("buildBillWhatsAppUrl creates targeted wa.me URL with itemized paid bill", () => {
        const bill = {
            invoiceNumber: "INV-20261208001",
            billDate: "2026-12-08T11:00:00",
            customerName: "Rahul Kumar",
            customerPhone: "9876543210",
            subtotal: 799,
            gstAmount: 143.82,
            discount: 0,
            totalAmount: 942.82,
            paidAmount: 942.82,
            dueAmount: 0,
            paymentMethod: "UPI",
            paymentStatus: "PAID",
            items: [{ productName: "Formal Shirt", quantity: 1, total: 942.82 }]
        };

        const text = buildBillWhatsAppText(bill);
        expect(text).toContain("INV-20261208001");
        expect(text).toContain("Formal Shirt x 1");
        expect(text).toContain("*Grand Total: ₹942.82*");
        expect(text).not.toContain("Balance Due (Udhar)");

        const url = buildBillWhatsAppUrl(bill);
        expect(url.startsWith("https://wa.me/919876543210?text=")).toBe(true);
    });

    test("buildBillWhatsAppUrl includes Udhar balance details and falls back without phone", () => {
        const udharBill = {
            invoiceNumber: "INV-20261208002",
            customerName: "Ramesh",
            customerPhone: "",
            subtotal: 500,
            gstAmount: 0,
            discount: 0,
            totalAmount: 500,
            paidAmount: 200,
            dueAmount: 300,
            dueDate: "2026-12-15",
            creditNote: "Pay next week",
            paymentMethod: "CASH",
            paymentStatus: "PARTIAL"
        };

        const text = buildBillWhatsAppText(udharBill);
        expect(text).toContain("*Balance Due (Udhar): ₹300.00*");
        expect(text).toContain("Due Date: 2026-12-15");
        expect(text).toContain("Note: Pay next week");

        const url = buildBillWhatsAppUrl(udharBill);
        expect(url.startsWith("https://wa.me/?text=")).toBe(true);
    });
});
