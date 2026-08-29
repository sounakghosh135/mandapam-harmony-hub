import { useSyncExternalStore } from "react";

/* ------------------------------------------------------------------ types */

export type RoomStatus = "available" | "occupied" | "reserved" | "maintenance";
export type PaymentMode = "Cash" | "UPI" | "Card";
export type TableStatus = "vacant" | "serving" | "bill-pending";
export const TABLE_STATUS_LABEL: Record<TableStatus, string> = {
  vacant: "Vacant",
  serving: "Order Serving",
  "bill-pending": "Bill Pending",
};
export type OrderStatus = "new" | "preparing" | "ready" | "served";

export interface Room {
  id: string;
  number: string;
  floor: number;
  type: "Deluxe" | "Executive" | "Suite" | "Standard";
  price: number;
  status: RoomStatus;
  guest?: string | undefined;
}

export interface RoomBooking {
  id: string;
  customer: string;
  phone: string;
  aadhaar: string;
  roomId: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  total: number;
  advance: number;
  mode: PaymentMode;
  discountPct?: number | undefined;
  gst?: boolean | undefined;
  status: "reserved" | "checked-in" | "checked-out" | "cancelled";
}

export interface HallBooking {
  id: string;
  customer: string;
  phone: string;
  aadhaar: string;
  eventType: string;
  date: string;
  guests: number;
  total: number;
  advance: number;
  mode: PaymentMode;
  discountPct?: number | undefined;
  gst?: boolean | undefined;
  status: "reserved" | "completed" | "cancelled";
}


export interface MenuItem {
  id: string;
  name: string;
  category: string;
  price: number;
  enabled: boolean;
  outOfStock: boolean;
}

export interface RestTable {
  id: string;
  number: string;
  seats: number;
  status: TableStatus;
}

export interface OrderLine {
  itemId: string;
  name: string;
  price: number;
  qty: number;
  notes?: string | undefined;
}

/** A single kitchen order ticket. Multiple KOTs belong to one running bill. */
export interface Kot {
  /** 3-digit daily serial, e.g. "001". */
  no: string;
  /** Business date the serial belongs to (YYYY-MM-DD). */
  date: string;
  createdAt: string;
  lines: OrderLine[];
}

export interface Order {
  id: string;
  tableId: string;
  /** Accumulated running bill — every KOT's items merged together. */
  lines: OrderLine[];
  /** Individual kitchen tickets sent for this running bill. */
  kots: Kot[];
  status: OrderStatus;
  createdAt: string;
  discount: number;
  gst: boolean;
  paid: boolean;
  mode?: PaymentMode | undefined;
  /** 3-digit daily bill serial, assigned when the bill is settled. */
  billNo?: string | undefined;
  billDate?: string | undefined;
}


export interface Payment {
  id: string;
  source: "Room" | "Hall" | "Restaurant";
  ref: string;
  customer: string;
  amount: number;
  mode: PaymentMode;
  status: "paid" | "pending" | "advance";
  date: string;
}

export interface Notification {
  id: string;
  kind: "booking" | "payment" | "kitchen" | "bill" | "checkin" | "checkout";
  title: string;
  body: string;
  at: string;
  read: boolean;
}

export interface AuditEntry {
  id: string;
  at: string;
  actor: string;
  action: string;
  detail: string;
}

export interface DayRevenue {
  date: string;
  rooms: number;
  hall: number;
  restaurant: number;
}

export interface Settings {
  business: string;
  address: string;
  phone: string;
  email: string;
  gstin: string;
  gstPercent: number;
  serviceCharge: number;
  defaultDiscount: number;
  hallPrice: number;
  roomPrices: Record<string, number>;
  restaurantOpen: string;
  restaurantClose: string;
}

/** Independent daily serial counters for KOTs and bills. */
export interface Counters {
  kotDate: string;
  kotSeq: number;
  billDate: string;
  billSeq: number;
}

export interface ErpState {
  rooms: Room[];
  roomBookings: RoomBooking[];
  hallBookings: HallBooking[];
  blockedDates: string[];
  menu: MenuItem[];
  tables: RestTable[];
  orders: Order[];
  payments: Payment[];
  notifications: Notification[];
  audit: AuditEntry[];
  history: DayRevenue[];
  settings: Settings;
  counters: Counters;
}


/* ------------------------------------------------------------- date utils */

export const iso = (d: Date) => d.toISOString().slice(0, 10);
/** 3-digit serial formatting: 1 → "001". */
export const pad3 = (n: number) => String(n).padStart(3, "0");

export const today = () => iso(new Date());
export const addDays = (d: string | Date, n: number) => {
  const base = typeof d === "string" ? new Date(d + "T00:00:00") : new Date(d);
  base.setDate(base.getDate() + n);
  return iso(base);
};
export const inr = (n: number) =>
  "₹" + Math.round(n).toLocaleString("en-IN", { maximumFractionDigits: 0 });
export const prettyDate = (d: string) =>
  new Date(d + "T00:00:00").toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const rnd = (seed: number) => {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
};

/* -------------------------------------------------------------- demo seed */

