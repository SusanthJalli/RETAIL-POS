import PrintableBill from "./PrintableBill";

export default function BillPreviewModal({ billData, onClose }: any) {
  const handlePrint = async () => {
    const element = document.getElementById("printable-bill");

    if (!element) {
      alert("Bill not found");
      console.error("printable-bill element not found");
      return;
    }

    const html = `
      <html>
        <head>
          <meta charset="UTF-8" />
          <title>Bill</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              padding: 20px;
              color: #000;
              background: #fff;
            }
            #printable-bill {
              max-width: 210mm;
              margin: 0 auto;
            }
            table {
              width: 100%;
              border-collapse: collapse;
            }
            th, td {
              padding: 6px;
              border-bottom: 1px solid #ddd;
              font-size: 12px;
            }
            img {
              max-width: 100%;
            }
          </style>
        </head>
        <body>
          ${element.outerHTML}
        </body>
      </html>
    `;

    try {
      console.log("Sending print HTML");
      console.log("window.api =", window.api);
      await window.api.printBill(html);
    } catch (error) {
      console.error("Print trigger failed:", error);
      alert("Print failed. Check console.");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white p-4 rounded-lg w-[90%] max-w-3xl max-h-[90vh] overflow-auto">
        <div id="printable-bill">
          <PrintableBill billData={billData} />
        </div>

        <div className="flex justify-end gap-2 mt-4">
          <button
            onClick={handlePrint}
            className="px-4 py-2 bg-green-600 text-white rounded"
          >
            Print
          </button>

          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-400 text-white rounded"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}