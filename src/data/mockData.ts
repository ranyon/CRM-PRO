export const mockDeals = [
  { client: "Zenith Ltd.", value: 12500, stage: "negotiation", probability: 70 },
  { client: "NovaTech", value: 8900, stage: "proposal", probability: 55 },
  { client: "BlueStone Inc.", value: 15200, stage: "closed_won", probability: 95 },
  { client: "AquaSystems", value: 4600, stage: "qualified", probability: 40 },
];

export const mockEmployees = [
  { name: "Ama Boateng", role: "HR Manager", department: "Human Resources", status: "active", email: "ama.boateng@gmail.com" },
  { name: "Kofi Mensah", role: "Sales Lead", department: "Sales", status: "on_leave", email: "kofi.mensah@gmail.com" },
  { name: "Sarah Nartey", role: "Accountant", department: "Finance", status: "active", email: "sarah.nartey@gmail.com" },
  { name: "Daniel Owusu", role: "Software Engineer", department: "IT", status: "active", email: "daniel.owusu@gmail.com" },
];

export const mockTransactions = [
  { id: 1, type: "income", description: "Client Payment - Zenith Ltd.", amount: 5200, date: "2025-10-05" },
  { id: 2, type: "expense", description: "Office Supplies", amount: -320, date: "2025-10-06" },
  { id: 3, type: "expense", description: "Team Lunch", amount: -150, date: "2025-10-10" },
  { id: 4, type: "income", description: "Consulting Fee - NovaTech", amount: 2400, date: "2025-10-12" },
];

export const mockRevenue = [
  { month: "May", value: 4200 },
  { month: "Jun", value: 4800 },
  { month: "Jul", value: 5300 },
  { month: "Aug", value: 6200 },
  { month: "Sep", value: 7000 },
  { month: "Oct", value: 7900 },
];

export const mockDepartments = [
  { name: "Sales", value: 35, color: "#3b82f6" },
  { name: "Finance", value: 25, color: "#10b981" },
  { name: "HR", value: 20, color: "#f59e0b" },
  { name: "IT", value: 20, color: "#ef4444" },
];

export const mockActivity = [
  { action: "Closed deal with Zenith Ltd.", time: "2 hours ago" },
  { action: "Added new employee Sarah Nartey.", time: "Yesterday" },
  { action: "Updated finance report for Q3.", time: "2 days ago" },
];
