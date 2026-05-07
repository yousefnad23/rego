import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useCart } from "@/lib/cart";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export const Route = createFileRoute("/checkout")({
  head: () => ({ meta: [{ title: "إتمام الطلب — Rawjo Shop" }] }),
  component: Checkout,
});

function Checkout() {
  const { items, total, clear } = useCart();
  const { user } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ name: "", phone: "", address: "", notes: "" });
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return toast.error("السلة فارغة");
    setLoading(true);
    const { data: order, error } = await supabase
      .from("orders")
      .insert({
        user_id: user?.id ?? null,
        customer_name: form.name,
        customer_phone: form.phone,
        customer_address: form.address,
        notes: form.notes || null,
        total,
      })
      .select().single();
    if (error || !order) { toast.error(error?.message || "خطأ"); setLoading(false); return; }
    const { error: e2 } = await supabase.from("order_items").insert(items.map((i) => ({
      order_id: order.id, product_id: i.id, product_name: i.name,
      unit_price: i.price, quantity: i.quantity, image_url: i.image_url ?? null,
    })));
    if (e2) { toast.error(e2.message); setLoading(false); return; }
    clear(); toast.success("تم استلام طلبك بنجاح! ✨");
    nav({ to: "/" });
  };

  return (
    <div className="grid gap-6 animate-fade-in lg:grid-cols-2">
      <form onSubmit={submit} className="space-y-4 rounded-2xl glass p-6">
        <h2 className="text-2xl font-bold">بيانات التوصيل</h2>
        <div><Label>الاسم الكامل</Label><Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
        <div><Label>رقم الهاتف</Label><Input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
        <div><Label>العنوان</Label><Textarea required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
        <div><Label>ملاحظات (اختياري)</Label><Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
        <Button type="submit" disabled={loading} className="w-full bg-gradient-brand text-primary-foreground shadow-glow">{loading ? "جاري الإرسال..." : `تأكيد الطلب (${total.toFixed(2)} ج.م)`}</Button>
      </form>
      <aside className="h-fit space-y-3 rounded-2xl glass p-6">
        <h3 className="text-xl font-bold">طلبك</h3>
        {items.map((i) => (
          <div key={i.id} className="flex justify-between text-sm">
            <span>{i.name} × {i.quantity}</span>
            <span>{(i.price * i.quantity).toFixed(2)} ج.م</span>
          </div>
        ))}
        <div className="flex justify-between border-t border-border pt-3 text-lg font-extrabold">
          <span>الإجمالي</span><span className="text-gradient">{total.toFixed(2)} ج.م</span>
        </div>
      </aside>
    </div>
  );
}
