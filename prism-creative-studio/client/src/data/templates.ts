export interface StudioTemplate {
  id: string;
  title: string;
  category: 'image' | 'video' | 'comic';
  summary: string;
  prompt: string;
  tags: string[];
  params: {
    ratio: string;
    style?: string;
    cameraMove?: string;
    duration?: number;
    frames?: number;
    shotCount?: number;
  };
}

export const TEMPLATES: StudioTemplate[] = [
  {
    id: 'img-cyber-portrait',
    title: '赛博霓虹人像',
    category: 'image',
    summary: '青蓝与品红对撞的雨夜街景人像，适合角色主视觉与封面。',
    prompt: `【主体】一位穿着机能风外套的年轻创作者，半身特写，侧脸看向镜头外，发丝被夜风带起
【环境】雨后的未来都市街道，湿润地面反射霓虹招牌，远处高架车流虚化成光带
【光线】主光来自左侧青蓝色霓虹，右侧品红色轮廓光勾边，面部保留一处高光
【镜头】50mm 人像镜头，浅景深，眼平视角
【质感】胶片颗粒轻微，高动态范围，暗部纯净不发灰，无文字无水印`,
    tags: ['人像', '霓虹', '封面'],
    params: { ratio: '3:4', style: 'cyberpunk' },
  },
  {
    id: 'img-product-poster',
    title: '电影感产品海报',
    category: 'image',
    summary: '留白充足、光源克制的产品主视觉，可直接作为海报底图。',
    prompt: `【主体】一瓶极简工业设计的香水置于深色石台上，瓶身清澈，金属盖反射冷光
【环境】近黑背景，背后一道斜向光斑切开画面，台面有极细的水汽
【光线】单侧硬光塑形，边缘高光克制，主体之外迅速沉入黑暗
【镜头】85mm 微距，产品居中偏下，上方留出大面积版式空间
【质感】商业级静物摄影，材质细节真实，画面无任何文字与标识`,
    tags: ['产品', '海报', '极简'],
    params: { ratio: '4:3', style: 'photography' },
  },
  {
    id: 'img-infographic',
    title: '信息图数据页',
    category: 'image',
    summary: '深色底霓虹数据可视化画面，适合做内容封面或报告头图。',
    prompt: `【主体】一组悬浮的半透明数据面板与环形图表，细线连接各个节点
【环境】深紫蓝渐变的无垠空间，远端有微弱星尘
【光线】面板自带青蓝内发光，节点处点缀品红色光点
【镜头】正视微俯，构图居中，元素集中在画面中部三分之一
【质感】科技感三维渲染，线条锐利，背景干净，不出现任何可读文字或数字`,
    tags: ['科技', '数据', '头图'],
    params: { ratio: '16:9', style: '3d' },
  },
  {
    id: 'img-ink-landscape',
    title: '东方水墨山水',
    category: 'image',
    summary: '留白与墨色层次并重的东方意境画面。',
    prompt: `【主体】层叠的远山与一叶小舟，山间有薄雾流动
【环境】大面积宣纸留白，近景一枝枯枝斜入画面
【光线】清晨侧逆光，雾中透出极淡暖色
【镜头】长焦压缩空间，山体层叠错落
【质感】水墨晕染，笔触可见，纸纹细腻，无印章无题字`,
    tags: ['国风', '意境', '插画'],
    params: { ratio: '3:2', style: 'watercolor' },
  },
  {
    id: 'img-vinyl-toy',
    title: '3D 潮玩角色',
    category: 'image',
    summary: '圆润材质、柔和布光的潮玩角色设定图。',
    prompt: `【主体】一个戴着透明护目镜的小型探索者角色，圆润比例，背着小背包
【环境】纯色雾面展台，背景干净，地面有柔和接触阴影
【光线】三点柔光箱布光，高光圆润，材质呈现细腻的磨砂与亚克力质感
【镜头】35mm 微广角，平视，角色位于画面中心
【质感】潮玩手办级渲染，色彩干净，无文字无包装`,
    tags: ['潮玩', '角色', '3D'],
    params: { ratio: '1:1', style: '3d' },
  },
  {
    id: 'img-film-street',
    title: '复古胶片街头',
    category: 'image',
    summary: '胶片颗粒与暖调光晕的街头瞬间，适合故事配图。',
    prompt: `【主体】傍晚街角的骑车人，逆光剪影，衣角与发丝被风吹起
【环境】旧城街区，骑楼、电线、斑驳墙面，远处公交车驶过
【光线】低角度金色夕阳，镜头轻微光晕，暗部偏暖褐
【镜头】35mm 旁轴视角，手持轻微倾斜
【质感】柯达负片颗粒，色彩稍褪，高光溢出柔和，无文字招牌`,
    tags: ['胶片', '街头', '故事'],
    params: { ratio: '3:2', style: 'photography' },
  },
  {
    id: 'video-city-aerial',
    title: '城市航拍推镜',
    category: 'video',
    summary: '从高空缓慢推近城市天际线，适合开场镜头。',
    prompt: `【主体】黄昏时分的城市天际线，玻璃幕墙反射夕阳，车流汇成光带
【环境】薄云层下方，城市向地平线延展
【光线】黄金时刻侧逆光，建筑轮廓清晰，窗口灯光渐次亮起
【镜头】航拍视角缓慢推近，前景楼体形成引导线
【质感】电影级宽容度，轻微空气透视，画面干净无文字`,
    tags: ['航拍', '城市', '开场'],
    params: { ratio: '16:9', style: 'cinematic', cameraMove: 'zoom-in', duration: 6, frames: 3 },
  },
  {
    id: 'video-product-orbit',
    title: '产品环绕展示',
    category: 'video',
    summary: '深色背景上产品缓慢横移，质感高级的产品短片。',
    prompt: `【主体】金属质感的智能手表置于旋转石台上，表盘反射冷光
【环境】近黑棚拍背景，地面有柔和渐隐反射
【光线】顶部条形柔光 + 侧向轮廓光，金属边缘出现细长高光
【镜头】85mm 微距，缓慢横移环绕，焦点始终锁定表盘
【质感】商业广告级布光，材质真实，无品牌标识与文字`,
    tags: ['产品', '广告', '质感'],
    params: { ratio: '1:1', style: 'photography', cameraMove: 'pan-right', duration: 6, frames: 3 },
  },
  {
    id: 'video-horror-corridor',
    title: '悬疑走廊推进',
    category: 'video',
    summary: '一条幽深走廊的缓慢推进，制造压迫感与悬念。',
    prompt: `【主体】空旷的旧医院走廊，尽头的门缝透出一线冷光
【环境】墙面斑驳，地砖反光，顶部灯管部分损坏，明暗交替
【光线】冷白顶光与门缝暖光对撞，暗部保留细节
【镜头】稳定器低速向前推进，视角略低，景深较深
【质感】悬疑片色调，青绿阴影，轻雾，画面无文字`,
    tags: ['悬疑', '氛围', '运镜'],
    params: { ratio: '16:9', style: 'cinematic', cameraMove: 'zoom-in', duration: 8, frames: 3 },
  },
  {
    id: 'video-cloud-timelapse',
    title: '云海日出延时',
    category: 'video',
    summary: '云海翻涌与光线变化，适合做转场或片头。',
    prompt: `【主体】翻涌的云海之上，山峰如岛屿般浮出
【环境】日出前的高空，天际线由深紫转为橙金
【光线】低角度日出光穿透云层，形成明显光束
【镜头】固定机位微摇，云层快速流动
【质感】延时摄影质感，色彩过渡自然，画面纯净无文字`,
    tags: ['自然', '延时', '片头'],
    params: { ratio: '16:9', style: 'cinematic', cameraMove: 'tilt-up', duration: 6, frames: 3 },
  },
  {
    id: 'comic-urban-power',
    title: '都市异能短剧',
    category: 'comic',
    summary: '六镜完成的都市异能开场：平静日常 → 能力觉醒 → 悬念收尾。',
    prompt: `都市异能题材短剧，主角是白天在便利店打工、夜里能看见他人情绪的年轻人。
第一镜：便利店夜班，暖白灯光下主角低头理货，玻璃门外雨幕模糊
第二镜：顾客进店，主角抬头，瞳孔中映出一层淡青色光纹
第三镜：特写主角的手指轻微颤抖，货架倒影中浮现扭曲的情绪色块
第四镜：雨夜天台上，主角背对镜头望向城市灯海，外套被风吹起
第五镜：身后巷口出现一个戴兜帽的陌生人，只露出半张脸
第六镜：主角回头，画面在双方对视的瞬间定格，霓虹在雨水中散开`,
    tags: ['都市', '异能', '短剧'],
    params: { ratio: '16:9', style: 'anime', shotCount: 6 },
  },
  {
    id: 'comic-campus-youth',
    title: '校园青春日常',
    category: 'comic',
    summary: '六镜轻喜剧：误会 → 追逐 → 和解，节奏明快。',
    prompt: `校园青春喜剧短片，两位性格互补的高中生在放学后的校园里。
第一镜：傍晚教室，夕阳穿过窗棂，桌面上摊开的试卷被风吹起一角
第二镜：女生抱着资料匆匆跑过走廊，男生迎面走来，两人擦肩时纸张散落
第三镜：慢动作特写，纸页在半空翻飞，阳光在纸面上流动
第四镜：两人同时蹲下捡纸，额头几乎相撞，尴尬对视
第五镜：天台栏杆边，两人并肩坐着分一罐汽水，远处是橙紫色晚霞
第六镜：镜头拉远，校园全景，两人小小身影在暮色里挥手告别`,
    tags: ['校园', '青春', '日常'],
    params: { ratio: '16:9', style: 'anime', shotCount: 6 },
  },
  {
    id: 'comic-mystery-opening',
    title: '悬疑推理开场',
    category: 'comic',
    summary: '八镜层层递进的推理开场，适合系列短剧第一集。',
    prompt: `悬疑推理题材短剧开场，一名调查员回到十年前未破的案件现场。
第一镜：雨夜，老式公寓门廊，门牌锈迹斑斑，路灯忽明忽暗
第二镜：戴手套的手推开房门，灰尘在光束中浮动
第三镜：室内全景，家具被白布覆盖，墙上留着褪色的照片痕迹
第四镜：特写地面上一道被反复擦拭的划痕，旁边散落一枚纽扣
第五镜：调查员蹲下拾起纽扣，手电光从侧面打来，眼神收紧
第六镜：闪回画面，十年前同一房间，暖黄灯光下一只手腕匆忙抽离桌面
第七镜：回到当下，调查员起身走向窗边，窗外雨幕中一个身影一闪而过
第八镜：镜头停在窗玻璃上的倒影，调查员的脸与雨痕重叠，画面渐暗`,
    tags: ['悬疑', '推理', '系列'],
    params: { ratio: '16:9', style: 'cinematic', shotCount: 8 },
  },
];

export function templateById(id: string | null): StudioTemplate | undefined {
  if (!id) return undefined;
  return TEMPLATES.find((item) => item.id === id);
}
