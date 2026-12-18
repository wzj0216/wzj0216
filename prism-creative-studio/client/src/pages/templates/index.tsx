import { LayoutTemplate } from 'lucide-react';
import PageHeader from '@client/src/components/prism/PageHeader';
import EmptyState from '@client/src/components/prism/EmptyState';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@client/src/components/ui/tabs';
import { TEMPLATES, type StudioTemplate } from '@client/src/data/templates';
import TemplateCard from './TemplateCard';

type CategoryFilter = 'all' | StudioTemplate['category'];

const CATEGORY_OPTIONS: Array<{ value: CategoryFilter; label: string }> = [
  { value: 'all', label: '全部' },
  { value: 'image', label: '图片' },
  { value: 'video', label: '视频' },
  { value: 'comic', label: '漫剧' },
];

function itemsFor(category: CategoryFilter): StudioTemplate[] {
  if (category === 'all') return TEMPLATES;
  return TEMPLATES.filter((template) => template.category === category);
}

const TemplatesPage = () => {
  return (
    <div>
      <PageHeader
        title="创作模板"
        description="内置结构化提示词与参数预设：选中模板会直接带入对应工作台，提示词、比例、风格与运镜都已填好。"
      />

      <Tabs defaultValue="all" className="gap-0">
        <TabsList className="h-auto flex-wrap gap-1 border border-border/60 bg-muted/25 p-1">
          {CATEGORY_OPTIONS.map((option) => (
            <TabsTrigger
              key={option.value}
              value={option.value}
              className="gap-1.5 px-3 text-[12px] data-[state=active]:bg-card data-[state=active]:text-foreground"
            >
              {option.label}
              <span className="tnum rounded-full bg-foreground/5 px-1.5 py-[1px] text-[10px] text-muted-foreground">
                {itemsFor(option.value).length}
              </span>
            </TabsTrigger>
          ))}
        </TabsList>

        {CATEGORY_OPTIONS.map((option) => {
          const items = itemsFor(option.value);
          return (
            <TabsContent key={option.value} value={option.value} className="mt-5">
              {items.length ? (
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
                  {items.map((template) => (
                    <TemplateCard key={template.id} template={template} />
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={LayoutTemplate}
                  title="这个分类还没有模板"
                  description="换一个分类看看，或直接进入工作台从空白提示词开始创作。"
                />
              )}
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
};

export default TemplatesPage;
