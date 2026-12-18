import type {
  ComicCharacter,
  ComicScene,
  ComicShot,
  WorkDto,
} from '@shared/api.interface';

function cell(value: string | number | undefined): string {
  const text = value === undefined || value === null ? '' : String(value);
  const escaped = text.replace(/\|/gu, '\\|').replace(/\r?\n/gu, ' ').trim();
  return escaped || '—';
}

export function buildComicScript(work: WorkDto): string {
  const payload = work.payload;
  const shots: ComicShot[] = payload.shots ?? [];
  const characters: ComicCharacter[] = payload.characters ?? [];
  const scenes: ComicScene[] = payload.scenes ?? [];
  const generated = shots.filter((shot: ComicShot) => Boolean(shot.imageUrl)).length;

  const lines: string[] = [
    `# ${work.title}`,
    '',
    '- 作品类型：AI 漫剧',
    `- 分镜数量：${shots.length}`,
    `- 已生成画面：${generated}`,
    `- 导出时间：${new Date().toLocaleString('zh-CN')}`,
    '',
  ];

  if (payload.logline) {
    lines.push('## 故事梗概', '', payload.logline, '');
  }

  if (payload.script) {
    lines.push('## 剧本', '', payload.script, '');
  }

  if (characters.length) {
    lines.push('## 角色', '');
    characters.forEach((character: ComicCharacter) => {
      lines.push(`### ${character.name}`, '');
      if (character.description) lines.push(`- 描述：${character.description}`);
      if (character.appearance) lines.push(`- 外观：${character.appearance}`);
      lines.push('');
    });
  }

  if (scenes.length) {
    lines.push('## 场景', '');
    scenes.forEach((scene: ComicScene, index: number) => {
      lines.push(`### ${scene.name || `场景 ${index + 1}`}`, '');
      if (scene.description) lines.push(scene.description);
      lines.push('');
    });
  }

  lines.push('## 分镜表', '');
  lines.push('| 镜号 | 景别 | 运镜 | 时长 | 画面描述 | 台词 |');
  lines.push('| --- | --- | --- | --- | --- | --- |');
  shots.forEach((shot: ComicShot) => {
    lines.push(
      `| ${cell(shot.index)} | ${cell(shot.shotSize)} | ${cell(shot.cameraMove)} | ` +
        `${cell(`${shot.duration}s`)} | ${cell(shot.description)} | ${cell(shot.dialogue)} |`,
    );
  });
  lines.push('');

  const withImages = shots.filter((shot: ComicShot) => Boolean(shot.imageUrl));
  if (withImages.length) {
    lines.push('## 已生成画面', '');
    withImages.forEach((shot: ComicShot) => {
      lines.push(`- 第 ${shot.index} 镜：${shot.imageUrl ?? ''}`);
    });
    lines.push('');
  }

  return lines.join('\n');
}
