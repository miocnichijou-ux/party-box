window.I18N = {
  zh: {
    brand: '破冰桌游',
    rules: '规则',
    lobbyShort: '大厅',
    langLabel: '🇨🇳 中文 ▾',
    homeTitle: '破冰桌游',
    homeSub: '挑一款好玩的直接开房，大家手机扫码就能玩，不用下载、不用注册，中/英/日三语独立切换无障碍混玩。',
    joinQuickTitle: '已经有朋友建好房间？直接输 4 位房间码加入',
    joinPlaceholder: '输入房间码如 ABCD',
    joinBtn: '加入',
    createRoom: '创建房间',
    startGame: '开始游戏',
    backLobby: '返回房间大厅',
    playAgain: '再来一局',
    switchGame: '换个游戏玩',
    leaveRoom: '退出房间',
    hostBadge: '房主',
    youBadge: '我',
    offline: '离线',
    waitingHost: '等待房主操作...',
    copyLink: '复制链接',
    linkCopied: '邀请链接已复制！',
    scanHint: '同一 Wi-Fi 手机扫码秒进',
    subnetTip: (prefix) => `💡 手机需连接与电脑相同网段的 Wi-Fi（IP 开头为 ${prefix}.x），扫码后即可秒进。`,
    ipSelectorHint: '如果扫不开，请切换电脑的局域网 IP：',
    playersTitle: '已加入玩家',
    bestFor: '推荐 4 到 8 人',
    yourProfile: '你的昵称与头像',
    namePlaceholder: '起个响亮的名字',
    enterRoomTitle: '加入房间',
    enterRoomBtn: '进入大厅',
    transferHostTitle: '移交房主权限给 TA',
    transferHostConfirm: (name) => `确定把房主交给「${name}」吗？（交接后你可退出电脑端，全员纯手机玩）`,
    hostLobbyConfirm: '确定中止当前游戏，带大家返回房间大厅换游戏吗？',
    minPlayersWarn: (n) => `至少需要 ${n} 位在线玩家才能开始哦！`,
    errNotFound: '找不到这个房间码，请检查是否输错啦',
    errInProgress: '房间正在游戏中，等这一局结束再进吧',
    errFull: '房间已满（最多 10 人）',
    kickedMsg: '你已被房主移出房间',
    reconnecting: '连接已断开，正在自动重连...',
    reconnected: '已重新连接！',
    crossLangHint: '🌐 跨语言同桌已激活：每位玩家可独立切换 中 / EN / 日，同房无障碍游玩！',
    reactPrompt: '点表情给全房起哄',

    games: {
      undercover: {
        name: '谁是卧底',
        subTitle: 'Undercover · ワードウルフ',
        short: '每人拿到一个隐藏词，靠嘴炮找出混在其中的卧底和白板（支持中日英三语同局）',
        tags: ['3 到 10 人', '5 到 10 分钟', '推理嘴炮'],
        rulesHtml: `
          <p><strong>核心目标：</strong>大家手机上会秘密收到一个词。大多数人是<b>平民</b>（词相同），少数人是<b>卧底</b>（词极其相似），还可能藏着 1 名没拿到词的<b>白板</b>。</p>
          <ul>
            <li><b>跨语言无障碍：</b>中文、英文、日文玩家在同一局会收到完全对应意思的母语词；按住卡片看词时还能点一下看多语对照，再也不怕词穷。</li>
            <li><b>偷看底牌：</b>按住手机上的秘密卡片即可查看，松手立刻隐藏，防止隔壁偷瞄。</li>
            <li><b>轮流描述：</b>从系统指定的首发言人开始，每人线下口头描述自己的词——不能直接说出词里的字。</li>
            <li><b>白板反杀：</b>如果白板被投出局，获得一次绝地反杀机会——猜中平民词直接独赢！</li>
          </ul>`
      },
      number_master: {
        name: '估数字大师',
        subTitle: 'Number Master · ニアピン数字クイズ',
        short: '凭直觉盲猜神奇数字，再用筹码押注翻盘——最接近且不爆表者赢！',
        tags: ['2 到 10 人', '10 到 15 分钟', '直觉押注'],
        rulesHtml: `
          <p><strong>经典桌游《赌圣竞猜》玩法升级版：</strong>每轮出一道让人抓耳挠腮的三语冷知识数字题，不懂也能靠眼光逆袭！</p>
          <ul>
            <li><b>① 盲猜阶段：</b>在倒计时内凭感觉输入一个数字并锁定（三语单位与数值刻度完全一致）。</li>
            <li><b>② 押注翻盘：</b>所有人的猜测从小到大公开排列，把筹码押在<b>「最接近且不超过真实答案」</b>的数字上，或押最左侧的<b>「全员猜大了」</b>。</li>
            <li><b>③ 计分与 Bonus：</b>
              <br>• 🎯 最接近真实答案：<b>+3 分</b>
              <br>• 💥 精准暴击（误差 ≤5%）：额外 <b>+2 分</b>
              <br>• 🪙 押注命中：<b>+2 分</b>
              <br>• 👑 独赢眼光（全场仅你一人押中）：额外 <b>+2 分</b>！
            </li>
          </ul>`
      },
      word_bomb: {
        name: '雷区接龙',
        subTitle: 'Word Bomb · ワードボム',
        short: '限时按条件轮流说词传炸弹，超时或踩中隐藏炸弹词瞬间引爆！',
        tags: ['2 到 10 人', '5 到 10 分钟', '紧张反应'],
        rulesHtml: `
          <p><strong>Pass the Bomb × Trapwords 结合体：</strong>一边扛住倒计时压力说词，一边提防悄悄埋好的高频“炸弹词”！</p>
          <ul>
            <li><b>4 种题型：</b><b>三语主题分类</b>（中日英同桌首选！）、<b>中文双字拼音</b>、<b>日文五十音假名</b>、<b>英文字母+分类</b>。</li>
            <li><b>跨语言智能暗雷：</b>在「主题分类」模式下，埋雷官选「牛奶」会自动同步绑定 <b>牛奶 / Milk / 牛乳</b>！口头模式引爆按钮会显示多语对照，打字模式输入任意语言都会精准炸雷。</li>
            <li><b>计分：</b>本轮存活玩家 <b>+1 分</b>；如果埋雷官成功诱骗有人踩雷，埋雷官独得 <b>+2 分</b>！</li>
          </ul>`
      },
      wavelength: {
        name: '脑电波',
        subTitle: 'Wavelength · テレパシー',
        short: '给出一个线索，让全桌人拖动半圆指针猜中你脑海里的隐藏靶心刻度！',
        tags: ['2 到 10 人', '10 到 15 分钟', '默契脑洞'],
        rulesHtml: `
          <p><strong>神级默契社交桌游：</strong>每轮手机给出两个极端词（如「冷门 — 烂大街」），只有本轮<b>出题人</b>能看见隐藏靶心在哪。</p>
          <ul>
            <li><b>① 给线索：</b>出题人看准红色靶心的位置，口头（或打字）说出一个贴合该强度的词作为线索。</li>
            <li><b>② 拖指针：</b>其他人在半圆刻度盘上自由拖动指针锁定位置，越接近中心得分越高（红心 <b>+4</b> / 橙区 <b>+3</b> / 黄区 <b>+2</b>）。</li>
            <li><b>③ 出题人奖励：</b>只要有人读懂你的脑电波命中靶区，出题人也能同步拿最高 <b>+3 分</b>！</li>
          </ul>`
      },
      quiz_show: {
        name: '智力积分赛',
        subTitle: 'Quiz Show · クイズ王決定戦',
        short: '动漫、游戏、影视、名人、音乐、地理 6 大题库！含翻倍卡博弈、连对火焰与终局绝杀！',
        tags: ['2 到 10 人', '8 到 12 分钟', '知识竞速'],
        rulesHtml: `
          <p><strong>高燃个人积分竞速赛：</strong>四选一秒抢答题，手速、连击与策略一样重要！</p>
          <ul>
            <li><b>① 分类预告 & ×2 翻倍卡：</b>每题先亮主题分类！每人整局有 <b>1 张「×2 翻倍卡」</b>，碰到自己拿手的领域（比如动漫/音乐）果断拍下，答对瞬间分数翻倍！</li>
            <li><b>② 速度 + 连对火焰：</b>答对得基础 100 分 + 剩余时间速度加成（最高 +50 分）+ 连续答对火焰加成（最高 +75 分）。</li>
            <li><b>③ 终局双倍绝杀：</b>最后一题默认全场 <b>×2 积分</b>（叠加翻倍卡可达 ×4 逆天翻盘）！</li>
          </ul>`
      }
    },

    ucUndercoverCount: '卧底人数',
    ucAuto: '自动推荐',
    ucMrWhite: '加入白板角色',
    ucOff: '关闭',
    ucOn1: '1 名白板',
    categoryLabel: '题库主题',
    catAll: '全部随机',
    catFood: '美食饮品',
    catDaily: '日常好物',
    catPop: '潮流影视',
    catFun: '脑洞社死',
    catWorld: '世界奇观',
    catScience: '离谱科学',

    nmRounds: '题目轮数',
    nmTime: '盲猜限时',
    nmBetting: '押注翻盘阶段',
    nmBetOn: '开启（强烈推荐）',
    nmBetOff: '关闭（纯比猜数字）',

    wbMode: '题型模式',
    wbModeCat: '三语主题分类',
    wbModeCatSub: '中日英混玩首选！跨语言同步暗雷',
    wbModePinyin: '中文双字拼音',
    wbModePinyinSub: '纯中文局神作，如 S J → 手机',
    wbModeKana: '日文五十音假名',
    wbModeKanaSub: '日本朋友/学日语必玩，如 あ开头',
    wbModeLetter: '英文字母 + 分类',
    wbModeLetterSub: '偏英文局经典，如 S + 动物',
    wbTrapMode: '埋雷与游玩方式',
    wbPlayerTrap: '埋雷官 + 口头说词',
    wbPlayerTrapSub: '3人以上线下嘴炮最爽，撞雷手动引爆',
    wbTypingAuto: '手机打字 + 自动判雷',
    wbTypingAutoSub: '跨语言防重 + 自动炸雷，2人也能玩',
    wbTurnTime: '每人限时',
    wbRounds: '总轮数',

    roundN: (n) => `第 ${n} 轮`,
    holdToPeek: '👆 按住卡片偷看你的词',
    releaseToHide: '松手立刻隐藏，小心旁边偷看',
    showBridge: '🌐 显示三语对照',
    hideBridge: '🙈 隐藏多语对照',
    youAreMrWhite: '你是白板！',
    mrWhiteTip: '你没有词！认真听大家描述，装作懂的样子并猜出平民词',
    firstSpeaker: '本轮首发言人',
    dirCW: '建议顺时针依次描述',
    dirCCW: '建议逆时针依次描述',
    redrawBtn: '换一词重发',
    startVoteBtn: '描述完毕，开始投票',
    votingTitle: '投出你怀疑的卧底！',
    votingSub: '匿名投票，不能投自己',
    voteProgress: (a, b) => `已投票 ${a} / ${b}`,
    confirmVote: '确认投给 TA',
    votedWait: '已投票，等待其他人...',
    forceTally: '强制开票结算',
    spectatorNote: '你已被淘汰，吃瓜围观中 🍉',
    tieTitle: '平票啦！本轮无人出局',
    eliminatedTitle: (name) => `${name} 被投票出局！`,
    roleCivilian: '平民',
    roleUndercover: '卧底',
    roleMrWhite: '白板',
    mrWhiteChance: (name) => `⚡ 白板绝地反杀机会！${name} 请猜出平民词：`,
    mrWhiteGuessPlaceholder: '输入你猜的平民词...',
    submitGuess: '提交猜测',
    hostJudgeTitle: '房主判定：TA 猜中平民词了吗？',
    judgeCorrect: '猜中了！白板反杀赢 🎉',
    judgeWrong: '猜错了，正式淘汰 ❌',
    nextRoundBtn: '进入下一轮描述',
    winCivilians: '🎉 平民阵营大获全胜！',
    winUndercover: '🕶️ 卧底成功潜伏到最后，卧底胜利！',
    winMrWhite: '🃏 白板极限翻盘，白板独赢！',
    civilianWordLabel: '平民词',
    undercoverWordLabel: '卧底词',

    roundOf: (a, b) => `第 ${a} / ${b} 题`,
    unitLabel: '单位',
    guessPlaceholder: '输入你的数字猜测...',
    lockGuess: '锁定猜测',
    guessLocked: (v) => `已锁定：${v}，等待其他人...`,
    skipTimerBtn: '⏭️ 提前结束倒计时',
    betTitle: '🪙 押注翻盘时间！',
    betSub: '把筹码押在「最接近且不超过真实答案」的卡片上（命中 +2 分，独赢再 +2 分！）',
    allTooHigh: '全员猜大了',
    allTooHighSub: '答案比所有人都小',
    betLocked: '已押注，等待揭晓...',
    betSummaryLabel: '本轮押注分布',
    exactAnswer: '真实答案',
    badgeClosest: '🎯 最接近 +3',
    badgeBullseye: '💥 精准暴击 +2',
    badgeBetWin: '🪙 押注命中 +2',
    badgeSoloBet: '👑 独赢眼光 +2',
    nextQuestion: '下一题',
    viewFinal: '查看最终颁奖',
    gameOverTitle: '🏆 最终排行榜',
    awardMvp: '🏆 总分冠军',
    awardCalc: '🧮 人形计算器',
    awardBet: '🪙 赌神眼光',

    trapMasterTitle: '😈 你是本轮埋雷官！',
    trapMasterSub: '点选或手写 1~2 个大家最容易脱口而出的高频“炸弹词”，然后锁雷开局！',
    trapWaitTitle: (name) => `😈 埋雷官 ${name} 正在悄悄埋雷...`,
    trapWaitSub: '先偷偷瞄一眼本轮题目，做好准备！',
    customTrapPlaceholder: '或手填自定义炸弹词，回车添加',
    addTrap: '添加',
    selectedTraps: '已选暗雷',
    lockTrapsBtn: '埋好雷，点燃炸弹！💣',
    skipPromptBtn: '🔀 换一个题目',
    yourTurnBomb: '🔥 轮到你了！快说词！',
    turnOfPlayer: (name) => `炸弹在 ${name} 手里！`,
    sayAndPass: '✅ 已说出，传给下家！',
    typeWordPlaceholder: '输入符合条件的词（中/英/日均可）...',
    sendWord: '发送传雷',
    dupWordToast: '这个词（或同义词）刚刚已经说过了，换一个！',
    emptyWordToast: '先输入一个词再发送哦',
    detonateTitle: '👀 紧盯他们！一旦有人说出下面任意暗雷（任何语言），立刻点击引爆：',
    detonateBtn: (w) => `💥 引爆「${w}」`,
    usedWordsLabel: '已用词汇',
    passCounter: (n) => `已安全传递 ${n} 次`,
    boomTimeout: (name) => `💥 时间到！炸弹在 ${name} 手里炸了！`,
    boomTrap: (name, w) => `💥 踩雷啦！${name} 说中了隐藏炸弹词「${w}」！`,
    lockedTrapsProof: '本轮提前锁定的暗雷底牌',
    mastermindBonus: '😈 埋雷官神级预判 +2 分！',
    survivorsBonus: '🛡️ 其余存活玩家 +1 分！',
    nextBombRound: '开始下一轮',
    scanHintCloud: '随时随地扫码秒进（5G/Wi-Fi通用）',
    cloudOnlineBadge: '☁️ 云端模式',
    wlRounds: '总轮数',
    wlCatDaily: '生活日常',
    wlCatDebate: '灵魂辩论',
    wlCatPop: '流行脑洞',
    wlPsychicBadge: '🔮 本轮出题人',
    wlYouArePsychic: '🔮 你是本轮出题人！',
    wlPsychicInstruction: '看准红色 4 分靶心的位置，口头说出（或下面输入）一个贴合这个程度的词：',
    wlCluePlaceholder: '选填：可顺手打字同步给全房，或直接口头说',
    wlClueReadyBtn: '✅ 线索给好了，大家开始猜！',
    wlRerollBtn: '🔀 换一组光谱词',
    wlWaitPsychic: (name) => `🔮 出题人 ${name} 正在构思灵魂线索...`,
    wlWaitPsychicSub: '先看看本轮光谱，竖起耳朵听 TA 给线索！',
    wlDragHint: '👆 在半圆表盘上拖动指针（或用下方滑块微调）',
    wlLockDialBtn: '🎯 锁定刻度',
    wlDialLocked: (v) => `已锁定刻度 ${v}，等待其他人...`,
    wlPsychicWatching: '👀 大家正在疯狂猜你的脑电波...',
    wlForceReveal: '⏭️ 立即掀开挡板揭晓！',
    wlClueLabel: '出题人线索',
    wlBullseye: '🎯 红心正中 +4',
    wlClose: '🔥 非常接近 +3',
    wlNear: '✨ 沾边得分 +2',
    wlMiss: '💨 完美避开 +0',
    wlPsychicPts: (p) => `🔮 出题人默契奖励 +${p}`,
    wlAwardTelepath: '🧠 读心术大师',
    wlAwardPsychic: '🔮 最佳出题人',

    qsCategories: '出题范围（可多选）',
    qsCatAnime: '🎌 动漫',
    qsCatGames: '🎮 游戏',
    qsCatMovies: '🎬 影视',
    qsCatCelebs: '🌟 名人',
    qsCatMusic: '🎵 音乐',
    qsCatGeo: '🌍 地理',
    qsAnswerTime: '每题限时',
    qsDoubleCard: '×2 翻倍卡',
    qsDoubleOn: '每人 1 张',
    qsFinalDouble: '终局双倍绝杀',
    qsFinalOn: '开启（最后一题 ×2）',
    qsNextCategory: '下一题主题分类',
    qsFinalBanner: '🔥 终局绝杀题 · 全场双倍积分！🔥',
    qsUseDoubleBtn: '⚡ 拍出我的「×2 翻倍卡」！',
    qsDoubleActivated: '⚡ ×2 翻倍卡已激活！本题答对分数翻倍！',
    qsDoubleAlreadyUsed: '你的 ×2 翻倍卡已在本局用过啦',
    qsSkipPreview: '⏭️ 立即出题',
    qsAnsweredWait: '已锁定答案，等待揭晓...',
    qsCorrectNote: '🎉 答对啦！',
    qsWrongNote: '😅 差一点点！',
    qsSpeedBonus: (v) => `⚡手速 +${v}`,
    qsStreakBonus: (n) => `🔥${n}连对`,
    qsAwardFast: '⚡ 最强手速王',
    qsAwardStreak: (n) => `🔥 连对王 (${n}连)`
  },

  en: {
    brand: 'Party Box',
    rules: 'Rules',
    lobbyShort: 'Lobby',
    langLabel: '🇺🇸 EN ▾',
    homeTitle: 'Party Box',
    homeSub: 'Pick a social game, scan to join on your own phone—no download, no signup, seamless ZH / EN / JA cross-language play!',
    joinQuickTitle: 'Already have a room? Enter the 4-letter code to join',
    joinPlaceholder: 'Room code e.g. ABCD',
    joinBtn: 'Join',
    createRoom: 'Create Room',
    startGame: 'Start Game',
    backLobby: 'Back to Room Lobby',
    playAgain: 'Play Again',
    switchGame: 'Switch Game',
    leaveRoom: 'Leave Room',
    hostBadge: 'Host',
    youBadge: 'You',
    offline: 'Offline',
    waitingHost: 'Waiting for host...',
    copyLink: 'Copy Link',
    linkCopied: 'Invite link copied!',
    scanHint: 'Scan on the same Wi-Fi to join',
    subnetTip: (prefix) => `💡 Phones must be on the same Wi-Fi subnet (${prefix}.x) as this PC.`,
    ipSelectorHint: 'QR not loading? Switch host LAN IP:',
    playersTitle: 'Players Joined',
    bestFor: 'Best for 4–8P',
    yourProfile: 'Your Name & Avatar',
    namePlaceholder: 'Enter your nickname',
    enterRoomTitle: 'Join Room',
    enterRoomBtn: 'Enter Lobby',
    transferHostTitle: 'Transfer Host to this player',
    transferHostConfirm: (name) => `Make "${name}" the new Host? (You can leave on PC after handing off to your phone.)`,
    hostLobbyConfirm: 'End current game and bring everyone back to the room lobby?',
    minPlayersWarn: (n) => `Need at least ${n} online players to start!`,
    errNotFound: 'Room code not found. Double-check the letters!',
    errInProgress: 'Game already in progress—join next round!',
    errFull: 'Room is full (max 10 players)',
    kickedMsg: 'You were removed from the room by the host',
    reconnecting: 'Connection lost — reconnecting...',
    reconnected: 'Reconnected!',
    crossLangHint: '🌐 Cross-language play active: everyone can switch ZH / EN / JA independently!',
    reactPrompt: 'Send a live reaction',

    games: {
      undercover: {
        name: 'Undercover',
        subTitle: '谁是卧底 · ワードウルフ',
        short: 'Everyone gets a secret word—spot the undercover agents and Mr. White! (ZH/EN/JA synced)',
        tags: ['3–10 Players', '5–10 min', 'Social Deduction'],
        rulesHtml: `
          <p><strong>Goal:</strong> Each player secretly gets a word. Most are <b>Civilians</b> (same word), a few are <b>Undercover</b> (similar word), and optionally 1 is <b>Mr. White</b> (no word!).</p>
          <ul>
            <li><b>Cross-Language Play:</b> ZH, EN, and JA players get semantically matched words in their own language, with an optional translation peek toggle.</li>
            <li><b>Peek Safely:</b> Press and hold your secret card to peek; release to hide immediately.</li>
            <li><b>Describe Aloud:</b> Starting with the highlighted player, give a 1-sentence clue without saying the word itself.</li>
            <li><b>Mr. White Comeback:</b> If voted out, Mr. White gets one shot to guess the Civilian word and steal the win!</li>
          </ul>`
      },
      number_master: {
        name: 'Number Master',
        subTitle: '估数字大师 · ニアピン数字クイズ',
        short: 'Blind-guess wild trivia numbers, then bet on the closest guess without going over!',
        tags: ['2–10 Players', '10–15 min', 'Trivia & Betting'],
        rulesHtml: `
          <p><strong>Inspired by Wits & Wagers:</strong> Even if you have no clue about the number, sharp betting wins the game!</p>
          <ul>
            <li><b>1. Blind Guess:</b> Type your best numeric guess before the timer runs out.</li>
            <li><b>2. Betting Phase:</b> All guesses line up lowest-to-highest. Bet on the guess <b>closest WITHOUT going over</b>—or bet <b>"All Too High"</b>!</li>
            <li><b>3. Scoring & Bonuses:</b>
              <br>• 🎯 Closest Guess: <b>+3 pts</b>
              <br>• 💥 Bullseye (within 5%): extra <b>+2 pts</b>
              <br>• 🪙 Winning Bet: <b>+2 pts</b>
              <br>• 👑 Solo Vision (only player on the winning bet): extra <b>+2 pts</b>!
            </li>
          </ul>`
      },
      word_bomb: {
        name: 'Word Bomb',
        subTitle: '雷区接龙 · ワードボム',
        short: 'Pass the ticking bomb by naming words—run out of time or hit a hidden trap word and BOOM!',
        tags: ['2–10 Players', '5–10 min', 'Fast & Chaotic'],
        rulesHtml: `
          <p><strong>Pass the Bomb × Trapwords:</strong> Beat the clock while dodging secret trap words!</p>
          <ul>
            <li><b>4 Modes:</b> <b>Trilingual Categories</b> (best for mixed groups!), <b>Chinese Pinyin</b>, <b>Japanese Kana</b>, and <b>Letter + Category</b>.</li>
            <li><b>Smart Cross-Language Traps:</b> In Category mode, picking "Milk" automatically links <b>Milk / 牛奶 / 牛乳</b>—spoken detonate buttons show all 3 languages and typing mode catches hits in ANY language!</li>
            <li><b>Scoring:</b> Survivors earn <b>+1 pt</b>; Trap Master earns <b>+2 pts</b> for baiting someone into a trap!</li>
          </ul>`
      },
      wavelength: {
        name: 'Wavelength',
        subTitle: '脑电波 · テレパシー',
        short: 'Give one clever clue and see if everyone drags their dial onto your hidden bullseye!',
        tags: ['2–10 Players', '10–15 min', 'Mind-Reading'],
        rulesHtml: `
          <p><strong>Telepathic Party Classic:</strong> Each round shows two opposite concepts (e.g. "Cold — Hot"). Only the rotating <b>Psychic</b> sees where the hidden bullseye sits!</p>
          <ul>
            <li><b>1. Give a Clue:</b> The Psychic says (or types) one clue that lands right on that spot of the spectrum.</li>
            <li><b>2. Drag the Dial:</b> Everyone else drags the needle to guess the target (Bullseye <b>+4</b> / Close <b>+3</b> / Near <b>+2</b>).</li>
            <li><b>3. Psychic Bonus:</b> If your clue clicks with the table, you earn up to <b>+3 pts</b> too!</li>
          </ul>`
      },
      quiz_show: {
        name: 'Quiz Show',
        subTitle: '智力积分赛 · クイズ王決定戦',
        short: 'Anime, Games, Movies, Celebs, Music & Geography — with ×2 Boost Cards, streaks & Final Double!',
        tags: ['2–10 Players', '8–12 min', 'Trivia Race'],
        rulesHtml: `
          <p><strong>High-Energy Trivia Showdown:</strong> Four choices, fast buzzers, and clutch strategy!</p>
          <ul>
            <li><b>1. Category Preview & ×2 Card:</b> See the topic before the question drops! Each player has <b>1 "×2 Boost Card"</b> per game — fire it on your strongest category!</li>
            <li><b>2. Speed & Streaks:</b> 100 base pts + up to +50 speed bonus + up to +75 streak flame bonus!</li>
            <li><b>3. Final Round Double:</b> The last question is worth <b>DOUBLE points</b> (stacks up to ×4 with your boost card)!</li>
          </ul>`
      }
    },

    ucUndercoverCount: 'Undercover Count',
    ucAuto: 'Auto',
    ucMrWhite: 'Include Mr. White',
    ucOff: 'Off',
    ucOn1: '1 Mr. White',
    categoryLabel: 'Topic Pack',
    catAll: 'All Random',
    catFood: 'Food & Drink',
    catDaily: 'Daily Life',
    catPop: 'Pop & Media',
    catFun: 'Funny & Social',
    catWorld: 'World Wonders',
    catScience: 'Wild Science',

    nmRounds: 'Rounds',
    nmTime: 'Guess Timer',
    nmBetting: 'Betting Phase',
    nmBetOn: 'On (Recommended)',
    nmBetOff: 'Off (Pure Guessing)',

    wbMode: 'Prompt Mode',
    wbModeCat: 'Trilingual Categories',
    wbModeCatSub: 'Best for ZH/EN/JA tables! Synced traps',
    wbModePinyin: 'Chinese Pinyin',
    wbModePinyinSub: '2-char initials like S J (ZH)',
    wbModeKana: 'Japanese Kana',
    wbModeKanaSub: 'Hiragana starter prompts (JA)',
    wbModeLetter: 'Letter + Category',
    wbModeLetterSub: 'Classic EN style like S + Animals',
    wbTrapMode: 'Trap & Play Style',
    wbPlayerTrap: 'Trap Master + Spoken',
    wbPlayerTrapSub: '3+ players: speak aloud, manual detonate',
    wbTypingAuto: 'Phone Typing + Auto-Trap',
    wbTypingAutoSub: 'Cross-language duplicate & trap check (2P+)',
    wbTurnTime: 'Turn Timer',
    wbRounds: 'Total Rounds',

    roundN: (n) => `Round ${n}`,
    holdToPeek: '👆 Hold Card to Peek Your Word',
    releaseToHide: 'Release to hide immediately',
    showBridge: '🌐 Show ZH/EN/JA Hint',
    hideBridge: '🙈 Hide Translations',
    youAreMrWhite: 'You are Mr. White!',
    mrWhiteTip: 'You have NO word! Listen closely, blend in, and figure out the Civilian word.',
    firstSpeaker: 'First Speaker',
    dirCW: 'Go clockwise around the table',
    dirCCW: 'Go counter-clockwise around the table',
    redrawBtn: 'New Word Pair',
    startVoteBtn: 'Start Voting',
    votingTitle: 'Vote Out the Suspect!',
    votingSub: 'Anonymous vote (cannot vote for yourself)',
    voteProgress: (a, b) => `Voted ${a} / ${b}`,
    confirmVote: 'Confirm Vote',
    votedWait: 'Vote locked! Waiting for others...',
    forceTally: 'Tally Votes Now',
    spectatorNote: 'You were eliminated — spectating 🍉',
    tieTitle: 'It’s a Tie! Nobody is eliminated',
    eliminatedTitle: (name) => `${name} was voted out!`,
    roleCivilian: 'Civilian',
    roleUndercover: 'Undercover',
    roleMrWhite: 'Mr. White',
    mrWhiteChance: (name) => `⚡ Last Chance! ${name}, guess the Civilian word:`,
    mrWhiteGuessPlaceholder: 'Type the Civilian word...',
    submitGuess: 'Submit Guess',
    hostJudgeTitle: 'Host Ruling: Did they guess the Civilian word?',
    judgeCorrect: 'Correct! Mr. White Wins 🎉',
    judgeWrong: 'Wrong — Eliminated ❌',
    nextRoundBtn: 'Next Discussion Round',
    winCivilians: '🎉 Civilians Win!',
    winUndercover: '🕶️ Undercover Agents Win!',
    winMrWhite: '🃏 Mr. White Steals the Win!',
    civilianWordLabel: 'Civilian Word',
    undercoverWordLabel: 'Undercover Word',

    roundOf: (a, b) => `Question ${a} / ${b}`,
    unitLabel: 'Unit',
    guessPlaceholder: 'Enter your number...',
    lockGuess: 'Lock In Guess',
    guessLocked: (v) => `Locked: ${v} — waiting for others...`,
    skipTimerBtn: '⏭️ End Timer Early',
    betTitle: '🪙 Place Your Bet!',
    betSub: 'Pick the guess closest WITHOUT going over (+2 pts, +2 Solo Vision bonus!)',
    allTooHigh: 'All Too High',
    allTooHighSub: 'Answer is smaller than all guesses',
    betLocked: 'Bet locked! Revealing soon...',
    betSummaryLabel: 'Round Bets',
    exactAnswer: 'Exact Answer',
    badgeClosest: '🎯 Closest +3',
    badgeBullseye: '💥 Bullseye +2',
    badgeBetWin: '🪙 Bet Hit +2',
    badgeSoloBet: '👑 Solo Bet +2',
    nextQuestion: 'Next Question',
    viewFinal: 'Final Podium',
    gameOverTitle: '🏆 Final Leaderboard',
    awardMvp: '🏆 Overall Champion',
    awardCalc: '🧮 Human Calculator',
    awardBet: '🪙 Master Bettor',

    trapMasterTitle: '😈 You are the Trap Master!',
    trapMasterSub: 'Pick or type 1–2 obvious words players will blurt out, then start the bomb!',
    trapWaitTitle: (name) => `😈 Trap Master ${name} is planting traps...`,
    trapWaitSub: 'Check the prompt below and get ready!',
    customTrapPlaceholder: 'Or type a custom trap word...',
    addTrap: 'Add',
    selectedTraps: 'Locked Traps',
    lockTrapsBtn: 'Plant Traps & Start Bomb! 💣',
    skipPromptBtn: '🔀 Reroll Prompt',
    yourTurnBomb: '🔥 YOUR TURN! GO!',
    turnOfPlayer: (name) => `${name} has the bomb!`,
    sayAndPass: '✅ SAID IT — PASS BOMB!',
    typeWordPlaceholder: 'Type a matching word (ZH/EN/JA)...',
    sendWord: 'Send & Pass',
    dupWordToast: 'Already used (or same word in another language)!',
    emptyWordToast: 'Type a word first!',
    detonateTitle: '👀 Listen closely! Tap a trap word the second anyone says it (any language):',
    detonateBtn: (w) => `💥 DETONATE "${w}"`,
    usedWordsLabel: 'Used Words',
    passCounter: (n) => `${n} safe passes`,
    boomTimeout: (name) => `💥 TIME’S UP! The bomb blew up on ${name}!`,
    boomTrap: (name, w) => `💥 TRAP TRIGGERED! ${name} said the secret trap "${w}"!`,
    lockedTrapsProof: 'Pre-locked Trap Words',
    mastermindBonus: '😈 Trap Master Bait Bonus +2 pts!',
    survivorsBonus: '🛡️ Surviving Players +1 pt!',
    nextBombRound: 'Next Round',
    scanHintCloud: 'Scan from anywhere (5G or Wi-Fi!)',
    cloudOnlineBadge: '☁️ Cloud Live',
    wlRounds: 'Total Rounds',
    wlCatDaily: 'Everyday Life',
    wlCatDebate: 'Hot Debates',
    wlCatPop: 'Pop & Wild',
    wlPsychicBadge: '🔮 Psychic',
    wlYouArePsychic: '🔮 You are the Psychic!',
    wlPsychicInstruction: 'Check the red 4-pt bullseye below, then say (or type) a clue that hits that exact spot:',
    wlCluePlaceholder: 'Optional: type clue to share on screens, or just say it aloud',
    wlClueReadyBtn: '✅ Clue Given — Start Guessing!',
    wlRerollBtn: '🔀 Reroll Spectrum',
    wlWaitPsychic: (name) => `🔮 Psychic ${name} is thinking of a clue...`,
    wlWaitPsychicSub: 'Check the spectrum below and listen closely!',
    wlDragHint: '👆 Drag the needle on the dial (or fine-tune with the slider)',
    wlLockDialBtn: '🎯 Lock In Dial',
    wlDialLocked: (v) => `Locked at ${v} — waiting for others...`,
    wlPsychicWatching: '👀 Everyone is tuning into your wavelength...',
    wlForceReveal: '⏭️ Open Shutter & Reveal!',
    wlClueLabel: 'Psychic’s Clue',
    wlBullseye: '🎯 BULLSEYE +4',
    wlClose: '🔥 CLOSE +3',
    wlNear: '✨ NEAR +2',
    wlMiss: '💨 MISS +0',
    wlPsychicPts: (p) => `🔮 Psychic Bonus +${p}`,
    wlAwardTelepath: '🧠 Mind Reader',
    wlAwardPsychic: '🔮 Best Psychic',

    qsCategories: 'Topic Mix (Multi-select)',
    qsCatAnime: '🎌 Anime',
    qsCatGames: '🎮 Games',
    qsCatMovies: '🎬 Movies/TV',
    qsCatCelebs: '🌟 Celebs',
    qsCatMusic: '🎵 Music',
    qsCatGeo: '🌍 Geography',
    qsAnswerTime: 'Time per Q',
    qsDoubleCard: '×2 Boost Card',
    qsDoubleOn: '1 per player',
    qsFinalDouble: 'Final Round Double',
    qsFinalOn: 'On (Last Q ×2)',
    qsNextCategory: 'Up Next — Category',
    qsFinalBanner: '🔥 FINAL ROUND · DOUBLE POINTS! 🔥',
    qsUseDoubleBtn: '⚡ PLAY MY ×2 BOOST CARD!',
    qsDoubleActivated: '⚡ ×2 BOOST ACTIVE! Double points if right!',
    qsDoubleAlreadyUsed: 'You already used your ×2 card this game',
    qsSkipPreview: '⏭️ Show Question Now',
    qsAnsweredWait: 'Answer locked! Revealing soon...',
    qsCorrectNote: '🎉 Spot On!',
    qsWrongNote: '😅 So Close!',
    qsSpeedBonus: (v) => `⚡Speed +${v}`,
    qsStreakBonus: (n) => `🔥${n} Streak`,
    qsAwardFast: '⚡ Fastest Fingers',
    qsAwardStreak: (n) => `🔥 Streak Master (${n}×)`
  },

  ja: {
    brand: 'パーティ箱',
    rules: 'ルール',
    lobbyShort: 'ロビー',
    langLabel: '🇯🇵 日本語 ▾',
    homeTitle: 'パーティ箱 · Party Box',
    homeSub: 'QRコードを読むだけでスマホから即参加！アプリ不要・登録不要、日本語・中国語・英語を各自で自由に切替えて一緒に遊べます。',
    joinQuickTitle: 'すでに部屋がある場合は4文字のルームコードを入力',
    joinPlaceholder: 'ルームコード 例: ABCD',
    joinBtn: '参加',
    createRoom: 'ルームを作成',
    startGame: 'ゲーム開始',
    backLobby: 'ロビーに戻る',
    playAgain: 'もう一回遊ぶ',
    switchGame: '別のゲームに変更',
    leaveRoom: 'ルーム退出',
    hostBadge: 'ホスト',
    youBadge: 'あなた',
    offline: 'オフライン',
    waitingHost: 'ホストの操作を待っています...',
    copyLink: 'リンクをコピー',
    linkCopied: '招待リンクをコピーしました！',
    scanHint: '同じWi-FiでQRをスキャン',
    subnetTip: (prefix) => `💡 スマホはPCと同じWi-Fi（IPが ${prefix}.x で始まるネットワーク）に接続してください。`,
    ipSelectorHint: '繋がらない場合はPCのLAN IPを切替：',
    playersTitle: '参加プレイヤー',
    bestFor: 'おすすめ 4〜8人',
    yourProfile: 'ニックネームとアイコン',
    namePlaceholder: '名前を入力してね',
    enterRoomTitle: 'ルームに参加',
    enterRoomBtn: 'ロビーに入る',
    transferHostTitle: 'ホスト権限を譲る',
    transferHostConfirm: (name) => `「${name}」にホスト権限を移しますか？（スマホに譲ればPC側は退出できます）`,
    hostLobbyConfirm: '今のゲームを終了して全員でロビーに戻りますか？',
    minPlayersWarn: (n) => `開始するにはオンラインのプレイヤーが最低 ${n} 人必要です！`,
    errNotFound: 'ルームが見つかりません。コードを確認してください',
    errInProgress: '現在ゲーム進行中です。次のラウンドから参加してね',
    errFull: '満員です（最大10人）',
    kickedMsg: 'ホストによってルームから退出させられました',
    reconnecting: '接続が切れました。自動再接続中...',
    reconnected: '再接続しました！',
    crossLangHint: '🌐 多言語クロスプレイ対応：各自のスマホで 日本語 / 中文 / EN を自由に切替できます！',
    reactPrompt: 'スタンプで盛り上げよう',

    games: {
      undercover: {
        name: 'ワードウルフ',
        subTitle: '谁是卧底 · Undercover',
        short: '配られた秘密のお題を話し合い、少数派のウルフ（＆お題なし白紙）を探し出せ！',
        tags: ['3〜10人', '5〜10分', '会話・推理'],
        rulesHtml: `
          <p><strong>ルール：</strong>全員に秘密のワードが配られます。多数派は<b>市民</b>（同じワード）、少数派は<b>ウルフ</b>（そっくりな別ワード）、さらに設定でワード無しの<b>ミスター・ホワイト（白紙）</b>も混ぜられます。</p>
          <ul>
            <li><b>多言語で一緒に遊べる：</b>日本語・中国語・英語でまったく同じ意味のペアが配られます！カード内の翻訳ヒント切替もOK。</li>
            <li><b>覗き見防止：</b>カードを長押ししている間だけワードが表示されます。指を離すとすぐ隠れます！</li>
            <li><b>トーク＆投票：</b>最初の発言者から順番にワードを言わずに特徴を説明し、最後に怪しい人に投票！</li>
            <li><b>白紙の一発逆転：</b>ミスター・ホワイトが追放されたらラストチャンス！市民ワードを当てれば単独勝利！</li>
          </ul>`
      },
      number_master: {
        name: 'ニアピン数字クイズ',
        subTitle: '估数字大师 · Number Master',
        short: '絶妙な雑学の数字を直感で予想し、チップを賭けて大逆転を狙うパーティクイズ！',
        tags: ['2〜10人', '10〜15分', '予想＆ベット'],
        rulesHtml: `
          <p><strong>名作ボドゲ『Wits & Wagers』風ルール：</strong>数字にまったく見当がつかなくても、鋭いベットで優勝できます！</p>
          <ul>
            <li><b>① 数字を予想：</b>制限時間内に直感で数字を入力してロック（単位は3言語で完全統一）。</li>
            <li><b>② ベットタイム：</b>全員の予想が小さい順に並びます。<b>「正解を超えずに一番近い予想」</b>に賭けよう！全員大きすぎると読んだら左端の<b>「全員オーバー」</b>へ！</li>
            <li><b>③ 得点＆ボーナス：</b>
              <br>• 🎯 一番近い予想：<b>+3点</b>
              <br>• 💥 ピタリ賞（誤差5%以内）：追加 <b>+2点</b>
              <br>• 🪙 ベット的中：<b>+2点</b>
              <br>• 👑 単独的中（自分だけ当てた！）：追加 <b>+2点</b>！
            </li>
          </ul>`
      },
      word_bomb: {
        name: 'ワードボム',
        subTitle: '雷区接龙 · Word Bomb',
        short: 'お題に合う言葉を言って爆弾をパス！時間切れか、隠された「地雷ワード」を踏むと大爆発！',
        tags: ['2〜10人', '5〜10分', 'スピード反応'],
        rulesHtml: `
          <p><strong>時限爆弾 × 地雷ワード：</strong>カウントダウンの焦りの中で、うっかり定番の「地雷ワード」を口走らないように要注意！</p>
          <ul>
            <li><b>4つの出題モード：</b><b>3言語テーマ</b>（多国籍卓イチオシ！）、<b>ひらがな頭文字</b>、<b>中国語ピンイン</b>、<b>英字＋テーマ</b>。</li>
            <li><b>多言語シンクロ地雷：</b>「3言語テーマ」で地雷マスターが「牛乳」を選ぶと、自動で <b>牛乳 / 牛奶 / Milk</b> が連動！口頭モードでは起爆ボタンに3言語が表示され、入力モードでは何語で打っても即爆発します！</li>
            <li><b>得点：</b>生き残った全員 <b>+1点</b>。地雷を踏ませた地雷マスターは <b>+2点</b> 獲得！</li>
          </ul>`
      },
      wavelength: {
        name: 'テレパシー',
        subTitle: '脑电波 · Wavelength',
        short: '2つの極端なテーマの間にある「秘密のメモリ」をヒント1つで当て合う以心伝心ゲーム！',
        tags: ['2〜10人', '10〜15分', '価値観・連想'],
        rulesHtml: `
          <p><strong>大爆笑の価値観シンクロゲーム：</strong>「マイナー — 超メジャー」のような両極端なお題が出ます。秘密のターゲット位置が見えるのは<b>出題者</b>だけ！</p>
          <ul>
            <li><b>① ヒントを出す：</b>出題者は赤い中心にドンピシャだと思う言葉を口頭（または入力）で1つ発表します。</li>
            <li><b>② 針を動かす：</b>他の全員は半円ダイヤルの針を動かして予想をロック！（ど真ん中 <b>+4点</b> / 近い <b>+3点</b> / 惜しい <b>+2点</b>）</li>
            <li><b>③ 出題者ボーナス：</b>誰かが当ててくれれば出題者も最大 <b>+3点</b> ゲット！</li>
          </ul>`
      },
      quiz_show: {
        name: 'クイズ王決定戦',
        subTitle: '智力积分赛 · Quiz Show',
        short: 'アニメ・ゲーム・映画・著名人・音楽・地理の6ジャンル！×2カード＆連勝ボーナス＆最終問題倍点！',
        tags: ['2〜10人', '8〜12分', '早押しクイズ'],
        rulesHtml: `
          <p><strong>白熱の4択個人ポイントレース：</strong>知識＋早押し＋駆け引きで頂点を目指せ！</p>
          <ul>
            <li><b>① ジャンル予告＆×2カード：</b>問題の前にジャンルが発表されます！1試合に1回だけ使える<b>「×2ブーストカード」</b>を得意分野で切ろう！</li>
            <li><b>② 早押し＆連続正解ボーナス：</b>基本100点＋スピード最大+50点＋連勝炎ボーナス最大+75点！</li>
            <li><b>③ 最終問題ポイント2倍：</b>ラスト問題は全員<b>獲得ポイント2倍</b>（×2カード併用で最大4倍の大逆転）！</li>
          </ul>`
      }
    },

    ucUndercoverCount: 'ウルフ（少数派）人数',
    ucAuto: 'おまかせ',
    ucMrWhite: '白紙（お題なし）を追加',
    ucOff: 'なし',
    ucOn1: '1人追加',
    categoryLabel: 'お題パック',
    catAll: 'すべてランダム',
    catFood: 'グルメ・飲み物',
    catDaily: '日常・生活',
    catPop: 'エンタメ・流行',
    catFun: 'あるある・心理',
    catWorld: '世界の雑学',
    catScience: 'びっくり科学',

    nmRounds: '問題数',
    nmTime: '予想タイム',
    nmBetting: 'ベット逆転フェーズ',
    nmBetOn: 'あり（超おすすめ）',
    nmBetOff: 'なし（純粋に予想のみ）',

    wbMode: '出題モード',
    wbModeCat: '3言語テーマ',
    wbModeCatSub: '日中英ミックスに最適！多言語地雷連動',
    wbModeKana: 'ひらがな頭文字',
    wbModeKanaSub: '「あ」から始まる食べ物など日本語向け',
    wbModePinyin: '中国語ピンイン',
    wbModePinyinSub: 'S J → 手机 など中国語2文字頭文字',
    wbModeLetter: '英字 ＋ テーマ',
    wbModeLetterSub: 'S + 動物 など英語向けクラシック',
    wbTrapMode: '地雷の仕掛け方・遊び方',
    wbPlayerTrap: '地雷マスター ＋ 口頭で回答',
    wbPlayerTrapSub: '3人以上なら口頭が一番盛り上がる！手動起爆',
    wbTypingAuto: 'スマホ入力 ＋ 自動地雷判定',
    wbTypingAutoSub: '多言語重複ブロック＆自動爆発（2人〜OK）',
    wbTurnTime: '1人の制限時間',
    wbRounds: 'ラウンド数',

    roundN: (n) => `ラウンド ${n}`,
    holdToPeek: '👆 長押ししてワードを確認',
    releaseToHide: '指を離すとすぐ隠れます（覗き見注意）',
    showBridge: '🌐 3言語の対訳を見る',
    hideBridge: '🙈 対訳を隠す',
    youAreMrWhite: 'あなたは白紙（ミスター・ホワイト）！',
    mrWhiteTip: 'ワードがありません！みんなの話から市民ワードを推理してバレずに紛れよう',
    firstSpeaker: '最初の発言者',
    dirCW: '時計回りに話すのがおすすめ',
    dirCCW: '反時計回りに話すのがおすすめ',
    redrawBtn: 'お題を引き直す',
    startVoteBtn: '話し合い終了・投票へ',
    votingTitle: 'ウルフだと思う人に投票！',
    votingSub: '匿名投票（自分には投票できません）',
    voteProgress: (a, b) => `投票済み ${a} / ${b}`,
    confirmVote: 'この人に投票する',
    votedWait: '投票完了！みんなを待っています...',
    forceTally: '今すぐ開票する',
    spectatorNote: '追放されました — 観戦モード中 🍉',
    tieTitle: '同票！今回は誰も追放されません',
    eliminatedTitle: (name) => `${name} が追放されました！`,
    roleCivilian: '市民',
    roleUndercover: 'ウルフ',
    roleMrWhite: '白紙',
    mrWhiteChance: (name) => `⚡ 逆転チャンス！${name}、市民ワードを当てろ：`,
    mrWhiteGuessPlaceholder: '市民ワードを入力...',
    submitGuess: '予想を送信',
    hostJudgeTitle: 'ホスト判定：市民ワードは当たっていた？',
    judgeCorrect: '大正解！白紙の逆転勝ち 🎉',
    judgeWrong: 'ハズレ！追放確定 ❌',
    nextRoundBtn: '次のトークラウンドへ',
    winCivilians: '🎉 市民チームの勝利！',
    winUndercover: '🕶️ ウルフが見事逃げ切り！ウルフ勝利！',
    winMrWhite: '🃏 ミスター・ホワイトの大逆転勝利！',
    civilianWordLabel: '市民ワード',
    undercoverWordLabel: 'ウルフワード',

    roundOf: (a, b) => `第 ${a} / ${b} 問`,
    unitLabel: '単位',
    guessPlaceholder: '予想する数字を入力...',
    lockGuess: '予想を確定',
    guessLocked: (v) => `確定済み：${v}（みんなを待っています...）`,
    skipTimerBtn: '⏭️ タイマーを今すぐ終了',
    betTitle: '🪙 ベットタイム！',
    betSub: '「正解を超えずに一番近い予想」に賭けよう（的中 +2点、単独的中なら更に +2点！）',
    allTooHigh: '全員オーバー',
    allTooHighSub: '正解は全員の予想より小さい',
    betLocked: 'ベット完了！結果発表まであと少し...',
    betSummaryLabel: 'みんなのベット状況',
    exactAnswer: '正解',
    badgeClosest: '🎯 ニアピン +3',
    badgeBullseye: '💥 ピタリ賞 +2',
    badgeBetWin: '🪙 ベット的中 +2',
    badgeSoloBet: '👑 単独的中 +2',
    nextQuestion: '次の問題へ',
    viewFinal: '最終結果を見る',
    gameOverTitle: '🏆 最終ランキング',
    awardMvp: '🏆 総合チャンピオン',
    awardCalc: '🧮 人間計算機賞',
    awardBet: '🪙 ギャンブラー賞',

    trapMasterTitle: '😈 あなたは今回の地雷マスター！',
    trapMasterSub: 'みんながうっかり言いそうな定番ワードを1〜2個選んで爆弾をスタート！',
    trapWaitTitle: (name) => `😈 地雷マスター ${name} が地雷を仕込み中...`,
    trapWaitSub: '今回のお題を先にチェックして準備しよう！',
    customTrapPlaceholder: 'オリジナル地雷ワードを入力して追加...',
    addTrap: '追加',
    selectedTraps: '仕込む地雷',
    lockTrapsBtn: '地雷セット完了・爆弾スタート！💣',
    skipPromptBtn: '🔀 お題を変更する',
    yourTurnBomb: '🔥 あなたの番！早く答えて！',
    turnOfPlayer: (name) => `${name} が爆弾を持っています！`,
    sayAndPass: '✅ 答えた！次の人へパス！',
    typeWordPlaceholder: 'お題に合う言葉を入力（日/中/英OK）...',
    sendWord: '送信してパス',
    dupWordToast: 'その言葉（または同じ意味）はもう出たよ！別のにしよう！',
    emptyWordToast: '先に言葉を入力してね',
    detonateTitle: '👀 よく聞いて！下の地雷（どの言語でも）を誰かが言ったら即起爆：',
    detonateBtn: (w) => `💥「${w}」を起爆！`,
    usedWordsLabel: '使用済みワード',
    passCounter: (n) => `${n} 回パス成功`,
    boomTimeout: (name) => `💥 タイムアップ！${name} の手元でドカーン！`,
    boomTrap: (name, w) => `💥 地雷踏んだ！${name} が隠し地雷「${w}」を言った！`,
    lockedTrapsProof: '事前にロックされていた地雷ワード',
    mastermindBonus: '😈 地雷マスター見事な罠 +2点！',
    survivorsBonus: '🛡️ 生き残ったプレイヤー +1点！',
    nextBombRound: '次のラウンドへ',
    scanHintCloud: 'どこからでもQRスキャンで参加OK',
    cloudOnlineBadge: '☁️ クラウド稼働中',
    wlRounds: 'ラウンド数',
    wlCatDaily: '日常・定番',
    wlCatDebate: '白熱ディベート',
    wlCatPop: 'エンタメ・ネタ',
    wlPsychicBadge: '🔮 出題者',
    wlYouArePsychic: '🔮 あなたが出題者です！',
    wlPsychicInstruction: '赤い4点ターゲットの位置を見て、ドンピシャだと思うヒントを口頭（または入力）で伝えよう：',
    wlCluePlaceholder: '任意：画面にヒントを表示したい場合に入力（口頭だけでもOK）',
    wlClueReadyBtn: '✅ ヒント発表完了・みんな予想して！',
    wlRerollBtn: '🔀 お題を引き直す',
    wlWaitPsychic: (name) => `🔮 出題者 ${name} がヒントを考案中...`,
    wlWaitPsychicSub: '今回の両極お題をチェックしてヒントを待とう！',
    wlDragHint: '👆 半円ダイヤルをドラッグ（下のスライダーで微調整OK）',
    wlLockDialBtn: '🎯 この位置で決定！',
    wlDialLocked: (v) => `位置 ${v} でロック済み（みんなを待っています...）`,
    wlPsychicWatching: '👀 みんながあなたのテレパシーを受信中...',
    wlForceReveal: '⏭️ シャッターを開けて答え合わせ！',
    wlClueLabel: '出題者のヒント',
    wlBullseye: '🎯 ど真ん中 +4',
    wlClose: '🔥 激アツ +3',
    wlNear: '✨ 惜しい +2',
    wlMiss: '💨 ハズレ +0',
    wlPsychicPts: (p) => `🔮 出題者シンクロ報酬 +${p}`,
    wlAwardTelepath: '🧠 テレパシー王',
    wlAwardPsychic: '🔮 ベスト出題者',

    qsCategories: '出題ジャンル（複数選択OK）',
    qsCatAnime: '🎌 アニメ',
    qsCatGames: '🎮 ゲーム',
    qsCatMovies: '🎬 映画・ドラマ',
    qsCatCelebs: '🌟 著名人',
    qsCatMusic: '🎵 音楽',
    qsCatGeo: '🌍 地理',
    qsAnswerTime: '1問の制限時間',
    qsDoubleCard: '×2 ブーストカード',
    qsDoubleOn: '1人1枚',
    qsFinalDouble: '最終問題ポイント2倍',
    qsFinalOn: 'あり（ラスト ×2）',
    qsNextCategory: '次の出題ジャンル',
    qsFinalBanner: '🔥 最終問題・全員ポイント2倍！ 🔥',
    qsUseDoubleBtn: '⚡「×2 ブーストカード」を使う！',
    qsDoubleActivated: '⚡ ×2発動中！正解すればポイント2倍！',
    qsDoubleAlreadyUsed: '×2カードはすでに使用済みです',
    qsSkipPreview: '⏭️ 今すぐ問題を表示',
    qsAnsweredWait: '回答ロック完了！発表まであと少し...',
    qsCorrectNote: '🎉 正解！！',
    qsWrongNote: '😅 惜しい！',
    qsSpeedBonus: (v) => `⚡早押し +${v}`,
    qsStreakBonus: (n) => `🔥${n}連勝`,
    qsAwardFast: '⚡ 最速早押し王',
    qsAwardStreak: (n) => `🔥 連勝マスター (${n}連続)`
  }
};
