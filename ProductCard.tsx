import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cart";
import { toast } from "sonner";

export type Product = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  compare_at_price: number | null;
  image_url: string | null;
  category: string | null;
  stock: number;
  featured: boolean;
};

export function ProductCard({ product }: { product: Product }) {
  const { add } = useCart();
  return (
    <div className="hover-lift group relative overflow-hidden rounded-2xl glass">
      <Link to="/shop" className="block aspect-square overflow-hidden bg-muted">
        {product.image_url ? (
          <img src={product.image_url} alt={product.name} loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
        ) : (
          <div className="grid h-full w-full place-items-center bg-gradient-brand text-primary-foreground">
            <ShoppingBag className="h-12 w-12 opacity-60" />
          </div>
        )}
        {product.compare_at_price && product.compare_at_price > product.price && (
          <span className="absolute right-3 top-3 rounded-full bg-gradient-brand px-2 py-1 text-xs font-bold text-primary-foreground shadow-soft">
            خصم {Math.round((1 - product.price / product.compare_at_price) * 100)}%
          </span>
        )}
      </Link>
      <div className="space-y-2 p-4">
        {product.category && <span className="text-xs text-muted-foreground">{product.category}</span>}
        <h3 className="line-clamp-1 font-bold">{product.name}</h3>
        <div className="flex items-center justify-between">
          <div>
            <span className="text-lg font-extrabold text-gradient">{product.price} ج.م</span>
            {product.compare_at_price && product.compare_at_price > product.price && (
              <span className="mr-2 text-xs text-muted-foreground line-through">{product.compare_at_price}</span>
            )}
          </div>
          <Button size="sm" className="bg-gradient-brand text-primary-foreground hover:opacity-90"
            onClick={() => { add({ id: product.id, name: product.name, price: Number(product.price), image_url: product.image_url }); toast.success("تمت الإضافة للسلة"); }}>
            <ShoppingBag className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
