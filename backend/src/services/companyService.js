import mongoose from "mongoose";
import Company from "../models/Company.js";

export const createCompany = async (data) => {
  const {
    name,
    website,
    industry,
    location,
    description,
    contactPerson,
    contactEmail,
    contactPhone,
  } = data;

  if (typeof name !== "string" || !name.trim()) {
    throw new Error("Company name is required");
  }

  const company = await Company.create({
    name: name.trim(),
    website,
    industry,
    location,
    description,
    contactPerson,
    contactEmail,
    contactPhone,
  });

  return company;
};

export const getAllCompanies = async ({
  page = 1,
  limit = 10,
  search = "",
} = {}) => {
  page = Math.max(1, Number(page) || 1);
  limit = Math.min(100, Math.max(1, Number(limit) || 10));

  const filter = {};

  if (search.trim()) {
    const escapedSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    filter.name = { $regex: escapedSearch, $options: "i" };
  }

  const [companies, total] = await Promise.all([
    Company.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),

    Company.countDocuments(filter),
  ]);

  return {
    companies,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getCompanyById = async (companyId) => {
  if (!mongoose.isValidObjectId(companyId)) {
    throw new Error("Invalid company ID");
  }

  return Company.findById(companyId);
};

export const updateCompany = async (companyId, data) => {
  if (!mongoose.isValidObjectId(companyId)) {
    throw new Error("Invalid company ID");
  }

  const allowedFields = [
    "name",
    "website",
    "industry",
    "location",
    "description",
    "contactPerson",
    "contactEmail",
    "contactPhone",
    "isActive",
  ];

  const updates = {};

  for (const field of allowedFields) {
    if (data[field] !== undefined) {
      updates[field] = data[field];
    }
  }

  if (typeof updates.name === "string") {
    updates.name = updates.name.trim();
  }

  const company = await Company.findByIdAndUpdate(
    companyId,
    { $set: updates },
    { new: true, runValidators: true },
  );

  if (!company) {
    throw new Error("Company not found");
  }

  return company;
};

export const deactivateCompany = async (companyId) => {
  if (!mongoose.isValidObjectId(companyId)) {
    throw new Error("Invalid company ID");
  }

  const company = await Company.findByIdAndUpdate(
    companyId,
    { isActive: false },
    { new: true },
  );

  if (!company) {
    throw new Error("Company not found");
  }

  return company;
};
