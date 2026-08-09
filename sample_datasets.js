const SAMPLE_DATASETS = {
  sales: {
    name: "Global Tech Sales & Revenue (2025-2026)",
    description: "Multi-region sales transactions, revenue, profit, and ratings.",
    data: [
      { Date: "2025-01-05", Region: "North America", Category: "Laptops", UnitsSold: 42, UnitPrice: 1200, Revenue: 50400, Profit: 12600, Rep: "Sarah Jenkins", Rating: 4.8 },
      { Date: "2025-01-08", Region: "Europe", Category: "Smartphones", UnitsSold: 85, UnitPrice: 800, Revenue: 68000, Profit: 20400, Rep: "Marco Rossi", Rating: 4.5 },
      { Date: "2025-01-12", Region: "Asia Pacific", Category: "Monitors", UnitsSold: 120, UnitPrice: 350, Revenue: 42000, Profit: 10500, Rep: "Li Wei", Rating: 4.2 },
      { Date: "2025-01-15", Region: "North America", Category: "Accessories", UnitsSold: 210, UnitPrice: 45, Revenue: 9450, Profit: 3780, Rep: "Alex Johnson", Rating: 4.6 },
      { Date: "2025-01-20", Region: "Latin America", Category: "Laptops", UnitsSold: 30, UnitPrice: 1250, Revenue: 37500, Profit: 9375, Rep: "Carlos Silva", Rating: 4.1 },
      { Date: "2025-02-02", Region: "Europe", Category: "Monitors", UnitsSold: 95, UnitPrice: 340, Revenue: 32300, Profit: 8075, Rep: "Elena Gomez", Rating: 4.7 },
      { Date: "2025-02-10", Region: "Asia Pacific", Category: "Smartphones", UnitsSold: 140, UnitPrice: 750, Revenue: 105000, Profit: 31500, Rep: "Akira Tanaka", Rating: 4.9 },
      { Date: "2025-02-18", Region: "North America", Category: "Tablets", UnitsSold: 64, UnitPrice: 500, Revenue: 32000, Profit: 8000, Rep: "Sarah Jenkins", Rating: 4.3 },
      { Date: "2025-02-25", Region: "Europe", Category: "Laptops", UnitsSold: 55, UnitPrice: 1300, Revenue: 71500, Profit: 17875, Rep: "Marco Rossi", Rating: 4.6 },
      { Date: "2025-03-05", Region: "Asia Pacific", Category: "Accessories", UnitsSold: 310, UnitPrice: 40, Revenue: 12400, Profit: 4960, Rep: "Li Wei", Rating: 4.4 },
      { Date: "2025-03-12", Region: "North America", Category: "Smartphones", UnitsSold: 110, UnitPrice: 850, Revenue: 93500, Profit: 28050, Rep: "Alex Johnson", Rating: 4.7 },
      { Date: "2025-03-20", Region: "Latin America", Category: "Monitors", UnitsSold: 45, UnitPrice: 360, Revenue: 16200, Profit: 4050, Rep: "Carlos Silva", Rating: 4.0 },
      { Date: "2025-04-02", Region: "Europe", Category: "Tablets", UnitsSold: 78, UnitPrice: 520, Revenue: 40560, Profit: 10140, Rep: "Elena Gomez", Rating: 4.5 },
      { Date: "2025-04-15", Region: "North America", Category: "Laptops", UnitsSold: 68, UnitPrice: 1200, Revenue: 81600, Profit: 20400, Rep: "Sarah Jenkins", Rating: 4.9 },
      { Date: "2025-04-22", Region: "Asia Pacific", Category: "Smartphones", UnitsSold: 165, UnitPrice: 800, Revenue: 132000, Profit: 39600, Rep: "Akira Tanaka", Rating: 4.8 },
      { Date: "2025-05-01", Region: "Europe", Category: "Accessories", UnitsSold: 280, UnitPrice: 50, Revenue: 14000, Profit: 5600, Rep: "Marco Rossi", Rating: 4.3 },
      { Date: "2025-05-10", Region: "Latin America", Category: "Smartphones", UnitsSold: 90, UnitPrice: 780, Revenue: 70200, Profit: 21060, Rep: "Carlos Silva", Rating: 4.4 },
      { Date: "2025-05-18", Region: "North America", Category: "Monitors", UnitsSold: 135, UnitPrice: 350, Revenue: 47250, Profit: 11812, Rep: "Alex Johnson", Rating: 4.6 },
      { Date: "2025-06-04", Region: "Asia Pacific", Category: "Laptops", UnitsSold: 88, UnitPrice: 1350, Revenue: 118800, Profit: 29700, Rep: "Li Wei", Rating: 4.7 },
      { Date: "2025-06-19", Region: "Europe", Category: "Tablets", UnitsSold: 92, UnitPrice: 510, Revenue: 46920, Profit: 11730, Rep: "Elena Gomez", Rating: 4.5 }
    ]
  },
  ecommerce: {
    name: "E-Commerce Customer & Order Behavioral Data",
    description: "Customer demographics, spending tier, order count, and churn metrics.",
    data: [
      { CustomerID: "CUST-101", Age: 28, Gender: "Female", City: "New York", Tier: "Gold", TotalSpend: 2450.50, OrdersCount: 18, AvgOrderValue: 136.14, DaysSinceLastOrder: 4, ChurnRisk: "Low" },
      { CustomerID: "CUST-102", Age: 42, Gender: "Male", City: "London", Tier: "Platinum", TotalSpend: 5890.00, OrdersCount: 34, AvgOrderValue: 173.23, DaysSinceLastOrder: 2, ChurnRisk: "Low" },
      { CustomerID: "CUST-103", Age: 35, Gender: "Female", City: "Tokyo", Tier: "Silver", TotalSpend: 820.00, OrdersCount: 7, AvgOrderValue: 117.14, DaysSinceLastOrder: 45, ChurnRisk: "High" },
      { CustomerID: "CUST-104", Age: 22, Gender: "Male", City: "Berlin", Tier: "Bronze", TotalSpend: 310.20, OrdersCount: 3, AvgOrderValue: 103.40, DaysSinceLastOrder: 62, ChurnRisk: "High" },
      { CustomerID: "CUST-105", Age: 51, Gender: "Female", City: "Sydney", Tier: "Platinum", TotalSpend: 7420.80, OrdersCount: 42, AvgOrderValue: 176.68, DaysSinceLastOrder: 1, ChurnRisk: "Low" },
      { CustomerID: "CUST-106", Age: 31, Gender: "Male", City: "New York", Tier: "Gold", TotalSpend: 3150.00, OrdersCount: 22, AvgOrderValue: 143.18, DaysSinceLastOrder: 8, ChurnRisk: "Low" },
      { CustomerID: "CUST-107", Age: 26, Gender: "Female", City: "Paris", Tier: "Silver", TotalSpend: 1150.00, OrdersCount: 9, AvgOrderValue: 127.77, DaysSinceLastOrder: 18, ChurnRisk: "Medium" },
      { CustomerID: "CUST-108", Age: 47, Gender: "Male", City: "Toronto", Tier: "Gold", TotalSpend: 4200.00, OrdersCount: 26, AvgOrderValue: 161.53, DaysSinceLastOrder: 12, ChurnRisk: "Low" },
      { CustomerID: "CUST-109", Age: 39, Gender: "Female", City: "London", Tier: "Silver", TotalSpend: 1480.00, OrdersCount: 11, AvgOrderValue: 134.54, DaysSinceLastOrder: 30, ChurnRisk: "Medium" },
      { CustomerID: "CUST-110", Age: 29, Gender: "Male", City: "Tokyo", Tier: "Bronze", TotalSpend: 450.00, OrdersCount: 4, AvgOrderValue: 112.50, DaysSinceLastOrder: 50, ChurnRisk: "High" },
      { CustomerID: "CUST-111", Age: 34, Gender: "Female", City: "Berlin", Tier: "Platinum", TotalSpend: 6210.00, OrdersCount: 38, AvgOrderValue: 163.42, DaysSinceLastOrder: 3, ChurnRisk: "Low" },
      { CustomerID: "CUST-112", Age: 45, Gender: "Male", City: "Sydney", Tier: "Gold", TotalSpend: 3890.00, OrdersCount: 24, AvgOrderValue: 162.08, DaysSinceLastOrder: 7, ChurnRisk: "Low" }
    ]
  },
  cloud: {
    name: "Cloud Infrastructure & Performance Metrics",
    description: "System latency, CPU/memory usage, error rates, and infrastructure cost.",
    data: [
      { Service: "Auth-API", Env: "Production", CPU_Usage: 68.4, Memory_GB: 12.5, Latency_ms: 45, Requests_Per_Sec: 3200, ErrorRate_Percent: 0.02, MonthlyCost_USD: 1450 },
      { Service: "Payment-Gateway", Env: "Production", CPU_Usage: 82.1, Memory_GB: 24.0, Latency_ms: 120, Requests_Per_Sec: 1850, ErrorRate_Percent: 0.01, MonthlyCost_USD: 2800 },
      { Service: "Search-Engine", Env: "Production", CPU_Usage: 75.3, Memory_GB: 48.0, Latency_ms: 32, Requests_Per_Sec: 5400, ErrorRate_Percent: 0.05, MonthlyCost_USD: 3900 },
      { Service: "User-Profile-DB", Env: "Production", CPU_Usage: 54.2, Memory_GB: 32.0, Latency_ms: 18, Requests_Per_Sec: 4100, ErrorRate_Percent: 0.00, MonthlyCost_USD: 2100 },
      { Service: "Analytics-Worker", Env: "Production", CPU_Usage: 91.0, Memory_GB: 16.0, Latency_ms: 240, Requests_Per_Sec: 920, ErrorRate_Percent: 0.15, MonthlyCost_USD: 1100 },
      { Service: "Notification-Service", Env: "Staging", CPU_Usage: 22.5, Memory_GB: 4.0, Latency_ms: 28, Requests_Per_Sec: 450, ErrorRate_Percent: 0.00, MonthlyCost_USD: 350 },
      { Service: "AI-Inference-Engine", Env: "Production", CPU_Usage: 94.8, Memory_GB: 64.0, Latency_ms: 310, Requests_Per_Sec: 1200, ErrorRate_Percent: 0.08, MonthlyCost_USD: 6200 },
      { Service: "CDN-Cache", Env: "Production", CPU_Usage: 35.0, Memory_GB: 8.0, Latency_ms: 8, Requests_Per_Sec: 14200, ErrorRate_Percent: 0.00, MonthlyCost_USD: 950 }
    ]
  }
};
