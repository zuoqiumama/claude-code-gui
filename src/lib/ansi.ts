/**
 * ANSI 转义码剥离工具
 * 将会话保存到 SQLite 前清理终端控制序列
 */

const ANSI_RE =
  /[][[()#;?]*(?:[0-9]{1,4}(?:;[0-9]{0,4})*)?[0-9A-ORZcf-nqry=><]/g

/** 剥离 ANSI 转义码，返回纯文本 */
export function stripAnsi(text: string): string {
  return text.replace(ANSI_RE, '')
}

/** 剥离 ANSI + 截断过长内容 */
export function sanitizeContent(text: string, maxLen = 10000): string {
  const cleaned = stripAnsi(text).trim()
  return cleaned.length > maxLen ? cleaned.slice(0, maxLen) + '…' : cleaned
}
