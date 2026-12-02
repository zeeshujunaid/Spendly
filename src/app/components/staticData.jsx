export const fmt = (n) =>
  "Rs. " +
  Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");

export const user = {
  name: "Junaid",
  email: "junaid@example.com",
  currency: "PKR (Rs.)",
};

export const categories = [
  { name: "Food", icon: "food", color: "#F97316" },
  { name: "Shopping", icon: "shopping", color: "#EC4899" },
  { name: "Transport", icon: "car", color: "#3B82F6" },
  { name: "Bills", icon: "receipt", color: "#8B5CF6" },
  { name: "Health", icon: "heart-pulse", color: "#EF4444" },
  { name: "Education", icon: "school", color: "#14B8A6" },
  { name: "Salary", icon: "cash", color: "#10B981" },
  { name: "Freelance", icon: "laptop", color: "#06B6D4" },
];

export const getCategory = (name) =>
  categories.find((c) => c.name === name) || categories[0];

export const transactions = [
  {
    id: "1",
    title: "Monthly Salary",
    amount: 120000,
    type: "income",
    category: "Salary",
    date: "01 Dec 2026",
    method: "Bank Transfer",
  },
  {
    id: "2",
    title: "Freelance Project",
    amount: 35000,
    type: "income",
    category: "Freelance",
    date: "03 Dec 2026",
    method: "Bank Transfer",
  },
  {
    id: "3",
    title: "Groceries",
    amount: 6500,
    type: "expense",
    category: "Food",
    date: "02 Dec 2026",
    method: "Cash",
  },
  {
    id: "4",
    title: "Electricity Bill",
    amount: 8000,
    type: "expense",
    category: "Bills",
    date: "02 Dec 2026",
    method: "Bank Transfer",
  },
  {
    id: "5",
    title: "Internet Bill",
    amount: 2500,
    type: "expense",
    category: "Bills",
    date: "01 Dec 2026",
    method: "Card",
  },
  {
    id: "6",
    title: "Uber Ride",
    amount: 850,
    type: "expense",
    category: "Transport",
    date: "30 Nov 2026",
    method: "Card",
  },
  {
    id: "7",
    title: "New Shoes",
    amount: 7800,
    type: "expense",
    category: "Shopping",
    date: "29 Nov 2026",
    method: "Card",
  },
  {
    id: "8",
    title: "Pharmacy",
    amount: 1900,
    type: "expense",
    category: "Health",
    date: "28 Nov 2026",
    method: "Cash",
  },
  {
    id: "9",
    title: "Online Course",
    amount: 4500,
    type: "expense",
    category: "Education",
    date: "27 Nov 2026",
    method: "Card",
  },
  {
    id: "10",
    title: "Lunch with friends",
    amount: 2200,
    type: "expense",
    category: "Food",
    date: "26 Nov 2026",
    method: "Cash",
  },
];

export const overallBudget = { limit: 80000, spent: 52000 };

export const categoryBudgets = [
  { category: "Food", limit: 20000, spent: 16000 },
  { category: "Bills", limit: 15000, spent: 10500 },
  { category: "Shopping", limit: 12000, spent: 12500 },
  { category: "Transport", limit: 8000, spent: 3200 },
  { category: "Health", limit: 6000, spent: 1900 },
  { category: "Education", limit: 10000, spent: 4500 },
];

export const goals = [
  {
    id: "g1",
    title: "New Laptop",
    target: 150000,
    saved: 62000,
    date: "30 Jun 2027",
    icon: "laptop",
    color: "#3B82F6",
  },
  {
    id: "g2",
    title: "New Phone",
    target: 80000,
    saved: 54000,
    date: "31 Mar 2027",
    icon: "cellphone",
    color: "#8B5CF6",
  },
  {
    id: "g3",
    title: "Emergency Fund",
    target: 100000,
    saved: 28000,
    date: "31 Dec 2027",
    icon: "shield-check",
    color: "#10B981",
  },
];

export const notifications = [
  {
    id: "n1",
    icon: "alert-circle",
    color: "#EF4444",
    title: "Shopping budget exceeded",
    body: "Aap Shopping budget ka 100% se zyada use kar chuke hain.",
    time: "2h ago",
  },
  {
    id: "n2",
    icon: "alert",
    color: "#F59E0B",
    title: "Food budget 80% reached",
    body: "Rs. 16,000 / Rs. 20,000 spend ho chuke hain.",
    time: "5h ago",
  },
  {
    id: "n3",
    icon: "calendar-clock",
    color: "#3B82F6",
    title: "Internet bill due in 3 days",
    body: "Recurring bill: Rs. 2,500 on 05 Dec.",
    time: "Yesterday",
  },
  {
    id: "n4",
    icon: "flag-checkered",
    color: "#10B981",
    title: "New Phone goal 67% complete",
    body: "Bas Rs. 26,000 aur chahiye!",
    time: "2 days ago",
  },
  {
    id: "n5",
    icon: "chart-box",
    color: "#8B5CF6",
    title: "Your November summary is ready",
    body: "Aapne is mahine Rs. 18,000 save kiye.",
    time: "1 Dec",
  },
];

export const analytics = {
  week: {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    income: [0, 35000, 0, 0, 0, 0, 0],
    expense: [2200, 4500, 1200, 8000, 3100, 7800, 2500],
    topDay: "Thursday (Rs. 8,000)",
  },
  month: {
    labels: ["W1", "W2", "W3", "W4"],
    income: [120000, 35000, 0, 0],
    expense: [18000, 14500, 12000, 7500],
    topDay: "02 Dec (Rs. 14,500)",
  },
  year: {
    labels: ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    income: [130000, 125000, 140000, 120000, 135000, 155000],
    expense: [90000, 85000, 102000, 78000, 96000, 52000],
    topDay: "Sep 2026 (Rs. 102,000)",
  },
};

export const categoryBreakdown = [
  { name: "Food", amount: 16000 },
  { name: "Bills", amount: 10500 },
  { name: "Shopping", amount: 12500 },
  { name: "Transport", amount: 3200 },
  { name: "Health", amount: 1900 },
  { name: "Education", amount: 4500 },
];
