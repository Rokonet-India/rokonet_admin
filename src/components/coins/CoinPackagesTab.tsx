"use client";

import ConfirmDialog from "@/components/common/ConfirmDialog";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import {
  createCoinPackageApi,
  deleteCoinPackageApi,
  updateCoinPackageApi,
} from "@/services/coinService";
import { CoinPackage, CoinPackageApiItem, TargetAudience } from "@/types/coins";
import React, { useMemo, useState } from "react";

interface CoinPackagesTabProps {
  packages: CoinPackage[];
  apiPackages?: CoinPackageApiItem[];
  isLoading?: boolean;
  onRefresh?: () => void;
  onAddPackage: (pkg: Omit<CoinPackage, "id" | "createdAt">) => void;
  onPackageCreated?: (apiPackage: CoinPackageApiItem, fullPkg?: CoinPackage) => void;
  onPackageUpdated?: (apiPackage: CoinPackageApiItem, fullPkg?: CoinPackage) => void;
  onPackageDeleted?: (id: string) => void;
  onUpdatePackage: (id: string, updates: Partial<CoinPackage>) => void;
  onDeletePackage: (id: string) => void;
}

interface PackageFormData {
  name: string;
  description: string;
  coins: number;
  bonusCoins: number;
  price: number;
  currency: string;
  targetAudience: TargetAudience;
  validityDays: number;
  badge: string;
  isActive: boolean;
  features: string[];
  displayOrder: number;
}

const DEFAULT_FORM_DATA: PackageFormData = {
  name: "",
  description: "",
  coins: 10,
  bonusCoins: 0,
  price: 249,
  currency: "INR",
  targetAudience: "all",
  validityDays: 30,
  badge: "",
  isActive: true,
  features: [
    "Instant wallet credit upon payment",
    "Unlock Digital Reminders and Job applications",
  ],
  displayOrder: 0,
};

