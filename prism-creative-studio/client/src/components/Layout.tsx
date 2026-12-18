import { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Menu, Sparkles } from 'lucide-react';
import { useAppInfo } from '@lark-apaas/client-toolkit/hooks/useAppInfo';
import { Button } from '@client/src/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@client/src/components/ui/sheet';
import PrismCursor from './prism/PrismCursor';
import PrismSidebar from './prism/PrismSidebar';

const Layout = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const appInfo = useAppInfo();
  const appName = appInfo?.appName || 'PRISM 棱镜';

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-background text-foreground">
      <div aria-hidden className="prism-aurora pointer-events-none fixed inset-0" />
      <div aria-hidden className="prism-grain pointer-events-none fixed inset-0" />
      <PrismCursor />

      <div className="relative flex min-h-screen">
        <aside className="sticky top-0 hidden h-screen w-[248px] shrink-0 border-r border-border/50 bg-card/30 backdrop-blur-xl md:flex">
          <PrismSidebar />
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-border/50 bg-background/80 px-4 py-3 backdrop-blur-xl md:hidden">
            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger asChild>
                <Button size="icon" variant="ghost" aria-label="打开导航菜单" className="h-8 w-8">
                  <Menu className="h-4 w-4" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[280px] border-border/60 bg-card p-0">
                <SheetHeader className="sr-only">
                  <SheetTitle>导航菜单</SheetTitle>
                </SheetHeader>
                <PrismSidebar onNavigate={() => setMenuOpen(false)} />
              </SheetContent>
            </Sheet>
            <Link to="/" className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-gradient-to-br from-prism-cyan/30 to-prism-magenta/30 text-prism-cyan">
                <Sparkles className="h-3.5 w-3.5" strokeWidth={1.6} />
              </span>
              <span className="font-display text-[13px] font-semibold tracking-wide">{appName}</span>
            </Link>
          </header>

          <main key={location.pathname} className="rise min-w-0 flex-1 px-4 py-6 md:px-6 md:py-6">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
};

export default Layout;
