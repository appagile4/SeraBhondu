export interface CityLocation {
  id: string;
  name: string;
  state: string;
  nameBn?: string;
  popular?: boolean;
  aliases?: string[];
}

export const BANGLADESH_DIVISIONS: string[] = [
  "Dhaka Division",
  "Chattogram Division",
  "Rajshahi Division",
  "Khulna Division",
  "Barishal Division",
  "Sylhet Division",
  "Rangpur Division",
  "Mymensingh Division",
];

export const BANGLADESH_DIVISIONS_BN: Record<string, string> = {
  "Dhaka Division": "ঢাকা বিভাগ",
  "Chattogram Division": "চট্টগ্রাম বিভাগ",
  "Rajshahi Division": "রাজশাহী বিভাগ",
  "Khulna Division": "খুলনা বিভাগ",
  "Barishal Division": "বরিশাল বিভাগ",
  "Sylhet Division": "সিলেট বিভাগ",
  "Rangpur Division": "রংপুর বিভাগ",
  "Mymensingh Division": "ময়মনসিংহ বিভাগ",
};

export const POPULAR_CITIES: CityLocation[] = [
  { id: "all-bangladesh", name: "All Bangladesh", state: "Bangladesh", nameBn: "সমগ্র বাংলাদেশ", popular: true, aliases: ["all", "bangladesh", "bd", "বাংলাদেশ", "সব", "সমগ্র"] },
  { id: "dhaka", name: "Dhaka", state: "Dhaka Division", nameBn: "ঢাকা", popular: true, aliases: ["daka", "dhaka", "dacca", "দাকা", "ঢাকা"] },
  { id: "chattogram", name: "Chattogram", state: "Chattogram Division", nameBn: "চট্টগ্রাম", popular: true, aliases: ["chittagong", "ctg", "chatro", "চাটগাঁ", "চিটাগাং", "চট্টগ্রাম"] },
  { id: "sylhet", name: "Sylhet", state: "Sylhet Division", nameBn: "সিলেট", popular: true, aliases: ["silhet", "shilhot", "সিলেট"] },
  { id: "rajshahi", name: "Rajshahi", state: "Rajshahi Division", nameBn: "রাজশাহী", popular: true, aliases: ["rajsahi", "rajshahi", "রাজশাহী"] },
  { id: "khulna", name: "Khulna", state: "Khulna Division", nameBn: "খুলনা", popular: true, aliases: ["kulna", "khulna", "খুলনা"] },
  { id: "barishal", name: "Barishal", state: "Barishal Division", nameBn: "বরিশাল", popular: true, aliases: ["barisal", "বরিশাল"] },
  { id: "rangpur", name: "Rangpur", state: "Rangpur Division", nameBn: "রংপুর", popular: true, aliases: ["rongpur", "রংপুর"] },
  { id: "mymensingh", name: "Mymensingh", state: "Mymensingh Division", nameBn: "ময়মনসিংহ", popular: true, aliases: ["mymensing", "moymonsingho", "ময়মনসিংহ", "ময়মনসিংহ"] },
  { id: "gazipur", name: "Gazipur", state: "Dhaka Division", nameBn: "গাজীপুর", popular: true, aliases: ["gajipur", "gazipoor", "গাজীপুর"] },
  { id: "narayanganj", name: "Narayanganj", state: "Dhaka Division", nameBn: "নারায়ণগঞ্জ", popular: true, aliases: ["narayangonj", "নারায়নগঞ্জ", "নারায়ণগঞ্জ"] },
  { id: "cumilla", name: "Cumilla", state: "Chattogram Division", nameBn: "কুমিল্লা", popular: true, aliases: ["comilla", "কুমিল্লা"] },
  { id: "bogura", name: "Bogura", state: "Rajshahi Division", nameBn: "বগুড়া", popular: true, aliases: ["bogra", "বগুড়া", "বগুড়া"] },
  { id: "coxsbazar", name: "Cox's Bazar", state: "Chattogram Division", nameBn: "কক্সবাজার", popular: true, aliases: ["coxs bazar", "cox bazar", "coxsbazar", "কক্স বাজার", "কক্সবাজার"] },
  { id: "tangail", name: "Tangail", state: "Dhaka Division", nameBn: "টাঙ্গাইল", popular: false, aliases: ["tangail", "টাঙ্গাইল"] },
  { id: "faridpur", name: "Faridpur", state: "Dhaka Division", nameBn: "ফরিদপুর", popular: false, aliases: ["foridpur", "ফরিদপুর"] },
  { id: "jashore", name: "Jashore", state: "Khulna Division", nameBn: "যশোর", popular: false, aliases: ["jessore", "যশোর"] },
  { id: "kushtia", name: "Kushtia", state: "Khulna Division", nameBn: "কুষ্টিয়া", popular: false, aliases: ["kustia", "কুষ্টিয়া", "কুষ্টিয়া"] },
  { id: "dinajpur", name: "Dinajpur", state: "Rangpur Division", nameBn: "দিনাজপুর", popular: false, aliases: ["dinajpoor", "দিনাজপুর"] },
  { id: "feni", name: "Feni", state: "Chattogram Division", nameBn: "ফেনী", popular: false, aliases: ["feni", "ফেনী", "ফেনি"] },
  { id: "noakhali", name: "Noakhali", state: "Chattogram Division", nameBn: "নোয়াখালী", popular: false, aliases: ["noakhaly", "নোয়াখালী", "নোয়াখালী"] },
  { id: "brahmanbaria", name: "Brahmanbaria", state: "Chattogram Division", nameBn: "ব্রাহ্মণবাড়িয়া", popular: false, aliases: ["bbaria", "b-baria", "ব্রাহ্মণবাড়িয়া", "ব্রাহ্মণবাড়িয়া"] },
  { id: "pabna", name: "Pabna", state: "Rajshahi Division", nameBn: "পাবনা", popular: false, aliases: ["pabna", "পাবনা"] },
  { id: "sirajganj", name: "Sirajganj", state: "Rajshahi Division", nameBn: "সিরাজগঞ্জ", popular: false, aliases: ["sirajgonj", "সিরাজগঞ্জ"] },
  { id: "moulvibazar", name: "Moulvibazar", state: "Sylhet Division", nameBn: "মৌলভীবাজার", popular: false, aliases: ["moulvi bazar", "maulvibazar", "মৌলভীবাজার"] },
  { id: "habiganj", name: "Habiganj", state: "Sylhet Division", nameBn: "হবিগঞ্জ", popular: false, aliases: ["habigonj", "হবিগঞ্জ"] },
  { id: "jamalpur", name: "Jamalpur", state: "Mymensingh Division", nameBn: "জামালপুর", popular: false, aliases: ["jamalpur", "জামালপুর"] },
];
