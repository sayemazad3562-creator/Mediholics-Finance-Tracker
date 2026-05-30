import { useState, useEffect, useMemo, useCallback } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  Cell, AreaChart, Area, CartesianGrid
} from "recharts";

// ── Constants ──────────────────────────────────────────────────────────
const CATEGORIES = ["SALARY","MARKETING","OTHERS","PETTY CASH","UTILITY","STATIONERY","UNCATEGORIZED"];
const SOURCES    = ["CASH","BKASH","BRAC Bank","MTB Credit Card","City Bank","City Credit Card","NAGAD","Other"];
const MONTHS     = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const STORAGE_KEY = "med-tracker-v2";
const SEED_KEY    = "med-tracker-seeded-v2";

const CAT_COLORS = {
  "SALARY":        "#6366f1",
  "MARKETING":     "#0ea5e9",
  "OTHERS":        "#f97316",
  "PETTY CASH":    "#8b5cf6",
  "UTILITY":       "#14b8a6",
  "STATIONERY":    "#ec4899",
  "UNCATEGORIZED": "#94a3b8",
};
const CAT_BG = {
  "SALARY":        "#eef2ff",
  "MARKETING":     "#e0f2fe",
  "OTHERS":        "#fff7ed",
  "PETTY CASH":    "#f5f3ff",
  "UTILITY":       "#f0fdfa",
  "STATIONERY":    "#fdf2f8",
  "UNCATEGORIZED": "#f8fafc",
};

