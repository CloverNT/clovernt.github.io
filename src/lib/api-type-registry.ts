export type ApiTypeKind = 'struct' | 'enum' | 'class' | 'interface' | 'alias';

export interface GlobalTypeEntry {
  href: string;
  module: string;
  kind: ApiTypeKind;
  summary: string;
}

/**
 * Cross-page registry of core CloverNT C++, TypeScript, and CloverLoader C types.
 * Same-page registered structs/enums take precedence (offering inline field preview popovers);
 * cross-page types fall back to this registry for direct click navigation and hover tooltips.
 */
export const GLOBAL_TYPE_REGISTRY: Record<string, GlobalTypeEntry> = {
  // ---- NT Common & Segments (/docs/nt-api/segments) ----
  ChatType: {
    href: '/docs/nt-api/segments#chat-type-enum',
    module: '消息段与构建器',
    kind: 'enum',
    summary: '会话类型枚举（私聊 1、群聊 2、群临时会话 100 等）。',
  },
  Peer: {
    href: '/docs/nt-api/segments#peer-struct',
    module: '消息段与构建器',
    kind: 'struct',
    summary: '会话标识结构体（包含 chatType、peerUid 与 guildId）。',
  },
  MessageSegment: {
    href: '/docs/nt-api/segments#message-segment-struct',
    module: '消息段与构建器',
    kind: 'struct',
    summary: '类型化消息段（C++ 为含 21 种变体类型的 std::variant，TS 为标签联合类型），无字段复用与非类型化扩展字典。',
  },
  VoiceSeg: {
    href: '/docs/nt-api/segments#seg-voice',
    module: '消息段与构建器',
    kind: 'struct',
    summary: '语音消息段（type = "voice"，原 RecordSeg 已更名）。',
  },
  ForwardSeg: {
    href: '/docs/nt-api/segments#seg-forward',
    module: '消息段与构建器',
    kind: 'struct',
    summary: '合并转发卡片引用消息段（type = "forward"，携带 resId、summary 与 preview）。',
  },
  RawSeg: {
    href: '/docs/nt-api/segments#seg-raw',
    module: '消息段与构建器',
    kind: 'struct',
    summary: '未知或未映射底层元素的原始回退消息段（type = "raw"，保留 elementType 与 rawJson）。',
  },
  MessageBuilder: {
    href: '/docs/nt-api/segments#message-builder-api',
    module: '消息段与构建器',
    kind: 'class',
    summary: '链式消息构造器，可直接传入消息发送与回复接口。',
  },
  SendableMessage: {
    href: '/docs/nt-api/segments#message-builder-api',
    module: '消息段与构建器',
    kind: 'alias',
    summary: 'C++ 可发送消息入参（支持字符串、单段、段数组或 MessageBuilder）。',
  },
  Sendable: {
    href: '/docs/nt-api/segments#message-builder-api',
    module: '消息段与构建器',
    kind: 'alias',
    summary: 'JS / TS 可发送消息入参（支持 string、MessageSegment、数组或 MessageBuilder）。',
  },
  MessageRecord: {
    href: '/docs/nt-api/segments#struct-message-record',
    module: '消息段与构建器',
    kind: 'struct',
    summary: '完整聊天消息记录（含发送者、消息段列表、引用消息与发送者装扮信息）。',
  },
  SendMessageResult: {
    href: '/docs/nt-api/segments#struct-send-message-result',
    module: '消息段与构建器',
    kind: 'struct',
    summary: '消息发送结果（含短 messageId、19 位 msgId、msgSeq 与时间戳）。',
  },
  QuotedMessage: {
    href: '/docs/nt-api/segments#struct-quoted-message',
    module: '消息段与构建器',
    kind: 'struct',
    summary: '被引用回复的原消息摘要信息。',
  },
  ForwardNode: {
    href: '/docs/nt-api/segments#struct-forward-node',
    module: '消息段与构建器',
    kind: 'struct',
    summary: '伪造或读取合并转发时的单条转发消息节点。',
  },
  ForwardNodeInput: {
    href: '/docs/nt-api/segments#struct-forward-node',
    module: '消息段与构建器',
    kind: 'interface',
    summary: 'JS / TS 构造合并转发节点时的输入对象。',
  },
  ForwardMessageItem: {
    href: '/docs/nt-api/segments#struct-forward-message-item',
    module: '消息段与构建器',
    kind: 'struct',
    summary: '解析合并转发卡片得到的单条子消息记录（支持多层 children 嵌套）。',
  },

  // ---- NT Auth & Ticket (/docs/nt-api/auth) ----
  AccountInfo: {
    href: '/docs/nt-api/auth#struct-account-info',
    module: '登录与票据',
    kind: 'struct',
    summary: '当前登录账号的基本身份信息（UIN、UID、昵称等）。',
  },
  QrCodeInfo: {
    href: '/docs/nt-api/auth#struct-qr-code-info',
    module: '登录与票据',
    kind: 'struct',
    summary: '扫码登录二维码图片字节、链接与过期信息。',
  },
  LoginStateInfo: {
    href: '/docs/nt-api/auth#struct-login-state-info',
    module: '登录与票据',
    kind: 'struct',
    summary: '当前会话在线与登录状态信息。',
  },
  QuickLoginAccount: {
    href: '/docs/nt-api/auth#struct-quick-login-account',
    module: '登录与票据',
    kind: 'struct',
    summary: '本机保存的可快速登录历史账号条目。',
  },
  ClientKeyInfo: {
    href: '/docs/nt-api/auth#struct-client-key-info',
    module: '登录与票据',
    kind: 'struct',
    summary: '网页快捷登录所需的 ClientKey 票据与过期时间。',
  },
  WebCredentials: {
    href: '/docs/nt-api/auth#struct-web-credentials',
    module: '登录与票据',
    kind: 'struct',
    summary: '指定域名的 Cookies、Skey、Pskey 与 BKN（CSRF Token）集合。',
  },

  // ---- NT Message, File, OCR, Group, User, VAS ----
  EmojiLikeUserInfo: {
    href: '/docs/nt-api/msg#struct-emoji-like-user-info',
    module: '消息收发与转发',
    kind: 'struct',
    summary: '对消息添加表情回应的用户详情。',
  },
  UrlPreviewInfo: {
    href: '/docs/nt-api/msg#struct-url-preview-info',
    module: '消息收发与转发',
    kind: 'struct',
    summary: '网页链接卡片预览标题、摘要与缩略图信息。',
  },
  MediaResourceInfo: {
    href: '/docs/nt-api/file#struct-media-resource-info',
    module: '媒体、群文件与 OCR',
    kind: 'struct',
    summary: '消息富媒体资源的本地路径、直链与尺寸元数据。',
  },
  FileUploadResult: {
    href: '/docs/nt-api/file#struct-file-upload-result',
    module: '媒体、群文件与 OCR',
    kind: 'struct',
    summary: '群文件或私聊文件上传完成后的文件标识信息。',
  },
  GroupFileInfo: {
    href: '/docs/nt-api/file#struct-group-file-info',
    module: '媒体、群文件与 OCR',
    kind: 'struct',
    summary: '群文件条目元数据（文件 ID、名称、大小、上传者与过期时间）。',
  },
  GroupFolderInfo: {
    href: '/docs/nt-api/file#struct-group-folder-info',
    module: '媒体、群文件与 OCR',
    kind: 'struct',
    summary: '群文件夹目录条目信息。',
  },
  GroupFileListResult: {
    href: '/docs/nt-api/file#struct-group-file-list-result',
    module: '媒体、群文件与 OCR',
    kind: 'struct',
    summary: '群文件目录分页浏览结果（含子文件夹列表、文件列表与分页上下文）。',
  },
  GroupFileSpaceInfo: {
    href: '/docs/nt-api/file#struct-group-file-space-info',
    module: '媒体、群文件与 OCR',
    kind: 'struct',
    summary: '群文件总空间容量与已用字节数信息。',
  },
  OcrService: {
    href: '/docs/nt-api/file#ocr-methods',
    module: '媒体、群文件与 OCR',
    kind: 'class',
    summary: '独立图片文字识别（OCR）服务（CloverNT::Nt::Client().ocr() / nt.ocr）。',
  },
  OcrResult: {
    href: '/docs/nt-api/file#struct-ocr-result',
    module: '媒体、群文件与 OCR',
    kind: 'struct',
    summary: '图片 OCR 文字识别结果（完整文本与分块检测框列表）。',
  },
  OcrTextDetection: {
    href: '/docs/nt-api/file#struct-ocr-text-detection',
    module: '媒体、群文件与 OCR',
    kind: 'struct',
    summary: 'OCR 单行识别文本与坐标框。',
  },
  GroupInfo: {
    href: '/docs/nt-api/group#struct-group-info',
    module: '群组管理',
    kind: 'struct',
    summary: 'QQ 群基本资料、人数、禁言状态与群主信息。',
  },
  GroupMemberInfo: {
    href: '/docs/nt-api/group#struct-group-member-info',
    module: '群组管理',
    kind: 'struct',
    summary: '群成员资料（QQ 号、UID、群名片、角色权限、专属头衔与禁言时间）。',
  },
  GroupAtAllRemainInfo: {
    href: '/docs/nt-api/group#struct-group-at-all-remain-info',
    module: '群组管理',
    kind: 'struct',
    summary: '群内 @全体成员 剩余可用次数信息。',
  },
  GroupHonorInfo: {
    href: '/docs/nt-api/group#struct-group-honor-info',
    module: '群组管理',
    kind: 'struct',
    summary: '群龙王与群荣誉榜单信息。',
  },
  GroupAnnouncementInfo: {
    href: '/docs/nt-api/group#struct-group-announcement-info',
    module: '群组管理',
    kind: 'struct',
    summary: '群公告正文、附图、置顶状态与发布者信息。',
  },
  GroupEssenceMessage: {
    href: '/docs/nt-api/group#struct-group-essence-message',
    module: '群组管理',
    kind: 'struct',
    summary: '群精华消息记录。',
  },
  GroupRequestInfo: {
    href: '/docs/nt-api/group#struct-group-request-info',
    module: '群组管理',
    kind: 'struct',
    summary: '加群申请或入群邀请审批条目。',
  },
  FriendInfo: {
    href: '/docs/nt-api/user#struct-friend-info',
    module: '好友与用户资料',
    kind: 'struct',
    summary: '好友基本资料、备注、分组 ID 与在线状态摘要。',
  },
  FriendCategoryInfo: {
    href: '/docs/nt-api/user#struct-friend-category-info',
    module: '好友与用户资料',
    kind: 'struct',
    summary: '好友分组名称、排序与成员数量信息。',
  },
  FriendRequestInfo: {
    href: '/docs/nt-api/user#struct-friend-request-info',
    module: '好友与用户资料',
    kind: 'struct',
    summary: '好友添加申请或疑虑申请条目。',
  },
  UserProfile: {
    href: '/docs/nt-api/user#struct-user-profile',
    module: '好友与用户资料',
    kind: 'struct',
    summary: '用户详细个人资料（昵称、签名、性别、生日、等级、地区等）。',
  },
  ProfilePatch: {
    href: '/docs/nt-api/user#struct-profile-patch',
    module: '好友与用户资料',
    kind: 'struct',
    summary: '修改当前登录账号个人资料时的可选更新字段。',
  },
  OnlineStatusInfo: {
    href: '/docs/nt-api/user#struct-online-status-info',
    module: '好友与用户资料',
    kind: 'struct',
    summary: '用户主在线状态码、扩展状态码、电量与自定义状态文案。',
  },
  UserVasInfo: {
    href: '/docs/nt-api/vas#struct-user-vas-info',
    module: '个性化装扮',
    kind: 'struct',
    summary: '用户装扮与会员档案（头像挂件、VIP 等级、字体、铭牌与特权徽章）。',
  },
  MessageVasInfo: {
    href: '/docs/nt-api/vas#struct-message-vas-info',
    module: '个性化装扮',
    kind: 'struct',
    summary: '单条消息附带的发送者实时装扮信息（挂件 ID、气泡 ID、字体与铭牌）。',
  },
  VasVipUserData: {
    href: '/docs/nt-api/vas#struct-vas-vip-user-data',
    module: '个性化装扮',
    kind: 'struct',
    summary: '用户扩展会员装扮数据（臻彩头像、DIY 字母铭牌、炫彩昵称与靓号）。',
  },
  AvatarPendantResourceInfo: {
    href: '/docs/nt-api/vas#struct-avatar-pendant-resource-info',
    module: '个性化装扮',
    kind: 'struct',
    summary: '头像挂件静态图、动态包与坐标脚本 URL 及本地缓存路径。',
  },
  BubbleResourceInfo: {
    href: '/docs/nt-api/vas#struct-bubble-resource-info',
    module: '个性化装扮',
    kind: 'struct',
    summary: '聊天气泡配置文件、九宫格静态图包与动效包资源信息。',
  },
  NameplateResourceInfo: {
    href: '/docs/nt-api/vas#struct-nameplate-resource-info',
    module: '个性化装扮',
    kind: 'struct',
    summary: '会员或字母 DIY 铭牌压缩包资源 URL 与本地路径。',
  },
  MessageEvent: {
    href: '/docs/nt-api/events#struct-message-event',
    module: '业务事件',
    kind: 'struct',
    summary: '收到或发出聊天消息时的事件数据（含快捷 reply、recall、react 方法）。',
  },

  // ---- C++ Core, Plugin, Events, Bridge, Reflect, Memory, Packet ----
  Expected: {
    href: '/docs/cpp-api/core#错误处理expectedhpp',
    module: 'C++ 错误处理与日志',
    kind: 'alias',
    summary: 'std::expected<T, Error> 别名，用于无异常返回成功结果或 Error。',
  },
  Error: {
    href: '/docs/cpp-api/core#错误处理expectedhpp',
    module: 'C++ 错误处理与日志',
    kind: 'struct',
    summary: '统一错误结构体（包含 category、code、message 与 nativeCode）。',
  },
  ErrorCategory: {
    href: '/docs/cpp-api/core#错误处理expectedhpp',
    module: 'C++ 错误处理与日志',
    kind: 'enum',
    summary: '错误所属模块分类枚举（General、Plugin、Event、Bridge、Memory 等）。',
  },
  ErrorDomain: {
    href: '/docs/cpp-api/core#错误处理expectedhpp',
    module: 'C++ 错误处理与日志',
    kind: 'struct',
    summary: '可扩展错误域描述符，用于注册自定义错误分类与错误码名称映射。',
  },
  CommonErrorCode: {
    href: '/docs/cpp-api/core#错误处理expectedhpp',
    module: 'C++ 错误处理与日志',
    kind: 'enum',
    summary: '通用错误码枚举（InvalidArgument、NotFound、Timeout 等）。',
  },
  Logger: {
    href: '/docs/cpp-api/core#日志系统loggerhpp',
    module: 'C++ 错误处理与日志',
    kind: 'class',
    summary: '带模块标题的线程安全异步分级日志器，仅在满足级别时格式化文本。',
  },
  LogLevel: {
    href: '/docs/cpp-api/core#日志系统loggerhpp',
    module: 'C++ 错误处理与日志',
    kind: 'enum',
    summary: '日志级别枚举（Debug、Info、Warning、Error、Fatal）。',
  },
  PluginBase: {
    href: '/docs/cpp-api/plugin#pluginbasepluginbasehpp',
    module: 'C++ 插件接口',
    kind: 'class',
    summary: 'C++ Native 插件基类，提供 context、logger、events、bridge、config、storage、sqlite 等成员；NT 业务通过 CloverNT::Nt::Client() 访问。',
  },
  PluginContext: {
    href: '/docs/cpp-api/plugin#显式插件上下文plugincontexthpp',
    module: 'C++ 插件接口',
    kind: 'class',
    summary: '显式携带插件所有权的轻量值类型句柄，用于在多线程或辅助模块中显式访问日志、事件、Bridge、配置、存储与 SQLite。',
  },
  NativePlugin: {
    href: '/docs/cpp-api/plugin#nativeplugin-与绑定插件标识的接口对象nativepluginhpp',
    module: 'C++ 插件接口',
    kind: 'class',
    summary: '框架侧管理的 Native 插件运行时实例对象。',
  },
  Manifest: {
    href: '/docs/cpp-api/plugin#manifestdependency-与-dependencymap',
    module: 'C++ 插件接口',
    kind: 'struct',
    summary: '解析后的 clover.json 插件清单结构体（包含 storage 后端选择等字段）。',
  },
  Version: {
    href: '/docs/cpp-api/plugin#version',
    module: 'C++ 插件接口',
    kind: 'struct',
    summary: '三段式 major.minor.patch 语义版本号结构体。',
  },
  EnvironmentInfo: {
    href: '/docs/cpp-api/host-storage#宿主环境hostenvhpp',
    module: 'C++ 运行环境与配置存储',
    kind: 'struct',
    summary: '宿主运行模式（desktop / headless）、平台架构、版本号与标准目录信息。',
  },
  HostEnvironment: {
    href: '/docs/js-api/storage#宿主运行环境hostenvironment',
    module: 'JS 配置与数据存储',
    kind: 'interface',
    summary: 'JS 侧宿主运行模式（desktop / headless）、hasUI 与标准目录路径信息。',
  },
  PluginConfig: {
    href: '/docs/cpp-api/host-storage#插件配置storagepluginconfighpp',
    module: 'C++ 运行环境与配置存储',
    kind: 'class',
    summary: '插件 JSON 配置文件读写对象（自动合并默认值并持久化到 config.json；reload 失败返回错误而非静默重置）。',
  },
  TypedPluginConfig: {
    href: '/docs/js-api/storage#插件配置typedpluginconfigt--pluginconfig',
    module: 'JS 配置与数据存储',
    kind: 'interface',
    summary: '带泛型字段类型推导的插件 JSON 配置读写接口。',
  },
  PluginStorage: {
    href: '/docs/cpp-api/host-storage#持久化存储storagepluginstoragehpp',
    module: 'C++ 运行环境与配置存储',
    kind: 'class',
    summary: '插件专属持久化键值与文档集合存储对象（默认 SQLite 后端 storage.db，可选 JSON 后端 storage.json）。',
  },
  StorageCollection: {
    href: '/docs/js-api/storage#文档集合storagecollection',
    module: 'JS 配置与数据存储',
    kind: 'interface',
    summary: 'JS 侧文档集合句柄，支持结构化过滤、排序、分页与字段级原子更新。',
  },
  SqliteDatabase: {
    href: '/docs/cpp-api/host-storage#原生-sqlite-数据库storagesqlitedatabasehpp',
    module: '运行环境与配置存储',
    kind: 'class',
    summary: '插件专属原生 SQLite 数据库句柄（默认开启 WAL 模式，支持参数化查询、事务与聚合行映射）。',
  },
  SqlRowView: {
    href: '/docs/cpp-api/host-storage#原生-sqlite-数据库storagesqlitedatabasehpp',
    module: 'C++ 运行环境与配置存储',
    kind: 'class',
    summary: 'SQLite 结果行流式视图，支持按列索引读取与直接映射到反射聚合结构体。',
  },
  Future: {
    href: '/docs/cpp-api/host-storage#异步结果与协程futurehpp',
    module: 'C++ 运行环境与配置存储',
    kind: 'class',
    summary: 'Async::Future<T> 异步结果类，内部直接存储 Expected<T>，支持 co_await、.then(executor, ...) 与同步等待。',
  },
  IExecutor: {
    href: '/docs/cpp-api/host-storage#异步结果与协程futurehpp',
    module: 'C++ 运行环境与配置存储',
    kind: 'class',
    summary: 'Async::Future 延续任务调度执行器抽象接口。',
  },
  ScopedSubscription: {
    href: '/docs/cpp-api/events#订阅句柄subscriptionhpp',
    module: 'C++ 事件总线',
    kind: 'class',
    summary: '仅可移动的 RAII 事件订阅句柄，析构时自动取消订阅（已移除 detachToPlugin，改用 release()）。',
  },
  EventPriority: {
    href: '/docs/cpp-api/events#eventpriority-与-deliverymode',
    module: '事件总线',
    kind: 'enum',
    summary: '事件监听器执行优先级（Highest、High、Normal、Low、Lowest、Monitor）。',
  },
  DeliveryMode: {
    href: '/docs/cpp-api/events#eventpriority-与-deliverymode',
    module: '事件总线',
    kind: 'enum',
    summary: '事件派发模式（Sync 同线程同步派发、Async 跨线程异步派发）。',
  },
  ScopedHandle: {
    href: '/docs/cpp-api/bridge#raii-句柄与对象所有权scopedhandlebridgeownershiphpp',
    module: '跨语言通信 (Bridge)',
    kind: 'class',
    summary: 'Bridge RPC 处理器或数据流订阅的 RAII 管理句柄，析构时自动注销。',
  },
  ByteBuffer: {
    href: '/docs/cpp-api/reflect#二进制缓冲区与视图bufferbufferhpp',
    module: 'C++ 类型反射',
    kind: 'class',
    summary: '跨语言零拷贝字节缓冲区（定义于 Buffer/Buffer.hpp，在 Reflect 中重导出），在 JS 侧映射为 Uint8Array。',
  },
  ByteView: {
    href: '/docs/cpp-api/reflect#二进制缓冲区与视图bufferbufferhpp',
    module: 'C++ 类型反射',
    kind: 'class',
    summary: '作用域借用的只读或可写字节视图（定义于 Buffer/Buffer.hpp），调用返回后自动失效。',
  },
  Packet: {
    href: '/docs/cpp-api/packet#packet',
    module: '底层网络包',
    kind: 'struct',
    summary: '底层 SSO 网络包结构体（命令字、序号、加密方式与包体字节）。',
  },
  O3Packet: {
    href: '/docs/cpp-api/packet#o3packet',
    module: '底层网络包',
    kind: 'struct',
    summary: '底层 O3 安全通道数据包结构体。',
  },
  Credential: {
    href: '/docs/cpp-api/packet#credential',
    module: '底层网络包',
    kind: 'struct',
    summary: '当前登录会话底层票据（UIN、UID、A2、D2 与 D2Key）。',
  },
  CloverContext: {
    href: '/docs/js-api/context',
    module: 'JS 插件上下文',
    kind: 'interface',
    summary: 'JS 主进程插件 onLoad 接收的上下文对象，卸载时自动清理其注册的资源。',
  },
  CloverPreloadContext: {
    href: '/docs/js-api/context#preload-上下文cloverpreloadcontext',
    module: 'JS 插件上下文',
    kind: 'interface',
    summary: 'preloadEntry 预加载层接收的插件上下文对象（继承 PreloadCloverApi，并附带插件名 name 与已绑定插件名的 logger）。',
  },
  CloverRendererContext: {
    href: '/docs/js-api/context#渲染层上下文cloverrenderercontext',
    module: 'JS 插件上下文',
    kind: 'interface',
    summary: 'ESM rendererEntry 渲染层接收的插件上下文对象，卸载或热重载时自动撤销其注册的 DOM、钩子与设置页。',
  },
  PreloadCleanup: {
    href: '/docs/js-api/context#preload-卸载清理与辅助类型',
    module: 'JS 插件上下文',
    kind: 'alias',
    summary: 'preloadEntry 返回或在 onUnload 中执行的清理函数 () => unknown。',
  },
  PreloadSetupResult: {
    href: '/docs/js-api/context#preload-卸载清理与辅助类型',
    module: 'JS 插件上下文',
    kind: 'alias',
    summary: 'preloadEntry 函数式入口或 onLoad 的返回值类型（同步或 Promise 包装的 PreloadCleanup | void）。',
  },
  PreloadPluginSetup: {
    href: '/docs/js-api/context#preload-卸载清理与辅助类型',
    module: 'JS 插件上下文',
    kind: 'alias',
    summary: 'preloadEntry 函数式入口签名 (ctx: CloverPreloadContext) => PreloadSetupResult。',
  },
  PreloadPluginHooks: {
    href: '/docs/js-api/context#preload-卸载清理与辅助类型',
    module: 'JS 插件上下文',
    kind: 'interface',
    summary: 'preloadEntry 对象式生命周期钩子（onLoad 与可选 onUnload）。',
  },
  PreloadPluginDefinition: {
    href: '/docs/js-api/context#preload-卸载清理与辅助类型',
    module: 'JS 插件上下文',
    kind: 'alias',
    summary: 'definePreloadPlugin 支持的预加载入口定义联合类型（PreloadPluginSetup | PreloadPluginHooks）。',
  },
  Cleanup: {
    href: '/docs/js-api/context#自动清理函数cleanup',
    module: 'JS 插件上下文',
    kind: 'alias',
    summary: '幂等无参清理函数 () => void，可提前手动注销，也会在插件卸载时自动调用。',
  },
  PluginListing: {
    href: '/docs/js-api#插件列表与自定义加载器类型',
    module: 'JS SDK 总览',
    kind: 'interface',
    summary: '已登记或已加载插件的入口路径信息（或 C++ PluginManager::scan 返回的扫描条目）。',
  },
  PluginScan: {
    href: '/docs/js-api#插件列表与自定义加载器类型',
    module: 'JS SDK 总览',
    kind: 'interface',
    summary: '磁盘插件目录扫描元数据（含名称、类型、loaded、disabled 与 unloadable 状态）。',
  },
  CloverPluginLoaderConfig: {
    href: '/docs/js-api#插件列表与自定义加载器类型',
    module: 'JS SDK 总览',
    kind: 'interface',
    summary: 'clovernt.registerLoader 接受的自定义插件类型加载器配置。',
  },
  CloverPluginUnitDescriptor: {
    href: '/docs/js-api#插件列表与自定义加载器类型',
    module: 'JS SDK 总览',
    kind: 'interface',
    summary: 'mixed 混合插件传递给自定义 JS 加载器的单个子插件描述对象。',
  },
  CloverPluginLifecycleResult: {
    href: '/docs/js-api#插件列表与自定义加载器类型',
    module: 'JS SDK 总览',
    kind: 'interface',
    summary: '自定义 JS 加载器生命周期回调返回结果 { ok: boolean; error?: string }。',
  },
  CloverIpcApi: {
    href: '/docs/js-api/ipc-windows#nt-ipc-拦截cloveripcapi',
    module: 'JS NT IPC 与窗口管理',
    kind: 'interface',
    summary: '主进程 QQNT 业务 IPC 调用拦截（intercept）与内核下行推送拦截（onPush）接口。',
  },
  CloverIpcContext: {
    href: '/docs/js-api/ipc-windows#ipc-上下文与钩子类型',
    module: 'JS NT IPC 与窗口管理',
    kind: 'interface',
    summary: 'NT IPC 拦截回调接收的命令名、目标窗口 webContentsId、窗口类别与传输通道信息。',
  },
  CloverIpcCallContext: {
    href: '/docs/js-api/ipc-windows#ipc-上下文与钩子类型',
    module: 'JS NT IPC 与窗口管理',
    kind: 'interface',
    summary: 'NT IPC 请求阶段上下文，提供 respond(result) 拦截请求并直接返回自定义结果。',
  },
  CloverIpcPushContext: {
    href: '/docs/js-api/ipc-windows#ipc-上下文与钩子类型',
    module: 'JS NT IPC 与窗口管理',
    kind: 'interface',
    summary: 'NT IPC 下行推送上下文，提供 cancel() 阻断向渲染进程投递推送事件。',
  },
  CloverIpcCallHooks: {
    href: '/docs/js-api/ipc-windows#ipc-上下文与钩子类型',
    module: 'JS NT IPC 与窗口管理',
    kind: 'interface',
    summary: 'ctx.ipc.intercept 的请求前（onRequest）与响应后（onResponse）钩子配置。',
  },
  CloverIpcOptions: {
    href: '/docs/js-api/ipc-windows#ipc-上下文与钩子类型',
    module: 'JS NT IPC 与窗口管理',
    kind: 'interface',
    summary: 'NT IPC 拦截优先级（priority）与窗口类别过滤（windows）选项。',
  },
  CloverWindowKind: {
    href: '/docs/js-api/ipc-windows#窗口分类cloverwindowkind',
    module: 'JS NT IPC 与窗口管理',
    kind: 'alias',
    summary: 'QQNT 窗口语义类别联合类型（main、chat、setting、guild、login、record、profile、other）。',
  },
  CloverWindowsApi: {
    href: '/docs/js-api/ipc-windows#窗口生命周期管理cloverwindowsapi',
    module: 'JS NT IPC 与窗口管理',
    kind: 'interface',
    summary: '主进程窗口枚举、按类刷新、创建前参数修改（onBeforeCreate）与实例追踪（onCreated）接口。',
  },
  CloverWindowInfo: {
    href: '/docs/js-api/ipc-windows#cloverwindowinfo',
    module: 'JS NT IPC 与窗口管理',
    kind: 'interface',
    summary: '主进程窗口信息快照（含 id、kind、route、browserWindow、reload 与 openDevTools）。',
  },
  CloverMutableWindowOptions: {
    href: '/docs/js-api/ipc-windows#clovermutablewindowoptions',
    module: 'JS NT IPC 与窗口管理',
    kind: 'alias',
    summary: '窗口创建前允许修改的安全 BrowserWindow 构造参数（锁定 preload 与沙箱隔离边界）。',
  },
  CloverPageApi: {
    href: '/docs/js-api/page-dom#页面与路由感知cloverpageapi',
    module: 'JS 页面路由与 DOM',
    kind: 'interface',
    summary: '渲染进程窗口身份查询（info）、等待离开预创建 /blank 页面（whenReady）与路由监听（onRouteChange）接口。',
  },
  CloverPageInfo: {
    href: '/docs/js-api/page-dom#cloverpageinfo',
    module: 'JS 页面路由与 DOM',
    kind: 'interface',
    summary: '当前渲染进程页面的窗口类别（kind）、窗口名（name）、规范化路由（route）与完整 URL。',
  },
  CloverDomApi: {
    href: '/docs/js-api/page-dom#dom-观测与样式注入cloverdomapi',
    module: 'JS 页面路由与 DOM',
    kind: 'interface',
    summary: '共享 MutationObserver 选择器生命周期监听（observe）与作用域样式注入（injectStyle）接口。',
  },
  CloverStyleOptions: {
    href: '/docs/js-api/page-dom#cloverstyleoptions-与-cloverstylehandle',
    module: 'JS 页面路由与 DOM',
    kind: 'interface',
    summary: 'dom.injectStyle 的可选固定 id、窗口类别（kinds）与路由匹配（routes）限制项。',
  },
  CloverStyleHandle: {
    href: '/docs/js-api/page-dom#cloverstyleoptions-与-cloverstylehandle',
    module: 'JS 页面路由与 DOM',
    kind: 'interface',
    summary: '可调用样式清理句柄，附带 update(nextCss) 热更新方法与底层 HTMLStyleElement 引用。',
  },
  CloverWebpackApi: {
    href: '/docs/js-api/hooks#webpack-模块检索与补丁cloverwebpackapi',
    module: 'JS 前端模块与组件 Hook',
    kind: 'interface',
    summary: '不依赖数字模块 ID 的 Webpack 运行时特征检索、可叠加导出包装（patchExport）与原型链补丁（patchProto）接口。',
  },
  WebpackModuleFilter: {
    href: '/docs/js-api/hooks#webpack-过滤器与补丁类型',
    module: 'JS 前端模块与组件 Hook',
    kind: 'interface',
    summary: '按函数源码片段（code / pattern）、导出键（props）、原型方法（proto）与谓词匹配 Webpack 模块的过滤器。',
  },
  WebpackExportFilter: {
    href: '/docs/js-api/hooks#webpack-过滤器与补丁类型',
    module: 'JS 前端模块与组件 Hook',
    kind: 'alias',
    summary: '匹配单个 Webpack 模块导出项的特征对象或类型守卫谓词。',
  },
  CloverWebpackModule: {
    href: '/docs/js-api/hooks#webpack-过滤器与补丁类型',
    module: 'JS 前端模块与组件 Hook',
    kind: 'interface',
    summary: '已加载 Webpack 模块记录（包含模块 id 与 exports 对象）。',
  },
  CloverStoresApi: {
    href: '/docs/js-api/hooks#业务服务与状态仓库cloverstoresapi',
    module: 'JS 前端模块与组件 Hook',
    kind: 'interface',
    summary: '自动探测 QQNT Inversify 依赖注入服务与响应式 Store 单例的查询与就绪监听接口。',
  },
  StoreMatcher: {
    href: '/docs/js-api/hooks#业务服务与状态仓库cloverstoresapi',
    module: 'JS 前端模块与组件 Hook',
    kind: 'interface',
    summary: '按类名（name）、属性特征（props）或类型守卫（where）匹配业务 Store / Service 的查询条件。',
  },
  CloverVueApi: {
    href: '/docs/js-api/hooks#vue-3-组件生命周期与实例clovervueapi',
    module: 'JS 前端模块与组件 Hook',
    kind: 'interface',
    summary: 'Vue 3 应用挂载追踪、组件生命周期注入（onComponent）、DOM 反查组件实例与批量强制重绘接口。',
  },
  VueComponentMatcher: {
    href: '/docs/js-api/hooks#vuecomponentmatcher-与-vuecomponenthooks',
    module: 'JS 前端模块与组件 Hook',
    kind: 'interface',
    summary: '按组件名（含 qq_container__vue_class_name）、props 键、根 DOM 选择器或谓词匹配 Vue 组件的条件。',
  },
  VueComponentHooks: {
    href: '/docs/js-api/hooks#vuecomponentmatcher-与-vuecomponenthooks',
    module: 'JS 前端模块与组件 Hook',
    kind: 'interface',
    summary: '注入到匹配 Vue 组件的生命周期回调集合（beforeCreate、created、beforeRender、mounted、updated、unmounted）。',
  },
  CloverVueInstance: {
    href: '/docs/js-api/hooks#clovervueinstance-与-clovervueapp',
    module: 'JS 前端模块与组件 Hook',
    kind: 'interface',
    summary: '规范化 Vue 3 组件实例包装对象（暴露 uid、name、el、props、proxy、setupState、parent 与 forceUpdate）。',
  },
  CloverVueApp: {
    href: '/docs/js-api/hooks#clovervueinstance-与-clovervueapp',
    module: 'JS 前端模块与组件 Hook',
    kind: 'interface',
    summary: 'Vue 3 应用根实例包装对象（提供 version、container、mixin 与 provide）。',
  },
  CloverChatApi: {
    href: '/docs/js-api/hooks#聊天消息流与右键菜单cloverchatapi',
    module: 'JS 前端模块与组件 Hook',
    kind: 'interface',
    summary: '聊天窗口（AIO）消息气泡挂载追踪（onMessage）、消息数据提取（getMessage）与原生右键菜单扩展（registerMenu）接口。',
  },
  CloverChatMessageContext: {
    href: '/docs/js-api/hooks#cloverchatmessagecontext-与-clovermenuitem',
    module: 'JS 前端模块与组件 Hook',
    kind: 'interface',
    summary: '单条渲染聊天消息的 DOM 节点（el、contentEl）、关联消息对象（message）与是否己方发送（isSelf）上下文。',
  },
  CloverMenuItem: {
    href: '/docs/js-api/hooks#cloverchatmessagecontext-与-clovermenuitem',
    module: 'JS 前端模块与组件 Hook',
    kind: 'interface',
    summary: '注入到 QQ 原生右键菜单的自定义菜单项配置（id、label、icon、danger、disabled、onClick）。',
  },
  EventControl: {
    href: '/docs/js-api/events#事件控制上下文eventcontrol',
    module: 'JS 事件总线',
    kind: 'interface',
    summary: 'JS 事件监听器末尾接收的控制上下文（支持查询来源与调用 cancel()）。',
  },
  CloverUiApi: {
    href: '/docs/js-api/settings',
    module: 'JS 自定义设置页与 UI',
    kind: 'interface',
    summary: '渲染进程设置页注册、面板挂载、宿主接管、轻提示（toast）与主题化控件工厂（components）接口。',
  },
  CloverUiComponents: {
    href: '/docs/js-api/settings#主题化设置控件工厂uicomponents',
    module: 'JS 自定义设置页与 UI',
    kind: 'interface',
    summary: 'CloverCore 内置主题化设置控件构建器（group、row、toggle、button、tag、alert、input、numberInput、select）。',
  },
  SettingsPageConfig: {
    href: '/docs/js-api/settings#settingspageconfig',
    module: 'JS 自定义设置页与 UI',
    kind: 'interface',
    summary: '向 CloverNT 设置面板注册自定义页面时的配置项与 render 函数。',
  },
  CloverRuntimeApi: {
    href: '/docs/js-api/runtime#cloverruntimeapi-方法',
    module: 'JS 运行时与插件管理',
    kind: 'interface',
    summary: '渲染进程运行时版本查询及插件加载、卸载、重载、持久化启用与禁用管理接口。',
  },
  CloverPluginInfo: {
    href: '/docs/js-api/runtime#cloverplugininfo',
    module: 'JS 运行时与插件管理',
    kind: 'interface',
    summary: '已发现插件的清单元数据与运行状态（含 loaded、disabled、unloadable、entries 与 dependencies）。',
  },

  // ---- CloverLoader Runtime C Types ----
  CloverHook: {
    href: '/docs/loader/reference/kernel-c#基础类型',
    module: 'Loader Kernel.h',
    kind: 'alias',
    summary: '64 位函数 Hook 句柄（0 表示无效或安装失败）。',
  },
  CloverSubscription: {
    href: '/docs/loader/reference/kernel-c#基础类型',
    module: 'Loader Kernel.h',
    kind: 'alias',
    summary: '64 位事件或 DLL 加载订阅句柄（0 表示无效）。',
  },
  CloverAddress: {
    href: '/docs/loader/reference/kernel-c#基础类型',
    module: 'Loader Kernel.h',
    kind: 'alias',
    summary: '固定 64 位进程虚拟地址类型。',
  },
  CloverBool: {
    href: '/docs/loader/reference/kernel-c#基础类型',
    module: 'Loader Kernel.h',
    kind: 'alias',
    summary: '32 位布尔整数（0 为假，非 0 为真）。',
  },
};