function seed(): ErpState {
  const r = rnd(42);
  const t = today();

  const ROOM_NUMBERS = ["201", "202", "203", "204", "205", "206", "207", "208", "209", "210", "211", "212", "214"];
  const BASE_ROOM_PRICE = 1500;
  const statuses: RoomStatus[] = [
    "occupied",
    "available",
    "reserved",
    "available",
    "occupied",
    "maintenance",
    "available",
    "occupied",
    "available",
    "reserved",
    "available",
    "occupied",
    "available",
  ];
  const guestNames = [
    "Ramesh Iyer",
    "Sneha Kulkarni",
    "Abdul Rahman",
    "Priya Menon",
    "Vikram Sethi",
    "Neha Joshi",
    "Sanjay Patil",
    "Fatima Sheikh",
    "Rahul Deshmukh",
    "Kavita Rao",
  ];

  const rooms: Room[] = ROOM_NUMBERS.map((number, i) => {
    const status = statuses[i]!;
    return {
      id: `R${number}`,
      number,
      floor: 2,
      type: "Standard" as Room["type"],
      price: BASE_ROOM_PRICE,
      status,
      guest:
        status === "occupied" || status === "reserved"
          ? guestNames[i % guestNames.length]
          : undefined,
    };
  });


  const occupied = rooms.filter((x) => x.status === "occupied");
  const reserved = rooms.filter((x) => x.status === "reserved");
  const modes: PaymentMode[] = ["Cash", "UPI", "Card"];

  const roomBookings: RoomBooking[] = [
    ...occupied.map((room, i) => {
      const nights = 1 + Math.floor(r() * 3);
      const total = room.price * nights;
      const advance = Math.round(total * (0.4 + r() * 0.5) / 100) * 100;
      return {
        id: `RB-${1200 + i}`,
        customer: room.guest!,
        phone: `98${Math.floor(10000000 + r() * 89999999)}`,
        aadhaar: `XXXX XXXX ${Math.floor(1000 + r() * 8999)}`,
        roomId: room.id,
        checkIn: addDays(t, -Math.floor(r() * 2)),
        checkOut: addDays(t, nights),
        guests: 1 + Math.floor(r() * 3),
        total,
        advance,
        mode: modes[i % 3]!,
        status: "checked-in" as const,
      };
    }),
    ...reserved.map((room, i) => {
      const nights = 2;
      const total = room.price * nights;
      return {
        id: `RB-${1300 + i}`,
        customer: room.guest!,
        phone: `97${Math.floor(10000000 + r() * 89999999)}`,
        aadhaar: `XXXX XXXX ${Math.floor(1000 + r() * 8999)}`,
        roomId: room.id,
        checkIn: addDays(t, i === 0 ? 0 : 1 + i),
        checkOut: addDays(t, nights + i + 1),
        guests: 2,
        total,
        advance: Math.round(total * 0.3),
        mode: modes[(i + 1) % 3]!,
        status: "reserved" as const,
      };
    }),
    {
      id: "RB-1180",
      customer: "Deepak Shetty",
      phone: "9820011223",
      aadhaar: "XXXX XXXX 7741",
      roomId: rooms[3]!.id,
      checkIn: addDays(t, -3),
      checkOut: t,
      guests: 2,
      total: 5200,
      advance: 5200,
      mode: "UPI",
      status: "checked-out",
    },
    {
      id: "RB-1181",
      customer: "Ayesha Khan",
      phone: "9833445566",
      aadhaar: "XXXX XXXX 2210",
      roomId: rooms[6]!.id,
      checkIn: addDays(t, -5),
      checkOut: t,
      guests: 3,
      total: 7800,
      advance: 6000,
      mode: "Card",
      status: "checked-out",
    },
  ];

  const hallBookings: HallBooking[] = [
    {
      id: "HB-410",
      customer: "Nair Family",
      phone: "9845001122",
      aadhaar: "XXXX XXXX 5512",
      eventType: "Wedding Reception",
      date: addDays(t, 3),
      guests: 350,
      total: 145000,
      advance: 50000,
      mode: "UPI",
      status: "reserved",
    },
    {
      id: "HB-411",
      customer: "Sunrise Textiles Pvt Ltd",
      phone: "9812223344",
      aadhaar: "XXXX XXXX 8890",
      eventType: "Corporate Meet",
      date: addDays(t, 9),
      guests: 120,
      total: 65000,
      advance: 25000,
      mode: "Card",
      status: "reserved",
    },
    {
      id: "HB-409",
      customer: "Bhatia Family",
      phone: "9890011234",
      aadhaar: "XXXX XXXX 3345",
      eventType: "Engagement",
      date: addDays(t, -6),
      guests: 220,
      total: 98000,
      advance: 98000,
      mode: "Cash",
      status: "completed",
    },
    {
      id: "HB-412",
      customer: "Kulkarni Family",
      phone: "9822556677",
      aadhaar: "XXXX XXXX 1122",
      eventType: "Birthday",
      date: t,
      guests: 90,
      total: 42000,
      advance: 20000,
      mode: "Cash",
      status: "reserved",
    },
  ];

  const menu: MenuItem[] = (
    [
      // Beverages
      ["Mineral Water", "Beverages", 23.81],
      ["Fresh Lime Soda", "Beverages", 38.1],
      ["Fresh Lime Water", "Beverages", 28.57],
      ["Cold Drink", "Beverages", 23.81],
      ["Masala Cold Drink", "Beverages", 38.1],
      ["Lassi (Sweet & Salt)", "Beverages", 66.67],
      ["Milk Coffee", "Beverages", 47.62],
      ["Milk Tea", "Beverages", 28.57],
      ["Lemon Tea", "Beverages", 28.57],
      ["Milk (Glass)", "Beverages", 42.86],
      // Salad, Papad, Raita
      ["Green Salad", "Main Course", 57.14],
      ["Onion Salad", "Main Course", 28.57],
      ["Cucumber Salad", "Main Course", 28.57],
      ["Roasted Papad", "Main Course", 19.05],
      ["Fry Papad", "Main Course", 23.81],
      ["Masala Papad", "Main Course", 57.14],
      ["Veg. Raita", "Main Course", 66.67],
      ["Boondi Raita", "Main Course", 66.67],
      ["Pineapple Raita", "Main Course", 95.24],
      // Side items
      ["Aloo Paratha with Curd", "Main Course", 85.71],
      ["Puri Bhaji with Curd", "Main Course", 76.19],
      ["Plain Paratha with Curd", "Main Course", 66.67],
      ["Gobi Paratha with Curd", "Main Course", 85.71],
      ["Paneer Paratha", "Main Course", 104.76],
      ["Chapati Bhaji", "Main Course", 66.67],
      ["Aloo Bhujia", "Main Course", 47.62],
      ["Bhindi Bhujia", "Main Course", 66.67],
      ["Patal Bhujia", "Main Course", 66.67],
      ["Aloo Jira", "Main Course", 66.67],
      ["Chola Bhatura", "Main Course", 66.67],
      ["Idly", "Main Course", 38.1],
      // Starters (veg)
      ["Veg. Pakora", "Starters", 114.29],
      ["Paneer Pakora", "Starters", 133.33],
      ["French Fry", "Starters", 85.71],
      ["Paneer Chilly", "Starters", 180.95],
      ["Veg. Manchurian", "Starters", 171.43],
      ["Paneer Manchurian", "Starters", 171.43],
      ["Mushroom Chilli", "Starters", 161.9],
      ["Crispy Chilly B. Corn", "Starters", 171.43],
      ["Mushroom Salt & Pepper", "Starters", 152.38],
      ["American Salt & Pepper", "Starters", 171.43],
      // Soups
      ["Sweet Corn Soup (Veg)", "Starters", 66.67],
      ["Sweet Corn Soup (Non Veg)", "Starters", 95.24],
      ["Momchow Soup (Veg)", "Starters", 95.24],
      ["Momchow Soup (Non Veg)", "Starters", 114.29],
      ["Hot & Sour Soup (Veg)", "Starters", 95.24],
      ["Hot & Sour Soup (Non Veg)", "Starters", 114.29],
      ["Tomato Soup (Veg)", "Starters", 80.95],
      ["Chicken Soup", "Starters", 95.24],
      ["Veg. Soup", "Starters", 71.43],
      // Basmati rice
      ["Steam Rice", "Rice", 57.14],
      ["Jeera Rice", "Rice", 76.19],
      ["Veg. Polao", "Rice", 114.29],
      ["Peas Polao", "Rice", 104.76],
      ["Kashmiri Polao", "Rice", 161.9],
      // Rice & noodles
      ["Veg. Fried Rice", "Rice", 114.29],
      ["Chicken Fried Rice", "Rice", 142.86],
      ["Mix Fried Rice (Veg.)", "Rice", 152.38],
      ["Veg. Hakka Noodles", "Rice", 123.81],
      ["Egg Hakka Noodles", "Rice", 123.81],
      ["Chicken Hakka Noodles", "Rice", 142.86],
      // Tandoori kabab (veg)
      ["Paneer Tikka", "Starters", 209.52],
      ["Paneer Tikka Masala", "Starters", 257.14],
      ["Paneer Seekh Kabab", "Starters", 257.14],
      ["Paneer Malai Tikka", "Starters", 266.67],
      ["Veg. Seekh Kabab", "Starters", 171.43],
      // Starters (non veg)
      ["Chicken Pakora Bone", "Starters", 171.43],
      ["Chicken Pakora Boneless", "Starters", 180.95],
      ["Chicken 65", "Starters", 190.48],
      ["Chicken Chilly", "Starters", 190.48],
      ["Chicken Salt & Pepper", "Starters", 180.95],
      ["Crispy Chicken", "Starters", 180.95],
      ["Fish Fry", "Starters", 85.71],
      ["Chicken Lollypop", "Starters", 228.57],
      // Tandoori kabab (non veg)
      ["Tandoori Chicken Full", "Starters", 371.43],
      ["Tandoori Chicken Half", "Starters", 200],
      ["Chicken Leg Kabab", "Starters", 219.05],
      ["Chicken Seekh Kabab", "Starters", 238.1],
      ["Chicken Boti Kabab", "Starters", 238.1],
      ["Chicken Malai Tikka", "Starters", 266.67],
      ["Chicken Reshmi Kabab", "Starters", 276.19],
      // Indian curry (veg)
      ["Mix Veg.", "Main Course", 114.29],
      ["Paneer Butter Masala", "Main Course", 180.95],
      ["Kadai Paneer", "Main Course", 200],
      ["Paneer Handi", "Main Course", 190.48],
      ["Veg Kadai", "Main Course", 142.86],
      ["Mushroom Masala", "Main Course", 180.95],
      ["Corn Methi Malai", "Main Course", 209.52],
      ["Baby Corn Mushroom Masala", "Main Course", 190.48],
      ["Paneer Mushroom Masala", "Main Course", 190.48],
      ["Matar Paneer", "Main Course", 133.33],
      ["Malai Kofta", "Main Course", 209.52],
      ["Shahi Paneer", "Main Course", 209.52],
      ["Paneer Do Pyaza", "Main Course", 200],
      ["Paneer Lababdar", "Main Course", 209.52],
      ["Mushroom Do Pyaza", "Main Course", 190.48],
      ["Aloo Gobi Masala", "Main Course", 114.29],
      // Indian curry (non veg)
      ["Chicken Curry", "Main Course", 180.95],
      ["Chicken Masala", "Main Course", 180.95],
      ["Chicken Do Pyaza", "Main Course", 209.52],
      ["Chicken Kassa", "Main Course", 180.95],
      ["Chicken Butter Masala", "Main Course", 276.19],
      ["Chicken Kadai", "Main Course", 228.57],
      ["Chicken Dehati Full", "Main Course", 428.57],
      ["Chicken Dehati Half", "Main Course", 238.1],
      ["Chicken Tikka Butter Masala", "Main Course", 304.76],
      ["Chicken Bharta", "Main Course", 209.52],
      ["Chicken Handi", "Main Course", 228.57],
      ["Chicken Patiala", "Main Course", 333.33],
      ["Murgh Masallam Full", "Main Course", 476.19],
      ["Murgh Masallam Half", "Main Course", 257.14],
      ["Egg Masala", "Main Course", 85.71],
      ["Fish Masala", "Main Course", 133.33],
      ["Fish Do Pyaza", "Main Course", 142.86],
      ["Fish Curry", "Main Course", 114.29],
      // Dal
      ["Yellow Dal Fry", "Main Course", 85.71],
      ["Butter Yellow Dal", "Main Course", 95.24],
      ["Dal Tadka", "Main Course", 95.24],
      ["Dal Makhani", "Main Course", 123.81],
      // Indian bread
      ["Tandoori Roti", "Breads", 14.29],
      ["Tandoori Roti (Butter)", "Breads", 19.05],
      ["Butter Naan", "Breads", 42.86],
      ["Masala Kulcha/Naan", "Breads", 52.38],
      ["Masala Naan", "Breads", 57.14],
      ["Paneer Kulcha", "Breads", 61.9],
      ["Lachcha Paratha", "Breads", 57.14],
      ["Lachchha Naan", "Breads", 61.9],
      // Biriyani
      ["Veg. Dum Biriyani", "Rice", 142.86],
      ["Egg Dum Biriyani", "Rice", 161.9],
      ["Chicken Dum Biriyani", "Rice", 180.95],
      ["Extra Egg", "Rice", 19.05],
      ["Extra Aloo", "Rice", 9.52],
      // Thali
      ["Veg. Thali", "Thali", 104.76],
      ["Chicken Thali", "Thali", 142.86],
      ["Fish Thali", "Thali", 123.81],
      ["Egg Thali", "Thali", 104.76],
      // Combo items
      ["Veg. Combo - Chinese", "Main Course", 285.71],
      ["Chicken Combo", "Main Course", 361.9],
      // Additional menu
      ["Brocolee Corn Kabab (6PC)", "Starters", 132.38],
      ["Corn Kabab (6PC)", "Starters", 122.86],
      ["Paneer Finger (8PC)", "Starters", 141.9],
      ["Manchurian Ball (8PC)", "Starters", 103.81],
      ["Nuggets (Chicken) (6PC)", "Starters", 151.43],
      ["Sole Fish Finger (6PC)", "Starters", 189.52],
      ["Crispy Fried Chicken", "Starters", 180],
      ["Chicken Wing's (Crispy Food) (6PC)", "Starters", 199.05],
      ["Cheese Cigar Roll (6PC)", "Starters", 190.48],
      ["Veg. Spring Roll", "Starters", 141.9],
      ["Veg. Kurkure Momo's (8PC)", "Starters", 113.33],
      ["French Fry (1PC)", "Starters", 95.24],
      ["Crispy Fried Chicken Strips", "Starters", 180],
      ["Chicken Finger", "Starters", 151.43],
      ["Chilly Garlic Potato Shots (1PC)", "Starters", 132.38],
      ["Hara Bhara Kabab (8PC)", "Starters", 132.38],
      ["Chicken Popcorn (1PC)", "Starters", 151.43],
      ["Doori Paratha (Wheat) (2PC)", "Starters", 76.19],
      ["Veg. Momos (8PC)", "Starters", 95.24],
      ["Veg. Finger (8PC)", "Starters", 103.81],
      ["Extra Maynese", "Starters", 19.05],
      ["Chicken Momos (8PC)", "Starters", 114.29],
    ] as [string, string, number][]
  ).map(([name, category, price], i) => ({
    id: `M-${100 + i}`,
    name,
    category,
    price,
    enabled: true,
    outOfStock: false,
  }));

  const tableStatuses: TableStatus[] = [
    "serving",
    "vacant",
    "serving",
    "vacant",
    "serving",
    "bill-pending",
    "vacant",
    "serving",
    "vacant",
    "vacant",
    "serving",
    "vacant",
  ];

  const tables: RestTable[] = tableStatuses.map((status, i) => ({
    id: `T-${i + 1}`,
    number: String(i + 1),
    seats: i % 3 === 0 ? 6 : 4,
    status,
  }));

  const minsAgo = (m: number) => new Date(Date.now() - m * 60000).toISOString();

  const mkLines = (names: string[], qty: number[]): OrderLine[] =>
    names.map((n, k) => {
      const m = menu.find((x) => x.name === n)!;
      return { itemId: m.id, name: m.name, price: m.price, qty: qty[k]! };
    });

  const baseOrders: Omit<Order, "kots">[] = [
    {
      id: "OR-5021",
      tableId: "T-1",
      lines: mkLines(["Paneer Butter Masala", "Butter Naan", "Veg. Dum Biriyani"], [1, 4, 1]),
      status: "served",
      createdAt: minsAgo(54),
      discount: 0,
      gst: true,
      paid: false,
    },
    {
      id: "OR-5022",
      tableId: "T-3",
      lines: mkLines(["Paneer Tikka", "Tandoori Roti", "Dal Tadka"], [1, 3, 1]),
      status: "preparing",
      createdAt: minsAgo(14),
      discount: 0,
      gst: true,
      paid: false,
    },
    {
      id: "OR-5023",
      tableId: "T-5",
      lines: mkLines(["Chicken Dum Biriyani", "Milk Tea"], [2, 2]),
      status: "ready",
      createdAt: minsAgo(26),
      discount: 5,
      gst: true,
      paid: false,
    },
    {
      id: "OR-5024",
      tableId: "T-6",
      lines: mkLines(["Chicken Thali", "Masala Papad"], [2, 2]),
      status: "served",
      createdAt: minsAgo(72),
      discount: 0,
      gst: true,
      paid: false,
    },
    {
      id: "OR-5025",
      tableId: "T-11",
      lines: mkLines(["Paneer Chilly", "Milk Coffee"], [1, 2]),
      status: "new",
      createdAt: minsAgo(4),
      discount: 0,
      gst: true,
      paid: false,
    },
    {
      id: "OR-5019",
      tableId: "T-2",
      lines: mkLines(["Veg. Thali", "Fresh Lime Soda"], [3, 3]),
      status: "served",
      createdAt: minsAgo(180),
      discount: 0,
      gst: true,
      paid: true,
      mode: "UPI",
    },
    {
      id: "OR-5018",
      tableId: "T-8",
      lines: mkLines(["Masala Papad", "Paneer Butter Masala", "Butter Naan"], [2, 1, 4]),
      status: "served",
      createdAt: minsAgo(240),
      discount: 10,
      gst: true,
      paid: true,
      mode: "Cash",
    },
  ];

  // Each demo order starts life as one KOT holding all of its items.
  const orders: Order[] = baseOrders.map((o, i) => ({
    ...o,
    kots: [
      {
        no: pad3(i + 1),
        date: iso(new Date(o.createdAt)),
        createdAt: o.createdAt,
        lines: o.lines.map((l) => ({ ...l })),
      },
    ],
    ...(o.paid ? { billNo: pad3(i + 1), billDate: iso(new Date(o.createdAt)) } : {}),
  }));



  const payments: Payment[] = [
    ...roomBookings.slice(0, 8).map((b, i) => ({
      id: `P-${900 + i}`,
      source: "Room" as const,
      ref: b.id,
      customer: b.customer,
      amount: b.advance,
      mode: b.mode,
      status: (b.advance >= b.total ? "paid" : "advance") as Payment["status"],
      date: b.checkIn,
    })),
    ...hallBookings.map((b, i) => ({
      id: `P-${950 + i}`,
      source: "Hall" as const,
      ref: b.id,
      customer: b.customer,
      amount: b.advance,
      mode: b.mode,
      status: (b.advance >= b.total ? "paid" : "advance") as Payment["status"],
      date: b.date,
    })),
    ...orders
      .filter((o) => o.paid)
      .map((o, i) => ({
        id: `P-${980 + i}`,
        source: "Restaurant" as const,
        ref: o.id,
        customer: `Table ${o.tableId.replace("T-", "")}`,
        amount: o.lines.reduce((s, l) => s + l.price * l.qty, 0) * 1.05,
        mode: o.mode ?? ("Cash" as PaymentMode),
        status: "paid" as const,
        date: today(),
      })),
  ];

  const notifications: Notification[] = [
    {
      id: "N-1",
      kind: "booking",
      title: "New hall booking",
      body: "Kulkarni Family • Birthday • today • 90 guests",
      at: minsAgo(12),
      read: false,
    },
    {
      id: "N-2",
      kind: "kitchen",
      title: "Order ready",
      body: "OR-5023 for Table 5 is ready to serve",
      at: minsAgo(6),
      read: false,
    },
    {
      id: "N-3",
      kind: "payment",
      title: "Payment received",
      body: "₹50,000 advance from Nair Family via UPI",
      at: minsAgo(95),
      read: false,
    },
    {
      id: "N-4",
      kind: "bill",
      title: "Bill pending",
      body: "Table 6 • OR-5024 awaiting settlement",
      at: minsAgo(40),
      read: true,
    },
    {
      id: "N-5",
      kind: "checkin",
      title: "Upcoming check-in",
      body: "Room 105 • Vikram Sethi • today 2:00 PM",
      at: minsAgo(150),
      read: true,
    },
    {
      id: "N-6",
      kind: "checkout",
      title: "Upcoming check-out",
      body: "Room 204 • Ayesha Khan • today 11:00 AM",
      at: minsAgo(200),
      read: true,
    },
  ];

  const audit: AuditEntry[] = [
    ["Booking added", "RB-1300 created for Vikram Sethi", 8],
    ["Payment updated", "₹50,000 advance recorded for HB-410", 95],
    ["Room status changed", "Room 106 set to Maintenance", 130],
    ["Menu updated", "Chicken 65 disabled (supply issue)", 210],
    ["Invoice generated", "Invoice for RB-1181 downloaded", 260],
    ["Hall blocked", `Hall blocked on ${prettyDate(addDays(t, 15))}`, 320],
    ["Booking cancelled", "RB-1176 cancelled by guest", 420],
  ].map(([action, detail, mins], i) => ({
    id: `A-${i + 1}`,
    at: new Date(Date.now() - (mins as number) * 60000).toISOString(),
    actor: "Admin",
    action: action as string,
    detail: detail as string,
  }));

  const history: DayRevenue[] = Array.from({ length: 60 }, (_, k) => {
    const date = addDays(t, -(59 - k));
    const weekend = [0, 6].includes(new Date(date + "T00:00:00").getDay());
    const f = weekend ? 1.35 : 1;
    return {
      date,
      rooms: Math.round((22000 + r() * 26000) * f),
      hall: r() > 0.72 ? Math.round((40000 + r() * 70000) * f) : 0,
      restaurant: Math.round((14000 + r() * 16000) * f),
    };
  });

  return {
    rooms,
    roomBookings,
    hallBookings,
    blockedDates: [addDays(t, 15), addDays(t, 16), addDays(t, 22)],
    menu,
    tables,
    orders,
    payments,
    notifications,
    audit,
    history,
    settings: {
      business: "Mandapam Grand",
      address: "12 Temple Road, Kochi, Kerala 682001",
      phone: "+91 98450 01122",
      email: "front.desk@mandapamgrand.in",
      gstin: "32ABCDE1234F1Z5",
      gstPercent: 5,
      serviceCharge: 0,
      defaultDiscount: 0,
      hallPrice: 45000,
      roomPrices: { Standard: 1800, Deluxe: 2600, Executive: 3400, Suite: 5200 },
      restaurantOpen: "07:00",
      restaurantClose: "23:00",
    },
    counters: {
      kotDate: t,
      kotSeq: orders.length,
      billDate: t,
      billSeq: orders.filter((o) => o.paid).length,
    },
  };

}

