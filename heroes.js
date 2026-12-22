window.Heroes = (() => {
  const LIST = [
  {
    "id": "fox",
    "emoji": "🦊",
    "color": "#FED7AA",
    "accent": "#EA580C",
    "grad": [
      "#FFEDD5",
      "#FDBA74"
    ],
    "name": {
      "zh": "幻狐 · 阿九",
      "en": "Nine-Tail · Kyu",
      "ja": "幻狐・キュウ"
    },
    "short": {
      "zh": "阿九",
      "en": "Kyu",
      "ja": "キュウ"
    },
    "skills": {
      "quiz_show": {
        "type": "active",
        "tag": {
          "zh": "每3轮1次",
          "en": "CD: 3 Rounds",
          "ja": "3問ごと"
        },
        "name": {
          "zh": "破幻之眼",
          "en": "Illusion Piercer",
          "ja": "破幻の瞳"
        },
        "desc": {
          "zh": "答题时主动发动，直接剔除 1 个错误选项（4 选 1 变 3 选 1）。",
          "en": "Activate during a question to eliminate 1 wrong answer (turns 4 choices into 3).",
          "ja": "回答中に発動すると不正解の選択肢を1つ消去（4択→3択に！）。"
        }
      },
      "number_master": {
        "type": "active",
        "tag": {
          "zh": "每局2次",
          "en": "2× / Game",
          "ja": "1試合2回"
        },
        "name": {
          "zh": "破幻偷窥",
          "en": "Foxy Peek",
          "ja": "キツネの覗き見"
        },
        "desc": {
          "zh": "盲猜阶段主动发动，偷看 1 位已锁定对手的猜测数字！",
          "en": "Activate while guessing to secretly peek at 1 locked opponent’s number!",
          "ja": "予想フェーズ中に発動すると、ロック済みの対戦相手1人の数字を覗き見！"
        }
      }
    }
  },
  {
    "id": "cat",
    "emoji": "🐱",
    "color": "#FCE7F3",
    "accent": "#DB2777",
    "grad": [
      "#FCE7F3",
      "#F9A8D4"
    ],
    "name": {
      "zh": "招财猫 · 麻薯",
      "en": "Lucky Cat · Mochi",
      "ja": "招き猫・モチ"
    },
    "short": {
      "zh": "麻薯",
      "en": "Mochi",
      "ja": "モチ"
    },
    "skills": {
      "quiz_show": {
        "type": "passive",
        "tag": {
          "zh": "被动 · 招财",
          "en": "Passive · Lucky",
          "ja": "パッシブ"
        },
        "name": {
          "zh": "招财玄学",
          "en": "Lucky C-Tax",
          "ja": "招福のC徴収"
        },
        "desc": {
          "zh": "多人：场上每有 1 位玩家选 C，麻薯获得 +20 分；若 C 正确改为每人 +40 分（单题上限 +180，答错也能收钱！单人：选 C 答对 +90，答错安慰 +20）。",
          "en": "Multi: Earn +20 pts for EVERY player who picks C, or +40 pts each if C is right (cap +180, even if you miss!). Solo: +90 if C right, +20 if C wrong.",
          "ja": "対戦：誰かがCを選ぶたび1人につき +20点！Cが正解なら1人につき +40点（上限+180、自分が外しても獲得！ソロ：C正解+90、C外れ+20）。"
        }
      },
      "number_master": {
        "type": "passive",
        "tag": {
          "zh": "被动 · 招财",
          "en": "Passive · Lucky",
          "ja": "パッシブ"
        },
        "name": {
          "zh": "招财猫爪",
          "en": "Fortune Paw",
          "ja": "招財キャット"
        },
        "desc": {
          "zh": "押注在他人（非自己）的数字卡上并命中时，额外 +1 分！",
          "en": "Win a bet placed on another player’s number card for an extra +1 pt!",
          "ja": "自分以外のプレイヤーの予想カードに賭けて的中すると追加 +1点！"
        }
      }
    }
  },
  {
    "id": "shiba",
    "emoji": "🐶",
    "color": "#FEF08A",
    "accent": "#CA8A04",
    "grad": [
      "#FEF9C3",
      "#FDE047"
    ],
    "name": {
      "zh": "忠犬 · 哈奇",
      "en": "Loyal Shiba · Hachi",
      "ja": "忠犬・ハチ"
    },
    "short": {
      "zh": "哈奇",
      "en": "Hachi",
      "ja": "ハチ"
    },
    "skills": {
      "quiz_show": {
        "type": "passive",
        "tag": {
          "zh": "被动 · 抱团",
          "en": "Passive · Pack",
          "ja": "パッシブ"
        },
        "name": {
          "zh": "忠犬同行",
          "en": "Pack Loyalty",
          "ja": "忠犬の絆"
        },
        "desc": {
          "zh": "多人：半数及以上玩家和你同选正确，额外 +45 分（单人：过半时间前答对 +30 分）。",
          "en": "Multi: +45 pts when ≥50% of players get it right with you (Solo: +30 pts answering in first half of timer).",
          "ja": "対戦：半数以上と一緒に正解で +45点（ソロ：制限時間の前半に正解で +30点）。"
        }
      },
      "number_master": {
        "type": "passive",
        "tag": {
          "zh": "被动 · 抱团",
          "en": "Passive · Pack",
          "ja": "パッシブ"
        },
        "name": {
          "zh": "忠犬同赢",
          "en": "Pack Payout",
          "ja": "みんなで的中"
        },
        "desc": {
          "zh": "押注命中且至少 2 位玩家（含你）同时押中该卡时，额外 +1 分！",
          "en": "When you and at least 1 other player hit the same winning bet, earn +1 bonus pt!",
          "ja": "自分を含め2人以上が同じ当たりカードに賭けて的中すると追加 +1点！"
        }
      }
    }
  },
  {
    "id": "panda",
    "emoji": "🐼",
    "color": "#E2E8F0",
    "accent": "#334155",
    "grad": [
      "#F1F5F9",
      "#CBD5E1"
    ],
    "name": {
      "zh": "禅师 · 阿包",
      "en": "Zen Panda · Bao",
      "ja": "禅パンダ・バオ"
    },
    "short": {
      "zh": "阿包",
      "en": "Bao",
      "ja": "バオ"
    },
    "skills": {
      "quiz_show": {
        "type": "passive",
        "tag": {
          "zh": "被动 · 禅盾",
          "en": "Passive · Shield",
          "ja": "パッシブ"
        },
        "name": {
          "zh": "禅定太极",
          "en": "Zen Balance",
          "ja": "禅の境地"
        },
        "desc": {
          "zh": "不吃手速分但答对固定 +35 分；自带 1 次「禅盾」，答错 1 题不断连对！",
          "en": "Flat +35 pts instead of speed bonus; plus 1 Zen Shield that prevents 1 wrong answer from breaking your streak!",
          "ja": "早押し加点の代わりに毎回固定 +35点！さらに連勝切れを1回防ぐ「禅シールド」付き！"
        }
      },
      "number_master": {
        "type": "passive",
        "tag": {
          "zh": "被动 · 稳健",
          "en": "Passive · Steady",
          "ja": "パッシブ"
        },
        "name": {
          "zh": "以柔克刚",
          "en": "Wide Zen Zone",
          "ja": "柔よく剛を制す"
        },
        "desc": {
          "zh": "你的「精准暴击 (+2 分)」误差判定从 5% 放宽至 12%！",
          "en": "Your Bullseye (+2 pts) tolerance widens from 5% to a generous 12%!",
          "ja": "ピタリ賞（+2点）の許容誤差が5%からなんと12%に大幅拡大！"
        }
      }
    }
  },
  {
    "id": "frog",
    "emoji": "🐸",
    "color": "#BBF7D0",
    "accent": "#15803D",
    "grad": [
      "#DCFCE7",
      "#86EFAC"
    ],
    "name": {
      "zh": "跳蛙 · 凯洛",
      "en": "Leap Frog · Kero",
      "ja": "跳びガエル・ケロ"
    },
    "short": {
      "zh": "凯洛",
      "en": "Kero",
      "ja": "ケロ"
    },
    "skills": {
      "quiz_show": {
        "type": "passive",
        "tag": {
          "zh": "被动 · 奇偶",
          "en": "Passive · Rhythm",
          "ja": "パッシブ"
        },
        "name": {
          "zh": "隔步飞跃",
          "en": "Lilypad Leap",
          "ja": "偶数大ジャンプ"
        },
        "desc": {
          "zh": "偶数题答对得分 ×1.35 倍大跃进，奇数题答对得分 ×0.85 倍蓄力！",
          "en": "Even-numbered questions pay ×1.35 points; odd-numbered questions pay ×0.85!",
          "ja": "偶数問の正解は ×1.35倍の大ジャンプ！奇数問は ×0.85倍でタメ！"
        }
      },
      "number_master": {
        "type": "passive",
        "tag": {
          "zh": "被动 · 奇偶",
          "en": "Passive · Rhythm",
          "ja": "パッシブ"
        },
        "name": {
          "zh": "偶数连跳",
          "en": "Even-Round Hop",
          "ja": "偶数ラウンド跳躍"
        },
        "desc": {
          "zh": "所有偶数轮（第 2、4、6… 题）只要有得分，额外再 +1 分！",
          "en": "On every even round (2, 4, 6...), earn an extra +1 pt whenever you score!",
          "ja": "偶数ラウンド（第2・4・6問…）で1点以上獲得すると追加 +1点！"
        }
      }
    }
  },
  {
    "id": "bunny",
    "emoji": "🐰",
    "color": "#E0E7FF",
    "accent": "#4F46E5",
    "grad": [
      "#EEF2FF",
      "#C7D2FE"
    ],
    "name": {
      "zh": "疾风兔 · 索拉",
      "en": "Swift Bunny · Sora",
      "ja": "疾風ウサギ・ソラ"
    },
    "short": {
      "zh": "索拉",
      "en": "Sora",
      "ja": "ソラ"
    },
    "skills": {
      "quiz_show": {
        "type": "passive",
        "tag": {
          "zh": "被动 · 阶梯极速",
          "en": "Passive · Speed",
          "ja": "パッシブ・段階"
        },
        "name": {
          "zh": "脱兔先机",
          "en": "Sonic Tiers",
          "ja": "脱兎の段階先手"
        },
        "desc": {
          "zh": "按人数分阶梯：2–3人仅第1名答对速度分×2；4–7人前2名（×2 / ×1.6）；8–10人前3名（×2 / ×1.6 / ×1.3）！（单人：4秒内×2，7秒内×1.5）",
          "en": "Scales by room size: <4P 1st only (×2); 4–7P Top 2 (×2 / ×1.6); 8–10P Top 3 (×2 / ×1.6 / ×1.3) speed bonus! (Solo: ≤4s ×2, ≤7s ×1.5)",
          "ja": "人数で段階強化：2〜3人は1位のみ×2、4〜7人は上位2名(×2/×1.6)、8〜10人は上位3名(×2/×1.6/×1.3)の早押し倍率！（ソロ：4秒×2 / 7秒×1.5）"
        }
      },
      "number_master": {
        "type": "passive",
        "tag": {
          "zh": "被动 · 阶梯极速",
          "en": "Passive · Speed",
          "ja": "パッシブ・段階"
        },
        "name": {
          "zh": "脱兔抢跑",
          "en": "Quick-Draw Tiers",
          "ja": "電光石火の段階予想"
        },
        "desc": {
          "zh": "盲猜误差在 25% 内且抢先锁数：2–3人第1(+2)；4–7人前2(+2/+1)；8–10人前3(+3/+2/+1)！",
          "en": "Lock early AND land within 25%: <4P 1st (+2); 4–7P Top 2 (+2/+1); 8–10P Top 3 (+3/+2/+1)!",
          "ja": "誤差25%以内で素早く確定：2〜3人は1位(+2)、4〜7人は上位2名(+2/+1)、8〜10人は上位3名(+3/+2/+1)！"
        }
      }
    }
  },
  {
    "id": "penguin",
    "emoji": "🐧",
    "color": "#BAE6FD",
    "accent": "#0284C7",
    "grad": [
      "#E0F2FE",
      "#7DD3FC"
    ],
    "name": {
      "zh": "冷静企鹅 · 波波",
      "en": "Chill Penguin · Popo",
      "ja": "クールペンギン・ポポ"
    },
    "short": {
      "zh": "波波",
      "en": "Popo",
      "ja": "ポポ"
    },
    "skills": {
      "quiz_show": {
        "type": "passive",
        "tag": {
          "zh": "被动 · 冷门",
          "en": "Passive · Clutch",
          "ja": "パッシブ"
        },
        "name": {
          "zh": "极寒冷静",
          "en": "Ice-Cold Clutch",
          "ja": "絶対零度の冷静"
        },
        "desc": {
          "zh": "多人：不足半数答对时 +75 分，全场唯一答对 +140 分（单人：最后 5 秒压哨答对 +90）！",
          "en": "Multi: +75 pts if <50% got it right, +140 if you’re the ONLY one! (Solo: +90 pts in final 5s!)",
          "ja": "対戦：正解者が半数未満で +75点、単独正解なら +140点！（ソロ：残り5秒以内の正解で +90点）"
        }
      },
      "number_master": {
        "type": "passive",
        "tag": {
          "zh": "被动 · 逆向",
          "en": "Passive · Underdog",
          "ja": "パッシブ"
        },
        "name": {
          "zh": "极寒反向",
          "en": "Sub-Zero Call",
          "ja": "逆張りの氷山"
        },
        "desc": {
          "zh": "押中「全员猜大了」额外 +2 分；或是全场唯一没猜超答案者也 +2 分！",
          "en": "+2 bonus pts for winning 'All Too High' OR being the only guesser who didn’t go over!",
          "ja": "「全員オーバー」的中、または唯一正解を超えずに予想した時に追加 +2点！"
        }
      }
    }
  },
  {
    "id": "bear",
    "emoji": "🐻",
    "color": "#FDE68A",
    "accent": "#B45309",
    "grad": [
      "#FEF3C7",
      "#FCD34D"
    ],
    "name": {
      "zh": "刚腕熊 · 布鲁诺",
      "en": "Mighty Bear · Bruno",
      "ja": "剛腕クマ・ブルーノ"
    },
    "short": {
      "zh": "布鲁诺",
      "en": "Bruno",
      "ja": "ブルーノ"
    },
    "skills": {
      "quiz_show": {
        "type": "passive",
        "tag": {
          "zh": "被动 · 翻盘",
          "en": "Passive · Comeback",
          "ja": "パッシブ"
        },
        "name": {
          "zh": "冬眠熊抱",
          "en": "Hibernation Surge",
          "ja": "冬眠からの逆襲"
        },
        "desc": {
          "zh": "多人：排名在后半区时答对额外 +65 分（单人：残血 1 心或冲刺后 4 题答对 +65）！",
          "en": "Multi: +65 pts per right answer while in the bottom half (Solo: at 1 heart or final 4 sprint Qs)!",
          "ja": "対戦：順位が下位半分のとき正解で毎回 +65点！（ソロ：ライフ1または終盤4問で発動）"
        }
      },
      "number_master": {
        "type": "passive",
        "tag": {
          "zh": "被动 · 翻盘",
          "en": "Passive · Comeback",
          "ja": "パッシブ"
        },
        "name": {
          "zh": "绝地熊抱",
          "en": "Underdog Bearhug",
          "ja": "背水の熊パンチ"
        },
        "desc": {
          "zh": "第 2 轮起若总分排名在后半区，拿到最接近或押注命中时额外 +2 分！",
          "en": "From Round 2+, if ranked in the bottom half, earn +2 bonus pts on any Closest or Bet Hit!",
          "ja": "第2問以降、順位が下位半分の時にニアピンまたはベット的中で追加 +2点！"
        }
      }
    }
  },
  {
    "id": "octopus",
    "emoji": "🐙",
    "color": "#FECACA",
    "accent": "#E11D48",
    "grad": [
      "#FFE4E6",
      "#FDA4AF"
    ],
    "name": {
      "zh": "墨章鱼 · 墨可",
      "en": "Ink Octopus · Moko",
      "ja": "墨ダコ・モコ"
    },
    "short": {
      "zh": "墨可",
      "en": "Moko",
      "ja": "モコ"
    },
    "skills": {
      "quiz_show": {
        "type": "active",
        "tag": {
          "zh": "每局2次",
          "en": "2× / Game",
          "ja": "1試合2回"
        },
        "name": {
          "zh": "双触手点选",
          "en": "Twin Tentacles",
          "ja": "ダブル触手ピック"
        },
        "desc": {
          "zh": "答题时主动开启，本题可同时点选 2 个答案，中其一即算答对（拿 85% 分）！",
          "en": "Activate during a question to pick 2 answers at once — hit either to score 85% points!",
          "ja": "回答中に発動すると2つの選択肢を同時タップ可能！どちらか正解で85％得点！"
        }
      },
      "number_master": {
        "type": "active",
        "tag": {
          "zh": "每局2次",
          "en": "2× / Game",
          "ja": "1試合2回"
        },
        "name": {
          "zh": "双触手押注",
          "en": "Twin-Chip Bet",
          "ja": "ダブル触手ベット"
        },
        "desc": {
          "zh": "押注阶段主动开启，可同时把筹码押在 2 张不同的卡片上，中其一即赢！",
          "en": "Activate during betting to place chips on 2 different cards — win if either hits!",
          "ja": "ベット中に発動すると異なる2枚のカードに同時賭け可能！どちらか的中すれば勝ち！"
        }
      }
    }
  },
  {
    "id": "unicorn",
    "emoji": "🦄",
    "color": "#F3E8FF",
    "accent": "#9333EA",
    "grad": [
      "#F3E8FF",
      "#D8B4FE"
    ],
    "name": {
      "zh": "星辰独角兽 · 诺娃",
      "en": "Star Unicorn · Nova",
      "ja": "星ユニコーン・ノヴァ"
    },
    "short": {
      "zh": "诺娃",
      "en": "Nova",
      "ja": "ノヴァ"
    },
    "skills": {
      "quiz_show": {
        "type": "passive",
        "tag": {
          "zh": "被动 · 连击",
          "en": "Passive · Streak",
          "ja": "パッシブ"
        },
        "name": {
          "zh": "彩虹星轨",
          "en": "Rainbow Streak",
          "ja": "虹の連勝オーラ"
        },
        "desc": {
          "zh": "打破常规连对上限！3 连对起每多连 1 题持续叠加 +35 分无封顶！",
          "en": "Breaks the streak cap! From a 3-streak onward, stack +35 pts per streak with NO limit!",
          "ja": "連勝ボーナスの上限を突破！3連勝以降は1問ごとに+35点が青天井で加算！"
        }
      },
      "number_master": {
        "type": "passive",
        "tag": {
          "zh": "被动 · 连击",
          "en": "Passive · Streak",
          "ja": "パッシブ"
        },
        "name": {
          "zh": "星轨连中",
          "en": "Starlight Streak",
          "ja": "星屑の連続的中"
        },
        "desc": {
          "zh": "连续 2 轮及以上押注命中时，从第 2 连中起每轮额外 +2 分！",
          "en": "Win bets in 2 or more consecutive rounds to earn an extra +2 pts each streak round!",
          "ja": "2ラウンド以上連続でベット的中すると、2連続目から毎回追加 +2点！"
        }
      }
    }
  },
  {
    "id": "dino",
    "emoji": "🦖",
    "color": "#D9F99D",
    "accent": "#65A30D",
    "grad": [
      "#ECFCCB",
      "#BEF264"
    ],
    "name": {
      "zh": "暴君龙 · 雷克斯",
      "en": "Tyrant · Rex",
      "ja": "暴君竜・レックス"
    },
    "short": {
      "zh": "雷克斯",
      "en": "Rex",
      "ja": "レックス"
    },
    "skills": {
      "quiz_show": {
        "type": "active",
        "tag": {
          "zh": "每局1次",
          "en": "1× / Game",
          "ja": "1試合1回"
        },
        "name": {
          "zh": "陨石重击",
          "en": "Meteor Gamble",
          "ja": "メテオ大博打"
        },
        "desc": {
          "zh": "主动豪赌：本题答对直接 ×3 倍巨分，但答错或超时倒扣 100 分！",
          "en": "High-stakes gamble: ×3 points if you answer right, or LOSE 100 pts if wrong!",
          "ja": "一発逆転の豪賭！正解なら獲得点×3倍、不正解や時間切れで -100点！"
        }
      },
      "number_master": {
        "type": "active",
        "tag": {
          "zh": "每局1次",
          "en": "1× / Game",
          "ja": "1試合1回"
        },
        "name": {
          "zh": "陨石加注",
          "en": "Meteor All-In",
          "ja": "メテオ・オールイン"
        },
        "desc": {
          "zh": "押注阶段主动开启豪赌：押中直接狂揽 +5 分，押错倒扣 2 分！",
          "en": "Activate during betting to go All-In: +5 pts if your bet hits, or -2 pts if it misses!",
          "ja": "ベット中に発動でオールイン！的中すれば一気に +5点、外すと -2点！"
        }
      }
    }
  },
  {
    "id": "lion",
    "emoji": "🦁",
    "color": "#FEF08A",
    "accent": "#EA580C",
    "grad": [
      "#FEF9C3",
      "#FDBA74"
    ],
    "name": {
      "zh": "狮王 · 雷欧",
      "en": "Lion King · Leo",
      "ja": "獅子王・レオ"
    },
    "short": {
      "zh": "雷欧",
      "en": "Leo",
      "ja": "レオ"
    },
    "skills": {
      "quiz_show": {
        "type": "passive",
        "tag": {
          "zh": "被动 · 王者",
          "en": "Passive · Royalty",
          "ja": "パッシブ"
        },
        "name": {
          "zh": "王者威压",
          "en": "Royal Crown",
          "ja": "王者の威厳"
        },
        "desc": {
          "zh": "排第 1 名答对额外 +25 分；被反超掉出第 1 怒吼白嫖 1 张 ×2 卡（单人：3 连对以上 +30，断连补 1 张 ×2 卡）。",
          "en": "+25 pts while ranked #1; lose #1 once to gain a free ×2 card! (Solo: +30 on 3+ streak, +1 ×2 card when broken.)",
          "ja": "1位の間は正解 +25点！1位から落ちると×2カードを1枚獲得！（ソロ：3連勝以上+30、途切れたら×2補充）"
        }
      },
      "number_master": {
        "type": "passive",
        "tag": {
          "zh": "被动 · 王者",
          "en": "Passive · Royalty",
          "ja": "パッシブ"
        },
        "name": {
          "zh": "王者抽税",
          "en": "King’s Tax",
          "ja": "王様のチップ税"
        },
        "desc": {
          "zh": "每当其他玩家押中你猜的数字卡，你作为庄家每人抽税 +1 分（单轮上限 +3）！",
          "en": "Whenever other players win by betting on YOUR guess, collect +1 King’s Tax each (max +3/round)!",
          "ja": "他のプレイヤーがあなたの予想カードに賭けて的中するたび、1人につき +1点徴収（最大+3）！"
        }
      }
    }
  }
];

  const BY_ID = {};
  const EMOJI_TO_ID = {};
  LIST.forEach(h => {
    BY_ID[h.id] = h;
    EMOJI_TO_ID[h.emoji] = h.id;
  });

  let customArt = {};

  async function init() {
    try {
      const res = await fetch('/api/heroes/art');
      if (res.ok) customArt = await res.json();
    } catch (_) {}
  }

  function normalizeId(raw) {
    if (!raw) return 'fox';
    if (BY_ID[raw]) return raw;
    if (EMOJI_TO_ID[raw]) return EMOJI_TO_ID[raw];
    return 'fox';
  }

  function get(raw) {
    return BY_ID[normalizeId(raw)] || LIST[0];
  }

  function getName(raw, lang = 'zh') {
    const h = get(raw);
    return h.name[lang] || h.name.en;
  }

  function getShortName(raw, lang = 'zh') {
    const h = get(raw);
    return h.short[lang] || h.short.en;
  }

  function getSkill(raw, gameType) {
    const h = get(raw);
    return (h.skills && h.skills[gameType]) ? h.skills[gameType] : null;
  }

  // Decorative class props behind the character on vertical 3:4 LoL-style hero splash cards
  const SPLASH_BACKDROPS = {
    fox: `<g opacity="0.9">
      <path d="M18 190 Q4 130 48 118 Q26 152 54 176 Z" fill="#FB923C" stroke="#18181B" stroke-width="3"/>
      <path d="M182 190 Q196 130 152 118 Q174 152 146 176 Z" fill="#FB923C" stroke="#18181B" stroke-width="3"/>
      <circle cx="38" cy="48" r="10" fill="#FEF08A" stroke="#18181B" stroke-width="2.5"/>
      <path d="M160 36 L165 48 L177 53 L165 58 L160 70 L155 58 L143 53 L155 48 Z" fill="#FFF" stroke="#18181B" stroke-width="2.2"/>
    </g>`,
    cat: `<g opacity="0.95">
      <circle cx="100" cy="186" r="34" fill="#FDE047" stroke="#18181B" stroke-width="3.2"/>
      <text x="100" y="196" text-anchor="middle" font-size="22" font-weight="900" fill="#18181B">C+</text>
      <circle cx="34" cy="46" r="14" fill="#FDE047" stroke="#18181B" stroke-width="2.6"/>
      <circle cx="166" cy="52" r="11" fill="#FDE047" stroke="#18181B" stroke-width="2.6"/>
    </g>`,
    shiba: `<g opacity="0.92">
      <path d="M38 175 L100 148 L162 175 L162 215 L38 215 Z" fill="#E54D2E" stroke="#18181B" stroke-width="3"/>
      <circle cx="100" cy="176" r="12" fill="#FDE047" stroke="#18181B" stroke-width="2.6"/>
      <path d="M28 52 L42 40 L48 56 Z" fill="#FFF" stroke="#18181B" stroke-width="2.4"/>
      <path d="M172 52 L158 40 L152 56 Z" fill="#FFF" stroke="#18181B" stroke-width="2.4"/>
    </g>`,
    panda: `<g opacity="0.9">
      <circle cx="100" cy="108" r="72" fill="none" stroke="#18181B" stroke-width="3" stroke-dasharray="10 7" opacity="0.3"/>
      <rect x="20" y="20" width="12" height="190" rx="6" fill="#4ADE80" stroke="#18181B" stroke-width="2.6"/>
      <rect x="168" y="40" width="12" height="170" rx="6" fill="#4ADE80" stroke="#18181B" stroke-width="2.6"/>
      <ellipse cx="100" cy="196" rx="56" ry="20" fill="#334155" stroke="#18181B" stroke-width="3"/>
    </g>`,
    frog: `<g opacity="0.92">
      <ellipse cx="100" cy="194" rx="76" ry="24" fill="#22C55E" stroke="#18181B" stroke-width="3"/>
      <path d="M100 194 L162 178" stroke="#18181B" stroke-width="2.5"/>
      <path d="M28 60 Q48 34 68 58" fill="none" stroke="#15803D" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M132 58 Q152 34 172 60" fill="none" stroke="#15803D" stroke-width="3.5" stroke-linecap="round"/>
    </g>`,
    bunny: `<g opacity="0.92">
      <line x1="16" y1="62" x2="62" y2="62" stroke="#4F46E5" stroke-width="4" stroke-linecap="round"/>
      <line x1="10" y1="90" x2="48" y2="90" stroke="#4F46E5" stroke-width="3" stroke-linecap="round"/>
      <line x1="142" y1="54" x2="188" y2="54" stroke="#4F46E5" stroke-width="4" stroke-linecap="round"/>
      <line x1="152" y1="84" x2="190" y2="84" stroke="#4F46E5" stroke-width="3" stroke-linecap="round"/>
      <polygon points="100,152 152,216 48,216" fill="#6366F1" stroke="#18181B" stroke-width="3"/>
    </g>`,
    penguin: `<g opacity="0.92">
      <polygon points="18,216 58,136 96,216" fill="#FFFFFF" stroke="#18181B" stroke-width="2.8"/>
      <polygon points="104,216 146,128 186,216" fill="#E0F2FE" stroke="#18181B" stroke-width="2.8"/>
      <path d="M36 44 L44 36 L52 44 L44 52 Z" fill="#FFF" stroke="#18181B" stroke-width="2.2"/>
      <path d="M156 54 L164 46 L172 54 L164 62 Z" fill="#FFF" stroke="#18181B" stroke-width="2.2"/>
    </g>`,
    bear: `<g opacity="0.92">
      <path d="M24 216 Q100 132 176 216 Z" fill="#92400E" stroke="#18181B" stroke-width="3.2"/>
      <circle cx="100" cy="186" r="16" fill="#FDE047" stroke="#18181B" stroke-width="2.6"/>
      <polygon points="34,36 42,52 26,52" fill="#F97316" stroke="#18181B" stroke-width="2.2"/>
      <polygon points="166,36 174,52 158,52" fill="#F97316" stroke="#18181B" stroke-width="2.2"/>
    </g>`,
    octopus: `<g opacity="0.92">
      <circle cx="34" cy="52" r="10" fill="#FFF" stroke="#18181B" stroke-width="2.5"/>
      <circle cx="52" cy="32" r="6" fill="#FFF" stroke="#18181B" stroke-width="2.2"/>
      <circle cx="166" cy="48" r="12" fill="#FFF" stroke="#18181B" stroke-width="2.5"/>
      <path d="M12 184 Q56 156 100 184 Q144 212 188 184 L188 220 L12 220 Z" fill="#FB7185" stroke="#18181B" stroke-width="3"/>
    </g>`,
    unicorn: `<g opacity="0.94">
      <path d="M14 190 A90 90 0 0 1 186 190" fill="none" stroke="#F472B6" stroke-width="10"/>
      <path d="M26 190 A78 78 0 0 1 174 190" fill="none" stroke="#FDE047" stroke-width="10"/>
      <path d="M38 190 A66 66 0 0 1 162 190" fill="none" stroke="#60A5FA" stroke-width="10"/>
      <path d="M162 34 L166 44 L176 48 L166 52 L162 62 L158 52 L148 48 L158 44 Z" fill="#FDE047" stroke="#18181B" stroke-width="2"/>
    </g>`,
    dino: `<g opacity="0.92">
      <circle cx="158" cy="48" r="20" fill="#E54D2E" stroke="#18181B" stroke-width="3"/>
      <line x1="176" y1="30" x2="194" y2="12" stroke="#F97316" stroke-width="5" stroke-linecap="round"/>
      <line x1="164" y1="22" x2="180" y2="6" stroke="#FDE047" stroke-width="4" stroke-linecap="round"/>
      <polygon points="16,216 56,162 96,216 144,168 188,216" fill="#65A30D" stroke="#18181B" stroke-width="3"/>
    </g>`,
    lion: `<g opacity="0.94">
      <polygon points="68,36 80,14 100,28 120,14 132,36" fill="#FDE047" stroke="#18181B" stroke-width="3" stroke-linejoin="round"/>
      <path d="M30 216 L54 154 L146 154 L170 216 Z" fill="#DC2626" stroke="#18181B" stroke-width="3.2"/>
      <circle cx="100" cy="186" r="14" fill="#FDE047" stroke="#18181B" stroke-width="2.6"/>
    </g>`
  };

  function renderPortrait(raw, cls = '') {
    const id = normalizeId(raw);
    const h = get(id);
    if (customArt[id]) {
      return `<img class="hero-portrait-img ${cls}" src="${customArt[id]}" alt="${h.name.en}" />`;
    }
    const avSvg = window.Avatars ? window.Avatars.getRawSvg(id) : '';
    const [g1, g2] = h.grad || ['#FEF3C7', '#FDE68A'];
    const uid = 'hg_' + id;
    return `
      <svg class="hero-portrait-svg ${cls}" viewBox="0 0 200 216" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="${uid}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${g1}"/>
            <stop offset="100%" stop-color="${g2}"/>
          </linearGradient>
          <pattern id="hd_${id}" width="14" height="14" patternUnits="userSpaceOnUse">
            <circle cx="2.5" cy="2.5" r="1.2" fill="#18181B" opacity="0.07"/>
          </pattern>
        </defs>
        <rect width="200" height="216" fill="url(#${uid})"/>
        <rect width="200" height="216" fill="url(#hd_${id})"/>
        <circle cx="100" cy="112" r="66" fill="#FFFFFF" opacity="0.45"/>
        ${SPLASH_BACKDROPS[id] || ''}
        <g transform="translate(26, 36) scale(2.3)">
          ${avSvg}
        </g>
      </svg>
    `;
  }

  return { LIST, BY_ID, init, normalizeId, get, getName, getShortName, getSkill, renderPortrait };
})();