export interface TypeTokenSegment {
  kind: 'ident' | 'plain';
  value: string;
}

const IGNORED_PRIMITIVES = new Set([
  'void',
  'bool',
  'boolean',
  'char',
  'int',
  'float',
  'double',
  'number',
  'string',
  'bigint',
  'unknown',
  'any',
  'never',
  'null',
  'undefined',
  'object',
  'true',
  'false',
  'const',
  'unsigned',
  'signed',
  'std',
  'int8_t',
  'uint8_t',
  'int16_t',
  'uint16_t',
  'int32_t',
  'uint32_t',
  'int64_t',
  'uint64_t',
  'size_t',
  'uintptr_t',
  'intptr_t',
  'string_view',
  'optional',
  'vector',
  'map',
  'unordered_map',
  'pair',
  'tuple',
  'array',
  'variant',
  'span',
  'shared_ptr',
  'unique_ptr',
  'weak_ptr',
  'function',
  'Promise',
  'Record',
  'Partial',
  'Readonly',
  'Array',
  'Uint8Array',
  'ArrayBuffer',
  'ArrayBufferView',
  'CloverNT',
  'Nt',
  'Async',
  'Event',
  'Events',
  'Plugin',
  'Storage',
  'Memory',
  'Reflect',
  'Shim',
  'Host',
  'Utils',
]);

/**
 * Splits a C++ / TypeScript type signature string into identifier and punctuation segments
 * so known structs/enums can render as interactive type links or preview triggers.
 */
export function tokenizeTypeString(input: string): TypeTokenSegment[] {
  const segments: TypeTokenSegment[] = [];
  const regex = /[A-Za-z_][A-Za-z0-9_]*/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      segments.push({
        kind: 'plain',
        value: input.slice(lastIndex, match.index),
      });
    }
    const word = match[0];
    if (IGNORED_PRIMITIVES.has(word)) {
      segments.push({ kind: 'plain', value: word });
    } else {
      segments.push({ kind: 'ident', value: word });
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < input.length) {
    segments.push({ kind: 'plain', value: input.slice(lastIndex) });
  }

  return segments;
}
