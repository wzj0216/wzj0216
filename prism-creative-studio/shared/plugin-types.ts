// ---- plugin:prism_text_to_image_1 ----
// ============================================================
// 插件 prism_text_to_image_1 (PRISM 文生图) 的类型定义
// 由 get_plugin_ai_json 自动生成
// ============================================================

export type PrismTextToImageOneInput = {
  /** 文生图提示词，用于描述需要生成的图片内容 */
  prompt: string;
  /** 图片比例，支持的值：1:1、4:3、3:4、16:9、9:16、3:2、2:3 */
  ratio?: string;
};

/**
 * const input: PrismTextToImageOneInput = { prompt, ratio };
 * capabilityClient.load('prism_text_to_image_1').call<PrismTextToImageOneOutput>('textToImage', input)
 * 直接返回此类型，无 .data 包装，直接解构使用：
 * const { images } = result;
 * 返回值形如：
 *   {"images":["示例文本"]}
 */
export type PrismTextToImageOneOutput = {
  images: string[];
};
// ---- end:prism_text_to_image_1 ----

// ---- plugin:prism_text_generation_1 ----
// ============================================================
// 插件 prism_text_generation_1 (PRISM 文本创作) 的类型定义
// 由 get_plugin_ai_json 自动生成
// ============================================================

export type PrismTextGenerationOneInput = {
  /** 创作提示词，包含具体的创作需求、内容方向、风格要求等 */
  prompt: string;
};

/**
 * const input: PrismTextGenerationOneInput = { prompt };
 * capabilityClient.load('prism_text_generation_1').callStream<PrismTextGenerationOneOutput>('textGenerate', input)
 * 每个 chunk 就是下面这个扁平对象，字段名与 PrismTextGenerationOneOutput 一致，外面没有 data / choices / message 包装：
 *   {"content":"示例文本","response":"示例文本"}
 * 返回值可能是 AsyncIterable<chunk>，也可能是 { output: AsyncIterable<chunk> }，取流前先归一化。
 * 逐段累加：
 *   for await (const chunk of stream) { result += chunk.content ?? ''; }
 */
export type PrismTextGenerationOneOutput = {
  content: string;
  response?: string;
};
// ---- end:prism_text_generation_1 ----

// ---- plugin:prism_voiceover_1 ----
// ============================================================
// 插件 prism_voiceover_1 (PRISM 配音) 的类型定义
// 由 get_plugin_ai_json 自动生成
// ============================================================

export type PrismVoiceoverOneInput = {
  /** 语速选择。可选值：1.0（正常）、1.2（快1.2倍）、1.5（快1.5倍）、2.0（快2倍）、0.8（慢0.8倍）、0.5（慢0.5倍）、0.2（慢0.2倍） */
  speedRatio?: string;
  /** 音量选择。可选值：1.0（正常）、1.2（高1.2倍）、1.5（高1.5倍）、2.0（高2倍）、0.8（低0.8倍）、0.5（低0.5倍） */
  volumeRatio?: string;
  /** 待合成的文本内容，最多支持 3000 个字符 */
  text: string;
  /** 音色选择。女声用 zh_female_qingxinnvsheng_mars_bigtts，男声用 zh_male_qingshuangnanda_mars_bigtts */
  voiceType?: string;
};

/**
 * const input: PrismVoiceoverOneInput = { speedRatio, volumeRatio, text, ... };
 * capabilityClient.load('prism_voiceover_1').call<PrismVoiceoverOneOutput>('speechSynthesis', input)
 * 直接返回此类型，无 .data 包装，直接解构使用：
 * const { audioUrl } = result;
 * 返回值形如：
 *   {"audioUrl":"示例文本"}
 */
export type PrismVoiceoverOneOutput = {
  audioUrl: string;
};
// ---- end:prism_voiceover_1 ----

// ---- plugin:prism_script_structure_1 ----
// ============================================================
// 插件 prism_script_structure_1 (PRISM 剧本结构) 的类型定义
// 由 get_plugin_ai_json 自动生成
// ============================================================

export type PrismScriptStructureOneInput = {
  /** 用户提供的故事设定文本，包含角色、场景、剧情等信息 */
  story_text: string;
};

/**
 * const input: PrismScriptStructureOneInput = { story_text };
 * capabilityClient.load('prism_script_structure_1').call<PrismScriptStructureOneOutput>('textToJson', input)
 * 直接返回此类型，无 .data 包装，直接解构使用：
 * const { title, logline, characters, ... } = result;
 * 返回值形如：
 *   {"title":"示例文本","logline":"示例文本","characters":[],"scenes":[],"shots":[]}
 */
export type PrismScriptStructureOneOutput = {
  /** 故事标题，简洁有力，不超过20字 */
  title: string;
  /** 一句话梗概，概括故事核心冲突与主线，不超过50字 */
  logline: string;
  /** 角色列表，items schema: {name: string(角色姓名), description: string(性格与身份描述), appearance: string(外貌造型描述)} */
  characters: unknown[];
  /** 场景列表，items schema: {name: string(场景名称), description: string(场景与光线氛围描述)} */
  scenes: unknown[];
  /** 分镜列表，按剧情顺序排列，items schema: {index: Number(镜号), shotSize: string(景别，如远景/全景/中景/近景/特写), cameraMove: string(运镜方式，如固定/推/拉/摇/移), description: string(画面内容描述), dialogue: string(台词), duration: Number(时长秒数)} */
  shots: unknown[];
};
// ---- end:prism_script_structure_1 ----