/* ------------------------------------------------------------------ store */

const KEY = "mandapam-erp-v1";
let state: ErpState = seed();
const listeners = new Set<() => void>();

/** Cloud sync hook — set by erp-cloud.ts so every local change is pushed. */
let pushRemote: ((s: ErpState) => void) | null = null;
export function setRemotePush(fn: ((s: ErpState) => void) | null) {
  pushRemote = fn;
}

function emit() {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* ignore quota */
    }
  }
  pushRemote?.(state);
  listeners.forEach((l) => l());
}

/** True when the menu is still the original 16-item demo list the app shipped with. */
function isLegacyDemoMenu(menu: MenuItem[]): boolean {
  return menu.length === 16 && menu.every((m, i) => m.id === `M-${100 + i}`);
}

/** Swap the untouched demo menu for the current restaurant menu; returns true if swapped. */
function migrateLegacyMenu(): boolean {
  if (!isLegacyDemoMenu(state.menu)) return false;
  state = { ...state, menu: seed().menu };
  return true;
}

/**
 * Bring a persisted snapshot up to the current shape: every order needs a
 * `kots` array and the state needs daily serial counters.
 */
function normalizeState(s: ErpState): ErpState {
  const orders = (s.orders ?? []).map((o, i) => {
    if (Array.isArray(o.kots) && o.kots.length > 0) return o;
    return {
      ...o,
      kots: [
        {
          no: pad3(i + 1),
          date: iso(new Date(o.createdAt)),
          createdAt: o.createdAt,
          lines: (o.lines ?? []).map((l) => ({ ...l })),
        },
      ],
    };
  });
  const c = s.counters;
  const counters: Counters =
    c && typeof c.kotSeq === "number" && typeof c.billSeq === "number"
      ? c
      : {
          kotDate: today(),
          kotSeq: orders.reduce((n, o) => n + o.kots.length, 0),
          billDate: today(),
          billSeq: orders.filter((o) => o.paid).length,
        };
  return { ...s, orders, counters };
}

