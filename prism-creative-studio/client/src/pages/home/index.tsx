import { Link } from 'react-router-dom';
import { ArrowRight, LayoutTemplate, Sparkles } from 'lucide-react';
import { Button } from '@client/src/components/ui/button';
import { useOverview } from '@client/src/hooks/prism/usePrismData';
import SectionHeading from './SectionHeading';
import StatCards from './StatCards';
import DomainGrid from './DomainGrid';
import RecentWorks from './RecentWorks';
import ProjectStrip from './ProjectStrip';

const HomePage = () => {
  const overview = useOverview();
  const data = overview.data;
  const stats = data?.stats;
  const recent = data?.recent ?? [];
  const projects = (data?.projects ?? []).slice(0, 4);
  const isError = overview.isError;

  return (
    <div className="space-y-8">
      <section className="prism-glass prism-edge relative overflow-hidden rounded-2xl p-6 md:p-8">
        <div aria-hidden className="prism-grid-bg pointer-events-none absolute inset-0 opacity-70" />
        <div className="relative max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-prism-cyan/30 bg-prism-cyan/10 px-2.5 py-1 text-[11px] text-prism-cyan">
            <Sparkles className="h-3 w-3" strokeWidth={1.6} />
            图片 · 影像 · 漫剧 · 音乐 · 文字，一处完成
          </span>
          <h1 className="prism-gradient-text mt-4 font-display text-[34px] font-semibold leading-[1.15]">
            把一句话，推进成一部片
          </h1>
          <p className="mt-3 max-w-xl text-[13px] leading-relaxed text-muted-foreground">
            提示词、关键帧、分镜与配乐都留在同一个工作台里，生成即可回看参数，资产自动归档，不用在多个站点之间搬运素材。
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button asChild className="gap-1.5">
              <Link to="/studio/image">
                <Sparkles className="h-4 w-4" strokeWidth={1.6} />
                开始图片创作
              </Link>
            </Button>
            <Button asChild variant="outline" className="gap-1.5">
              <Link to="/templates">
                <LayoutTemplate className="h-4 w-4" strokeWidth={1.6} />
                打开模板库
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section>
        <SectionHeading title="数据概览" description="所有创作资产的实时统计" />
        <StatCards stats={stats} isLoading={overview.isLoading} isError={isError} />
      </section>

      <section>
        <SectionHeading title="创作域" description="六个工作台，参数与结果互不干扰" />
        <DomainGrid stats={stats} isLoading={overview.isLoading} />
      </section>

      <section>
        <SectionHeading
          title="最近作品"
          action={
            <Button asChild variant="ghost" size="sm" className="gap-1 text-[12px]">
              <Link to="/library">
                全部资产
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
              </Link>
            </Button>
          }
        />
        {isError ? (
          <div className="prism-glass rounded-xl p-5 text-[13px] text-muted-foreground">
            作品列表暂时读取失败，稍后刷新可恢复。
          </div>
        ) : (
          <RecentWorks works={recent} isLoading={overview.isLoading} />
        )}
      </section>

      <section>
        <SectionHeading
          title="进行中项目"
          action={
            <Button asChild variant="ghost" size="sm" className="gap-1 text-[12px]">
              <Link to="/projects">
                全部项目
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
              </Link>
            </Button>
          }
        />
        {isError ? (
          <div className="prism-glass rounded-xl p-5 text-[13px] text-muted-foreground">
            项目数据暂时读取失败，稍后刷新可恢复。
          </div>
        ) : (
          <ProjectStrip projects={projects} isLoading={overview.isLoading} />
        )}
      </section>
    </div>
  );
};

export default HomePage;