const SEED = [
  {id:"s0",date:"2025-01-10",amount:20000,category:"UNCATEGORIZED",purpose:"Razin",source:"",comment:"",invoiceNo:"",inputer:""},
  {id:"s1",date:"2026-01-11",amount:735,category:"MARKETING",purpose:"Field Operation Snacks at Tasty Treat",source:"City Credit Card",comment:"",invoiceNo:"",inputer:""},
  {id:"s2",date:"2026-01-12",amount:215,category:"MARKETING",purpose:"Field Operation Snacks at Tasty Treat [Saad + Sayem]",source:"",comment:"",invoiceNo:"",inputer:""},
  {id:"s3",date:"2026-01-13",amount:18360,category:"OTHERS",purpose:"Floor Carpet @34tk rate",source:"",comment:"",invoiceNo:"",inputer:""},
  {id:"s4",date:"2026-01-13",amount:4500,category:"OTHERS",purpose:"Glass Door Lock (3,500) + Mechanic & Few Little Works (1,000)",source:"BRAC Bank",comment:"",invoiceNo:"",inputer:""},
  {id:"s5",date:"2026-01-13",amount:10000,category:"UNCATEGORIZED",purpose:"Razin for Expenses",source:"BRAC Bank",comment:"",invoiceNo:"",inputer:""},
  {id:"s6",date:"2026-01-14",amount:18500,category:"OTHERS",purpose:"Furniture + Transportation & Labor",source:"BRAC Bank",comment:"",invoiceNo:"",inputer:""},
  {id:"s7",date:"2026-01-14",amount:270,category:"OTHERS",purpose:"Cleaning Stuff by Ahad",source:"CASH",comment:"Glass Cleaner, Shola Jharu, Phul Jharu",invoiceNo:"",inputer:""},
  {id:"s8",date:"2026-01-13",amount:1000,category:"OTHERS",purpose:"Dulal bhai for Whole Space Cleaning after Wall Paper",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s9",date:"2026-01-13",amount:500,category:"OTHERS",purpose:"Ahad at his arrival day",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s10",date:"2026-01-19",amount:600,category:"OTHERS",purpose:"Citisun Wall Watch from Mascot",source:"MTB Credit Card",comment:"",invoiceNo:"",inputer:""},
  {id:"s11",date:"2026-01-20",amount:960,category:"OTHERS",purpose:"Tissue, Biscuits, Coffee and Other serving items",source:"MTB Credit Card",comment:"",invoiceNo:"",inputer:""},
  {id:"s12",date:"2026-01-20",amount:10000,category:"UNCATEGORIZED",purpose:"Razin | Sent to bKash",source:"BRAC Bank",comment:"",invoiceNo:"",inputer:""},
  {id:"s13",date:"2026-01-21",amount:1351,category:"OTHERS",purpose:"Lunch, Snacks and Water at General Meeting Day",source:"City Credit Card",comment:"Lunch:609, Nasta:292, Water:480",invoiceNo:"",inputer:""},
  {id:"s14",date:"2026-01-21",amount:2700,category:"OTHERS",purpose:"Essential Stuff (Plates, Glasses, Organizer, Pen Holders)",source:"MTB Credit Card",comment:"RFL Best Buy",invoiceNo:"",inputer:""},
  {id:"s15",date:"2026-01-24",amount:3000,category:"MARKETING",purpose:"Methla last 2 weeks payments for Editing",source:"MTB Credit Card",comment:"",invoiceNo:"",inputer:""},
  {id:"s16",date:"2026-01-25",amount:10000,category:"UNCATEGORIZED",purpose:"Razin",source:"BRAC Bank",comment:"",invoiceNo:"",inputer:""},
  {id:"s17",date:"2026-01-25",amount:1000,category:"SALARY",purpose:"Last 2 weeks Salary Payment | Ahad",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s18",date:"2026-01-25",amount:1000,category:"PETTY CASH",purpose:"Petty Cash | Ahad",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s19",date:"2026-01-25",amount:1940,category:"MARKETING",purpose:"Printing 350 Pc",source:"BRAC Bank",comment:"Printing:1700, Uber:240",invoiceNo:"",inputer:""},
  {id:"s20",date:"2026-01-26",amount:1000,category:"MARKETING",purpose:"BD Solution Offline Marketing",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s21",date:"2026-01-26",amount:100,category:"MARKETING",purpose:"Snacks Offline Marketing",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s22",date:"2026-01-27",amount:800,category:"OTHERS",purpose:"Rugs (3 Pc) | From BNS",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s23",date:"2026-01-27",amount:250,category:"OTHERS",purpose:"AC Check & Service",source:"BKASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s24",date:"2026-01-28",amount:494,category:"OTHERS",purpose:"Lunch | 3 Pax Tehari for Saad, Ahad and Newly Joined Admin",source:"City Credit Card",comment:"Foodpanda - Cafe Biriyani",invoiceNo:"",inputer:""},
  {id:"s25",date:"2026-01-28",amount:1020,category:"MARKETING",purpose:"Offline Marketing Operation Payment",source:"BRAC Bank",comment:"",invoiceNo:"",inputer:""},
  {id:"s26",date:"2026-01-29",amount:5000,category:"SALARY",purpose:"Ahad Salary | Half Month",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s27",date:"2026-01-29",amount:500,category:"OTHERS",purpose:"Maruf Pocket Money on Arrival",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s28",date:"2026-01-30",amount:200,category:"STATIONERY",purpose:"Question + Dista Khata",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s29",date:"2026-01-30",amount:611,category:"OTHERS",purpose:"General Meeting | Coordinators",source:"City Credit Card",comment:"",invoiceNo:"",inputer:""},
  {id:"s30",date:"2026-01-30",amount:2500,category:"SALARY",purpose:"Last Week Payment | Saad & Era",source:"MTB Credit Card",comment:"Saad:1500, Era:1000",invoiceNo:"",inputer:""},
  {id:"s31",date:"2026-01-31",amount:500,category:"SALARY",purpose:"Last Week Payment | Ahnaf",source:"MTB Credit Card",comment:"1 Field Operation",invoiceNo:"",inputer:""},
  {id:"s32",date:"2026-01-31",amount:320,category:"STATIONERY",purpose:"Register Book + Stationery",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s33",date:"2026-01-31",amount:1000,category:"PETTY CASH",purpose:"Petty Cash | Maruf",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s34",date:"2026-01-31",amount:2700,category:"OTHERS",purpose:"6 Pc Lights Installation + Wires",source:"BRAC Bank",comment:"",invoiceNo:"",inputer:""},
  {id:"s35",date:"2026-01-31",amount:1000,category:"PETTY CASH",purpose:"Petty Cash | Maruf",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s36",date:"2026-02-01",amount:200,category:"PETTY CASH",purpose:"Petty Cash | Maruf",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s37",date:"2026-02-01",amount:1000,category:"PETTY CASH",purpose:"Petty Cash | Maruf",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s38",date:"2026-02-02",amount:1000,category:"MARKETING",purpose:"Payment | Raju Bhai",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s39",date:"2026-02-02",amount:2510,category:"MARKETING",purpose:"500 Pc Print",source:"",comment:"Printing:2250, Pathao Courier:260",invoiceNo:"",inputer:""},
  {id:"s40",date:"2026-02-05",amount:12000,category:"OTHERS",purpose:"TOSHIBA 2TB HDD from Ryans",source:"",comment:"",invoiceNo:"",inputer:""},
  {id:"s41",date:"2026-02-06",amount:500,category:"SALARY",purpose:"Weekly Payment | Maruf",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s42",date:"2026-02-06",amount:530,category:"OTHERS",purpose:"Weekly Coordinator Meeting",source:"CASH",comment:"1 Pizza + 2 Water",invoiceNo:"",inputer:""},
  {id:"s43",date:"2026-02-07",amount:9000,category:"SALARY",purpose:"Saad Payment",source:"BKASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s44",date:"2026-02-07",amount:6000,category:"SALARY",purpose:"Ahnaf Payment | Partial contribution with Mediholics",source:"BKASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s45",date:"2026-02-09",amount:670,category:"MARKETING",purpose:"BSO Prize",source:"CASH",comment:"3 Math Pocket Dictionary + 5 Biggan Chanta",invoiceNo:"",inputer:""},
  {id:"s46",date:"2026-02-09",amount:2000,category:"PETTY CASH",purpose:"Petty Cash | Maruf",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s47",date:"2026-02-10",amount:3350,category:"UTILITY",purpose:"Utility Bill",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s48",date:"2026-02-10",amount:2000,category:"SALARY",purpose:"Salary Payment | Maruf",source:"CASH",comment:"Before going home",invoiceNo:"",inputer:""},
  {id:"s49",date:"2026-02-14",amount:1000,category:"PETTY CASH",purpose:"Petty Cash | Maruf",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s50",date:"2026-02-14",amount:500,category:"SALARY",purpose:"Weekly Payment | Maruf",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s51",date:"2026-02-14",amount:7000,category:"SALARY",purpose:"Arnob Salary | Question Setting (Jan 2026)",source:"MTB Credit Card",comment:"",invoiceNo:"",inputer:""},
  {id:"s52",date:"2026-02-15",amount:8500,category:"SALARY",purpose:"Prova Salary | Coordination (Jan 2026) + BSO",source:"MTB Credit Card",comment:"",invoiceNo:"",inputer:""},
  {id:"s53",date:"2026-02-15",amount:4000,category:"SALARY",purpose:"Era Salary | Coordinator (Advance Feb 2026)",source:"MTB Credit Card",comment:"",invoiceNo:"",inputer:""},
  {id:"s54",date:"2026-02-15",amount:1500,category:"MARKETING",purpose:"Methla Salary | upto Jan 31 2026",source:"BKASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s55",date:"2026-02-16",amount:2000,category:"SALARY",purpose:"Saad Salary | Class Operation (2 days)",source:"MTB Credit Card",comment:"",invoiceNo:"",inputer:""},
  {id:"s56",date:"2026-02-16",amount:1000,category:"MARKETING",purpose:"BD Solution Offline Marketing",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s57",date:"2026-02-16",amount:170,category:"MARKETING",purpose:"Offline Marketing Snacks",source:"CASH",comment:"Chicken Fry + Shingara + 2 Water",invoiceNo:"",inputer:""},
  {id:"s58",date:"2026-02-17",amount:1020,category:"MARKETING",purpose:"BD Solution Offline Marketing",source:"BKASH",comment:"20/- bKash charge",invoiceNo:"",inputer:""},
  {id:"s59",date:"2026-02-18",amount:2500,category:"MARKETING",purpose:"500 Pc Printing Copy | Pre-Medical Course",source:"BRAC Bank",comment:"",invoiceNo:"",inputer:""},
  {id:"s60",date:"2026-02-18",amount:375,category:"MARKETING",purpose:"Field Operation Snacks | Chicken Street",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s61",date:"2026-02-18",amount:1020,category:"MARKETING",purpose:"BD Solution Offline Marketing",source:"BKASH",comment:"20/- bKash charge",invoiceNo:"",inputer:""},
  {id:"s62",date:"2026-02-20",amount:500,category:"SALARY",purpose:"Weekly Payment | Maruf",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s63",date:"2026-02-20",amount:31000,category:"OTHERS",purpose:"IPS Installation + Technician",source:"City Bank",comment:"Total 31000; Jisan also paid 2000",invoiceNo:"",inputer:""},
  {id:"s64",date:"2026-02-22",amount:1000,category:"PETTY CASH",purpose:"Petty Cash | Maruf",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s65",date:"2026-02-27",amount:500,category:"SALARY",purpose:"Weekly Payment | Maruf",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s66",date:"2026-02-28",amount:2000,category:"PETTY CASH",purpose:"Petty Cash | Maruf",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s67",date:"2026-02-28",amount:6000,category:"SALARY",purpose:"Saad Salary | Class Payment Feb 14-27 (6 Classes)",source:"BKASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s68",date:"2026-02-28",amount:3000,category:"SALARY",purpose:"Sadib Salary | Class Payment Feb 14-27 (3 Classes)",source:"BKASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s69",date:"2026-02-28",amount:1000,category:"SALARY",purpose:"Ahnaf Salary | Class Payment Feb 14-27 (1 Class)",source:"BKASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s70",date:"2026-02-28",amount:1000,category:"SALARY",purpose:"Prova Salary | Class Payment Feb 14-27 (1 Class)",source:"BKASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s71",date:"2026-03-05",amount:6000,category:"SALARY",purpose:"Maruf Salary | February 2026",source:"CASH",comment:"4000 Paid Earlier Weekly",invoiceNo:"",inputer:""},
  {id:"s72",date:"2026-03-05",amount:1000,category:"PETTY CASH",purpose:"Petty Cash | Maruf",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s73",date:"2026-03-05",amount:6000,category:"SALARY",purpose:"Methela Salary | February 2026",source:"BKASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s74",date:"2026-03-08",amount:25000,category:"SALARY",purpose:"Razin Salary | February 2026",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s75",date:"2026-03-08",amount:1000,category:"PETTY CASH",purpose:"Petty Cash | Maruf",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s76",date:"2026-03-09",amount:4550,category:"UTILITY",purpose:"Utility Bill | Feb 2026",source:"CASH",comment:"Paid to Dulal Bhai",invoiceNo:"",inputer:""},
  {id:"s77",date:"2026-03-13",amount:8000,category:"SALARY",purpose:"Maruf Salary | March 2026 (5000 Half) + 3000 Eid Bonus",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s78",date:"2026-03-13",amount:11000,category:"SALARY",purpose:"Saad Salary | Feb28-Mar12 (7 Classes) + Tutor Partner Mar",source:"BKASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s79",date:"2026-03-13",amount:7000,category:"SALARY",purpose:"Era Salary | Feb28-Mar12 (3 Classes) + Tutor Partner Mar",source:"BKASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s80",date:"2026-03-13",amount:1000,category:"SALARY",purpose:"Sadib Salary | Feb28-Mar12 (1 Class)",source:"BKASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s81",date:"2026-03-13",amount:7980,category:"SALARY",purpose:"Arnob Salary | Question Setting (Feb 2026) + Other 980",source:"BKASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s82",date:"2026-03-14",amount:1000,category:"PETTY CASH",purpose:"Petty Cash | Maruf",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s83",date:"2026-03-15",amount:1830,category:"OTHERS",purpose:"Student Iftaar | Tehari 11 Pax + Cold Drinks",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s84",date:"2026-03-15",amount:12500,category:"SALARY",purpose:"Razin Salary | March 2026 (Half Salary)",source:"",comment:"Adjusted from Revenue via Razin BKASH",invoiceNo:"",inputer:""},
  {id:"s85",date:"2026-03-15",amount:500,category:"OTHERS",purpose:"Eid Salami | Dulal Bhai",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s86",date:"2026-03-27",amount:1000,category:"PETTY CASH",purpose:"Petty Cash | Maruf",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s87",date:"2026-03-30",amount:1000,category:"PETTY CASH",purpose:"Petty Cash | Maruf",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s88",date:"2026-04-01",amount:5000,category:"SALARY",purpose:"Razin Salary | March 2026 (12500+5000 Paid)",source:"BKASH",comment:"City Bank to BKASH",invoiceNo:"",inputer:""},
  {id:"s89",date:"2026-04-03",amount:5000,category:"SALARY",purpose:"Maruf Salary | March 2026 Full Paid",source:"BKASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s90",date:"2026-04-06",amount:1020,category:"MARKETING",purpose:"BD Solution Offline Marketing",source:"BKASH",comment:"20/- bKash charge",invoiceNo:"",inputer:""},
  {id:"s91",date:"2026-04-07",amount:1000,category:"PETTY CASH",purpose:"Petty Cash | Maruf",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s92",date:"2026-04-08",amount:5000,category:"UTILITY",purpose:"Utility Bill | March 2026",source:"CASH",comment:"Total 5249; Rest From Petty Cash",invoiceNo:"",inputer:""},
  {id:"s93",date:"2026-04-08",amount:2000,category:"MARKETING",purpose:"400 Pc Printing",source:"BKASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s94",date:"2026-04-08",amount:1530,category:"OTHERS",purpose:"ScholarVerse Collaboration Meeting at LeDor",source:"City Credit Card",comment:"",invoiceNo:"",inputer:""},
  {id:"s95",date:"2026-04-08",amount:1800,category:"OTHERS",purpose:"AC Angle & AC Installation Tips",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s96",date:"2026-04-09",amount:2440,category:"OTHERS",purpose:"Wires and Electrician Charge",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s97",date:"2026-04-09",amount:1500,category:"OTHERS",purpose:"Post Collaboration Meeting Dinner | Admission Plus",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s98",date:"2026-04-10",amount:1500,category:"PETTY CASH",purpose:"Petty Cash | Maruf",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s99",date:"2026-04-10",amount:5000,category:"SALARY",purpose:"Razin Salary | March 2026 (12500+5000+5000 Paid)",source:"City Bank",comment:"",invoiceNo:"",inputer:""},
  {id:"s100",date:"2026-04-12",amount:1575,category:"UTILITY",purpose:"Internet Bill",source:"BKASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s101",date:"2026-04-12",amount:1000,category:"SALARY",purpose:"Weekly Payment | Maruf",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s102",date:"2026-04-13",amount:1000,category:"PETTY CASH",purpose:"Petty Cash | Maruf",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s103",date:"2026-04-14",amount:500,category:"PETTY CASH",purpose:"Petty Cash | Maruf",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s104",date:"2026-04-16",amount:1020,category:"MARKETING",purpose:"BD Solution Offline Marketing",source:"BKASH",comment:"20/- bKash charge",invoiceNo:"",inputer:""},
  {id:"s105",date:"2026-04-17",amount:1000,category:"PETTY CASH",purpose:"Petty Cash | Maruf",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s106",date:"2026-04-17",amount:2500,category:"SALARY",purpose:"Razin Salary | March 2026 (12500+5000+5000+2500 Paid)",source:"BKASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s107",date:"2026-04-17",amount:7000,category:"SALARY",purpose:"Arnob Salary | Question Setting (March 2026)",source:"BKASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s108",date:"2026-04-17",amount:1500,category:"SALARY",purpose:"Methela | Video Editor",source:"BKASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s109",date:"2026-04-18",amount:1400,category:"OTHERS",purpose:"Lights + Fitting",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s110",date:"2026-04-20",amount:2800,category:"OTHERS",purpose:"Lights + Fitting",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s111",date:"2026-04-21",amount:700,category:"MARKETING",purpose:"Two Side Printable Card Design | Adline",source:"BKASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s112",date:"2026-04-21",amount:510,category:"MARKETING",purpose:"BD Solution Raju Bhai | Shared Marketing",source:"BKASH",comment:"10/- bKash charge",invoiceNo:"",inputer:""},
  {id:"s113",date:"2026-04-21",amount:5000,category:"SALARY",purpose:"Maruf Salary | April 2026 (Half)",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s114",date:"2026-04-21",amount:1500,category:"OTHERS",purpose:"AC Deep Cleaning | Dhaka Smart Fridge",source:"BKASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s115",date:"2026-04-23",amount:4600,category:"MARKETING",purpose:"BD Solution | Mediholics Marketing + Card Printing 4K Pc",source:"BKASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s116",date:"2026-04-23",amount:9000,category:"OTHERS",purpose:"AC Gas Servicing | Dhaka Smart Fridge",source:"BRAC Bank",comment:"500 Tips CASH",invoiceNo:"",inputer:""},
  {id:"s117",date:"2026-04-23",amount:500,category:"MARKETING",purpose:"Pre-College Biology Leaflet Design | Adline",source:"BKASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s118",date:"2026-04-23",amount:2266,category:"OTHERS",purpose:"AC Installment [1/24]",source:"BRAC Bank",comment:"",invoiceNo:"",inputer:""},
  {id:"s119",date:"2026-04-24",amount:7950,category:"OTHERS",purpose:"Stand Fan & Multiplug + Transportation",source:"City Bank",comment:"",invoiceNo:"",inputer:""},
  {id:"s120",date:"2026-04-26",amount:1020,category:"MARKETING",purpose:"BD Solution Offline Marketing",source:"BRAC Bank",comment:"",invoiceNo:"",inputer:""},
  {id:"s121",date:"2026-04-26",amount:2000,category:"PETTY CASH",purpose:"Petty Cash | Maruf",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s122",date:"2026-04-27",amount:1000,category:"SALARY",purpose:"Weekly Payment | Maruf",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s123",date:"2026-04-27",amount:8000,category:"SALARY",purpose:"Saad Salary | Tutor Partner Apr + Class Mar26-Apr23",source:"BKASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s124",date:"2026-04-27",amount:4000,category:"SALARY",purpose:"Sadib Salary | Class Payment Mar26-Apr23 (4 Classes)",source:"BKASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s125",date:"2026-04-27",amount:4000,category:"SALARY",purpose:"Ahnaf Salary | Class Payment Mar26-Apr23 (4 Classes)",source:"BKASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s126",date:"2026-04-27",amount:4000,category:"SALARY",purpose:"Era Salary | Tutor Partner (April 2026)",source:"BKASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s127",date:"2026-04-27",amount:1000,category:"SALARY",purpose:"Prova Salary | Class Payment Mar26-Apr23 (1 Class)",source:"BKASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s128",date:"2026-04-29",amount:2500,category:"MARKETING",purpose:"500 Pc | Pre Biology Course Leaflet",source:"BRAC Bank",comment:"",invoiceNo:"",inputer:""},
  {id:"s129",date:"2026-04-30",amount:1020,category:"MARKETING",purpose:"BD Solution Offline Marketing",source:"BRAC Bank",comment:"",invoiceNo:"",inputer:""},
  {id:"s130",date:"2026-05-01",amount:1000,category:"PETTY CASH",purpose:"Petty Cash | Maruf",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s131",date:"2026-05-01",amount:360,category:"OTHERS",purpose:"Marketing Brainstorming | Raju Bhai (Ajwah)",source:"City Credit Card",comment:"",invoiceNo:"",inputer:""},
  {id:"s132",date:"2026-05-02",amount:3000,category:"SALARY",purpose:"Maruf Salary | April 2026 (Full Paid)",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s133",date:"2026-05-03",amount:1000,category:"MARKETING",purpose:"BD Solution Offline Marketing",source:"CASH",comment:"",invoiceNo:"",inputer:""},
  {id:"s134",date:"2026-05-05",amount:2860,category:"MARKETING",purpose:"BD Solution | Mediholics Marketing + Card Printing 2K Pc",source:"NAGAD",comment:"",invoiceNo:"",inputer:""},
  {id:"s135",date:"2026-05-06",amount:700,category:"MARKETING",purpose:"Coupon Design | Adline",source:"BRAC Bank",comment:"",invoiceNo:"",inputer:""},
  {id:"s136",date:"2026-05-06",amount:10000,category:"SALARY",purpose:"Razin Salary | April 2026 (Partial)",source:"",comment:"Sayem Paid 2000 + Rafsun 6000 in Razin BKASH",invoiceNo:"",inputer:""},
];

// ── Helpers ─────────────────────────────────────────────────────────────
const fmt      = (n) => "৳" + new Intl.NumberFormat("en-IN").format(Math.round(n || 0));
const fmtShort = (n) => {
  n = n || 0;
  if (n >= 100000) return "৳" + (n / 100000).toFixed(1) + "L";
  if (n >= 1000)   return "৳" + (n / 1000).toFixed(1) + "K";
  return "৳" + Math.round(n);
};
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

// ── Global CSS ───────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@300;400;500&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #f0f4f8; }
  ::-webkit-scrollbar { width: 5px; height: 5px; }
  ::-webkit-scrollbar-track { background: #f0f4f8; }
  ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
  input, select, textarea { font-family: inherit; outline: none; }
  input::placeholder, textarea::placeholder { color: #a0aec0; }
  select option { background: #fff; color: #1e293b; }

  .nav-item { cursor: pointer; transition: all 0.15s; border-radius: 9px; }
  .nav-item:hover { background: rgba(255,255,255,0.1) !important; }
  .nav-item.active { background: rgba(255,255,255,0.15) !important; color: #fff !important; }
  .nav-item.active .nav-icon { color: #a5b4fc !important; }

  .tab-btn { cursor: pointer; transition: all 0.15s; border-radius: 7px; font-weight: 600; }
  .tab-btn:hover { background: #e8edf5 !important; }
  .tab-btn.active { background: #6366f1 !important; color: #fff !important; box-shadow: 0 2px 8px rgba(99,102,241,0.3); }

  .kpi-card { transition: transform 0.2s, box-shadow 0.2s; }
  .kpi-card:hover { transform: translateY(-3px); box-shadow: 0 12px 32px rgba(0,0,0,0.1) !important; }

  .tr-row { transition: background 0.12s; cursor: default; }
  .tr-row:hover { background: #f5f7ff !important; }
  .del-btn { opacity: 0; transition: opacity 0.15s; }
  .tr-row:hover .del-btn { opacity: 1; }

  .form-input { transition: border-color 0.2s, box-shadow 0.2s, background 0.2s; }
  .form-input:focus { border-color: #6366f1 !important; box-shadow: 0 0 0 3px rgba(99,102,241,0.12) !important; background: #fff !important; }

  .submit-btn { transition: all 0.2s; }
  .submit-btn:hover { background: #4f46e5 !important; transform: translateY(-1px); box-shadow: 0 6px 20px rgba(99,102,241,0.35) !important; }
  .submit-btn:active { transform: translateY(0); }

  .search-input { transition: border-color 0.2s, box-shadow 0.2s; }
  .search-input:focus { border-color: #6366f1 !important; box-shadow: 0 0 0 3px rgba(99,102,241,0.1) !important; }

  @keyframes fadeUp { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:none; } }
  .fade-up { animation: fadeUp 0.32s ease forwards; }
`;

// ── Category Badge ───────────────────────────────────────────────────────
function CatBadge({ cat }) {
  const color = CAT_COLORS[cat] || "#94a3b8";
  const bg    = CAT_BG[cat]    || "#f8fafc";
  return (
    <span style={{
      fontSize: 10, fontWeight: 700, letterSpacing: "0.05em",
      padding: "3px 9px", borderRadius: 20,
      background: bg, color, border: `1px solid ${color}30`,
      fontFamily: "'Plus Jakarta Sans', sans-serif", whiteSpace: "nowrap"
    }}>{cat}</span>
  );
}

// ── Tooltip ──────────────────────────────────────────────────────────────
const ChartTip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:"#fff", border:"1px solid #e2e8f0", borderRadius:10,
      padding:"9px 14px", fontSize:12, color:"#334155",
      boxShadow:"0 4px 16px rgba(0,0,0,0.08)" }}>
      <div style={{ fontWeight:700, color:"#1e293b", marginBottom:4 }}>{label}</div>
      {payload.map((p,i)=>(
        <div key={i} style={{ color: p.color }}>
          {p.name}: <strong>{fmtShort(p.value)}</strong>
        </div>
      ))}
    </div>
  );
};

// ── Dashboard ────────────────────────────────────────────────────────────
function Dashboard({ transactions }) {
  const [tab, setTab] = useState("month");
  const now = new Date();

  const filtered = useMemo(() => {
    if (tab === "month") return transactions.filter(t => {
      const d = new Date(t.date);
      return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
    });
    if (tab === "year") return transactions.filter(t =>
      new Date(t.date).getFullYear() === now.getFullYear());
    return transactions;
  }, [tab, transactions]);

  const total  = useMemo(() => filtered.reduce((s,t) => s + t.amount, 0), [filtered]);
  const avgTx  = filtered.length ? total / filtered.length : 0;
  const salary = filtered.filter(t => t.category === "SALARY").reduce((s,t) => s + t.amount, 0);

  const catData = useMemo(() => {
    const map = {};
    filtered.forEach(t => { map[t.category] = (map[t.category]||0) + t.amount; });
    return Object.entries(map).map(([name,value])=>({name,value})).sort((a,b)=>b.value-a.value);
  }, [filtered]);

  const topCat = catData[0]?.name || "—";

  const trendData = useMemo(() => {
    const map = {};
    const src = tab === "all" ? transactions : filtered;
    src.forEach(t => {
      const d = new Date(t.date);
      const key = tab === "year"
        ? MONTHS[d.getMonth()]
        : tab === "month"
        ? `${d.getDate()} ${MONTHS[d.getMonth()]}`
        : `${MONTHS[d.getMonth()]} '${String(d.getFullYear()).slice(2)}`;
      map[key] = (map[key]||0) + t.amount;
    });
    return Object.entries(map).map(([name,total])=>({name,total}));
  }, [tab, filtered, transactions]);

  const sourceData = useMemo(() => {
    const map = {};
    filtered.forEach(t => {
      const s = (t.source||"Unknown").trim() || "Unknown";
      map[s] = (map[s]||0) + t.amount;
    });
    return Object.entries(map).map(([name,value])=>({name,value}))
      .sort((a,b)=>b.value-a.value).slice(0,7);
  }, [filtered]);

  const kpis = [
    { label:"Total Spent",          value: fmtShort(total),   sub: `${filtered.length} entries`,           accent:"#6366f1", icon:"💸" },
    { label:"Avg per Transaction",  value: fmtShort(avgTx),   sub: "per payment",                          accent:"#0ea5e9", icon:"📊" },
    { label:"Top Category",         value: topCat,            sub: catData[0] ? fmtShort(catData[0].value):"—", accent: CAT_COLORS[topCat]||"#94a3b8", icon:"🏷️" },
    { label:"Salary & Wages",       value: fmtShort(salary),  sub: `${filtered.filter(t=>t.category==="SALARY").length} payments`, accent:"#8b5cf6", icon:"👤" },
  ];

  return (
    <div className="fade-up" style={{ padding:"28px 30px", maxWidth:1080 }}>
      {/* Header */}
      <div style={{ marginBottom:26 }}>
        <h1 style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:24, fontWeight:800,
          color:"#1e293b", letterSpacing:"-0.025em" }}>Dashboard</h1>
        <p style={{ color:"#94a3b8", fontSize:13, marginTop:3 }}>Mediholics · Expense Overview</p>
      </div>

      {/* Period Tabs */}
      <div style={{ display:"flex", gap:4, marginBottom:24, background:"#e8edf5",
        borderRadius:10, padding:4, width:"fit-content" }}>
        {[{id:"month",label:"This Month"},{id:"year",label:"This Year"},{id:"all",label:"All Time"}].map(t=>(
          <button key={t.id} className={`tab-btn ${tab===t.id?"active":""}`}
            onClick={()=>setTab(t.id)}
            style={{ padding:"7px 18px", border:"none", background:"transparent",
              color: tab===t.id?"#fff":"#64748b", fontSize:13, cursor:"pointer",
              fontFamily:"'Plus Jakarta Sans',sans-serif" }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* KPI Cards */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14, marginBottom:22 }}>
        {kpis.map((k,i)=>(
          <div key={i} className="kpi-card" style={{ background:"#fff", borderRadius:14,
            border:"1px solid #e8edf5", padding:"18px 20px",
            boxShadow:"0 1px 3px rgba(0,0,0,0.04), 0 4px 12px rgba(0,0,0,0.03)",
            borderLeft: `4px solid ${k.accent}` }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:10 }}>
              <span style={{ fontSize:11, fontWeight:700, color:"#94a3b8", letterSpacing:"0.06em",
                textTransform:"uppercase", fontFamily:"'Plus Jakarta Sans',sans-serif" }}>{k.label}</span>
              <span style={{ fontSize:18 }}>{k.icon}</span>
            </div>
            <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:22, fontWeight:500,
              color: k.accent, letterSpacing:"-0.01em", marginBottom:5 }}>{k.value}</div>
            <div style={{ fontSize:12, color:"#94a3b8", fontFamily:"'Plus Jakarta Sans',sans-serif" }}>{k.sub}</div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div style={{ display:"grid", gridTemplateColumns:"1.65fr 1fr", gap:16, marginBottom:16 }}>
        {/* Trend */}
        <div style={{ background:"#fff", borderRadius:14, padding:"20px 20px 10px",
          border:"1px solid #e8edf5", boxShadow:"0 1px 3px rgba(0,0,0,0.04)" }}>
          <div style={{ fontWeight:700, fontSize:14, color:"#334155",
            fontFamily:"'Plus Jakarta Sans',sans-serif", marginBottom:16 }}>Spending Trend</div>
          <ResponsiveContainer width="100%" height={195}>
            <AreaChart data={trendData} margin={{top:0,right:4,left:-18,bottom:0}}>
              <defs>
                <linearGradient id="indigo" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%"  stopColor="#6366f1" stopOpacity={0.18}/>
                  <stop offset="100%" stopColor="#6366f1" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false}/>
              <XAxis dataKey="name" tick={{fill:"#94a3b8",fontSize:10,fontFamily:"JetBrains Mono"}}
                axisLine={false} tickLine={false}/>
              <YAxis tick={{fill:"#94a3b8",fontSize:10,fontFamily:"JetBrains Mono"}}
                axisLine={false} tickLine={false} tickFormatter={v=>fmtShort(v)}/>
              <Tooltip content={<ChartTip/>}/>
              <Area type="monotone" dataKey="total" name="Spent"
                stroke="#6366f1" fill="url(#indigo)" strokeWidth={2.5} dot={false} activeDot={{r:5,fill:"#6366f1"}}/>
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Category breakdown */}
        <div style={{ background:"#fff", borderRadius:14, padding:"20px",
          border:"1px solid #e8edf5", boxShadow:"0 1px 3px rgba(0,0,0,0.04)" }}>
          <div style={{ fontWeight:700, fontSize:14, color:"#334155",
            fontFamily:"'Plus Jakarta Sans',sans-serif", marginBottom:16 }}>By Category</div>
          <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
            {catData.slice(0,6).map(({name,value})=>{
              const pct  = total > 0 ? (value/total)*100 : 0;
              const col  = CAT_COLORS[name] || "#94a3b8";
              const bg   = CAT_BG[name]    || "#f8fafc";
              return (
                <div key={name}>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5, alignItems:"center" }}>
                    <div style={{ display:"flex", alignItems:"center", gap:7 }}>
                      <div style={{ width:8, height:8, borderRadius:2, background:col }}/>
                      <span style={{ fontSize:12, color:"#475569", fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:500 }}>{name}</span>
                    </div>
                    <span style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:11, color:col, fontWeight:500 }}>
                      {fmtShort(value)}
                    </span>
                  </div>
                  <div style={{ background:"#f1f5f9", borderRadius:6, height:6, overflow:"hidden" }}>
                    <div style={{ width:`${pct}%`, background:col, borderRadius:6, height:"100%",
                      transition:"width 0.7s cubic-bezier(.4,0,.2,1)" }}/>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Payment Sources */}
      <div style={{ background:"#fff", borderRadius:14, padding:"20px",
        border:"1px solid #e8edf5", boxShadow:"0 1px 3px rgba(0,0,0,0.04)" }}>
        <div style={{ fontWeight:700, fontSize:14, color:"#334155",
          fontFamily:"'Plus Jakarta Sans',sans-serif", marginBottom:16 }}>Payment Sources</div>
        <ResponsiveContainer width="100%" height={170}>
          <BarChart data={sourceData} layout="vertical" margin={{left:10,right:24,top:0,bottom:0}}>
            <XAxis type="number" tick={{fill:"#94a3b8",fontSize:10,fontFamily:"JetBrains Mono"}}
              axisLine={false} tickLine={false} tickFormatter={v=>fmtShort(v)}/>
            <YAxis type="category" dataKey="name" tick={{fill:"#64748b",fontSize:11,fontFamily:"Plus Jakarta Sans"}}
              axisLine={false} tickLine={false} width={90}/>
            <Tooltip content={<ChartTip/>}/>
            <Bar dataKey="value" name="Amount" radius={[0,6,6,0]} barSize={14}>
              {sourceData.map((_,i)=>(
                <Cell key={i} fill={["#6366f1","#0ea5e9","#8b5cf6","#14b8a6","#f97316","#ec4899","#94a3b8"][i%7]}/>
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

// ── Add Transaction ──────────────────────────────────────────────────────
function AddTransaction({ onAdd }) {
  const today = new Date().toISOString().split("T")[0];
  const blank = { date:today, amount:"", category:"SALARY", purpose:"",
                  source:"CASH", comment:"", invoiceNo:"", inputer:"" };
  const [form, setForm]       = useState(blank);
  const [success, setSuccess] = useState(false);
  const [error, setError]     = useState("");

  const set = (k,v) => setForm(f=>({...f,[k]:v}));

  const handleSubmit = () => {
    if (!form.amount || isNaN(parseFloat(form.amount))) { setError("Amount is required."); return; }
    if (!form.purpose.trim()) { setError("Purpose is required."); return; }
    setError("");
    onAdd({ ...form, amount: parseFloat(form.amount) });
    setSuccess(true);
    setForm(blank);
    setTimeout(()=>setSuccess(false), 2500);
  };

  const inp = {
    width:"100%", padding:"10px 13px",
    background:"#f8fafc", border:"1px solid #e2e8f0",
    borderRadius:9, color:"#1e293b", fontSize:13,
    fontFamily:"'Plus Jakarta Sans',sans-serif",
  };
  const lbl = {
    display:"block", color:"#64748b", fontSize:11, fontWeight:700,
    letterSpacing:"0.06em", textTransform:"uppercase",
    fontFamily:"'Plus Jakarta Sans',sans-serif", marginBottom:6,
  };
  const req = { color:"#f43f5e", marginLeft:2 };
  const opt = { color:"#94a3b8", fontWeight:400, fontSize:10, marginLeft:4 };

  return (
    <div className="fade-up" style={{ padding:"28px 30px", maxWidth:680 }}>
      <div style={{ marginBottom:26 }}>
        <h1 style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:24, fontWeight:800,
          color:"#1e293b", letterSpacing:"-0.025em" }}>Add Transaction</h1>
        <p style={{ color:"#94a3b8", fontSize:13, marginTop:3 }}>Record a new expense entry</p>
      </div>

      <div style={{ background:"#fff", borderRadius:16, padding:"28px",
        border:"1px solid #e8edf5", boxShadow:"0 1px 3px rgba(0,0,0,0.04), 0 4px 16px rgba(0,0,0,0.04)" }}>

        {/* Row 1: Date + Amount */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16, marginBottom:16 }}>
          <div>
            <label style={lbl}>Date <span style={req}>*</span></label>
            <input type="date" className="form-input" style={inp}
              value={form.date} onChange={e=>set("date",e.target.value)}/>
          </div>
          <div>
            <label style={lbl}>Amount (BDT) <span style={req}>*</span></label>
            <input type="number" className="form-input" style={inp} placeholder="e.g. 5000"
              value={form.amount} onChange={e=>set("amount",e.target.value)}/>
          </div>
        </div>

        {/* Row 2: Category + Source */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16, marginBottom:16 }}>
          <div>
            <label style={lbl}>Category <span style={req}>*</span></label>
            <select className="form-input" style={inp}
              value={form.category} onChange={e=>set("category",e.target.value)}>
              {CATEGORIES.map(c=><option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label style={lbl}>Payment Source <span style={req}>*</span></label>
            <select className="form-input" style={inp}
              value={form.source} onChange={e=>set("source",e.target.value)}>
              {SOURCES.map(s=><option key={s}>{s}</option>)}
            </select>
          </div>
        </div>

        {/* Row 3: Invoice No + Inputer's Name */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16, marginBottom:16 }}>
          <div>
            <label style={lbl}>Invoice No <span style={opt}>(optional)</span></label>
            <input type="text" className="form-input" style={inp} placeholder="e.g. INV-2026-001"
              value={form.invoiceNo} onChange={e=>set("invoiceNo",e.target.value)}/>
          </div>
          <div>
            <label style={lbl}>Inputer's Name <span style={opt}>(optional)</span></label>
            <input type="text" className="form-input" style={inp} placeholder="Who is recording this?"
              value={form.inputer} onChange={e=>set("inputer",e.target.value)}/>
          </div>
        </div>

        {/* Purpose */}
        <div style={{ marginBottom:16 }}>
          <label style={lbl}>Purpose / Description <span style={req}>*</span></label>
          <textarea className="form-input" style={{...inp, resize:"vertical", minHeight:72}}
            placeholder="Describe what this payment was for…"
            value={form.purpose} onChange={e=>set("purpose",e.target.value)}/>
        </div>

        {/* Comment */}
        <div style={{ marginBottom:22 }}>
          <label style={lbl}>Comment <span style={opt}>(optional)</span></label>
          <textarea className="form-input" style={{...inp, resize:"vertical", minHeight:52}}
            placeholder="Any additional notes…"
            value={form.comment} onChange={e=>set("comment",e.target.value)}/>
        </div>

        {/* Preview */}
        {form.amount && form.purpose && (
          <div style={{ background:"#f8faff", borderRadius:10, padding:"12px 16px",
            border:"1px solid #e0e7ff", marginBottom:18,
            display:"flex", alignItems:"center", justifyContent:"space-between", gap:12 }}>
            <div style={{ minWidth:0 }}>
              <div style={{ fontWeight:600, color:"#334155", fontSize:13,
                whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis",
                fontFamily:"'Plus Jakarta Sans',sans-serif" }}>
                {form.purpose.slice(0,55)}{form.purpose.length>55?"…":""}
              </div>
              <div style={{ display:"flex", gap:8, marginTop:6, flexWrap:"wrap", alignItems:"center" }}>
                <CatBadge cat={form.category}/>
                {form.source && <span style={{ fontSize:11, color:"#94a3b8" }}>{form.source}</span>}
                {form.invoiceNo && <span style={{ fontSize:11, color:"#a5b4fc", fontFamily:"'JetBrains Mono',monospace" }}>#{form.invoiceNo}</span>}
                {form.inputer  && <span style={{ fontSize:11, color:"#94a3b8" }}>by {form.inputer}</span>}
              </div>
            </div>
            <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:20,
              color:"#6366f1", fontWeight:600, flexShrink:0 }}>
              {fmtShort(parseFloat(form.amount)||0)}
            </div>
          </div>
        )}

        {error && (
          <div style={{ background:"#fff1f2", border:"1px solid #fecdd3", borderRadius:8,
            padding:"9px 14px", color:"#e11d48", fontSize:12, marginBottom:14,
            fontFamily:"'Plus Jakarta Sans',sans-serif" }}>⚠ {error}</div>
        )}

        <button className="submit-btn" onClick={handleSubmit}
          style={{ width:"100%", padding:"13px", border:"none", borderRadius:10, cursor:"pointer",
            background: success ? "#10b981" : "#6366f1", color:"#fff",
            fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:14, fontWeight:700, letterSpacing:"0.01em" }}>
          {success ? "✓  Transaction Recorded!" : "Record Transaction →"}
        </button>
      </div>
    </div>
  );
}

// ── Transactions ─────────────────────────────────────────────────────────
function Transactions({ transactions, onDelete }) {
  const [search,    setSearch]    = useState("");
  const [filterCat, setFilterCat] = useState("ALL");
  const [sortBy,    setSortBy]    = useState("date-desc");
  const [confirm,   setConfirm]   = useState(null);

  const list = useMemo(() => {
    let a = [...transactions];
    if (search) {
      const q = search.toLowerCase();
      a = a.filter(t =>
        t.purpose.toLowerCase().includes(q)  ||
        (t.comment||"").toLowerCase().includes(q) ||
        (t.source||"").toLowerCase().includes(q)  ||
        (t.invoiceNo||"").toLowerCase().includes(q)||
        (t.inputer||"").toLowerCase().includes(q)
      );
    }
    if (filterCat !== "ALL") a = a.filter(t => t.category === filterCat);
    if (sortBy === "date-desc")   a.sort((a,b) => b.date.localeCompare(a.date));
    if (sortBy === "date-asc")    a.sort((a,b) => a.date.localeCompare(b.date));
    if (sortBy === "amount-desc") a.sort((a,b) => b.amount - a.amount);
    if (sortBy === "amount-asc")  a.sort((a,b) => a.amount - b.amount);
    return a;
  }, [transactions, search, filterCat, sortBy]);

  const total = list.reduce((s,t) => s+t.amount, 0);

  const sel = {
    padding:"8px 12px", background:"#fff", border:"1px solid #e2e8f0",
    borderRadius:9, color:"#475569", fontSize:12, cursor:"pointer",
    fontFamily:"'Plus Jakarta Sans',sans-serif", boxShadow:"0 1px 2px rgba(0,0,0,0.04)"
  };

  const COL = "100px 1fr 130px 90px 100px 80px 32px";

  return (
    <div className="fade-up" style={{ padding:"28px 30px", maxWidth:1080 }}>
      {/* Header */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-end", marginBottom:22 }}>
        <div>
          <h1 style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:24, fontWeight:800,
            color:"#1e293b", letterSpacing:"-0.025em" }}>All Transactions</h1>
          <p style={{ color:"#94a3b8", fontSize:13, marginTop:3 }}>
            {list.length} entries · Total&nbsp;
            <span style={{ fontFamily:"'JetBrains Mono',monospace", color:"#6366f1", fontWeight:600 }}>
              {fmt(total)}
            </span>
          </p>
        </div>
      </div>

      {/* Filter bar */}
      <div style={{ display:"flex", gap:10, marginBottom:18, flexWrap:"wrap" }}>
        <input className="search-input" style={{ flex:"1 1 220px", padding:"8px 14px",
          background:"#fff", border:"1px solid #e2e8f0", borderRadius:9,
          color:"#334155", fontSize:13, fontFamily:"'Plus Jakarta Sans',sans-serif",
          boxShadow:"0 1px 2px rgba(0,0,0,0.04)", minWidth:160 }}
          placeholder="🔍  Search purpose, invoice, inputer…"
          value={search} onChange={e=>setSearch(e.target.value)}/>
        <select style={sel} value={filterCat} onChange={e=>setFilterCat(e.target.value)}>
          <option value="ALL">All Categories</option>
          {CATEGORIES.map(c=><option key={c}>{c}</option>)}
        </select>
        <select style={sel} value={sortBy} onChange={e=>setSortBy(e.target.value)}>
          <option value="date-desc">Date ↓ Newest</option>
          <option value="date-asc">Date ↑ Oldest</option>
          <option value="amount-desc">Amount ↓ Highest</option>
          <option value="amount-asc">Amount ↑ Lowest</option>
        </select>
      </div>

      {/* Table card */}
      <div style={{ background:"#fff", borderRadius:14, border:"1px solid #e8edf5",
        overflow:"hidden", boxShadow:"0 1px 3px rgba(0,0,0,0.04)" }}>

        {/* Table header */}
        <div style={{ display:"grid", gridTemplateColumns:COL, padding:"10px 18px",
          borderBottom:"2px solid #f1f5f9", background:"#f8fafc" }}>
          {["Date","Purpose / Description","Category","Source","Invoice No","Inputer",""].map((h,i)=>(
            <div key={i} style={{ fontSize:10, fontWeight:800, color:"#94a3b8",
              letterSpacing:"0.07em", textTransform:"uppercase",
              fontFamily:"'Plus Jakarta Sans',sans-serif" }}>{h}</div>
          ))}
        </div>

        {/* Rows */}
        <div style={{ maxHeight:500, overflowY:"auto" }}>
          {list.length === 0 ? (
            <div style={{ padding:"48px", textAlign:"center", color:"#94a3b8",
              fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:14 }}>
              No transactions found
            </div>
          ) : list.map((t,i)=>(
            <div key={t.id} className="tr-row"
              style={{ display:"grid", gridTemplateColumns:COL, padding:"11px 18px",
                borderBottom: i<list.length-1 ? "1px solid #f8fafc":"none",
                alignItems:"center", background:"#fff" }}>
              <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:11, color:"#94a3b8" }}>
                {t.date}
              </div>
              <div style={{ minWidth:0 }}>
                <div style={{ fontSize:12.5, fontWeight:600, color:"#334155",
                  fontFamily:"'Plus Jakarta Sans',sans-serif",
                  whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis", maxWidth:280 }}>
                  {t.purpose}
                </div>
                {t.comment && (
                  <div style={{ fontSize:11, color:"#94a3b8", marginTop:2,
                    fontFamily:"'JetBrains Mono',monospace", fontStyle:"italic",
                    whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis", maxWidth:280 }}>
                    {t.comment}
                  </div>
                )}
                {/* Amount inline on small text */}
                <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:12,
                  color:"#6366f1", fontWeight:600, marginTop:2 }}>
                  {fmt(t.amount)}
                </div>
              </div>
              <div><CatBadge cat={t.category}/></div>
              <div style={{ fontSize:12, color:"#64748b", fontFamily:"'Plus Jakarta Sans',sans-serif",
                whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>
                {t.source || "—"}
              </div>
              <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:11,
                color: t.invoiceNo ? "#6366f1":"#cbd5e1" }}>
                {t.invoiceNo ? `#${t.invoiceNo}` : "—"}
              </div>
              <div style={{ fontSize:12, color:"#64748b", fontFamily:"'Plus Jakarta Sans',sans-serif",
                whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>
                {t.inputer || "—"}
              </div>
              <div>
                {confirm === t.id ? (
                  <div style={{ display:"flex", gap:3 }}>
                    <button onClick={()=>{ onDelete(t.id); setConfirm(null); }}
                      style={{ background:"#fef2f2", border:"1px solid #fecaca", borderRadius:5,
                        color:"#ef4444", fontSize:10, padding:"2px 6px", cursor:"pointer", fontWeight:700 }}>✓</button>
                    <button onClick={()=>setConfirm(null)}
                      style={{ background:"#f8fafc", border:"1px solid #e2e8f0", borderRadius:5,
                        color:"#94a3b8", fontSize:10, padding:"2px 6px", cursor:"pointer" }}>✗</button>
                  </div>
                ) : (
                  <button className="del-btn" onClick={()=>setConfirm(t.id)}
                    style={{ background:"#fef2f2", border:"1px solid #fecaca",
                      borderRadius:6, color:"#f87171", fontSize:13,
                      padding:"2px 7px", cursor:"pointer", lineHeight:1 }}>×</button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        {list.length > 0 && (
          <div style={{ display:"grid", gridTemplateColumns:COL, padding:"10px 18px",
            borderTop:"2px solid #f1f5f9", background:"#f8fafc" }}>
            <div/>
            <div style={{ fontSize:12, color:"#94a3b8", fontFamily:"'Plus Jakarta Sans',sans-serif" }}>
              {list.length} records shown
            </div>
            <div/><div/><div/><div/>
            <div/>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Root ─────────────────────────────────────────────────────────────────
export default function App() {
  const [page,         setPage]         = useState("dashboard");
  const [transactions, setTransactions] = useState([]);
  const [loaded,       setLoaded]       = useState(false);

  useEffect(() => {
    try {
      const existing = localStorage.getItem(STORAGE_KEY);
      if (existing) {
        setTransactions(JSON.parse(existing));
        setLoaded(true); return;
      }
      const seeded = localStorage.getItem(SEED_KEY);
      if (!seeded) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED));
        localStorage.setItem(SEED_KEY, "1");
        setTransactions(SEED);
      }
    } catch { setTransactions(SEED); }
    setLoaded(true);
  }, []);

  const save = useCallback((txns) => {
    setTransactions(txns);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(txns)); } catch {}
  }, []);

  const addTransaction    = useCallback((t)  => save([...transactions, {...t, id:uid()}]), [transactions, save]);
  const deleteTransaction = useCallback((id) => save(transactions.filter(t=>t.id!==id)),  [transactions, save]);

  const NAV = [
    { id:"dashboard",    icon:"◈", label:"Dashboard"        },
    { id:"add",          icon:"+", label:"Add Transaction"   },
    { id:"transactions", icon:"≡", label:"All Transactions"  },
  ];

  if (!loaded) return (
    <div style={{ height:"100vh", background:"#f0f4f8", display:"flex",
      alignItems:"center", justifyContent:"center",
      fontFamily:"'Plus Jakarta Sans',sans-serif", color:"#94a3b8", fontSize:14, gap:10 }}>
      <div style={{ width:20, height:20, border:"2px solid #6366f1",
        borderTopColor:"transparent", borderRadius:"50%",
        animation:"spin 0.7s linear infinite" }}/>
      Loading Mediholics Finance Tracker…
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  const allTotal = transactions.reduce((s,t)=>s+t.amount,0);

  return (
    <div style={{ display:"flex", height:"100vh", background:"#f0f4f8", overflow:"hidden" }}>
      <style>{CSS}</style>

      {/* Sidebar */}
      <aside style={{ width:226, background:"#1e293b",
        display:"flex", flexDirection:"column", flexShrink:0,
        boxShadow:"2px 0 20px rgba(0,0,0,0.08)" }}>

        {/* Brand */}
        <div style={{ padding:"22px 20px 18px", borderBottom:"1px solid rgba(255,255,255,0.07)" }}>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <div style={{ width:36, height:36, background:"linear-gradient(135deg,#6366f1,#8b5cf6)",
              borderRadius:10, display:"flex", alignItems:"center",
              justifyContent:"center", color:"#fff", fontSize:17, fontWeight:800, flexShrink:0 }}>M</div>
            <div>
              <div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:13,
                fontWeight:800, color:"#f8fafc", letterSpacing:"-0.01em", lineHeight:1.2 }}>
                Mediholics
              </div>
              <div style={{ fontSize:10, color:"#64748b", fontFamily:"'JetBrains Mono',monospace",
                letterSpacing:"0.06em", textTransform:"uppercase" }}>Finance Tracker</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex:1, padding:"14px 12px" }}>
          {NAV.map(n=>(
            <div key={n.id} className={`nav-item ${page===n.id?"active":""}`}
              onClick={()=>setPage(n.id)}
              style={{ display:"flex", alignItems:"center", gap:11, padding:"10px 12px",
                marginBottom:3, color: page===n.id ? "#e2e8f0":"#64748b",
                fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:13.5,
                fontWeight: page===n.id ? 600 : 400, userSelect:"none" }}>
              <span className="nav-icon" style={{ fontSize:16, width:18, textAlign:"center",
                color: page===n.id?"#a5b4fc":"#475569" }}>{n.icon}</span>
              {n.label}
            </div>
          ))}
        </nav>

        {/* Sidebar footer */}
        <div style={{ padding:"14px 18px", borderTop:"1px solid rgba(255,255,255,0.06)" }}>
          <div style={{ background:"rgba(99,102,241,0.1)", borderRadius:10, padding:"12px 14px" }}>
            <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:11, color:"#a5b4fc",
              marginBottom:2, letterSpacing:"0.03em" }}>All-time spend</div>
            <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:17,
              color:"#e2e8f0", fontWeight:600 }}>{fmtShort(allTotal)}</div>
            <div style={{ fontSize:10, color:"#475569", marginTop:3,
              fontFamily:"'Plus Jakarta Sans',sans-serif" }}>
              {transactions.length} transactions
            </div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main style={{ flex:1, overflowY:"auto", background:"#f0f4f8" }}>
        {page === "dashboard"    && <Dashboard    transactions={transactions}/>}
        {page === "add"          && <AddTransaction onAdd={addTransaction}/>}
        {page === "transactions" && <Transactions  transactions={transactions} onDelete={deleteTransaction}/>}
      </main>
    </div>
  );
}