/** Merge a snapshot coming from the cloud without pushing it back up. */
export function applyRemoteState(next: Partial<ErpState>) {
  state = normalizeState({
    ...seed(),
    ...next,
    settings: { ...seed().settings, ...next.settings },
  });
  const migrated = migrateLegacyMenu();
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* ignore quota */
    }
  }
  listeners.forEach((l) => l());
  // Push the migrated menu back up once the sync hook is wired (it is set
  // right after this merge), so other devices pick up the new menu too.
  if (migrated) setTimeout(() => pushRemote?.(state), 1500);
}

export function hydrate() {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ErpState;
      state = normalizeState({
        ...state,
        ...parsed,
        settings: { ...state.settings, ...parsed.settings },
      });
      if (migrateLegacyMenu()) {
        emit();
        return;
      }
      listeners.forEach((l) => l());
    }
  } catch {
    /* ignore */
  }
}


export function resetDemo() {
  state = seed();
  emit();
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function useErp(): ErpState {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => state,
  );
}

export function getState() {
  return state;
}

const uid = (p: string) => `${p}-${Math.floor(1000 + Math.random() * 8999)}`;

export function log(action: string, detail: string) {
  state = {
    ...state,
    audit: [
      { id: uid("A"), at: new Date().toISOString(), actor: "Admin", action, detail },
      ...state.audit,
    ].slice(0, 200),
  };
}

