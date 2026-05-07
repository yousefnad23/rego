import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Package, Truck, CheckCircle2, Clock, XCircle, Search, CreditCard } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/track")({
  head: () => ({
    meta: [
      { title: "تتبع الطلب — Rawjo Shop" },
      { name: "description", content: "تتبع حالة طلبك ومعرفة موقع الشحنة." },
    ],
  }),
  component: Track,
});

type Order = {
  id: string; status: string; payment_status: string; tracking_number: string | null;
  shipping_carrier: string | null; total: number; created_at: string; customer_name: string;
};

const STEPS = [
  { key: "pending", label: "قيد المراجعة", icon: Clock },
  { key: "confirmed", label: "تم التأكيد", icon: CheckCircle2 },
  { key: "shipped", label: "تم الشحن", icon: Truck },
  { key: "delivered", label: "تم التسليم", icon: Package },
];

function Track() {
  const [phone, setPhone] = useState("");
  const [orderId, setOrderId] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);

  const search = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    let q = supabase.from("orders").select("*").eq("customer_phone", phone);
    if (orderId.trim()) q = q.eq("id", orderId.trim());
    const { data, error } = await q.order("created_at", { ascending: false }).limit(1).maybeSingle();
    setLoading(false);
    if (error || !data) { toast.error("لم نجد طلبًا بهذه البيانات"); setOrder(null); return; }
    setOrder(data as Order);
  };

  const stepIndex = order ? STEPS.findIndex((s) => s.key === order.status) : -1;

  return (
    <div className="mx-auto max-w-2xl space-y-6 animate-fade-in">
      <div className="rounded-3xl bg-gradient-spotlight p-8 text-primary-foreground shadow-glow">
        <h1 className="text-3xl font-extrabold">تتبع طلبك 📦</h1>
        <p className="mt-1 opacity-90">أدخل رقم هاتفك لمعرفة حالة شحنتك.</p>
      </div>

      <form onSubmit={search} className="space-y-3 rounded-2xl glass p-6">
        <div><Label>رقم الهاتف</Label><Input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01XXXXXXXXX" /></div>
        <div><Label>رقم الطلب (اختياري)</Label><Input value={orderId} onChange={(e) => setOrderId(e.target.value)} placeholder="UUID" /></div>
        <Button disabled={loading} className="w-full bg-gradient-brand text-primary-foreground shadow-glow">
          <Search className="ml-2 h-4 w-4" /> {loading ? "..." : "بحث"}
        </Button>
      </form>

      {order && (
        <div className="space-y-4 rounded-2xl glass p-6 animate-fade-up">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold">طلب رقم #{order.id.slice(0, 8)}</h2>
              <p className="text-xs text-muted-foreground">{new Date(order.created_at).toLocaleString("ar-EG")}</p>
            </div>
            <span className="text-2xl font-extrabold text-gradient">{Number(order.total).toFixed(2)} ج.م</span>
          </div>

          {order.status === "cancelled" ? (
            <div className="flex items-center gap-3 rounded-xl bg-destructive/10 p-4 text-destructive">
              <XCircle className="h-6 w-6" /> <span className="font-bold">تم إلغاء الطلب</span>
            </div>
          ) : (
            <div className="relative grid grid-cols-4 gap-2">
              {STEPS.map((s, i) => {
                const done = i <= stepIndex;
                return (
                  <div key={s.key} className="flex flex-col items-center text-center">
                    <div className={`grid h-12 w-12 place-items-center rounded-full transition ${done ? "bg-gradient-brand text-primary-foreground shadow-glow" : "bg-muted text-muted-foreground"}`}>
                      <s.icon className="h-5 w-5" />
                    </div>
                    <span className={`mt-2 text-xs ${done ? "font-bold text-foreground" : "text-muted-foreground"}`}>{s.label}</span>
                  </div>
                );
              })}
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-muted/40 p-3">
              <div className="flex items-center gap-2 text-xs text-muted-foreground"><CreditCard className="h-3.5 w-3.5" /> الدفع</div>
              <div className="mt-1 font-bold">{order.payment_status === "paid" ? "✅ مدفوع" : order.payment_status === "failed" ? "❌ فشل الدفع" : "⏳ غير مدفوع"}</div>
            </div>
            <div className="rounded-xl bg-muted/40 p-3">
              <div className="flex items-center gap-2 text-xs text-muted-foreground"><Truck className="h-3.5 w-3.5" /> الشحن</div>
              <div className="mt-1 font-bold">
                {order.tracking_number ? `${order.shipping_carrier || ""} ${order.tracking_number}` : "في انتظار الشحن"}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
