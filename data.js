// 影片清單：id 是 YouTube 影片代碼，views 是 2026-12-28 的觀看次數。
// 要換影片只改這個檔。
const PRODUCTS = [
  { id: "Jyr3o-sTjjU", title: "黑金砂貓砂與燕尾服貓", tag: "貓砂", views: "2.4 萬" },
  { id: "uOwtQM_GrgY", title: "三花妹妹偷吃一口，貓薄荷開吃瞬間", tag: "貓薄荷", views: "1.7 萬" },
  { id: "HUNFf6Jk9_k", title: "貓咪玩衛生紙玩到滿桌都是", tag: "倍潔雅衛生紙", views: "2,446" },
  { id: "LDx6nZVBTRE", title: "古風男主月下唸詩，最後帶出日常用品", tag: "春風衛生紙", views: "1,810" },
  { id: "jGDKIjo-wI0", title: "貓抓板近距離特寫", tag: "貓抓板", views: "1,283" },
  { id: "jY_6PHK5pUM", title: "聽到開飯就衝，白襪賓士貓吃凍乾", tag: "貓凍乾", views: "1,217" },
  { id: "ds6XVkoeMbM", title: "貓咪一坐上劍麻躺椅就捨不得起來", tag: "劍麻躺椅", views: "1,209" },
  { id: "KjtJNBRLplA", title: "和風洋蔥淋醬怎麼搭沙拉", tag: "和風淋醬", views: "24" }
];

const MUSIC_WIDE = [
  { id: "6-kl-1Zi8qw", title: "我的命格｜命中缺水，乙木闖火關", tag: "五行像素 MV", views: "473" },
  { id: "9_bq-oPKRdA", title: "境界之路｜煉氣到大乘", tag: "修仙國風", views: "241" },
  { id: "YaM2nOvL5gw", title: "把海煮成雪｜沉沙、濃縮到結晶", tag: "穿越製鹽動畫 MV", views: "230" },
  { id: "icjtqnpIsoA", title: "墨欺山芎水鏡｜莫欺少年窮", tag: "修仙嘻哈", views: "193" }
];

const MUSIC_SHORT = [
  { id: "RT8oxH3mcSQ", title: "藏不住的紈絝｜七步成詩？坐著就行", tag: "穿越古風", views: "6,222" },
  { id: "zz0Ir9Wy03k", title: "逆天改名｜改不了命我就改個名", tag: "主題曲", views: "1,135" },
  { id: "Pp6qjdbX9r4", title: "月下を駆ける｜水調歌頭日文歌唱", tag: "日文", views: "225" },
  { id: "So-f3X2XKfE", title: "月圓，人遠｜越想靠近越安靜", tag: "中秋抒情", views: "528" },
  { id: "UswAAGJqcgg", title: "把鐵煉成鋼｜一錘一錘，敲出明日", tag: "劇情音樂", views: "376" },
  { id: "6763N8KZ464", title: "辛棄疾《賀新郎》古戰場空拍", tag: "中日字幕", views: "332" },
  { id: "eNqYKVJ_2A4", title: "蘇軾《水調歌頭》但願人長久", tag: "中日字幕", views: "287" }
];

const HITS = [
  { id: "AYv-qm4X9A0", title: "小貓一步步靠近，這個眼神誰受得了", views: "17 萬" },
  { id: "CbBpUWuGuj0", title: "小貓喝羊奶", views: "2.1 萬" },
  { id: "Ui3m1eeQbRc", title: "小貓唱歌，唱到一半被發現了", views: "1.2 萬" },
  { id: "9GnUzLR_kc8", title: "半夜的跳床上，兔子們在玩什麼？", views: "2,838" },
  { id: "7BwcVvjrV8M", title: "雨夜小貓獨坐斑馬線，牠在等誰？", views: "1,771" },
  { id: "5ZOSR3_MP_k", title: "15 秒街頭舞蹈，力道直接拉滿", views: "1,712" },
  { id: "44UdMIPOVi8", title: "小象陷進泥水，象媽媽就在旁邊", views: "1,544" },
  { id: "5H5CtVDBzIQ", title: "賽鴿的一生｜45 秒飛越台灣山海", views: "832" }
];

// 另外兩個頻道各自觀看數最高的兩支（2026-12-28）
const CH_TOP = [
  { channel: "偉倫超神大師", items: [
    { id: "2JKRmK1k5b8", title: "國民年金、社福津貼調高！月底補差額，誰能領？", views: "4,714" },
    { id: "fzJpnEFJLyA", title: "台幣變弱誰受傷、誰得利？看懂匯率影響", views: "1,361" }
  ]},
  { channel: "打不贏就加入", items: [
    { id: "N8sTd54X0Fc", title: "好市多會員費，為什麼不能全當淨利？", views: "854" },
    { id: "Y00YeUfxLXI", title: "大樹藥局營收增加，營業利益為何反向？", views: "617" }
  ]}
];
// 專題、產業、市場報告：三個頻道各兩支
const REPORTS = [
  { id: "rN-5x0NBJbQ", title: "輝達歷代顯卡比較｜從 GeForce 256 到 RTX 50 系列", tag: "逆天改名　產業專題" },
  { id: "XGA_H3_HjnA", title: "鬱金香狂熱｜1637 荷蘭投機熱潮與合約爭議", tag: "逆天改名　歷史專題" },
  { id: "tf-OsQu0AIQ", title: "台灣壽險為何換招牌？ING 安泰、南山、保誠四案一次看", tag: "偉倫超神大師　產業報告" },
  { id: "XsVCeiwjZbI", title: "市場利率升了多少？資金需求增加的原因一次看", tag: "偉倫超神大師　市場分析" },
  { id: "0neoay7QkmU", title: "好市多靠會員費賺錢？看懂商品、周轉與續卡的生意", tag: "打不贏就加入　產業報告" },
  { id: "WM-HLTHVR3c", title: "燦坤、全國電子靠什麼留客？價格之外的安裝與售後", tag: "打不贏就加入　市場分析" }
];

// 寫實劇情短片（打不贏就加入）
const DRAMA = [
  { id: "MTSoZmgIMGA", title: "留一盞燈｜再晚，也有人等你", tag: "六分鐘台灣寫實短片" },
  { id: "o1cOJgu3NQg", title: "回廠｜他要修的，不只是車", tag: "六分鐘犯罪懸疑短片" },
  { id: "bscdEykI-cY", title: "徐福東渡｜第 1 至 10 集合輯", tag: "古裝連續短劇" }
];