export function notify(kind: Notification["kind"], title: string, body: string) {
  state = {
    ...state,
    notifications: [
      { id: uid("N"), kind, title, body, at: new Date().toISOString(), read: false },
      ...state.notifications,
    ].slice(0, 60),
  };
}

function commit(patch: Partial<ErpState>) {
  state = { ...state, ...patch };
  emit();
}

/* ------------------------------------------------- daily serial counters */

/** Next KOT serial for today, without consuming it. */
export function peekKotNo(s: ErpState = state) {
  const t = today();
  return pad3(s.counters.kotDate === t ? s.counters.kotSeq + 1 : 1);
}

/** Next bill serial for today, without consuming it. */
export function peekBillNo(s: ErpState = state) {
  const t = today();
  return pad3(s.counters.billDate === t ? s.counters.billSeq + 1 : 1);
}

/** Consume the next KOT serial (resets to 001 on a new day). */
function takeKotNo(): { no: string; counters: Counters } {
  const t = today();
  const seq = state.counters.kotDate === t ? state.counters.kotSeq + 1 : 1;
  return { no: pad3(seq), counters: { ...state.counters, kotDate: t, kotSeq: seq } };
}

/** Consume the next bill serial (resets to 001 on a new day). */
function takeBillNo(): { no: string; counters: Counters } {
  const t = today();
  const seq = state.counters.billDate === t ? state.counters.billSeq + 1 : 1;
  return { no: pad3(seq), counters: { ...state.counters, billDate: t, billSeq: seq } };
}

