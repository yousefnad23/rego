import { createFileRoute, Link } from "@tanstack/react-router";
import { useCart } from "@/lib/cart";
import { Button } from "@/components/ui/button";
import { Trash2, Minus, Plus, ShoppingBag } from "lucide-react";

export const Route = createFileRoute("/cart")({
  head: () => ({ meta: [{ title: "السلة — Rawjo Shop" }] }),
  component: CartPage,
});

function CartPage() {
  const { items, remove, setQty, total } = useCart();
  if (items.length === 0) {
    return (
      <div className="grid place-items-center rounded-3xl glass p-16 text-center animate-fade-in">
        <ShoppingBag className="h-16 w-16 text-muted-foreground" />
        <h2 className="mt-4 text-2xl font-bold">سلتك فارغة</h2>
        <p className="mt-1 text-muted-foreground">أضف بعض المنتجات لتظهر هنا.</p>
        <Link to="/shop"><Button className="mt-6 bg-gradient-brand text-primary-foreground">تسوق الآن</Button></Link>
      </div>
    );
  }
  return (
    <div className="grid gap-6 animate-fade-in lg:grid-cols-[1fr_360px]">
      <div className="space-y-3">
        {items.map((it) => (
          <div key={it.id} className="flex items-center gap-4 rounded-2xl glass p-3">
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-muted">
              {it.image_url ? <img src={it.image_url} alt={it.name} className="h-full w-full object-cover" /> : <div className="h-full w-full bg-gradient-brand" />}
            </div>
            <div className="flex-1">
              <h3 className="font-bold">{it.name}</h3>
              <p className="text-sm text-gradient font-bold">{it.price} ج.م</p>
            </div>
            <div className="flex items-center gap-1 rounded-xl glass p-1">
              <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setQty(it.id, it.quantity - 1)}><Minus className="h-3 w-3" /></Button>
              <span className="w-6 text-center text-sm font-bold">{it.quantity}</span>
              <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setQty(it.id, it.quantity + 1)}><Plus className="h-3 w-3" /></Button>
            </div>
            <Button size="icon" variant="ghost" onClick={() => remove(it.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
          </div>
        ))}
      </div>
      <aside className="h-fit space-y-4 rounded-2xl glass p-6">
        <h3 className="text-xl font-bold">ملخص الطلب</h3>
        <div className="flex justify-between text-sm"><span>المجموع الفرعي</span><span>{total.toFixed(2)} ج.م</span></div>
        <div className="flex justify-between text-sm"><span>الشحن</span><span>عند الاستلام</span></div>
        <div className="flex justify-between border-t border-border pt-3 text-lg font-extrabold"><span>الإجمالي</span><span className="text-gradient">{total.toFixed(2)} ج.م</span></div>
        <Link to="/checkout"><Button className="w-full bg-gradient-brand text-primary-foreground shadow-glow">إتمام الطلب</Button></Link>
      </aside>
    </div>
  );
}
