import type { OverviewStats } from '@shared/api.interface';
import { StatSkeleton } from '@client/src/components/prism/Skeletons';

interface StatItem {
  label: string;
  value: number;
  hint: string;
}

interface StatCardsProps {
  stats?: OverviewStats;
  isLoading: boolean;
  isError: boolean;
}

const StatCards = ({ stats, isLoading, isError }: StatCardsProps) => {
  if (isLoading) return <StatSkeleton count={4} />;

  if (isError || !stats) {
    return (
      <div className="prism-glass rounded-xl p-5">
        <p className="text-[13px] text-muted-foreground">数据暂时读取失败，稍后刷新可恢复。</p>
      </div>
    );
  }

  const items: StatItem[] = [
    { label: '作品总数', value: stats.works, hint: '全部创作资产' },
    { label: '项目数', value: stats.projects, hint: '按系列归档' },
    { label: '视频 / 漫剧', value: stats.videos + stats.comics, hint: '浏览器内渲染成片' },
    { label: '音乐 + 配音', value: stats.music + stats.voiceover, hint: '算法作曲与语音合成' },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="prism-glass rounded-xl p-5">
          <p className="text-[11px] tracking-wide text-muted-foreground">{item.label}</p>
          <p className="tnum mt-2 font-display text-[24px] font-semibold leading-none text-foreground">
            {item.value}
          </p>
          <p className="mt-2 text-[11px] text-muted-foreground">{item.hint}</p>
        </div>
      ))}
    </div>
  );
};

export default StatCards;