/** Merge new lines into an existing running-bill line list. */
function mergeLines(existing: OrderLine[], incoming: OrderLine[]): OrderLine[] {
  const out = existing.map((l) => ({ ...l }));
  for (const inc of incoming) {
    const found = out.find((l) => l.itemId === inc.itemId && (l.notes ?? "") === (inc.notes ?? ""));
    if (found) found.qty += inc.qty;
    else out.push({ ...inc });
  }
  return out;
}


/* ---------------------------------------------------------------- actions */

export const actions = {
  setRoom(id: string, patch: Partial<Room>) {
    const room = state.rooms.find((r) => r.id === id);
    log(
      "Room updated",
      `Room ${room?.number}: ${Object.entries(patch)
        .map(([k, v]) => `${k} → ${v}`)
        .join(", ")}`,
    );
    commit({ rooms: state.rooms.map((r) => (r.id === id ? { ...r, ...patch } : r)) });
  },

  addRoomBooking(b: Omit<RoomBooking, "id" | "status">) {
    const id = uid("RB");
    const booking: RoomBooking = { ...b, id, status: "reserved" };
    log("Booking added", `${id} • ${b.customer} • room ${b.roomId}`);
    notify("booking", "New room booking", `${b.customer} • ${prettyDate(b.checkIn)}`);
    commit({
      roomBookings: [booking, ...state.roomBookings],
      rooms: state.rooms.map((r) =>
        r.id === b.roomId ? { ...r, status: "reserved", guest: b.customer } : r,
      ),
      payments: b.advance
        ? [
            {
              id: uid("P"),
              source: "Room",
              ref: id,
              customer: b.customer,
              amount: b.advance,
              mode: b.mode,
              status: b.advance >= b.total ? "paid" : "advance",
              date: today(),
            },
            ...state.payments,
          ]
        : state.payments,
    });
  },

  updateRoomBooking(id: string, patch: Partial<RoomBooking>) {
    log("Booking edited", `${id} updated`);
    commit({
      roomBookings: state.roomBookings.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    });
  },

  cancelRoomBooking(id: string) {
    const b = state.roomBookings.find((x) => x.id === id);
    log("Booking cancelled", `${id} • ${b?.customer ?? ""}`);
    commit({
      roomBookings: state.roomBookings.map((x) =>
        x.id === id ? { ...x, status: "cancelled" } : x,
      ),
      rooms: state.rooms.map((r) =>
        r.id === b?.roomId ? { ...r, status: "available", guest: undefined } : r,
      ),
    });
  },

  checkIn(id: string) {
    const b = state.roomBookings.find((x) => x.id === id);
    log("Check-in", `${id} • ${b?.customer ?? ""}`);
    notify("checkin", "Guest checked in", `${b?.customer} • room ${b?.roomId}`);
    commit({
      roomBookings: state.roomBookings.map((x) =>
        x.id === id ? { ...x, status: "checked-in" } : x,
      ),
      rooms: state.rooms.map((r) =>
        r.id === b?.roomId ? { ...r, status: "occupied", guest: b?.customer } : r,
      ),
    });
  },

  checkOut(id: string) {
    const b = state.roomBookings.find((x) => x.id === id);
    log("Check-out", `${id} • ${b?.customer ?? ""}`);
    notify("checkout", "Guest checked out", `${b?.customer} • room ${b?.roomId}`);
    commit({
      roomBookings: state.roomBookings.map((x) =>
        x.id === id ? { ...x, status: "checked-out" } : x,
      ),
      rooms: state.rooms.map((r) =>
        r.id === b?.roomId ? { ...r, status: "available", guest: undefined } : r,
      ),
    });
  },

  addHallBooking(b: Omit<HallBooking, "id" | "status">) {
    const id = uid("HB");
    log("Booking added", `${id} • ${b.customer} • ${b.eventType}`);
    notify("booking", "New hall booking", `${b.customer} • ${prettyDate(b.date)}`);
    commit({
      hallBookings: [{ ...b, id, status: "reserved" }, ...state.hallBookings],
      payments: b.advance
        ? [
            {
              id: uid("P"),
              source: "Hall",
              ref: id,
              customer: b.customer,
              amount: b.advance,
              mode: b.mode,
              status: b.advance >= b.total ? "paid" : "advance",
              date: today(),
            },
            ...state.payments,
          ]
        : state.payments,
    });
  },

  updateHallBooking(id: string, patch: Partial<HallBooking>) {
    log("Booking edited", `${id} updated`);
    commit({
      hallBookings: state.hallBookings.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    });
  },

  cancelHallBooking(id: string) {
    log("Booking cancelled", `${id}`);
    commit({
      hallBookings: state.hallBookings.map((b) =>
        b.id === id ? { ...b, status: "cancelled" } : b,
      ),
    });
  },

  toggleBlockedDate(date: string) {
    const blocked = state.blockedDates.includes(date);
    log(blocked ? "Hall unblocked" : "Hall blocked", prettyDate(date));
    commit({
      blockedDates: blocked
        ? state.blockedDates.filter((d) => d !== date)
        : [...state.blockedDates, date],
    });
  },

  saveMenuItem(item: MenuItem) {
    const exists = state.menu.some((m) => m.id === item.id);
    log("Menu updated", `${exists ? "Edited" : "Added"} ${item.name}`);
    commit({
      menu: exists
        ? state.menu.map((m) => (m.id === item.id ? item : m))
        : [{ ...item, id: uid("M") }, ...state.menu],
    });
  },

  deleteMenuItem(id: string) {
    const m = state.menu.find((x) => x.id === id);
    log("Menu updated", `Deleted ${m?.name}`);
    commit({ menu: state.menu.filter((x) => x.id !== id) });
  },

  setTable(id: string, patch: Partial<RestTable>) {
    commit({ tables: state.tables.map((t) => (t.id === id ? { ...t, ...patch } : t)) });
  },

  addTable() {
    const n = state.tables.length + 1;
    log("Table added", `Table ${n}`);
    commit({
      tables: [...state.tables, { id: `T-${n}`, number: String(n), seats: 4, status: "vacant" }],
    });
  },

  removeTable(id: string) {
    log("Table removed", id);
    commit({ tables: state.tables.filter((t) => t.id !== id) });
  },

  saveOrder(order: Order): string {
    const exists = state.orders.some((o) => o.id === order.id);
    const id = exists ? order.id : uid("OR");
    log(exists ? "Order updated" : "Order created", `${id} • table ${order.tableId}`);
    if (!exists) notify("kitchen", "New order", `${id} • table ${order.tableId}`);
    const tableStatus: TableStatus = order.status === "served" ? "bill-pending" : "serving";

    commit({
      orders: exists
        ? state.orders.map((o) => (o.id === id ? { ...order, id } : o))
        : [{ ...order, id }, ...state.orders],
      tables: state.tables.map((t) =>
        t.id === order.tableId ? { ...t, status: order.paid ? "vacant" : tableStatus } : t,
      ),
    });
    return id;
  },

  setOrderStatus(id: string, status: OrderStatus) {
    const o = state.orders.find((x) => x.id === id);
    if (!o) return;
    if (status === "ready") notify("kitchen", "Order ready", `${id} • table ${o.tableId}`);
    log("Order status changed", `${id} → ${status}`);
    const map: Record<OrderStatus, TableStatus> = {
      new: "serving",
      preparing: "serving",
      ready: "serving",
      served: "bill-pending",
    };
    commit({
      orders: state.orders.map((x) => (x.id === id ? { ...x, status } : x)),
      tables: state.tables.map((t) => (t.id === o.tableId ? { ...t, status: map[status] } : t)),
    });
  },

  settleOrder(id: string, mode: PaymentMode, discount: number, gst: boolean) {
    const o = state.orders.find((x) => x.id === id);
    if (!o) return;
    const sub = o.lines.reduce((s, l) => s + l.price * l.qty, 0);
    const afterDisc = sub - (sub * discount) / 100;
    const total = afterDisc * (gst ? 1 + state.settings.gstPercent / 100 : 1);
    log("Invoice generated", `${id} settled ${inr(total)} via ${mode}`);
    notify("payment", "Payment received", `${inr(total)} from table ${o.tableId} via ${mode}`);
    commit({
      orders: state.orders.map((x) =>
        x.id === id ? { ...x, paid: true, mode, discount, gst, status: "served" } : x,
      ),
      tables: state.tables.map((t) => (t.id === o.tableId ? { ...t, status: "vacant" } : t)),
      payments: [
        {
          id: uid("P"),
          source: "Restaurant",
          ref: id,
          customer: `Table ${o.tableId.replace("T-", "")}`,
          amount: total,
          mode,
          status: "paid",
          date: today(),
        },
        ...state.payments,
      ],
    });
  },

  collectPayment(p: { source: Payment["source"]; ref: string; customer: string; amount: number; mode: PaymentMode }) {
    log("Payment updated", `${inr(p.amount)} collected for ${p.ref}`);
    notify("payment", "Payment received", `${inr(p.amount)} for ${p.ref} via ${p.mode}`);
    const patch: Partial<ErpState> = {
      payments: [
        { ...p, id: uid("P"), status: "paid", date: today() },
        ...state.payments,
      ],
    };
    if (p.source === "Room") {
      patch.roomBookings = state.roomBookings.map((b) =>
        b.id === p.ref ? { ...b, advance: b.advance + p.amount } : b,
      );
    }
    if (p.source === "Hall") {
      patch.hallBookings = state.hallBookings.map((b) =>
        b.id === p.ref ? { ...b, advance: b.advance + p.amount } : b,
      );
    }
    commit(patch);
  },

  markNotificationsRead() {
    commit({ notifications: state.notifications.map((n) => ({ ...n, read: true })) });
  },

  toggleNotification(id: string) {
    commit({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, read: !n.read } : n,
      ),
    });
  },

  saveSettings(patch: Partial<Settings>) {
    log("Settings updated", Object.keys(patch).join(", "));
    commit({ settings: { ...state.settings, ...patch } });
  },
};

