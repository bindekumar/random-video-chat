
"use client";

import { useState } from "react";
import {
  Crown,
  RefreshCw,
  ShieldCheck,
  Plus,
  Pencil,
  Power,
  AlertCircle,
  CheckCircle2,
  IndianRupee,
  CalendarDays,
  X,
} from "lucide-react";

import AdminSidebar from "./AdminSidebar";
import { useAdminSubscriptionsViewModel } from "../viewmodels/admin-subscriptions.viewmodel";

import type {
  AdminSubscriptionPlan,
  AdminSubscriptionPlanInput,
  SubscriptionBillingCycle,
} from "../types/admin-subscriptions.types";

const emptyForm: AdminSubscriptionPlanInput = {
  name: "",
  slug: "",
  description: "",
  billingCycle: "monthly",
  priceInPaise: 0,
  durationDays: 30,
  features: [],
  isActive: true,
  sortOrder: 1,
};

export default function AdminSubscriptions() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const [editingPlan, setEditingPlan] =
    useState<AdminSubscriptionPlan | null>(null);

  const [form, setForm] =
    useState<AdminSubscriptionPlanInput>(emptyForm);

  const [featuresText, setFeaturesText] = useState("");

  const {
    plans,
    loading,
    saving,
    refreshing,
    error,
    message,
    handleSavePlan,
    handleTogglePlan,
    handleRefresh,
  } = useAdminSubscriptionsViewModel();

  const activePlans = plans.filter((plan) => plan.isActive).length;
  const inactivePlans = plans.length - activePlans;

  const openCreateForm = () => {
    setEditingPlan(null);
    setForm(emptyForm);
    setFeaturesText("");
    setShowForm(true);
  };

  const openEditForm = (plan: AdminSubscriptionPlan) => {
    setEditingPlan(plan);

    setForm({
      name: plan.name,
      slug: plan.slug,
      description: plan.description,
      billingCycle: plan.billingCycle,
      priceInPaise: plan.priceInPaise,
      durationDays: plan.durationDays,
      features: plan.features,
      isActive: plan.isActive,
      sortOrder: plan.sortOrder,
    });

    setFeaturesText(plan.features.join("\n"));
    setShowForm(true);
  };

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditingPlan(null);
    setForm(emptyForm);
    setFeaturesText("");
  };

  const updateField = <K extends keyof AdminSubscriptionPlanInput>(
    field: K,
    value: AdminSubscriptionPlanInput[K]
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const submitForm = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const payload: AdminSubscriptionPlanInput = {
      ...form,
      name: form.name.trim(),
      slug: form.slug.trim().toLowerCase().replace(/\s+/g, "-"),
      description: form.description?.trim() || "",
      features: featuresText
        .split("\n")
        .map((feature) => feature.trim())
        .filter(Boolean),
      priceInPaise: Math.round(Number(form.priceInPaise)),
      durationDays:
        form.billingCycle === "lifetime"
          ? null
          : Number(form.durationDays),
    };

    const success = await handleSavePlan(
      payload,
      editingPlan?._id
    );

    if (success) {
      setShowForm(false);
      setEditingPlan(null);
      setForm(emptyForm);
      setFeaturesText("");
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <AdminSidebar onCollapsedChange={setSidebarCollapsed} />

      <div
        className={`min-h-screen transition-[padding] duration-300 ${
          sidebarCollapsed ? "lg:pl-20" : "lg:pl-72"
        }`}
      >
        {/* HEADER */}
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-xl">
          <div className="flex min-h-20 flex-wrap items-center justify-between gap-3 py-4 pl-16 pr-4 sm:px-6 lg:px-8">
            <div>
              <p className="text-sm font-extrabold text-slate-800">
                Subscription Management
              </p>
              <p className="text-xs text-slate-400">
                Create and manage premium subscription plans
              </p>
            </div>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing || loading}
              style={{
                backgroundColor: "#2563eb",
                color: "#ffffff",
              }}
              className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold shadow-sm transition hover:opacity-90 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-4 w-4 ${
                  refreshing ? "animate-spin" : ""
                }`}
              />
              Refresh
            </button>
          </div>
        </header>

        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {/* WELCOME */}
          <section className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-violet-700 via-purple-600 to-indigo-700 p-6 text-white shadow-xl sm:p-8">
            <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />

            <div className="relative z-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
              <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold">
                  <ShieldCheck className="h-4 w-4" />
                  Administration
                </div>

                <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                  Premium Subscription Plans
                </h1>

                <p className="mt-2 max-w-xl text-sm leading-6 text-purple-100">
                  Create pricing plans, configure billing cycles and
                  control which premium plans are available.
                </p>
              </div>

              {/* CREATE PLAN BUTTON */}
              <button
                type="button"
                onClick={openCreateForm}
                style={{
                  backgroundColor: "#ffffff",
                  color: "#6b21a8",
                }}
                className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-extrabold shadow-lg transition hover:opacity-90"
              >
                <Plus className="h-5 w-5" />
                Create Plan
              </button>
            </div>
          </section>

          {/* ERROR */}
          {error && (
            <div
              role="alert"
              className="mb-6 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
            >
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />

              <div>
                <p className="font-bold">
                  Subscription operation failed
                </p>
                <p className="mt-1">{error}</p>
              </div>
            </div>
          )}

          {/* SUCCESS */}
          {message && (
            <div
              role="status"
              className="mb-6 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-700"
            >
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              {message}
            </div>
          )}

          {/* SUMMARY CARDS */}
          <section className="mb-7 grid gap-5 sm:grid-cols-3">
            <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
              <Crown className="h-6 w-6 text-violet-600" />

              <p className="mt-3 text-3xl font-extrabold text-violet-700">
                {plans.length}
              </p>

              <p className="mt-1 text-xs font-semibold text-slate-500">
                Total Plans
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
              <CheckCircle2 className="h-6 w-6 text-emerald-600" />

              <p className="mt-3 text-3xl font-extrabold text-emerald-700">
                {activePlans}
              </p>

              <p className="mt-1 text-xs font-semibold text-slate-500">
                Active Plans
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <Power className="h-6 w-6 text-slate-500" />

              <p className="mt-3 text-3xl font-extrabold text-slate-700">
                {inactivePlans}
              </p>

              <p className="mt-1 text-xs font-semibold text-slate-500">
                Inactive Plans
              </p>
            </div>
          </section>

          {/* PLANS TABLE */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 p-5 sm:px-6">
              <h2 className="font-extrabold text-slate-900">
                All Subscription Plans
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Manage plan pricing, features and availability.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-slate-50">
                  <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-6 py-4">Plan</th>
                    <th className="px-6 py-4">Price</th>
                    <th className="px-6 py-4">Billing</th>
                    <th className="px-6 py-4">Features</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    Array.from({ length: 3 }).map((_, index) => (
                      <tr key={index}>
                        {Array.from({ length: 6 }).map((__, cell) => (
                          <td key={cell} className="px-6 py-6">
                            <div className="h-4 animate-pulse rounded-lg bg-slate-100" />
                          </td>
                        ))}
                      </tr>
                    ))
                  ) : plans.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-16 text-center">
                        <Crown className="mx-auto h-10 w-10 text-slate-300" />

                        <p className="mt-3 font-bold text-slate-700">
                          No subscription plans
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          Create your first premium plan.
                        </p>
                      </td>
                    </tr>
                  ) : (
                    plans.map((plan) => (
                      <tr
                        key={plan._id}
                        className="transition hover:bg-slate-50/80"
                      >
                        <td className="px-6 py-5">
                          <p className="text-sm font-bold text-slate-800">
                            {plan.name}
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            {plan.slug}
                          </p>
                        </td>

                        <td className="px-6 py-5">
                          <p className="flex items-center gap-1 text-sm font-extrabold text-slate-800">
                            <IndianRupee className="h-4 w-4" />
                            {(plan.priceInPaise / 100).toLocaleString("en-IN")}
                          </p>
                        </td>

                        <td className="px-6 py-5">
                          <div className="flex items-center gap-2 text-xs font-semibold capitalize text-slate-600">
                            <CalendarDays className="h-4 w-4 text-slate-400" />
                            {plan.billingCycle}
                          </div>

                          <p className="mt-1 text-[11px] text-slate-400">
                            {plan.durationDays === null
                              ? "Lifetime access"
                              : `${plan.durationDays} days`}
                          </p>
                        </td>

                        <td className="px-6 py-5">
                          <p className="text-xs text-slate-600">
                            {plan.features.length} features
                          </p>

                          <p className="mt-1 max-w-48 truncate text-[11px] text-slate-400">
                            {plan.features.join(", ")}
                          </p>
                        </td>

                        <td className="px-6 py-5">
                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                              plan.isActive
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {plan.isActive ? "Active" : "Inactive"}
                          </span>
                        </td>

                        <td className="px-6 py-5">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditForm(plan)}
                              disabled={saving}
                              title="Edit plan"
                              className="rounded-lg border border-blue-100 bg-blue-50 p-2 text-blue-700 transition hover:bg-blue-100 disabled:opacity-50"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                void handleTogglePlan(
                                  plan._id,
                                  !plan.isActive
                                )
                              }
                              disabled={saving}
                              title={
                                plan.isActive
                                  ? "Deactivate plan"
                                  : "Activate plan"
                              }
                              className={`rounded-lg border p-2 transition disabled:opacity-50 ${
                                plan.isActive
                                  ? "border-rose-100 bg-rose-50 text-rose-700 hover:bg-rose-100"
                                  : "border-emerald-100 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                              }`}
                            >
                              <Power className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* FOOTER */}
          <footer className="mt-8 flex flex-col justify-between gap-2 border-t border-slate-200 pt-5 text-xs text-slate-400 sm:flex-row">
            <p>© {new Date().getFullYear()} VChatz Admin Panel</p>
            <p>Secure Subscription Management</p>
          </footer>
        </div>
      </div>

      {/* CREATE / EDIT MODAL */}
      {showForm && (
        <div className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-slate-950/60 p-3 backdrop-blur-sm sm:p-5">
          <div className="my-4 w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl sm:my-8">
            {/* MODAL HEADER */}
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-5 sm:px-6">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  {editingPlan
                    ? "Edit Subscription Plan"
                    : "Create Subscription Plan"}
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Configure pricing and premium benefits.
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                disabled={saving}
                aria-label="Close form"
                style={{ color: "#475569" }}
                className="rounded-xl p-2 transition hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* FORM */}
            <form onSubmit={submitForm} className="space-y-5 p-5 sm:p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-xs font-bold text-slate-600">
                  Plan Name

                  <input
                    required
                    value={form.name}
                    onChange={(event) =>
                      updateField("name", event.target.value)
                    }
                    placeholder="Monthly Premium"
                    className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-normal outline-none focus:border-violet-400"
                  />
                </label>

                <label className="block text-xs font-bold text-slate-600">
                  Plan Slug

                  <input
                    required
                    value={form.slug}
                    onChange={(event) =>
                      updateField("slug", event.target.value)
                    }
                    placeholder="monthly-premium"
                    className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-normal outline-none focus:border-violet-400"
                  />
                </label>
              </div>

              <label className="block text-xs font-bold text-slate-600">
                Description

                <textarea
                  rows={2}
                  value={form.description ?? ""}
                  onChange={(event) =>
                    updateField("description", event.target.value)
                  }
                  placeholder="Describe this subscription plan..."
                  className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal outline-none focus:border-violet-400"
                />
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-xs font-bold text-slate-600">
                  Billing Cycle

                  <select
                    value={form.billingCycle}
                    onChange={(event) => {
                      const cycle = event.target.value as SubscriptionBillingCycle;

                      updateField("billingCycle", cycle);

                      updateField(
                        "durationDays",
                        cycle === "monthly"
                          ? 30
                          : cycle === "yearly"
                            ? 365
                            : null
                      );
                    }}
                    className="mt-2 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-normal outline-none focus:border-violet-400"
                  >
                    <option value="monthly">Monthly</option>
                    <option value="yearly">Yearly</option>
                    <option value="lifetime">Lifetime</option>
                  </select>
                </label>

                <label className="block text-xs font-bold text-slate-600">
                  Price (INR)

                  <input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.priceInPaise / 100}
                    onChange={(event) =>
                      updateField(
                        "priceInPaise",
                        Math.round(Number(event.target.value) * 100)
                      )
                    }
                    className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-normal outline-none focus:border-violet-400"
                  />
                </label>
              </div>

              {form.billingCycle !== "lifetime" && (
                <label className="block text-xs font-bold text-slate-600">
                  Duration (Days)

                  <input
                    required
                    type="number"
                    min="1"
                    value={form.durationDays ?? ""}
                    onChange={(event) =>
                      updateField(
                        "durationDays",
                        Number(event.target.value)
                      )
                    }
                    className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-normal outline-none focus:border-violet-400"
                  />
                </label>
              )}

              <label className="block text-xs font-bold text-slate-600">
                Features (one feature per line)

                <textarea
                  rows={5}
                  value={featuresText}
                  onChange={(event) =>
                    setFeaturesText(event.target.value)
                  }
                  placeholder={
                    "Unlimited video calls\nUnlimited text chat\nPremium support"
                  }
                  className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal outline-none focus:border-violet-400"
                />
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-xs font-bold text-slate-600">
                  Sort Order

                  <input
                    type="number"
                    min="0"
                    value={form.sortOrder}
                    onChange={(event) =>
                      updateField("sortOrder", Number(event.target.value))
                    }
                    className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-normal outline-none focus:border-violet-400"
                  />
                </label>

                <label className="flex items-center gap-3 self-end rounded-xl border border-slate-200 p-3 text-sm font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(event) =>
                      updateField("isActive", event.target.checked)
                    }
                    className="h-4 w-4 accent-violet-600"
                  />

                  Plan is active
                </label>
              </div>

              {/* FORM ACTION BUTTONS */}
              <div className="flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  style={{
                    backgroundColor: "#ffffff",
                    color: "#334155",
                    border: "1px solid #cbd5e1",
                  }}
                  className="inline-flex min-h-12 items-center justify-center rounded-xl px-6 py-3 text-sm font-bold transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  style={{
                    backgroundColor: saving ? "#94a3b8" : "#7c3aed",
                    color: "#ffffff",
                  }}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-extrabold shadow-md transition hover:brightness-95 disabled:cursor-not-allowed"
                >
                  {saving && (
                    <RefreshCw className="h-4 w-4 animate-spin" />
                  )}

                  {saving
                    ? "Saving..."
                    : editingPlan
                      ? "Update Plan"
                      : "Create Plan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
