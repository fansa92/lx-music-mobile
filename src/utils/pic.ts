/**
 * 统一规范图片地址
 *
 * 酷狗等开放接口返回的封面地址带 `{size}` 占位符（如
 * `http://imge.kugou.com/stdmusic/{size}/xxx.jpg`），直接请求会被服务端当成
 * 非法尺寸，返回默认黑胶占位图（或 404 + 占位图）。
 * 应用内图片组件会替换占位符，但传给系统播放器（通知栏/锁屏/车机）的
 * artwork 链路不会，因此在源头和边界都要做一次规范化。
 *
 * @param url 原始图片地址
 * @param size 占位符替换尺寸，默认 480
 */
export const normalizePicUrl = (url?: string | null, size = 480): string => {
  if (typeof url != 'string') return ''
  let picUrl = url.trim()
  if (!picUrl) return ''
  if (picUrl.startsWith('//')) picUrl = `https:${picUrl}`
  if (picUrl.includes('{size}')) picUrl = picUrl.replace(/\{size\}/g, String(size))
  // 仅酷狗图片域名升级为 https；酷我图片域名强制 https 会返回 502，不能一刀切
  if (/^http:\/\/([^/]+\.)?kugou\.com\//i.test(picUrl)) picUrl = picUrl.replace(/^http:\/\//i, 'https://')
  return picUrl
}
