"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import config from "../../../config/config";
import { IoDocumentTextOutline } from "react-icons/io5";
import { BsCart4 } from "react-icons/bs";
import { FaUser, FaUsers } from "react-icons/fa6";
import { MdCurrencyRupee } from "react-icons/md";
import { FiChevronDown, FiSearch } from "react-icons/fi";

export default function AdminDashboardPage() {
  const router = useRouter();
  const [admin, setAdmin] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedNav, setSelectedNav] = useState("Dashboard");
  const [selectedUser, setSelectedUser] = useState(null);
  const [visiblePaymentCount, setVisiblePaymentCount] = useState(6);
  const [visibleTeamUpgradeCount, setVisibleTeamUpgradeCount] = useState(10);
  const [loggingInUserId, setLoggingInUserId] = useState(null);
  const [openUserOrdersId, setOpenUserOrdersId] = useState(null);
  const [teamMemberSearch, setTeamMemberSearch] = useState("");

  useEffect(() => {
    const savedAdmin = localStorage.getItem("adminUser");
    const token = localStorage.getItem("adminAccessToken");

    if (!savedAdmin || !token) {
      router.replace("/admin/login");
      return;
    }

    try {
      setAdmin(JSON.parse(savedAdmin));
    } catch {
      localStorage.removeItem("adminUser");
      localStorage.removeItem("adminAccessToken");
      router.replace("/admin/login");
      return;
    }

    const fetchStats = async () => {
      try {
        const response = await axios.get(
          `${config.api.baseUrl}${config.api.endpoints.admin.stats}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            withCredentials: true,
          },
        );

        if (response.data?.success) {
          setStats(response.data.data);
          if (response.data.data?.users?.length) {
            setSelectedUser(response.data.data.users[0]);
          }
        } else {
          setError(response.data?.message || "Unable to load dashboard data");
        }
      } catch (fetchError) {
        console.error(fetchError);
        if (fetchError.response?.status === 401) {
          localStorage.removeItem("adminAccessToken");
          localStorage.removeItem("adminUser");
          router.replace("/admin/login");
          return;
        }
        setError("Unable to load dashboard data");
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [router]);

  const handleLogout = async () => {
    try {
      await axios.post(
        `${config.api.baseUrl}${config.api.endpoints.admin.logout}`,
        {},
        { withCredentials: true },
      );
    } catch (error) {
      console.log("Admin logout fallback", error);
    } finally {
      localStorage.removeItem("adminAccessToken");
      localStorage.removeItem("adminUser");
      setAdmin(null);
      router.replace("/admin/login");
    }
  };

  const openUserDashboard = async (user) => {
    const dashboardWindow = window.open("", "_blank");
    setLoggingInUserId(user.id);
    setError("");

    try {
      const token = localStorage.getItem("adminAccessToken");
      const response = await axios.post(
        `${config.api.baseUrl}${config.api.endpoints.admin.loginAsDashboardUser(user.id)}`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        },
      );

      if (!response.data?.success) {
        throw new Error(response.data?.message || "Unable to open user dashboard");
      }

      localStorage.setItem("user", JSON.stringify(response.data.user));
      localStorage.setItem("accessToken", response.data.accessToken);

      if (dashboardWindow) {
        dashboardWindow.location.href = "/dashboard";
      } else {
        router.push("/dashboard");
      }
    } catch (loginError) {
      dashboardWindow?.close();
      setError(
        loginError.response?.data?.message ||
          loginError.message ||
          "Unable to open user dashboard",
      );
    } finally {
      setLoggingInUserId(null);
    }
  };

  const paymentRecords = useMemo(() => {
    return stats?.payments || stats?.recentOrders || [];
  }, [stats]);

  const visiblePaymentRecords = paymentRecords.slice(0, visiblePaymentCount);
  const hasMorePayments = visiblePaymentCount < paymentRecords.length;

  const userOrderGroups = useMemo(() => {
    const groups = new Map();

    (stats?.users || []).forEach((user) => {
      const userId = String(user.id);
      groups.set(userId, {
        id: userId,
        name: user.name || "User not available",
        email: user.email || "Email not available",
        user,
        orders: [],
      });
    });

    (stats?.templateOrders || []).forEach((order) => {
      const userId = order.user?.id
        ? String(order.user.id)
        : `unknown-${order.user?.email || order.id}`;
      const group = groups.get(userId) || {
        id: userId,
        name: order.user?.name || "User not available",
        email: order.user?.email || "Email not available",
        user: order.user,
        orders: [],
      };

      group.orders.push(order);
      groups.set(userId, group);
    });

    return Array.from(groups.values()).filter((group) =>
      group.orders.some((order) => order.status === "PAID"),
    );
  }, [stats]);
  const teamUpgradeOrders = useMemo(
    () =>
      (stats?.templateOrders || []).filter(
        (order) =>
          order.orderType === "team-edit-upgrade" ||
          order.serviceType === "team-edit",
      ),
    [stats],
  );
  const visibleTeamUpgradeOrders = teamUpgradeOrders.slice(
    0,
    visibleTeamUpgradeCount,
  );
  const displayedTemplateOrderCount = userOrderGroups.reduce(
    (count, group) => count + group.orders.length,
    0,
  );
  const searchTerm = teamMemberSearch.trim().toLowerCase();
  const filteredUserOrderGroups = userOrderGroups.filter(
    (group) =>
      !searchTerm ||
      group.name.toLowerCase().includes(searchTerm) ||
      group.email.toLowerCase().includes(searchTerm),
  );

  const summaryCards = useMemo(() => {
    if (!stats?.totals) return [];

    return [
      {
        label: "Total Templates",
        value: stats.totals.templates,
        color: "bg-[#eefbec]",
        icon: <IoDocumentTextOutline />,
      },
      {
        label: "Total Orders",
        value: stats.totals.orders,
        color: "bg-[#eef8ff]",
        icon: <BsCart4 />,
      },
      {
        label: "Total Users",
        value: stats.totals.users,
        color: "bg-[#fff8e8]",
        icon: <FaUser />,
      },
      {
        label: "Total Revenue",
        value: stats.totals.revenueDisplay,
        color: "bg-[#f9eefb]",
        icon: <MdCurrencyRupee />,
      },
    ];
  }, [stats]);

  const salesChart = useMemo(() => {
    const dataset = stats?.monthlySales || [];

    if (!dataset.length) {
      return {
        bars: [],
        maxValue: 1,
      };
    }

    const values = dataset.map((item) => Number(item.count || 0));
    const maxValue = Math.max(...values, 1);

    return {
      bars: dataset.map((item) => {
        const monthKey = String(item._id || "");
        const [year, month] = monthKey.split("-");
        const monthNumber = Number(month || 1);
        const monthNames = [
          "Jan",
          "Feb",
          "Mar",
          "Apr",
          "May",
          "Jun",
          "Jul",
          "Aug",
          "Sep",
          "Oct",
          "Nov",
          "Dec",
        ];

        return {
          label: `${monthNames[monthNumber - 1]} ${year.slice(-2)}`,
          value: Number(item.count || 0),
        };
      }),
      maxValue,
    };
  }, [stats]);

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 px-6 py-16">
        <div className="mx-auto max-w-5xl rounded-3xl border border-slate-200 bg-white p-10 shadow-sm">
          <div className="text-center text-slate-600 font-bold">
            Loading admin dashboard...
          </div>
        </div>
      </main>
    );
  }

  if (!admin || !stats) {
    return null;
  }
  // dashboard_sidebarbg
  return (
    <main className="min-h-screen bg-[#fffaf8] text-[#861E1D]">
      <aside
        className="fixed left-0 top-0 h-screen w-80 text-white bg-cover bg-center"
        // className="fixed left-0 top-0 h-screen w-80 bg-[#861E1D] text-white"
        style={{
          backgroundImage: "url('/assets/dashboard_sidebarbg.webp')",
        }}
      >
        <div className="flex items-center gap-3 px-7 py-6 border-b border-white/10 ">
          <img
            src="/assets/INLOGO.png"
            alt="InviteArc"
            className="h-20 w-auto object-contain"
          />
        </div>

        <nav className="px-4 py-8">
          <div className="space-y-2">
            {[
              "Dashboard",
              "Users",
              "Orders",
              "Team Upgrades",
              "Payments",
              "Settings",
            ].map((item, index) => (
              <div
                key={item}
                onClick={() => setSelectedNav(item)}
                className={`flex cursor-pointer items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  selectedNav === item
                    ? "bg-[#FBE5CB] text-[#861E1D] shadow-md"
                    : "text-white/80 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#861E1D] bg-white/5">
                  {index + 1}
                </span>
                <span className="font-bold font-georgia">{item}</span>
              </div>
            ))}
          </div>
        </nav>

        <div className="absolute bottom-4 left-5 right-5 rounded-2xl border border-white/20 bg-white/10 px-4 py-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-white/70">
              Admin
            </span>
            <span className="rounded-full bg-white px-3 py-1 text-[10px] font-black text-[#861E1D]">
              Online
            </span>
          </div>
          <div className="mt-2 text-sm font-semibold text-white">
            {admin.name}
          </div>
        </div>
      </aside>

      <section className="ml-80 min-h-screen">
        <header className="flex h-20 items-center justify-between border-b border-[#861E1D]/20 bg-white px-8">
          <div className="flex items-center gap-4">
            <span className="text-2xl font-black text-[#861E1D] font-georgia">
              {selectedNav}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-xl border border-[#861E1D]/30 px-4 py-2 cursor-pointer text-sm font-bold text-[#861E1D] hover:bg-[#861E1D] hover:text-white"
            >
              Logout
            </button>
          </div>
        </header>

        <div className="px-8 py-8">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-3xl text-[#861E1D] font-bold font-georgia">
                Good Morning, {admin.name}
              </h1>
              <p className="mt-1 text-sm font-medium text-slate-500">
                Here’s what’s happening your InviteArc platform today.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="rounded-full bg-white px-4 py-2 text-xs font-black uppercase tracking-wide text-[#861E1D] shadow-sm border border-[#861E1D]/20">
                {new Date().toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </span>
            </div>
          </div>

          {error ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-bold text-rose-700">
              {error}
            </div>
          ) : null}

          {selectedNav === "Dashboard" ? (
            <>
              <section className="grid gap-4 md:grid-cols-4">
                {summaryCards.map((item) => (
                  <article
                    key={item.label}
                    className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl ${item.color}`}
                      >
                        {item.icon}
                      </span>
                    </div>
                    <div className="mt-6">
                      <div className="text-sm font-bold uppercase text-[#8C1E1E] font-georgia">
                        {item.label}
                      </div>
                      <div className="mt-2 text-4xl font-black text-slate-950">
                        {item.value}
                      </div>
                    </div>
                  </article>
                ))}
              </section>

              <section className="mt-6 grid gap-6 lg:grid-cols-[2fr_1fr]">
                <article className="rounded-3xl border border-[#861E1D]/20 bg-white p-6 shadow-sm ">
                  <div className="mb-4 flex items-center justify-between ">
                    <div>
                      <span className="text-lg font-black text-[#861E1D] font-georgia">
                        Sales Overview
                      </span>
                      <span className="ml-2 text-xs font-semibold text-slate-400">
                        Revenue from template sales
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <button className="rounded-xl border border-[#861E1D]/20 px-3 py-2 text-xs font-bold text-[#861E1D]">
                        This Month
                      </button>
                    </div>
                  </div>

                  <div className="rounded-3xl border border-[#861E1D]/10 bg-[#861E1D]/5 p-5 h-[87%]">
                    <div className="flex h-full items-end justify-between gap-3">
                      {(salesChart.bars || []).length > 0 ? (
                        salesChart.bars.map((bar, index) => {
                          const barHeight = Math.max(
                            8,
                            Math.round((bar.value / salesChart.maxValue) * 160),
                          );
                          return (
                            <div
                              key={`${bar.label}-${index}`}
                              className="flex flex-1 flex-col items-center justify-end gap-2"
                            >
                              <div className="flex h-full w-full items-end justify-center">
                                <div
                                  className="w-12 rounded-t-2xl bg-[#861E1D] shadow-md"
                                  title={bar.value}
                                  style={{ height: `${barHeight}px` }}
                                ></div>
                              </div>
                              <span className="text-[10px] font-bold text-slate-500">
                                {bar.label}
                              </span>
                            </div>
                          );
                        })
                      ) : (
                        <div className="text-sm font-bold text-slate-500">
                          No sales data
                        </div>
                      )}
                    </div>
                  </div>
                </article>

                <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="mb-4 flex items-center justify-between">
                    <span className="text-lg font-black text-[#8C1E1E] font-georgia ">
                      Recent Orders
                    </span>
                  </div>
                  <div className="space-y-3">
                    {(stats.recentOrders || []).map((order, index) => (
                      <div
                        key={order.id}
                        className="flex items-center gap-3 rounded-2xl border border-slate-100 p-3"
                      >
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-linear-to-br from-amber-200 to-pink-200 text-lg">
                          {index + 1}
                        </span>
                        <div className="flex-1">
                          <div className="text-sm font-black text-slate-900">
                            {order.templateTitle}
                          </div>
                          <div className="text-[11px] font-medium text-slate-500">
                            {new Date(order.date).toLocaleDateString("en-IN")} ·
                            User: {order.userName}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-black text-slate-900">
                            ₹ {order.amount}
                          </div>
                          <div className="text-[11px] font-bold text-emerald-700">
                            {order.status}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </article>
              </section>

              <section className="mt-6 grid gap-6 lg:grid-cols-[2fr_1fr]">
                <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="mb-4 flex items-center justify-between">
                    <span className="text-lg font-black text-[#8C1E1E] font-georgia">
                      Popular Templates
                    </span>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {(stats.popularTemplates || []).map((template) => (
                      <div
                        key={template.title}
                        className="rounded-2xl border border-slate-100 bg-slate-50 p-3"
                      >
                        <div
                          className="h-50 rounded-xl border border-slate-200 bg-cover bg-center"
                          style={{
                            backgroundImage: template.previewImage
                              ? `url(${template.previewImage})`
                              : "none",
                          }}
                        ></div>
                        <div className="mt-3">
                          <div className="text-sm font-black text-slate-900">
                            {template.title}
                          </div>
                          <div className="mt-1 text-xs font-semibold text-slate-500">
                            {template.uses} uses
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </article>

                <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="mb-4 flex items-center justify-between">
                    <span className="text-lg font-black text-[#8C1E1E] font-georgia">
                      Recent Activity
                    </span>
                  </div>
                  <div className="space-y-4">
                    {(stats.recentOrders || [])
                      .slice(0, 5)
                      .map((activity, index) => (
                        <div
                          className="flex items-center gap-3"
                          key={activity.id}
                        >
                          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                            {index + 1}
                          </span>
                          <div className="flex-1">
                            <div className="text-sm font-bold text-slate-900">
                              {activity.templateTitle} purchased by{" "}
                              {activity.userName}
                            </div>
                            <div className="text-[11px] font-semibold text-slate-500">
                              {new Date(activity.date).toLocaleDateString(
                                "en-IN",
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                </article>
              </section>
            </>
          ) : null}

          {selectedNav === "Users" ? (
            <section className="mt-6 grid gap-4 lg:grid-cols-[360px_1fr]">
              <aside className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-lg font-black text-[#861E1D]">
                    Users
                  </span>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-black text-slate-600">
                    {stats.users?.length || 0}
                  </span>
                </div>
                <div className="space-y-3">
                  {(stats.users || []).map((user) => (
                    <button
                      key={user.id}
                      type="button"
                      onClick={() => setSelectedUser(user)}
                      className={`flex w-full items-center gap-3 rounded-2xl border px-3 py-3 text-left transition cursor-pointer ${
                        selectedUser?.id === user.id
                          ? "border-[#861E1D] bg-[#861E1D] text-white"
                          : "border-slate-100 bg-slate-50 text-[#861E1D] hover:bg-slate-100"
                      }`}
                    >
                      <span
                        className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-black ${
                          selectedUser?.id === user.id
                            ? "bg-white text-[#861E1D]"
                            : "bg-[#861E1D] text-white"
                        }`}
                      >
                        {String(user.name || "U")
                          .slice(0, 2)
                          .toUpperCase()}
                      </span>
                      <span className="flex-1">
                        <span className="block text-sm font-black">
                          {user.name}
                        </span>
                        <span
                          className={`block text-[11px] font-semibold ${
                            selectedUser?.id === user.id
                              ? "text-slate-300"
                              : "text-slate-500"
                          }`}
                        >
                          {user.email}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              </aside>

              <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                {selectedUser ? (
                  <div>
                    <div className="mb-6 flex items-center gap-4">
                      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#861E1D] text-xl font-black text-white">
                        {String(selectedUser.name || "U")
                          .slice(0, 2)
                          .toUpperCase()}
                      </span>
                      <div>
                        <span className="text-xs font-black uppercase tracking-wide text-[#861E1D]">
                          User Profile
                        </span>
                        <h3 className="mt-1 text-2xl font-black text-slate-900">
                          {selectedUser.name}
                        </h3>
                      </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                        <div className="text-[11px] font-black uppercase text-[#861E1D]">
                          Email
                        </div>
                        <div className="mt-2 text-sm font-black text-slate-900">
                          {selectedUser.email}
                        </div>
                      </div>
                      <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                        <div className="text-[11px] font-black uppercase text-[#861E1D]">
                          Mobile Number
                        </div>
                        <div className="mt-2 text-sm font-black text-slate-900">
                          {selectedUser.mobileNumber}
                        </div>
                      </div>
                      <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                        <div className="text-[11px] font-black uppercase text-[#861E1D]">
                          Role
                        </div>
                        <div className="mt-2 text-sm font-black text-slate-900 capitalize">
                          {selectedUser.role}
                        </div>
                      </div>
                      <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                        <div className="text-[11px] font-black uppercase text-[#861E1D]">
                          Joined
                        </div>
                        <div className="mt-2 text-sm font-black text-slate-900">
                          {new Date(selectedUser.createdAt).toLocaleDateString(
                            "en-IN",
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-sm font-bold text-slate-500">
                    No user selected
                  </div>
                )}
              </section>
            </section>
          ) : null}

          {selectedNav === "Orders" ? (
            <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-3">
                  <FaUsers className="shrink-0 text-xl text-[#861E1D]" />
                  <h2 className="text-xl font-black text-[#681716] font-georgia sm:text-2xl">
                    Orders
                  </h2>
                  <span className="text-sm font-semibold text-slate-500">
                    {userOrderGroups.length} users · {displayedTemplateOrderCount} orders
                  </span>
                </div>
                <label className="relative block w-full sm:max-w-xs">
                  <FiSearch
                    aria-hidden="true"
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg text-slate-500"
                  />
                  <input
                    type="search"
                    value={teamMemberSearch}
                    onChange={(event) => setTeamMemberSearch(event.target.value)}
                    placeholder="Search team members..."
                    aria-label="Search team members"
                    className="w-full rounded-full border border-slate-200 bg-slate-50 py-2.5 pl-11 pr-4 text-sm font-medium text-slate-800 outline-none transition placeholder:text-slate-500 focus:border-[#861E1D]/40 focus:bg-white"
                  />
                </label>
              </div>

              {filteredUserOrderGroups.length ? (
                <div className="space-y-2">
                  {filteredUserOrderGroups.map((group) => {
                    const isOpen = openUserOrdersId === group.id;
                    const panelId = `user-orders-${group.id}`;
                    const nameParts = group.name.trim().split(/\s+/);
                    const initials =
                      nameParts.length > 1
                        ? nameParts
                            .slice(0, 2)
                            .map((part) => part[0])
                            .join("")
                            .toUpperCase()
                        : group.name.slice(0, 2).toUpperCase();

                    return (
                      <article
                        key={group.id}
                        className="overflow-hidden rounded-2xl border border-slate-200 bg-[#fbfafc]"
                      >
                        <div className="flex items-center gap-4 px-4 py-3 sm:px-5">
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            aria-controls={panelId}
                            onClick={() =>
                              setOpenUserOrdersId(isOpen ? null : group.id)
                            }
                            className="flex min-w-0 flex-1 cursor-pointer items-center gap-4 text-left"
                          >
                            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#f8dddd] text-base font-black text-[#861E1D]">
                              {initials}
                            </span>
                            <span className="min-w-0">
                              <span className="block truncate text-[15px] font-bold text-slate-900">
                                {group.name}
                              </span>
                              <span className="mt-0.5 block truncate text-sm font-medium text-slate-500">
                                {group.email}
                              </span>
                            </span>
                          </button>
                          {group.user ? (
                            <button
                              type="button"
                              onClick={() => openUserDashboard(group.user)}
                              disabled={loggingInUserId === group.id}
                              className="shrink-0 whitespace-nowrap rounded-[10px] bg-[#861E1D] px-2.5 py-1.5 cursor-pointer text-[11px] font-bold text-white transition hover:bg-[#6d1918] disabled:cursor-not-allowed disabled:opacity-50 sm:px-3 sm:py-2.5 sm:text-xs"
                            >
                              {loggingInUserId === group.id
                                ? "Opening dashboard..."
                                : "Login to Dashboard"}
                            </button>
                          ) : null}
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            aria-controls={panelId}
                            aria-label={`${isOpen ? "Collapse" : "Expand"} ${group.name} orders`}
                            onClick={() =>
                              setOpenUserOrdersId(isOpen ? null : group.id)
                            }
                            className={`flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-[#f8e9eb] text-lg text-[#861E1D] transition-transform ${
                              isOpen ? "rotate-180" : ""
                            }`}
                          >
                            <FiChevronDown aria-hidden="true" />
                          </button>
                        </div>

                        {isOpen ? (
                          <div
                            id={panelId}
                            className="space-y-4 border-t border-slate-200 p-4 sm:p-5"
                          >
                            {group.orders.map((order) => (
                              <div
                                key={order.id}
                                className="rounded-2xl border border-slate-200 bg-white p-5"
                              >
                                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                                  <div className="grid flex-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                    {[
                                      ["Database order ID", order.databaseOrderId],
                                      ["Order ID", order.razorpayOrderId],
                                      ["Payment ID", order.razorpayPaymentId || "Not available"],
                                      ["Order date", new Date(order.createdAt).toLocaleString("en-IN")],
                                      ["Mobile number", order.user?.mobileNumber || "Not available"],
                                      ["Template", order.template?.title || "Template not available"],
                                      ["Template ID", order.template?.id || "Not available"],
                                      [
                                        "Service",
                                        order.serviceType === "team-edit"
                                          ? "Team Edit"
                                          : "Self Edit",
                                      ],
                                      [
                                        "Amount",
                                        `${order.currency || ""} ${(Number(order.amount || 0) / 100).toLocaleString("en-IN", {
                                          minimumFractionDigits: 2,
                                          maximumFractionDigits: 2,
                                        })}`,
                                      ],
                                      ["Payment status", order.status],
                                    ].map(([label, value]) => (
                                      <div key={label} className="min-w-0">
                                        <div className="text-[10px] font-black uppercase tracking-wide text-slate-500">
                                          {label}
                                        </div>
                                        <div className="mt-1 break-all text-sm font-bold text-slate-900">
                                          {value}
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            ))}
                            {!group.orders.length ? (
                              <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-sm font-semibold text-slate-500">
                                No template orders found for this user.
                              </div>
                            ) : null}
                          </div>
                        ) : null}
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm font-semibold text-slate-500">
                  {userOrderGroups.length
                    ? "No team members match your search."
                    : "No users with purchased templates found."}
                </div>
              )}
            </section>
          ) : null}

          {selectedNav === "Team Upgrades" ? (
            <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-black text-[#681716] font-georgia sm:text-2xl">
                    Team Edit Upgrades
                  </h2>
                  <p className="mt-1 text-sm font-semibold text-slate-500">
                    {teamUpgradeOrders.length} upgrade orders
                  </p>
                </div>
              </div>

              {teamUpgradeOrders.length ? (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[760px] border-collapse text-left">
                    <thead>
                      <tr className="border-b border-slate-200 text-[11px] font-black uppercase tracking-wide text-slate-500">
                        <th className="px-3 py-3">User</th>
                        <th className="px-3 py-3">Template</th>
                        <th className="px-3 py-3">Order date</th>
                        <th className="px-3 py-3">Amount</th>
                        <th className="px-3 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleTeamUpgradeOrders.map((order) => (
                        <tr
                          key={order.id}
                          className="border-b border-slate-100 last:border-0"
                        >
                          <td className="px-3 py-4">
                            <div className="text-sm font-bold text-slate-900">
                              {order.user?.name || "User not available"}
                            </div>
                            <div className="mt-1 text-xs text-slate-500">
                              {order.user?.email || "Email not available"}
                            </div>
                          </td>
                          <td className="px-3 py-4 text-sm font-semibold text-slate-800">
                            {order.template?.title || "Template not available"}
                          </td>
                          <td className="px-3 py-4 text-sm text-slate-600">
                            {new Date(order.createdAt).toLocaleString("en-IN")}
                          </td>
                          <td className="px-3 py-4 text-sm font-bold text-slate-900">
                            {order.currency || ""}{" "}
                            {(Number(order.amount || 0) / 100).toLocaleString(
                              "en-IN",
                              {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              },
                            )}
                          </td>
                          <td className="px-3 py-4">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-bold ${
                                order.status === "PAID"
                                  ? "bg-emerald-50 text-emerald-700"
                                  : order.status === "FAILED"
                                    ? "bg-rose-50 text-rose-700"
                                    : "bg-amber-50 text-amber-700"
                              }`}
                            >
                              {order.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {visibleTeamUpgradeCount < teamUpgradeOrders.length ? (
                    <div className="mt-5 flex justify-center">
                      <button
                        type="button"
                        onClick={() =>
                          setVisibleTeamUpgradeCount((currentCount) =>
                            Math.min(
                              currentCount + 10,
                              teamUpgradeOrders.length,
                            ),
                          )
                        }
                        className="rounded-2xl bg-[#861E1D] px-5 py-4 text-xs font-black uppercase cursor-pointer text-white shadow-sm font-georgia hover:bg-[#6d1918]"
                      >
                        Load more team upgrades
                      </button>
                    </div>
                  ) : null}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm font-semibold text-slate-500">
                  No team upgrade orders found.
                </div>
              )}
            </section>
          ) : null}

          {selectedNav === "Payments" ? (
            <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <span className="text-lg font-black text-[#861E1D] font-georgia">
                    Payments
                  </span>
                  <span className="ml-2 text-xs font-semibold text-slate-400">
                    Payment details
                  </span>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                  <div className="text-[11px] font-black uppercase text-[#861E1D]">
                    Total Revenue
                  </div>
                  <div className="mt-2 text-3xl font-black text-slate-900">
                    {stats.totals.revenueDisplay}
                  </div>
                </div>
                <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                  <div className="text-[11px] font-black uppercase text-[#861E1D]">
                    Total Orders
                  </div>
                  <div className="mt-2 text-3xl font-black text-slate-900">
                    {stats.totals.orders}
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <div className="mb-3 text-sm uppercase text-[#861E1D] font-georgia font-bold">
                  All Payment Records
                </div>
                <div className="space-y-3">
                  {visiblePaymentRecords.map((order, index) => (
                    <div
                      key={order.id}
                      className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50 p-4"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#861E1D] text-xs font-black text-white">
                          {index + 1}
                        </span>
                        <div>
                          <div className="text-sm font-black text-[#861E1D]">
                            {order.templateTitle}
                          </div>
                          <div className="text-[11px] font-semibold text-slate-500">
                            {order.userName}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-black text-slate-900">
                          ₹ {order.amount}
                        </div>
                        <div className="text-[11px] font-bold text-emerald-700">
                          {order.status}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {hasMorePayments ? (
                  <div className="my-10 flex justify-center">
                    <button
                      type="button"
                      onClick={() => {
                        setVisiblePaymentCount((currentCount) =>
                          Math.min(currentCount + 6, paymentRecords.length),
                        );
                      }}
                      className="rounded-2xl bg-[#861E1D] px-5 py-4 text-xs font-black uppercase cursor-pointer text-white shadow-sm font-georgia hover:bg-[#6d1918]"
                    >
                      Load more payment records
                    </button>
                  </div>
                ) : null}
              </div>
            </section>
          ) : null}

          {selectedNav === "Settings" ? (
            <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-5">
                <span className="text-lg font-black text-slate-900">
                  Settings
                </span>
                <span className="ml-2 text-xs font-semibold text-slate-400">
                  System details
                </span>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                  <div className="text-[11px] font-black uppercase text-slate-500">
                    Admin
                  </div>
                  <div className="mt-2 text-sm font-black text-slate-900">
                    {admin.name}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                  <div className="text-[11px] font-black uppercase text-slate-500">
                    Email
                  </div>
                  <div className="mt-2 text-sm font-black text-slate-900">
                    {admin.email}
                  </div>
                </div>
              </div>
            </section>
          ) : null}
        </div>
      </section>
    </main>
  );
}
