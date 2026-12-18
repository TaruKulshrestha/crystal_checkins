// Hardcoded directory for the prototype. Everyone shares the demo password.
export const DEMO_PASSWORD = "crystal123";

export const MANAGERS = [
  { id: "m01", name: "Anita Desai", username: "anita", role: "manager", title: "Operations Manager" },
];

export const EMPLOYEES = [
  { id: "e01", name: "Rahul Sharma", username: "rahul", title: "Sales Executive" },
  { id: "e02", name: "Priya Nair", username: "priya", title: "Accounts Associate" },
  { id: "e03", name: "Arjun Mehta", username: "arjun", title: "Logistics Coordinator" },
  { id: "e04", name: "Sneha Iyer", username: "sneha", title: "HR Associate" },
  { id: "e05", name: "Vikram Singh", username: "vikram", title: "Warehouse Lead" },
  { id: "e06", name: "Kavya Reddy", username: "kavya", title: "Customer Support" },
  { id: "e07", name: "Rohan Gupta", username: "rohan", title: "Sales Executive" },
  { id: "e08", name: "Meera Joshi", username: "meera", title: "Procurement Associate" },
  { id: "e09", name: "Aditya Kulkarni", username: "aditya", title: "IT Support" },
  { id: "e10", name: "Pooja Verma", username: "pooja", title: "Marketing Associate" },
  { id: "e11", name: "Karan Malhotra", username: "karan", title: "Logistics Coordinator" },
  { id: "e12", name: "Neha Pillai", username: "neha", title: "Accounts Associate" },
  { id: "e13", name: "Siddharth Rao", username: "siddharth", title: "Quality Analyst" },
  { id: "e14", name: "Ananya Bose", username: "ananya", title: "Customer Support" },
  { id: "e15", name: "Manish Yadav", username: "manish", title: "Warehouse Associate" },
  { id: "e16", name: "Divya Menon", username: "divya", title: "Design Associate" },
  { id: "e17", name: "Harsh Agarwal", username: "harsh", title: "Sales Executive" },
  { id: "e18", name: "Ritu Saxena", username: "ritu", title: "Admin Executive" },
  { id: "e19", name: "Nikhil Chauhan", username: "nikhil", title: "Quality Analyst" },
  { id: "e20", name: "Ishita Kapoor", username: "ishita", title: "Marketing Associate" },
].map((e) => ({ ...e, role: "employee" }));

export const ALL_USERS = [...MANAGERS, ...EMPLOYEES];

export function findByUsername(username) {
  const u = String(username || "").trim().toLowerCase();
  return ALL_USERS.find((x) => x.username === u) || null;
}

export function findById(id) {
  return ALL_USERS.find((x) => x.id === id) || null;
}

export function publicUser(u) {
  if (!u) return null;
  return { id: u.id, name: u.name, role: u.role, title: u.title };
}
