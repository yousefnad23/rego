import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { adminUpdate } from "@/lib/admin-api";
import { Truck, CreditCard } from "lucide-react";

type Order = {
  id: string; customer_name: string; customer_phone: string; customer_address: string;
  total: number; status: string; payment_status: string; tracking_number: string | null;
  shipping_carrier: string | null; payment_intent_id: string | null;
  notes: string | null; created_at: string;
  order_items: { id: string; product_name: string; quantity: number; unit_price: number; image_url: string | null }[];
};

export const Route = createFileRoute("/admin/orders")({ component: AdminOrders });

const statuses = ["pending", "confirmed", "shipped", "delivered", "cancelled"];
const labels: Record<string, string> = {
  pending: "قيد المراجعة", confirmed: "مؤكد", shipped: "تم الشحن", delivered: "تم التسليم", cancelled: "ملغي",
};
const payStatuses = ["unpaid", "paid", "failed", "refunded"];
const payLabels: Record<string, string> = { unpaid: "غير مدفوع", paid: "مدفوع", failed: "فشل", refunded: "مسترد" };

function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const load = () => supabase.from("orders").select("*, order_items(*)").order("created_at", { ascending: false }).then(({ data }) => setOrders((data ?? []) as Order[]));
  useEffect(() => {
    load();
    const ch = supabase.channel("orders-admin").on("postgres_changes", { event: "*", schema: "public", table: "orders" }, load).subscribe();
    return () => { supabase.removeChannel(ch); };
  }, []);

  const update = async (id: string, patch: Record<string, unknown>) => {
    try { await adminUpdate("orders", id, patch); toast.success("تم التحديث"); load(); }
    catch (e) { toast.error((e as Error).message); }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-extrabold">الطلبات الواردة</h2>
      {orders.length === 0 && <div className="rounded-2xl glass p-12 text-center text-muted-foreground">لا توجد طلبات بعد.</div>}
      <div className="space-y-3">
        {orders.map((o) => (
          <details key={o.id} className="rounded-2xl glass p-4 transition hover:shadow-soft">
            <summary className="flex cursor-pointer items-center gap-3 flex-wrap">
              <div className="flex-1 min-w-[160px]">
                <h3 className="font-bold">{o.customer_name} <span className="text-muted-foreground text-sm">— {o.customer_phone}</span></h3>
                <p className="text-xs text-muted-foreground">#{o.id.slice(0, 8)} · {new Date(o.created_at).toLocaleString("ar-EG")}</p>
              </div>
              <span className="text-gradient text-lg font-extrabold">{Number(o.total).toFixed(2)} ج.م</span>
              <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${o.payment_status === "paid" ? "bg-green-500/20 text-green-600" : o.payment_status === "failed" ? "bg-red-500/20 text-red-600" : "bg-yellow-500/20 text-yellow-700"}`}>
                {payLabels[o.payment_status]}
              </span>
              <Select value={o.status} onValueChange={(v) => update(o.id, { status: v })}>
                <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
                <SelectContent>{statuses.map((s) => <SelectItem key={s} value={s}>{labels[s]}</SelectItem>)}</SelectContent>
              </Select>
            </summary>
            <div className="mt-3 space-y-3 border-t border-border pt-3">
              <p className="text-sm"><b>العنوان:</b> {o.customer_address}</p>
              {o.notes && <p className="text-sm"><b>ملاحظات:</b> {o.notes}</p>}

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-muted/30 p-3 space-y-2">
                  <div className="flex items-center gap-2 text-sm font-bold"><Truck className="h-4 w-4" /> الشحن</div>
                  <div><Label className="text-xs">شركة الشحن</Label>
                    <Input defaultValue={o.shipping_carrier ?? ""} onBlur={(e) => e.target.value !== (o.shipping_carrier ?? "") && update(o.id, { shipping_carrier: e.target.value || null })} placeholder="أرامكس / Bosta..." />
                  </div>
                  <div><Label className="text-xs">رقم التتبع</Label>
                    <Input defaultValue={o.tracking_number ?? ""} onBlur={(e) => e.target.value !== (o.tracking_number ?? "") && update(o.id, { tracking_number: e.target.value || null })} placeholder="TRK..." />
                  </div>
                </div>
                <div className="rounded-xl bg-muted/30 p-3 space-y-2">
                  <div className="flex items-center gap-2 text-sm font-bold"><CreditCard className="h-4 w-4" /> الدفع</div>
                  <div><Label className="text-xs">حالة الدفع</Label>
                    <Select value={o.payment_status} onValueChange={(v) => update(o.id, { payment_status: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>{payStatuses.map((s) => <SelectItem key={s} value={s}>{payLabels[s]}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  {o.payment_intent_id && <p className="text-xs text-muted-foreground">PI: {o.payment_intent_id}</p>}
                </div>
              </div>

              <div className="space-y-2">
                {o.order_items.map((it) => (
                  <div key={it.id} className="flex items-center gap-3 rounded-xl bg-muted/40 p-2 text-sm">
                    {it.image_url && <img src={it.image_url} className="h-10 w-10 rounded-lg object-cover" alt="" />}
                    <span className="flex-1">{it.product_name} × {it.quantity}</span>
                    <span>{(it.quantity * Number(it.unit_price)).toFixed(2)} ج.م</span>
                  </div>
                ))}
              </div>
              <Button variant="outline" size="sm" onClick={() => { navigator.clipboard.writeText(o.id); toast.success("تم نسخ رقم الطلب"); }}>نسخ ID</Button>
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
