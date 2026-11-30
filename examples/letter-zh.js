/* 一封中文样板信（示例）
 *
 * 用法（在仓库根目录）：
 *   copy examples\letter-zh.js site\js\letter-zh.js        # Windows
 *   cp examples/letter-zh.js site/js/letter-zh.js          # macOS / Linux
 * 然后把 site/js/letter-picker.js 里的 pool 加一项：
 *   const pool = ['ballou', 'keats', 'zh']                 // ← 加 'zh'
 * 打开：/index.html?letter=zh
 *
 * 排版注意：paginate() 按空格断行，中文整段没有空格 → 一个超长段落只会整段挤走，
 * 不会被拆到下一页。所以每段别超过一页（经验值：每段 60–80 字内最稳）。
 */
window.LETTER_TEXT = {
  date: '2026 年 11 月 30 日',
  dear: '亲爱的：',
  body: `
这是我用一行行手写的字，写给不认识你的那个我。纸是旧的，火漆是新的，封口的时候手有点抖。

如果你在很晚的时候读到这封，就把灯调暗一点。信里的句子不长，它们是留给你的空位。

我不擅长把喜欢说得很响，所以我把它折成一只信封，压上一枚锚。锚的意思是：我停在这里。

如果有一天你也要走很远的路，就把这封带上。它会一直封着，除非你亲手拆开。
`,
  close: '等你回信',
  sign: '你的 阿酱',
  ps: '',
  credit: '写给自己的一封信，2026',
  after: `这封信没有寄出去。
写信的人把它封好，放在了抽屉最上面一层。`,
}
