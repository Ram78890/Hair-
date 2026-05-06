/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DayPlan, Remedy, JuiceDay } from './types';

export const WEEKLY_PROGRAMS = [
  { week: 1, name: "Hair Fall Control", goal: "Balon Ka Girna Rokein" },
  { week: 2, name: "Growth Activation", goal: "Naye Baal Ugayein" },
  { week: 3, name: "Strength & Thickness", goal: "Baal Majboot Banayein" },
  { week: 4, name: "Shine & Maintenance", goal: "Chamach Aur Dekhbhal" },
];

export const REMEDIES: Remedy[] = [
  {
    title: "Amla (Juice/Powder)",
    usage: "1 chammach amla powder pani ke sath ya juice piyein.",
    when: "Subah khali pet (Morning empty stomach)",
    benefit: "Vitamin C se baal majboot hote hain.",
    icon: "ShinyHair"
  },
  {
    title: "Onion Juice (Pyaj ka Ras)",
    usage: "Pyaj ka ras nikal kar scalp par lagayein.",
    when: "Hafte mein 2 baar, nahane se 30 min pehle.",
    benefit: "Naye baal ugane mein madad karta hai.",
    icon: "Onion"
  },
  {
    title: "Rosemary Oil",
    usage: "Coconut oil mein 2-3 drops rosemary oil milakar lagayein.",
    when: "Sone se pehle massage karein.",
    benefit: "Blood circulation badhata hai.",
    icon: "Droplet"
  },
  {
    title: "Coconut Oil Massage",
    usage: "Halke hatho se scalp par massage karein.",
    when: "Daily raat ko ya nahane se pehle.",
    benefit: "Scalp ko nutrition milta hai.",
    icon: "PalmTree"
  },
  {
    title: "Aloe Vera Gel",
    usage: "Fresh aloe vera gel scalp par lagayein.",
    when: "Hafte mein 1-2 baar.",
    benefit: "Dandruff kam karta hai aur cold feel deta hai.",
    icon: "Leaf"
  }
];

export const JUICE_PLAN: JuiceDay[] = [
  { day: "Day 1", juice: "Amla Juice", benefit: "Vitamin C booster" },
  { day: "Day 2", juice: "Carrot + Beetroot", benefit: "Iron & Blood flow" },
  { day: "Day 3", juice: "Spinach Juice", benefit: "Protein & Biotin" },
  { day: "Day 4", juice: "Amla + Aloe Vera", benefit: "Detox & Shine" },
  { day: "Day 5", juice: "Orange Juice", benefit: "Collagan growth" },
  { day: "Day 6", juice: "Mixed Fruit Juice", benefit: "All vitamins" },
  { day: "Day 7", juice: "Rest Day", benefit: "Only Pani (Water)" }
];

export const MEDICAL_OPTIONS = [
  {
    name: "Minoxidil",
    warning: "Doctor se pooch kar hi use karein (Use only with doctor advice)",
    note: "Results ke liye consistency chahiye."
  },
  {
    name: "Biotin Supplements",
    warning: "Phaltu na khaein, doctor se consult karein.",
    note: "Vitamin deficiency mein kaam ata hai."
  }
];

// Helper to generate 30 days based on the prompt's weekly structure
export const generate30DayProgram = (): DayPlan[] => {
  const plans: DayPlan[] = [];
  for (let i = 1; i <= 30; i++) {
    let week = Math.ceil(i / 7);
    if (week > 4) week = 4;
    
    let weekName = WEEKLY_PROGRAMS[week - 1].name;
    
    plans.push({
      day: i,
      weekName,
      morning: {
        time: "7 AM",
        task: i <= 7 ? "Amla Juice Piyein" : i <= 14 ? "Beetroot + Carrot Juice" : i <= 21 ? "Protein Shake/Shake" : "Almonds + Milk",
        icon: "Sun",
        benefit: "Detox aur Growth start karne ke liye."
      },
      afternoon: {
        time: "1 PM",
        task: "Healthy Lunch (Dal, Roti, Salad)",
        icon: "Utensils",
        benefit: "Din bhar ki energy aur protein."
      },
      evening: {
        time: "6 PM",
        task: i <= 14 ? "Flax seeds (Alsi)" : "Pumpkin seeds (Kaddu ke beej)",
        icon: "Coffee",
        benefit: "Omega-3 and Minerals."
      },
      night: {
        time: "9 PM",
        task: "Scalp Massage + Rosemary Oil",
        icon: "Moon",
        benefit: "Baalon ki jado ko majboot banata hai."
      }
    });
  }
  return plans;
};

export const THIRTY_DAY_PROGRAM = generate30DayProgram();
