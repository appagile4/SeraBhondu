import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "../models/User.js";
import Advertisement from "../models/Advertisement.js";
import { connectDB } from "../config/db.js";

dotenv.config();

const seedApprovedAds = async () => {
  await connectDB();

  // 1. Approve all existing rejected/pending sample ads
  const updateRes = await Advertisement.updateMany(
    { status: { $ne: "approved" } },
    { $set: { status: "approved", approvedAt: new Date() } }
  );
  console.log(`✓ Updated ${updateRes.modifiedCount} ads to approved.`);

  // 2. Find a verified seller
  let seller = await User.findOne({ isVerified: true, role: { $in: ["user", "superadmin"] } });
  if (!seller) {
    seller = await User.findOne();
  }

  const newAds = [
    {
      title: "Yamaha R15 V4 Racing Blue 2023",
      slug: `yamaha-r15-v4-racing-blue-2023-${Date.now().toString().slice(-4)}`,
      description: "Yamaha R15 V4 Racing Blue edition with Dual Channel ABS, Quickshifter, Assist & Slipper clutch, and inverted front fork. Single owner driven, only 5,200 km, showroom condition with all papers up to date.",
      price: 485000,
      category: "bikes",
      subCategory: "motorcycles",
      condition: "Used",
      images: [
        { url: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=800&q=80" },
        { url: "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=800&q=80" },
      ],
      location: {
        state: "Dhaka Division",
        city: "Dhaka",
        area: "Dhanmondi",
        pincode: "1209",
      },
      seller: seller._id,
      sellerContact: {
        name: seller.name,
        phone: seller.phone || "+880 1712 345678",
        email: seller.email,
      },
      attributes: {
        Brand: "Yamaha",
        Model: "R15 V4",
        Year: "2023",
        EngineCapacity: "155cc",
        Condition: "Used",
      },
      status: "approved",
      isFeatured: true,
      approvedAt: new Date(),
    },
    {
      title: "Yamaha R15 V3 Dual Channel ABS 2022",
      slug: `yamaha-r15-v3-dual-channel-abs-2022-${Date.now().toString().slice(-4)}`,
      description: "Yamaha YZF R15 V3 in mint condition with Dual ABS in Chattogram. Smooth liquid-cooled 155cc engine with VVA, excellent mileage, Chattogram Metro registration, all taxes cleared.",
      price: 395000,
      category: "bikes",
      subCategory: "motorcycles",
      condition: "Used",
      images: [
        { url: "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=800&q=80" },
      ],
      location: {
        state: "Chattogram Division",
        city: "Chattogram",
        area: "GEC Circle",
        pincode: "4000",
      },
      seller: seller._id,
      sellerContact: {
        name: seller.name,
        phone: seller.phone || "+880 1812 345678",
        email: seller.email,
      },
      attributes: {
        Brand: "Yamaha",
        Model: "R15 V3",
        Year: "2022",
        Condition: "Used",
      },
      status: "approved",
      isFeatured: true,
      approvedAt: new Date(),
    },
    {
      title: "Toyota Corolla Altis 1.8 2021",
      slug: `toyota-corolla-altis-18-2021-${Date.now().toString().slice(-4)}`,
      description: "Toyota Corolla Altis 1.8 sedan in Chattogram. Push button start, plush leather upholstery, cruise control, multi-function steering, pristine white color, Chattogram Metro registration.",
      price: 2850000,
      category: "cars",
      subCategory: "sedans",
      condition: "Used",
      images: [
        { url: "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80" },
      ],
      location: {
        state: "Chattogram Division",
        city: "Chattogram",
        area: "Agrabad",
        pincode: "4100",
      },
      seller: seller._id,
      sellerContact: {
        name: seller.name,
        phone: seller.phone || "+880 1812 345678",
        email: seller.email,
      },
      attributes: {
        Brand: "Toyota",
        Model: "Corolla Altis",
        Year: "2021",
        Condition: "Used",
      },
      status: "approved",
      isFeatured: true,
      approvedAt: new Date(),
    },
    {
      title: "Samsung Galaxy S23 Ultra 5G 256GB",
      slug: `samsung-galaxy-s23-ultra-5g-256gb-${Date.now().toString().slice(-4)}`,
      description: "Samsung Galaxy S23 Ultra Phantom Black with 200MP camera, built-in S-Pen, Dynamic AMOLED 2X 120Hz display, 12GB RAM, 256GB storage. Comes with original box and fast charger.",
      price: 89000,
      category: "mobiles",
      subCategory: "smartphones",
      condition: "Used",
      images: [
        { url: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=800&q=80" },
      ],
      location: {
        state: "Chattogram Division",
        city: "Chattogram",
        area: "Nasirabad",
        pincode: "4000",
      },
      seller: seller._id,
      sellerContact: {
        name: seller.name,
        phone: seller.phone || "+880 1812 345678",
        email: seller.email,
      },
      attributes: {
        Brand: "Samsung",
        Model: "Galaxy S23 Ultra",
        Condition: "Used",
      },
      status: "approved",
      isFeatured: true,
      approvedAt: new Date(),
    },
    {
      title: "Apple MacBook Air M2 256GB Space Gray",
      slug: `apple-macbook-air-m2-256gb-space-gray-${Date.now().toString().slice(-4)}`,
      description: "Apple MacBook Air M2 chip, 13.6-inch Liquid Retina display, 8GB unified memory, 256GB SSD, MagSafe charging port. 100% battery health, only 28 cycle counts. Original box and accessories.",
      price: 102000,
      category: "electronics",
      subCategory: "laptops-computers",
      condition: "Used",
      images: [
        { url: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80" },
      ],
      location: {
        state: "Dhaka Division",
        city: "Dhaka",
        area: "Gulshan-1",
        pincode: "1212",
      },
      seller: seller._id,
      sellerContact: {
        name: seller.name,
        phone: seller.phone || "+880 1712 345678",
        email: seller.email,
      },
      attributes: {
        Brand: "Apple",
        Model: "MacBook Air M2",
        Condition: "Used",
      },
      status: "approved",
      isFeatured: true,
      approvedAt: new Date(),
    },
  ];

  for (const adData of newAds) {
    const existing = await Advertisement.findOne({ title: adData.title });
    if (!existing) {
      await Advertisement.create(adData);
      console.log(`✓ Created new ad: ${adData.title}`);
    } else {
      await Advertisement.updateOne({ _id: existing._id }, { $set: { status: "approved", isFeatured: true } });
      console.log(`✓ Updated existing ad: ${adData.title}`);
    }
  }

  const approvedCount = await Advertisement.countDocuments({ status: "approved" });
  console.log(`TOTAL APPROVED ADS IN DB: ${approvedCount}`);
  process.exit(0);
};

seedApprovedAds().catch((err) => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
