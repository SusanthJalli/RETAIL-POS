export {};

declare global {
  interface Window {
    api: {
      login: (username: string, password: string) => Promise<any>;

      getStockMovements: () => Promise<any[]>;

      addCategory: (data: any) => Promise<any>;

      updateSaleStatus: (id: number, status: string) => Promise<any>;

      saveSale: (data: any) => Promise<any>;
      getSales: () => Promise<any[]>;
      getSalesByPhone: (phone: string) => Promise<any[]>;

      getProducts: () => Promise<any[]>;
      saveProducts: (products: any[]) => Promise<any>;

      getCustomers: () => Promise<any>;

      addAuditLog: (data: any) => Promise<any>;
      getAuditLogs: () => Promise<any[]>;

      addStockMovement: (data: any) => Promise<any>;

      createGRN: (data: any) => Promise<any>;
      savePurchase: (data: any) => Promise<any>;
      getPurchases: () => Promise<any[]>;

      printBill: (html: string) => Promise<boolean>;

      resetDB: () => Promise<any>;

      generateBarcode: () => Promise<string>;

      // Masters
      getVendors: () => Promise<any[]>;
      saveVendor: (data: any) => Promise<any>;
      updateVendor: (data: any) => Promise<any>;

      getDepartments: () => Promise<any[]>;
      saveDepartment: (name: string) => Promise<any>;

      getGroups: () => Promise<any[]>;
      saveGroup: (name: string) => Promise<any>;

      getCategories: () => Promise<any[]>;
      saveCategory: (name: string) => Promise<any>;

      getColours: () => Promise<any[]>;
      saveColour: (name: string) => Promise<any>;

      getSizes: () => Promise<any[]>;
      saveSize: (name: string) => Promise<any>;

      getDesigns: () => Promise<any[]>;
      saveDesign: (name: string) => Promise<any>;

      getSettings: () => Promise<any>;
      updateSettings: (key: string, value: string) => Promise<any>;

      saveGRN: (data: any) => Promise<any>;
      getPendingGRNs: () => Promise<any[]>;
      verifyGRN: (data: any) => Promise<any>;

      addStock: (data: any) => Promise<any>;
      getStockProducts: () => Promise<any[]>;
      getProductDetails: (id: any) => Promise<any>;
    };
    openHistory?: (phone: string) => void;

  }
}