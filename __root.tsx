import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet, createRootRouteWithContext, useRouter, HeadContent, Scripts,
} from "@tanstack/react-router";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/lib/theme";
import { AuthProvider } from "@/lib/auth";
import { CartProvider } from "@/lib/cart";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { AnimatedBackground } from "@/components/AnimatedBackground";

import appCss from "../styles.css?url";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="max-w-md text-center animate-fade-up">
        <h1 className="text-8xl font-extrabold text-gradient">404</h1>
        <p className="mt-2 text-lg text-muted-foreground">الصفحة غير موجودة</p>
        <a href="/" className="mt-6 inline-block rounded-xl bg-gradient-brand px-5 py-2 text-primary-foreground shadow-glow">العودة للرئيسية</a>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold">حدث خطأ ما</h1>
        <p className="mt-2 text-sm text-muted-foreground">{error.message}</p>
        <button
          onClick={() => { router.invalidate(); reset(); }}
          className="mt-6 rounded-xl bg-gradient-brand px-5 py-2 text-primary-foreground shadow-glow"
        >إعادة المحاولة</button>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Rawjo Shop — تسوق بأناقة" },
      { name: "description", content: "متجر Rawjo Shop الإلكتروني — منتجات مختارة بعناية، عروض حصرية، وتجربة تسوق فريدة." },
      { property: "og:title", content: "Rawjo Shop — تسوق بأناقة" },
      { property: "og:description", content: "متجر Rawjo Shop الإلكتروني — منتجات مختارة بعناية، عروض حصرية، وتجربة تسوق فريدة." },
      { property: "og:type", content: "website" },
      { name: "twitter:title", content: "Rawjo Shop — تسوق بأناقة" },
      { name: "twitter:description", content: "متجر Rawjo Shop الإلكتروني — منتجات مختارة بعناية، عروض حصرية، وتجربة تسوق فريدة." },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/d2c46015-6a2b-4fb4-9ff5-94e94452fa1b/id-preview-ac0d9598--d594087d-a784-477c-911e-7fdcb33262c8.lovable.app-1778177508062.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/d2c46015-6a2b-4fb4-9ff5-94e94452fa1b/id-preview-ac0d9598--d594087d-a784-477c-911e-7fdcb33262c8.lovable.app-1778177508062.png" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&display=swap" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className="dark">
      <head><HeadContent /></head>
      <body>{children}<Scripts /></body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <CartProvider>
            <AnimatedBackground />
            <SiteHeader />
            <main className="mx-auto min-h-[calc(100vh-4rem)] max-w-7xl px-4 py-6">
              <Outlet />
            </main>
            <SiteFooter />
            <Toaster richColors position="top-center" />
          </CartProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
