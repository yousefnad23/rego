import { Link, useRouterState } from "@tanstack/react-router";
import { ShoppingBag, ShieldCheck, LogIn, LogOut, Sun, Moon, Sparkles, User as UserIcon } from "lucide-react";
import logo from "@/assets/logo.png";
import { useTheme, type Theme } from "@/lib/theme";
import { useAuth } from "@/lib/auth";
import { useCart } from "@/lib/cart";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function SiteHeader() {
  const { theme, setTheme } = useTheme();
  const { user, signOut } = useAuth();
  const { count } = useCart();
  const path = useRouterState({ select: (s) => s.location.pathname });

  const ThemeIcon = theme === "light" ? Sun : theme === "dark" ? Moon : Sparkles;
  const cycle: Record<Theme, Theme> = { light: "dark", dark: "neon", neon: "light" };

  const NavLink = ({ to, label }: { to: string; label: string }) => (
    <Link
      to={to}
      className={`relative px-3 py-2 text-sm transition-colors hover:text-primary ${
        path === to ? "text-primary" : "text-foreground/80"
      }`}
    >
      {label}
      {path === to && (
        <span className="absolute -bottom-0.5 left-1/2 h-0.5 w-6 -translate-x-1/2 rounded-full bg-gradient-brand" />
      )}
    </Link>
  );

  return (
    <header className="sticky top-0 z-50 glass">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4">
        <Link to="/" className="flex items-center gap-2">
          <img src={logo} alt="Rawjo Shop" width={40} height={40}
               className="h-10 w-10 rounded-xl object-cover shadow-glow ring-1 ring-primary/30" />
          <span className="text-xl font-extrabold tracking-tight">
            <span className="text-gradient">Rawjo</span> <span className="text-foreground">Shop</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          <NavLink to="/" label="الرئيسية" />
          <NavLink to="/shop" label="المنتجات" />
          <NavLink to="/offers" label="العروض" />
          <NavLink to="/blog" label="المدونة" />
          <NavLink to="/track" label="تتبع الطلب" />
        </nav>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={() => setTheme(cycle[theme])} aria-label="تبديل المظهر">
            <ThemeIcon className="h-5 w-5" />
          </Button>
          <Link to="/cart">
            <Button variant="ghost" size="icon" className="relative">
              <ShoppingBag className="h-5 w-5" />
              {count > 0 && (
                <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-gradient-brand px-1 text-[10px] font-bold text-primary-foreground">
                  {count}
                </span>
              )}
            </Button>
          </Link>
          <Link to="/admin">
            <Button variant="outline" size="sm" className="gap-1 border-primary/40 bg-gradient-brand/10 text-primary hover:bg-gradient-brand hover:text-primary-foreground">
              <ShieldCheck className="h-4 w-4" /> الإدارة
            </Button>
          </Link>
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon"><UserIcon className="h-5 w-5" /></Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem disabled>{user.email}</DropdownMenuItem>
                <DropdownMenuItem onClick={signOut}>
                  <LogOut className="ml-2 h-4 w-4" /> تسجيل خروج
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link to="/auth">
              <Button size="sm" className="gap-1 bg-gradient-brand text-primary-foreground hover:opacity-90">
                <LogIn className="h-4 w-4" /> دخول
              </Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
