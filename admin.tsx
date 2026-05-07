import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { LayoutDashboard, Package, Tag, Newspaper, ShoppingBag, LogOut } from "lucide-react";
import { AdminGate } from "@/lib/admin-gate";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "لوحة التحكم — Rawjo Shop" }] }),
  component: AdminLayout,
});

const links = [
  { to: "/admin", label: "نظرة عامة", icon: LayoutDashboard, exact: true },
  { to: "/admin/products", label: "المنتجات", icon: Package },
  { to: "/admin/offers", label: "العروض", icon: Tag },
  { to: "/admin/posts", label: "المنشورات", icon: Newspaper },
  { to: "/admin/orders", label: "الطلبات", icon: ShoppingBag },
];

function AdminLayout() {
  return <AdminGate><AdminInner /></AdminGate>;
}

function AdminInner() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const isOverview = path === "/admin";
  const lock = () => { sessionStorage.removeItem("rawjo_admin_unlocked"); toast.success("تم تسجيل الخروج"); location.reload(); };

  return (
    <div className="grid gap-6 animate-fade-in lg:grid-cols-[240px_1fr]">
      <aside className="h-fit space-y-1 rounded-2xl glass p-3">
        <div className="flex items-center justify-between px-3 py-2">
          <h2 className="text-lg font-extrabold text-gradient">لوحة التحكم</h2>
          <Button size="icon" variant="ghost" onClick={lock} title="قفل"><LogOut className="h-4 w-4" /></Button>
        </div>
        {links.map((l) => {
          const active = l.exact ? path === l.to : path.startsWith(l.to);
          return (
            <Link key={l.to} to={l.to}
              className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm transition ${
                active ? "bg-gradient-brand text-primary-foreground shadow-soft" : "hover:bg-muted"
              }`}>
              <l.icon className="h-4 w-4" /> {l.label}
            </Link>
          );
        })}
      </aside>
      <section>{isOverview ? <Overview /> : <Outlet />}</section>
    </div>
  );
}

import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

function Overview() {
  const [stats, setStats] = useState({ products: 0, orders: 0, offers: 0, posts: 0, revenue: 0, paid: 0, unpaid: 0, failed: 0, paidRevenue: 0 });
  useEffect(() => {
    Promise.all([
      supabase.from("products").select("id", { count: "exact", head: true }),
      supabase.from("orders").select("total, payment_status, status"),
      supabase.from("offers").select("id", { count: "exact", head: true }),
      supabase.from("posts").select("id", { count: "exact", head: true }),
    ]).then(([p, o, of, ps]) => {
      const orders = (o.data ?? []) as { total: number; payment_status: string }[];
      setStats({
        products: p.count ?? 0,
        orders: orders.length,
        offers: of.count ?? 0,
        posts: ps.count ?? 0,
        revenue: orders.reduce((s, r) => s + Number(r.total), 0),
        paid: orders.filter((r) => r.payment_status === "paid").length,
        unpaid: orders.filter((r) => r.payment_status === "unpaid").length,
        failed: orders.filter((r) => r.payment_status === "failed").length,
        paidRevenue: orders.filter((r) => r.payment_status === "paid").reduce((s, r) => s + Number(r.total), 0),
      });
    });
  }, []);
  const cards = [
    { label: "المنتجات", value: stats.products, icon: Package },
    { label: "الطلبات", value: stats.orders, icon: ShoppingBag },
    { label: "العروض", value: stats.offers, icon: Tag },
    { label: "المنشورات", value: stats.posts, icon: Newspaper },
  ];
  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-spotlight p-8 text-primary-foreground shadow-glow">
        <h1 className="text-3xl font-extrabold">مرحباً، أيها الأدمن 👋</h1>
        <p className="mt-1 opacity-90">نظرة سريعة على نشاط متجرك.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl bg-background/20 px-4 py-3 backdrop-blur">
            <div className="text-xs opacity-80">إجمالي الإيرادات</div>
            <div className="text-2xl font-extrabold">{stats.revenue.toFixed(2)} ج.م</div>
          </div>
          <div className="rounded-2xl bg-background/20 px-4 py-3 backdrop-blur">
            <div className="text-xs opacity-80">إيرادات مدفوعة فعليًا</div>
            <div className="text-2xl font-extrabold">{stats.paidRevenue.toFixed(2)} ج.م</div>
          </div>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, icon: Icon }) => (
          <div key={label} className="hover-lift rounded-2xl glass p-5">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">{label}</span>
              <Icon className="h-5 w-5 text-primary" />
            </div>
            <div className="mt-2 text-3xl font-extrabold text-gradient">{value}</div>
          </div>
        ))}
      </div>
      <div className="rounded-2xl glass p-5">
        <h3 className="mb-3 font-bold">حالة المدفوعات</h3>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-green-500/10 p-4"><div className="text-xs text-green-600">مدفوع</div><div className="text-2xl font-extrabold text-green-600">{stats.paid}</div></div>
          <div className="rounded-xl bg-yellow-500/10 p-4"><div className="text-xs text-yellow-700">غير مدفوع</div><div className="text-2xl font-extrabold text-yellow-700">{stats.unpaid}</div></div>
          <div className="rounded-xl bg-red-500/10 p-4"><div className="text-xs text-red-600">فشل</div><div className="text-2xl font-extrabold text-red-600">{stats.failed}</div></div>
        </div>
      </div>
    </div>
  );
}
