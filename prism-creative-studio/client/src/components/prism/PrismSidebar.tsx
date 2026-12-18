import { NavLink } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { useAppInfo } from '@lark-apaas/client-toolkit/hooks/useAppInfo';
import { NAV_GROUPS } from './nav-items';
import { cn } from '@client/src/lib/utils';
import { Image } from '@client/src/components/ui/image';

interface PrismSidebarProps {
  onNavigate?: () => void;
}

const PrismSidebar = ({ onNavigate }: PrismSidebarProps) => {
  const appInfo = useAppInfo();
  const appName = appInfo?.appName || 'PRISM 棱镜';
  const appLogo = appInfo?.appLogo;

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-5 py-5">
        {appLogo ? (
          <Image src={appLogo} alt={appName} className="h-8 w-8 rounded-lg object-cover" />
        ) : (
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-prism-cyan/30 to-prism-magenta/30 text-prism-cyan">
            <Sparkles className="h-4 w-4" strokeWidth={1.6} />
          </span>
        )}
        <div className="min-w-0">
          <p className="font-display truncate text-[14px] font-semibold tracking-wide text-foreground">
            {appName}
          </p>
          <p className="truncate text-[11px] text-muted-foreground">多模态创作工作台</p>
        </div>
      </div>

      <nav aria-label="主导航" className="flex-1 space-y-5 overflow-y-auto px-3 pb-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="px-2 pb-1.5 text-[11px] uppercase tracking-[0.18em] text-muted-foreground/70">
              {group.label}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      cn(
                        'group flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] transition',
                        isActive
                          ? 'bg-prism-cyan/10 text-foreground'
                          : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span
                          className={cn(
                            'h-4 w-[2px] rounded-full transition',
                            isActive ? 'bg-prism-cyan' : 'bg-transparent',
                          )}
                        />
                        <item.icon
                          className={cn('h-4 w-4 shrink-0', isActive ? 'text-prism-cyan' : '')}
                          strokeWidth={1.6}
                        />
                        <span className="truncate">{item.label}</span>
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="mx-3 mb-4 rounded-lg border border-border/60 bg-muted/20 px-3 py-2.5">
        <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <span className="h-1.5 w-1.5 rounded-full bg-status-done" />
          模型能力已接入
        </p>
        <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground/70">
          文生图 · 图生图 · 配音 · 文本 · 剧本解析
        </p>
      </div>
    </div>
  );
};

export default PrismSidebar;