/* ------------------------------------------------------------- selectors */

export function orderTotals(o: Order, gstPercent: number) {
  const sub = o.lines.reduce((s, l) => s + l.price * l.qty, 0);
  const disc = (sub * o.discount) / 100;
  const gst = o.gst ? ((sub - disc) * gstPercent) / 100 : 0;
  return { sub, disc, gst, total: sub - disc + gst };
}

export function useMetrics() {
  const s = useErp();
  const t = today();
  const rooms = s.rooms;
  const counts = {
    available: rooms.filter((r) => r.status === "available").length,
    occupied: rooms.filter((r) => r.status === "occupied").length,
    reserved: rooms.filter((r) => r.status === "reserved").length,
    maintenance: rooms.filter((r) => r.status === "maintenance").length,
  };
  const todayCheckIns = s.roomBookings.filter((b) => b.checkIn === t && b.status !== "cancelled");
  const todayCheckOuts = s.roomBookings.filter(
    (b) => b.checkOut === t && b.status !== "cancelled",
  );
  const activeOrders = s.orders.filter((o) => !o.paid);
  const hallToday = s.hallBookings.find((b) => b.date === t && b.status !== "cancelled");
  const todayPayments = s.payments.filter((p) => p.date === t);
  const todayRevenue = todayPayments.reduce((sum, p) => sum + p.amount, 0);
  const monthStart = t.slice(0, 7);
  const monthlyRevenue = s.history
    .filter((h) => h.date.slice(0, 7) === monthStart)
    .reduce((sum, h) => sum + h.rooms + h.hall + h.restaurant, 0);
  const pendingRooms = s.roomBookings
    .filter((b) => b.status === "checked-in" || b.status === "reserved")
    .reduce((sum, b) => sum + Math.max(0, b.total - b.advance), 0);
  const pendingHall = s.hallBookings
    .filter((b) => b.status === "reserved")
    .reduce((sum, b) => sum + Math.max(0, b.total - b.advance), 0);
  const pendingRestaurant = activeOrders
    .filter((o) => o.status === "served")
    .reduce((sum, o) => sum + orderTotals(o, s.settings.gstPercent).total, 0);
  const occupancy = Math.round(((counts.occupied + counts.reserved) / rooms.length) * 100);

  return {
    counts,
    todayCheckIns,
    todayCheckOuts,
    activeOrders,
    hallToday,
    todayRevenue,
    monthlyRevenue,
    pending: pendingRooms + pendingHall + pendingRestaurant,
    pendingRooms,
    pendingHall,
    pendingRestaurant,
    occupancy,
    todayPayments,
  };
}