export default function CoinPackagesTab({
  packages,
  apiPackages = [],
  isLoading = false,
  onRefresh,
  onAddPackage,
  onPackageCreated,
  onPackageUpdated,
  onPackageDeleted,
  onUpdatePackage,
  onDeletePackage,
}: CoinPackagesTabProps) {
  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [audienceFilter, setAudienceFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingPackageId, setEditingPackageId] = useState<string | null>(null);
  const [formData, setFormData] = useState<PackageFormData>(DEFAULT_FORM_DATA);
  const [newFeatureInput, setNewFeatureInput] = useState("");
  const [formError, setFormError] = useState("");

  // Delete state
  const [packageToDelete, setPackageToDelete] = useState<CoinPackage | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Filtered packages
  const filteredPackages = useMemo(() => {
    return packages.filter((pkg) => {
      const matchesSearch =
        pkg.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (pkg.description &&
          pkg.description.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesAudience =
        audienceFilter === "all" || pkg.targetAudience === audienceFilter;

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" ? pkg.isActive : !pkg.isActive);

      return matchesSearch && matchesAudience && matchesStatus;
    });
  }, [packages, searchQuery, audienceFilter, statusFilter]);

  // Open modal for new package
  const handleOpenAdd = () => {
    setEditingPackageId(null);
    setFormData({
      ...DEFAULT_FORM_DATA,
      displayOrder: packages.length,
    });
    setNewFeatureInput("");
    setFormError("");
    setIsModalOpen(true);
  };

  // Open modal for editing
  const handleOpenEdit = (pkg: CoinPackage) => {
    setEditingPackageId(pkg.id);
    setFormData({
      name: pkg.name,
      description: pkg.description || "",
      coins: pkg.coins,
      bonusCoins: pkg.bonusCoins,
      price: pkg.price,
      currency:
        pkg.currency === "₹"
          ? "rupee"
          : pkg.currency?.toLowerCase() === "rupee"
          ? "rupee"
          : pkg.currency || "rupee",
      targetAudience: pkg.targetAudience,
      validityDays: pkg.validityDays,
      badge: pkg.badge || "",
      isActive: pkg.isActive,
      features: [...pkg.features],
      displayOrder: pkg.displayOrder ?? 0,
    });
    setNewFeatureInput("");
    setFormError("");
    setIsModalOpen(true);
  };


  // Add perk item to form
  const handleAddFeature = () => {
    const trimmed = newFeatureInput.trim();
    if (!trimmed) return;
    if (formData.features.includes(trimmed)) return;
    setFormData((prev) => ({
      ...prev,
      features: [...prev.features, trimmed],
    }));
    setNewFeatureInput("");
  };

  // Remove perk item from form
  const handleRemoveFeature = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index),
    }));
  };

  // Save Add/Edit
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setFormError("Please enter a package name.");
      return;
    }
    if (formData.coins <= 0) {
      setFormError("Base coins must be greater than 0.");
      return;
    }
    if (formData.price < 0) {
      setFormError("Price cannot be negative.");
      return;
    }

    if (editingPackageId) {
      setIsSubmitting(true);
      setFormError("");
      try {
        const apiCurrency =
          formData.currency === "₹" ? "rupee" : formData.currency || "rupee";

        const res = await updateCoinPackageApi(editingPackageId, {
          name: formData.name.trim(),
          coins: Number(formData.coins),
          price: Number(formData.price),
          currency: apiCurrency,
          is_active: Boolean(formData.isActive),
          display_order: Number(formData.displayOrder) || 0,
        });

        const updatedApiItem = res.package;
        const updatedPackage: CoinPackage = {
          id: String(updatedApiItem.id),
          name: updatedApiItem.name,
          description:
            formData.description.trim() ||
            `${updatedApiItem.coins} Coins Package`,
          coins: updatedApiItem.coins,
          bonusCoins: Number(formData.bonusCoins) || 0,
          price: updatedApiItem.price,
          currency:
            updatedApiItem.currency?.toUpperCase() === "INR" ||
            updatedApiItem.currency?.toUpperCase() === "RUPEE"
              ? "₹"
              : updatedApiItem.currency,
          targetAudience: formData.targetAudience,
          validityDays: Number(formData.validityDays) || 0,
          badge: formData.badge.trim() || undefined,
          isActive: updatedApiItem.is_active,
          features:
            formData.features && formData.features.length > 0
              ? formData.features
              : [
                  `${updatedApiItem.coins} Coins credited instantly upon purchase`,
                  "Unlocks all MR & Doctor feature quotas",
                ],
          displayOrder:
            updatedApiItem.display_order ?? Number(formData.displayOrder) ?? 0,
          createdAt: updatedApiItem.created_at || new Date().toISOString(),
          updatedAt: updatedApiItem.updated_at || new Date().toISOString(),
        };

        if (onPackageUpdated) {
          onPackageUpdated(updatedApiItem, updatedPackage);
        } else {
          onUpdatePackage(editingPackageId, updatedPackage);
        }

        showToast(res.message || `Coin package updated successfully.`);
        setIsModalOpen(false);
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : "Failed to update coin package on server.";
        setFormError(msg);
      } finally {
        setIsSubmitting(false);
      }
    } else {
      setIsSubmitting(true);
      setFormError("");
      try {
        const apiCurrency =
          formData.currency === "₹" ? "rupee" : formData.currency || "rupee";

        const res = await createCoinPackageApi({
          name: formData.name.trim(),
          coins: Number(formData.coins),
          price: Number(formData.price),
          currency: apiCurrency,
          is_active: Boolean(formData.isActive),
          display_order: Number(formData.displayOrder) || 0,
        });

        const createdApiItem = res.package;
        const newPackage: CoinPackage = {
          id: String(createdApiItem.id),
          name: createdApiItem.name,
          description:
            formData.description.trim() ||
            `${createdApiItem.coins} Coins Package`,
          coins: createdApiItem.coins,
          bonusCoins: Number(formData.bonusCoins) || 0,
          price: createdApiItem.price,
          currency:
            createdApiItem.currency?.toUpperCase() === "INR" ||
            createdApiItem.currency?.toUpperCase() === "RUPEE"
              ? "₹"
              : createdApiItem.currency,
          targetAudience: formData.targetAudience,
          validityDays: Number(formData.validityDays) || 0,
          badge: formData.badge.trim() || undefined,
          isActive: createdApiItem.is_active,
          features:
            formData.features && formData.features.length > 0
              ? formData.features
              : [
                  `${createdApiItem.coins} Coins credited instantly upon purchase`,
                  "Unlocks all MR & Doctor feature quotas",
                ],
          displayOrder:
            createdApiItem.display_order ?? Number(formData.displayOrder) ?? 0,
          createdAt: createdApiItem.created_at || new Date().toISOString(),
          updatedAt: createdApiItem.updated_at || undefined,
        };

        if (onPackageCreated) {
          onPackageCreated(createdApiItem, newPackage);
        } else {
          onAddPackage(newPackage);
        }

        showToast(res.message || `Coin package created successfully.`);
        setIsModalOpen(false);
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : "Failed to create coin package on server.";
        setFormError(msg);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  // Confirm delete
  const handleConfirmDelete = async () => {
    if (!packageToDelete) return;
    setIsDeleting(true);
    try {
      const res = await deleteCoinPackageApi(packageToDelete.id);
      if (onPackageDeleted) {
        onPackageDeleted(packageToDelete.id);
      } else {
        onDeletePackage(packageToDelete.id);
      }
      showToast(res.message || `Coin package deleted successfully.`);
      setPackageToDelete(null);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Failed to delete coin package on server.";
      showToast(msg);
      if (String(packageToDelete.id).startsWith("pkg_")) {
        onDeletePackage(packageToDelete.id);
        setPackageToDelete(null);
      }
    } finally {
      setIsDeleting(false);
    }
  };

  // Toggle active status
  const handleToggleStatus = async (pkg: CoinPackage) => {
    const updatedStatus = !pkg.isActive;
    try {
      const apiCurrency =
        pkg.currency === "₹"
          ? "rupee"
          : pkg.currency?.toLowerCase() === "rupee"
          ? "rupee"
          : pkg.currency || "rupee";

      const res = await updateCoinPackageApi(pkg.id, {
        name: pkg.name,
        coins: pkg.coins,
        price: pkg.price,
        currency: apiCurrency,
        is_active: updatedStatus,
        display_order: pkg.displayOrder ?? 0,
      });

      if (onPackageUpdated) {
        onPackageUpdated(res.package, { ...pkg, isActive: updatedStatus });
      } else {
        onUpdatePackage(pkg.id, { isActive: updatedStatus });
      }

      showToast(
        `Package "${pkg.name}" is now ${updatedStatus ? "Active" : "Inactive"}`
      );
    } catch {
      // Fallback local update if offline or network error
      onUpdatePackage(pkg.id, { isActive: updatedStatus });
      showToast(
        `Package "${pkg.name}" is now ${updatedStatus ? "Active" : "Inactive"}`
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-99999 flex items-center gap-3 rounded-xl border border-brand-500/30 bg-white p-4 shadow-xl dark:bg-gray-900">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500 text-white">
            <i className="fa-solid fa-check text-base" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-gray-900 dark:text-white">
              Success
            </h4>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {toastMessage}
            </p>
          </div>
        </div>
      )}

      {/* Control Bar: Search, Filters & Add Button */}
      <div className="flex flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-xs dark:border-gray-800 dark:bg-white/[0.03] sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-base font-bold text-gray-900 dark:text-white sm:text-lg">
                Coins Packages
              </h2>
              {apiPackages && apiPackages.length > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  API Active ({apiPackages.length})
                </span>
              )}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Create, configure, update, and manage coin bundles purchasable by MRs and Doctors.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {onRefresh && (
              <button
                type="button"
                onClick={onRefresh}
                disabled={isLoading}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-2.5 text-xs font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800"
                title="Refresh packages from server"
              >
                <i
                  className={`fa-solid fa-arrows-rotate text-xs ${
                    isLoading ? "animate-spin text-brand-500" : ""
                  }`}
                />
                <span className="hidden sm:inline">Refresh</span>
              </button>
            )}

            {/* View Mode Toggle */}
            <div className="flex items-center rounded-lg border border-gray-200 bg-gray-50 p-0.5 dark:border-gray-700 dark:bg-gray-800">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`flex h-8 w-8 items-center justify-center rounded-md transition ${
                  viewMode === "grid"
                    ? "bg-white text-brand-500 shadow-2xs dark:bg-gray-900 dark:text-brand-400"
                    : "text-gray-500 hover:text-gray-900 dark:text-gray-400"
                }`}
                title="Grid View"
              >
                <i className="fa-solid fa-grip text-xs" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`flex h-8 w-8 items-center justify-center rounded-md transition ${
                  viewMode === "table"
                    ? "bg-white text-brand-500 shadow-2xs dark:bg-gray-900 dark:text-brand-400"
                    : "text-gray-500 hover:text-gray-900 dark:text-gray-400"
                }`}
                title="Table View"
              >
                <i className="fa-solid fa-table-list text-xs" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleOpenAdd}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 active:bg-emerald-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20"
            >
              <i className="fa-solid fa-check text-xs" />
              <span>Create Package</span>
            </button>
          </div>
        </div>

        {/* Search & Filter Controls */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {/* Search Box */}
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <i className="fa-solid fa-magnifying-glass text-xs" />
            </span>
            <input
              type="text"
              placeholder="Search packages by name or perks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-9 pr-4 text-xs text-gray-800 focus:border-brand-500 focus:outline-hidden dark:border-gray-700 dark:bg-gray-900 dark:text-white"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              >
                <i className="fa-solid fa-xmark text-xs" />
              </button>
            )}
          </div>

          {/* Audience Filter */}
          <div className="flex items-center gap-2">
            <span className="shrink-0 text-xs font-medium text-gray-500 dark:text-gray-400">
              Audience:
            </span>
            <select
              value={audienceFilter}
              onChange={(e) => setAudienceFilter(e.target.value)}
              className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-xs text-gray-700 focus:border-brand-500 focus:outline-hidden dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
            >
              <option value="all">All Audiences</option>
              <option value="mr">MR Only</option>
              <option value="doctor">Doctor Only</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2">
            <span className="shrink-0 text-xs font-medium text-gray-500 dark:text-gray-400">
              Status:
            </span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-xs text-gray-700 focus:border-brand-500 focus:outline-hidden dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
            </select>
          </div>
        </div>
      </div>

      {/* Loading Skeleton */}
      {isLoading && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="animate-pulse rounded-2xl border border-gray-200 bg-white p-5 shadow-xs dark:border-gray-800 dark:bg-white/[0.03]"
            >
              <div className="flex items-center justify-between">
                <div className="h-5 w-24 rounded-md bg-gray-200 dark:bg-gray-700" />
                <div className="h-4 w-12 rounded-full bg-gray-200 dark:bg-gray-700" />
              </div>
              <div className="mt-4 h-6 w-3/4 rounded-md bg-gray-200 dark:bg-gray-700" />
              <div className="mt-2 h-4 w-1/2 rounded-md bg-gray-200 dark:bg-gray-700" />
              <div className="mt-4 h-20 rounded-xl bg-gray-100 dark:bg-gray-800" />
              <div className="mt-4 space-y-2">
                <div className="h-3 w-full rounded-md bg-gray-200 dark:bg-gray-700" />
                <div className="h-3 w-4/5 rounded-md bg-gray-200 dark:bg-gray-700" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Package Count Summary */}
      {!isLoading && (
        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
          <span>
            Showing{" "}
            <strong className="text-gray-800 dark:text-white">
              {filteredPackages.length}
            </strong>{" "}
            of {packages.length} packages
          </span>
          {filteredPackages.length !== packages.length && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setAudienceFilter("all");
                setStatusFilter("all");
              }}
              className="text-brand-500 underline hover:text-brand-600"
            >
              Clear filters
            </button>
          )}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && filteredPackages.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-white p-12 text-center dark:border-gray-800 dark:bg-white/[0.02]">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-400 dark:bg-gray-800">
            <i className="fa-solid fa-box-open text-2xl" />
          </div>
          <h3 className="mt-4 text-base font-bold text-gray-800 dark:text-white">
            No Packages Found
          </h3>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400 max-w-sm">
            No coin packages match your current search or filter criteria. Try adjusting filters or create a new package.
          </p>
          <div className="mt-4">
            <button
              type="button"
              onClick={handleOpenAdd}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 active:bg-emerald-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20"
            >
              <i className="fa-solid fa-check text-xs" />
              <span>Create Package</span>
            </button>
          </div>
        </div>
      )}

      {/* View 1: Card Grid */}
      {!isLoading && viewMode === "grid" && filteredPackages.length > 0 && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredPackages.map((pkg) => {
            const totalCoins = pkg.coins + pkg.bonusCoins;
            const isDoctor = pkg.targetAudience === "doctor";
            const isMR = pkg.targetAudience === "mr";

            return (
              <div
                key={pkg.id}
                className={`relative flex flex-col justify-between overflow-hidden rounded-2xl border bg-white p-5 shadow-xs transition duration-200 hover:shadow-md dark:bg-white/[0.03] ${
                  pkg.isActive
                    ? "border-gray-200 dark:border-gray-800"
                    : "border-gray-200/60 opacity-60 dark:border-gray-800/60"
                }`}
              >
                {/* Header with Badges */}
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge
                        size="sm"
                        color={
                          isDoctor
                            ? "success"
                            : isMR
                            ? "primary"
                            : "info"
                        }
                      >
                        {isDoctor
                          ? "Doctor Only"
                          : isMR
                          ? "MR Only"
                          : "All Users"}
                      </Badge>

                      {pkg.badge && (
                        <span className="inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-500/20 dark:text-amber-400">
                          <i className="fa-solid fa-sparkles mr-1 text-[9px]" />
                          {pkg.badge}
                        </span>
                      )}

                      {pkg.displayOrder !== undefined && (
                        <span className="inline-flex items-center rounded-md bg-gray-100 px-2 py-0.5 text-[10px] font-semibold text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                          Order #{pkg.displayOrder}
                        </span>
                      )}
                    </div>

                    {/* Active Toggle */}
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(pkg)}
                      className={`cursor-pointer transition ${
                        pkg.isActive
                          ? "text-success-600 hover:text-success-700 dark:text-success-400"
                          : "text-gray-400 hover:text-gray-600 dark:text-gray-500"
                      }`}
                      title={
                        pkg.isActive
                          ? "Click to Deactivate"
                          : "Click to Activate"
                      }
                    >
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            pkg.isActive ? "bg-success-500" : "bg-gray-300"
                          }`}
                        />
                        {pkg.isActive ? "Active" : "Inactive"}
                      </span>
                    </button>
                  </div>

                  {/* Title & Tagline */}
                  <div className="mt-4">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                      {pkg.name}
                    </h3>
                    {pkg.description && (
                      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400 line-clamp-2">
                        {pkg.description}
                      </p>
                    )}
                  </div>

                  {/* Price and Coins Display */}
                  <div className="mt-4 rounded-xl border border-gray-100 bg-gray-50/70 p-3.5 dark:border-gray-800 dark:bg-white/[0.02]">
                    <div className="flex items-baseline justify-between">
                      <div>
                        <span className="text-2xl font-extrabold text-gray-900 dark:text-white">
                          {pkg.currency}
                          {pkg.price.toLocaleString("en-IN")}
                        </span>
                        <span className="ml-1 text-[11px] text-gray-500 dark:text-gray-400">
                          / {pkg.validityDays > 0 ? `${pkg.validityDays} Days` : "Lifetime"}
                        </span>
                      </div>

                      <div className="text-right">
                        <div className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-xs font-extrabold text-amber-700 dark:bg-amber-500/15 dark:text-amber-400">
                          <i className="fa-solid fa-coins text-[10px]" />
                          <span>{totalCoins.toLocaleString()} Coins</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-2 flex items-center justify-between text-[11px] text-gray-500 dark:text-gray-400">
                      <span>Base: {pkg.coins.toLocaleString()} Coins</span>
                      {pkg.bonusCoins > 0 ? (
                        <span className="font-semibold text-success-600 dark:text-success-400">
                          +{pkg.bonusCoins.toLocaleString()} Bonus Free
                        </span>
                      ) : (
                        <span>Standard</span>
                      )}
                    </div>
                  </div>

                  {/* Features / Perks List */}
                  {pkg.features && pkg.features.length > 0 && (
                    <div className="mt-4 space-y-1.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                        Included Benefits
                      </p>
                      <ul className="space-y-1 text-xs text-gray-600 dark:text-gray-300">
                        {pkg.features.map((feat, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <i className="fa-solid fa-circle-check mt-0.5 shrink-0 text-[11px] text-success-500" />
                            <span className="line-clamp-1">{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Timestamps */}
                  {(pkg.updatedAt || pkg.createdAt) && (
                    <div className="mt-3 flex items-center gap-1.5 text-[10px] text-gray-400 dark:text-gray-500">
                      <i className="fa-regular fa-clock text-[9px]" />
                      <span>Updated: {pkg.updatedAt || pkg.createdAt}</span>
                    </div>
                  )}
                </div>

                {/* Card Actions Footer */}
                <div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-3 dark:border-gray-800">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(pkg)}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-2.5 text-xs font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800"
                    >
                      <i className="fa-solid fa-pencil text-[10px]" />
                      <span>Edit</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setPackageToDelete(pkg)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition hover:bg-error-50 hover:text-error-600 dark:hover:bg-error-500/10 dark:hover:text-error-400"
                    title="Delete package"
                  >
                    <i className="fa-solid fa-trash-can text-xs" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* View 2: Table View */}
      {!isLoading && viewMode === "table" && filteredPackages.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xs dark:border-gray-800 dark:bg-white/[0.03]">
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-xs">
              <thead className="border-b border-gray-200 bg-gray-50 text-[11px] font-semibold uppercase tracking-wider text-gray-600 dark:border-gray-800 dark:bg-gray-900/50 dark:text-gray-400">
                <tr>
                  <th className="py-3 px-4">Package</th>
                  <th className="py-3 px-4">Audience</th>
                  <th className="py-3 px-4">Price</th>
                  <th className="py-3 px-4 text-center">Coins Breakdown</th>
                  <th className="py-3 px-4 text-center">Order</th>
                  <th className="py-3 px-4">Validity</th>
                  <th className="py-3 px-4">Updated</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800/60">
                {filteredPackages.map((pkg) => {
                  const totalCoins = pkg.coins + pkg.bonusCoins;
                  return (
                    <tr
                      key={pkg.id}
                      className="hover:bg-gray-50/80 dark:hover:bg-white/[0.02]"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-gray-900 dark:text-white">
                            {pkg.name}
                          </span>
                          {pkg.badge && (
                            <span className="rounded-sm bg-amber-100 px-1.5 py-0.5 text-[9px] font-bold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                              {pkg.badge}
                            </span>
                          )}
                        </div>
                        {pkg.description && (
                          <div className="mt-0.5 text-[11px] text-gray-400 line-clamp-1 max-w-xs">
                            {pkg.description}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <Badge
                          size="sm"
                          color={
                            pkg.targetAudience === "doctor"
                              ? "success"
                              : pkg.targetAudience === "mr"
                              ? "primary"
                              : "info"
                          }
                        >
                          {pkg.targetAudience === "doctor"
                            ? "Doctor"
                            : pkg.targetAudience === "mr"
                            ? "MR"
                            : "All"}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 font-bold text-gray-800 dark:text-white">
                        {pkg.currency}
                        {pkg.price.toLocaleString("en-IN")}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <div className="inline-flex items-center gap-1 font-bold text-amber-600 dark:text-amber-400">
                          <i className="fa-solid fa-coins text-[10px]" />
                          <span>{totalCoins.toLocaleString()}</span>
                        </div>
                        <div className="text-[10px] text-gray-400">
                          {pkg.coins} + {pkg.bonusCoins} Bonus
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="font-mono text-xs text-gray-600 dark:text-gray-300">
                          {pkg.displayOrder ?? 0}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-600 dark:text-gray-300">
                        {pkg.validityDays > 0
                          ? `${pkg.validityDays} Days`
                          : "Lifetime"}
                      </td>
                      <td className="py-3 px-4 text-[11px] text-gray-500 dark:text-gray-400 whitespace-nowrap">
                        {pkg.updatedAt || pkg.createdAt || "-"}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(pkg)}
                          className="cursor-pointer"
                        >
                          <Badge
                            size="sm"
                            color={pkg.isActive ? "success" : "light"}
                          >
                            {pkg.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </button>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(pkg)}
                            className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-800 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white"
                            title="Edit"
                          >
                            <i className="fa-solid fa-pencil text-xs" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPackageToDelete(pkg)}
                            className="rounded-lg p-1.5 text-gray-400 hover:bg-error-50 hover:text-error-600 dark:hover:bg-error-500/10 dark:hover:text-error-400"
                            title="Delete"
                          >
                            <i className="fa-solid fa-trash-can text-xs" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Package Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        className="max-w-2xl p-6 sm:p-8"
      >
        <div>
          <div className="border-b border-gray-100 pb-4 dark:border-gray-800">
            <div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                {editingPackageId ? "Edit Coin Package" : "Create New Coin Package"}
              </h3>
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                {editingPackageId
                  ? "Update package details, coins, price, and active status."
                  : "Create a new coin package for MRs and Doctors."}
              </p>
            </div>
          </div>

          {formError && (
            <div className="mt-4 rounded-lg bg-error-50 p-3 text-xs text-error-700 dark:bg-error-500/15 dark:text-error-400">
              {formError}
            </div>
          )}

          <form onSubmit={handleFormSubmit} className="mt-5 space-y-4">
            {/* Package Name & Target Audience */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-gray-700 dark:text-gray-300">
                  Package Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. MR Pro Booster Pack"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-xs text-gray-800 focus:border-brand-500 focus:outline-hidden dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-700 dark:text-gray-300">
                  Target Audience
                </label>
                <select
                  value={formData.targetAudience}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      targetAudience: e.target.value as TargetAudience,
                    })
                  }
                  className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-xs text-gray-800 focus:border-brand-500 focus:outline-hidden dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                >
                  <option value="all">All Users</option>
                  <option value="mr">MR Only</option>
                  <option value="doctor">Doctor Only</option>
                </select>
              </div>
            </div>

            {/* Description / Tagline */}
            <div>
              <label className="mb-1 block text-xs font-semibold text-gray-700 dark:text-gray-300">
                Description / Tagline
              </label>
              <input
                type="text"
                placeholder="Brief summary shown on package cards..."
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-xs text-gray-800 focus:border-brand-500 focus:outline-hidden dark:border-gray-700 dark:bg-gray-900 dark:text-white"
              />
            </div>

            {/* Pricing & Coins Grid */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
              {/* Currency */}
              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-700 dark:text-gray-300">
                  Currency *
                </label>
                <select
                  value={formData.currency}
                  onChange={(e) =>
                    setFormData({ ...formData, currency: e.target.value })
                  }
                  className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-xs font-semibold text-gray-800 focus:border-brand-500 focus:outline-hidden dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                >
                  <option value="rupee">rupee (₹)</option>
                  <option value="INR">INR (₹)</option>
                  <option value="USD">USD ($)</option>
                </select>
              </div>

              {/* Price */}
              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-700 dark:text-gray-300">
                  Price *
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-400">
                    {formData.currency === "USD" ? "$" : "₹"}
                  </span>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formData.price}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        price: Math.max(0, parseInt(e.target.value, 10) || 0),
                      })
                    }
                    className="h-10 w-full rounded-lg border border-gray-300 bg-white pl-7 pr-3 text-xs font-bold text-gray-800 focus:border-brand-500 focus:outline-hidden dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Base Coins */}
              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-700 dark:text-gray-300">
                  Base Coins *
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={formData.coins}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      coins: Math.max(0, parseInt(e.target.value, 10) || 0),
                    })
                  }
                  className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-xs font-bold text-gray-800 focus:border-brand-500 focus:outline-hidden dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                />
              </div>

              {/* Bonus Coins */}
              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-700 dark:text-gray-300">
                  Bonus Free Coins
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.bonusCoins}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      bonusCoins: Math.max(
                        0,
                        parseInt(e.target.value, 10) || 0
                      ),
                    })
                  }
                  className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-xs font-bold text-gray-800 focus:border-brand-500 focus:outline-hidden dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                />
              </div>
            </div>

            {/* Calculated Total Coins Preview */}
            <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/60 p-3 text-xs dark:border-amber-900/40 dark:bg-amber-500/10">
              <span className="font-medium text-amber-800 dark:text-amber-300">
                Total Coins credited to buyer wallet:
              </span>
              <span className="text-sm font-extrabold text-amber-900 dark:text-amber-200">
                {(Number(formData.coins) + Number(formData.bonusCoins)).toLocaleString()}{" "}
                Coins
              </span>
            </div>

            {/* Validity Days, Display Order & Badge Tag */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-700 dark:text-gray-300">
                  Validity Duration (Days)
                </label>
                <input
                  type="number"
                  min="0"
                  placeholder="0 for Lifetime"
                  value={formData.validityDays}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      validityDays: Math.max(
                        0,
                        parseInt(e.target.value, 10) || 0
                      ),
                    })
                  }
                  className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-xs text-gray-800 focus:border-brand-500 focus:outline-hidden dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                />
                <span className="mt-1 block text-[10px] text-gray-400">
                  Set 0 for lifetime validity.
                </span>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-700 dark:text-gray-300">
                  Display Order
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.displayOrder}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      displayOrder: Math.max(
                        0,
                        parseInt(e.target.value, 10) || 0
                      ),
                    })
                  }
                  className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-xs text-gray-800 focus:border-brand-500 focus:outline-hidden dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                />
                <span className="mt-1 block text-[10px] text-gray-400">
                  Sort order priority (e.g. 0, 1, 2).
                </span>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-700 dark:text-gray-300">
                  Ribbon Badge Tag (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Popular, Best Value"
                  value={formData.badge}
                  onChange={(e) =>
                    setFormData({ ...formData, badge: e.target.value })
                  }
                  className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-xs text-gray-800 focus:border-brand-500 focus:outline-hidden dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                />
              </div>
            </div>

            {/* Perks / Features List */}
            <div>
              <label className="mb-1 block text-xs font-semibold text-gray-700 dark:text-gray-300">
                Included Features / Perks
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add a perk (e.g. 'Unlock 30 Extra Reminders')..."
                  value={newFeatureInput}
                  onChange={(e) => setNewFeatureInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddFeature();
                    }
                  }}
                  className="h-9 w-full rounded-lg border border-gray-300 bg-white px-3 text-xs text-gray-800 focus:border-brand-500 focus:outline-hidden dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                />
                <Button
                  type="button"
                  size="sm"
                  onClick={handleAddFeature}
                  className="shrink-0"
                >
                  Add
                </Button>
              </div>

              {/* List of current perks */}
              <div className="mt-2 flex flex-wrap gap-1.5">
                {formData.features.map((feature, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-gray-50 px-2.5 py-1 text-xs text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300"
                  >
                    <span>{feature}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveFeature(idx)}
                      className="text-gray-400 hover:text-error-500"
                    >
                      <i className="fa-solid fa-xmark text-[10px]" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Active Status Checkbox */}
            <div className="pt-2">
              <label className="flex cursor-pointer select-none items-center gap-2 text-xs font-semibold text-gray-700 dark:text-gray-300">
                <input
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) =>
                    setFormData({ ...formData, isActive: e.target.checked })
                  }
                  className="h-4 w-4 rounded-sm border-gray-300 text-brand-500 focus:ring-brand-500"
                />
                <span>Active and purchasable by users</span>
              </label>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between border-t border-gray-100 pt-4 dark:border-gray-800">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setIsModalOpen(false)}
                className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-xs sm:text-sm font-medium text-gray-700 shadow-2xs transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800"
              >
                <i className="fa-solid fa-xmark text-xs" />
                <span>Cancel</span>
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 active:bg-emerald-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500"
              >
                {isSubmitting ? (
                  <>
                    <i className="fa-solid fa-spinner animate-spin text-xs" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <i className="fa-solid fa-check text-xs" />
                    <span>Save</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </Modal>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(packageToDelete)}
        title={`Delete "${packageToDelete?.name}"?`}
        message={`Are you sure you want to delete "${packageToDelete?.name}"? Users will no longer be able to purchase it.`}
        confirmText={isDeleting ? "Deleting..." : "Delete Package"}
        cancelText="Keep Package"
        variant="danger"
        onCancel={() => !isDeleting && setPackageToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
