export default function PrintableBill({ billData }: any) {
  if (!billData) return null;

  const items = Array.isArray(billData.items) ? billData.items : [];
  const discount = billData.discount || { type: null, value: 0 };
  const discountText = discount.value
    ? `${discount.value}${discount.type === "percent" ? "%" : "₹"}`
    : "None";

  const isAdvance = billData.paymentMode === "Advance";
  const dueAmount = Number(billData.dueAmount || 0);

  return (
    <div
      style={{
        width: "280px",
        margin: "0 auto",
        fontFamily: "Arial, sans-serif",
        fontSize: "12px",
        color: "#000",
      }}
    >
      {/* HEADER - Logo LEFT + Name RIGHT */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "10px" }}>
        <img
          src={new URL("/logo.png", import.meta.url).href}
          style={{ width: "60px", marginBottom: "5px" }}
        />
        <div style={{ textAlign: "right" }}>
          <h2 style={{ margin: "5px 0" }}>Gaurishaa Silkks</h2>
          <p style={{ margin: "2px 0" }}>GSTIN: 36ACSPA4026C1Z0</p>
        </div>
      </div>

      {/* ADDRESS */}
      <div style={{ textAlign: "center", marginBottom: "10px" }}>
        <p style={{ margin: "2px 0" }}>Road No 1, Film Nagar, Jubilee Hills</p>
        <p style={{ margin: "2px 0" }}>Beside Dry Fruitz Basket, Hyd - 96</p>
        <p style={{ margin: "2px 0" }}>📞 9177778999</p>
      </div>

      <hr style={{ border: "0.5px dashed #999", margin: "6px 0" }} />

      {/* BILL INFO */}
      <div style={{ margin: "10px 0" }}>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span><b>Invoice:</b> #{billData.id || "New"}</span>
          <span>{new Date(billData.date).toLocaleDateString()}</span>
        </div>
        <div style={{ marginBottom: "5px" }}>
          {new Date(billData.date).toLocaleTimeString()}
        </div>
      </div>

      <hr style={{ border: "0.5px dashed #999", margin: "6px 0" }} />

      {/* CUSTOMER & STAFF */}
      <div style={{ fontSize: "11px", marginBottom: "5px" }}>
        <span><b>Sales Person:</b> {billData.staff || "-"}</span>
      </div>
      <div style={{ marginBottom: "10px" }}>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span><b>Customer</b></span>
          <span>{billData.customerName || "Walk-in"}</span>
        </div>
        {billData.customerPhone && (
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>Phone</span>
            <span>{billData.customerPhone}</span>
          </div>
        )}
      </div>

      <hr style={{ border: "0.5px dashed #999", margin: "6px 0" }} />

      {/* ITEMS TABLE */}
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={{ textAlign: "left", paddingBottom: "5px" }}>Item</th>
            <th style={{ textAlign: "center" }}>Qty</th>
            <th style={{ textAlign: "right" }}>Price</th>
            <th style={{ textAlign: "right" }}>Total</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item: any, i: number) => (
            <tr key={i}>
              <td>{item.name}</td>
              <td style={{ textAlign: "center" }}>{item.qty}</td>
              <td style={{ textAlign: "right" }}>₹{Number(item.mrp).toFixed(2)}</td>
              <td style={{ textAlign: "right" }}>₹{(item.qty * item.mrp).toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <hr style={{ border: "0.5px dashed #999", margin: "6px 0" }} />

      {/* TOTALS */}
      <div style={{ marginTop: "10px" }}>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span>Subtotal</span>
          <span>₹{Number(billData.subtotal).toFixed(2)}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span>GST</span>
          <span>₹{Number(billData.gstAmount).toFixed(2)}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span>Discount</span>
          <span>{discountText}</span>
        </div>

        {/* ADVANCE PAYMENT SECTION */}
        {isAdvance && (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", color: "#006400", fontWeight: "bold" }}>
              <span>Advance Received</span>
              <span>₹{Number(billData.received || 0).toFixed(2)}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", color: "#d32f2f", fontWeight: "bold" }}>
              <span>Due Amount</span>
              <span>₹{dueAmount.toFixed(2)}</span>
            </div>
          </>
        )}

        <hr style={{ border: "0.5px solid #000", margin: "6px 0" }} />

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontWeight: "bold",
            fontSize: "16px",
          }}
        >
          <span>TOTAL</span>
          <span>₹{Number(billData.grandTotal).toFixed(2)}</span>
        </div>
      </div>

      <hr style={{ border: "0.5px dashed #999", margin: "6px 0" }} />

      {/* PAYMENT MODE */}
      <div style={{ textAlign: "center", marginTop: "5px" }}>
        Mode of Payment: {billData.paymentMode?.toUpperCase()}
      </div>

      {/* FOOTER */}
      <div style={{ textAlign: "center", marginTop: "15px" }}>
        <p>Thank you for shopping!</p>
        <p>Visit again ♥</p>
        <p style={{ marginTop: "10px" }}>We value your feedback ❤️</p>
        <p>Scan & share your experience</p>
        <img
          src={new URL("/feedback-qr.png", import.meta.url).href}
          style={{ width: "80px", marginTop: "5px" }}
        />
      </div>
    </div>
  );
}