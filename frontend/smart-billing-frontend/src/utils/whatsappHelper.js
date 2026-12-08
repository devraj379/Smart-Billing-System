const money = (value) =>
    Number(value || 0).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

/**
 * Formats a customer phone number into international WhatsApp format (defaulting 10-digit numbers to India +91).
 */
export const formatWhatsAppPhone = (phone) => {
    const digits = String(phone || "").replace(/\D/g, "");
    if (!digits) {
        return "";
    }
    if (digits.length === 10) {
        return `91${digits}`;
    }
    if (digits.length === 11 && digits.startsWith("0")) {
        return `91${digits.slice(1)}`;
    }
    return digits;
};

/**
 * Builds a clean, itemized WhatsApp bill summary message for a customer.
 */
export const buildBillWhatsAppText = (bill) => {
    if (!bill) {
        return "";
    }

    const lines = [
        "*QENZIO Smart Billing*",
        `Bill No: ${bill.invoiceNumber || "-"}`,
        `Date: ${bill.billDate ? new Date(bill.billDate).toLocaleString("en-IN") : "-"}`,
        `Customer: ${bill.customerName || "Customer"}`
    ];

    if (Array.isArray(bill.items) && bill.items.length > 0) {
        lines.push("", "*Items:*");
        bill.items.forEach((item, index) => {
            lines.push(
                `${index + 1}. ${item.productName} x ${item.quantity} = ₹${money(item.total)}`
            );
        });
    }

    lines.push(
        "",
        `Subtotal: ₹${money(bill.subtotal)}`,
        `GST: ₹${money(bill.gstAmount)}`,
        `Discount: - ₹${money(bill.discount)}`,
        `*Grand Total: ₹${money(bill.totalAmount)}*`,
        "",
        `Payment: ${bill.paymentMethod || "CASH"} | Status: ${bill.paymentStatus || "PAID"}`,
        `Amount Paid: ₹${money(bill.paidAmount ?? bill.totalAmount)}`
    );

    const due = Number(bill.dueAmount || 0);
    if (due > 0) {
        lines.push(`*Balance Due (Udhar): ₹${money(due)}*`);
        if (bill.dueDate) {
            lines.push(`Due Date: ${bill.dueDate}`);
        }
        if (bill.creditNote) {
            lines.push(`Note: ${bill.creditNote}`);
        }
    }

    lines.push("", "Thank you for shopping with us!");
    return lines.join("\n");
};

/**
 * Generates a direct wa.me link pre-filled with the bill text and customer phone (if available).
 */
export const buildBillWhatsAppUrl = (bill) => {
    const whatsappPhone = formatWhatsAppPhone(bill?.customerPhone);
    const encodedText = encodeURIComponent(buildBillWhatsAppText(bill));
    return whatsappPhone.length >= 10
        ? `https://wa.me/${whatsappPhone}?text=${encodedText}`
        : `https://wa.me/?text=${encodedText}`;
};
