import { DISPATCHES } from './dispatches.js';
import { INVITATION_REGIONS } from './campaign.js';
import { LEADERS, award, returnsGold } from './leaders.js';
import { TRIBUTES, VOYAGES } from './court.js';
import { GOODS, PORTS, homewardRoute } from './game.js';

export const trialEvents = [
  ['风平浪静', '从刘家港启航。本轮按常规行动。'],
  ['顺风天赐', '顺风少耗 1 补给。进出刘家港仍至少耗 1。'],
  ['季风突变', '每船本轮首航多耗 1 补给，可弃 1 件货抵消。'],
  ['海峡开市', '出售多得 1 金。占城、苏门答腊改为多得 2 金。'],
  ['丰收之年', '购买补给多得 1 份。上限仍为 8。'],
  ['西洋来信', '缔约多得 1 声望。亚丁、忽鲁谟斯改为多得 2。'],
  ['勘绘海道', '探索多得 1 声望。锡兰、古里改为多得 2。'],
  ['归航风浪', '每船本轮首航多耗 1 补给，可弃 1 件货抵消。']
];

// Each physical letter has just two independent amounts, in prestige and gold.
const premiums = {
  fair:[2,3], pilots:[3,2], convoy:[4,1], silk:[3,2], exchange:[2,3], depot:[4,1],
  anchorage:[4,1], spices:[3,2], bazaar:[3,3], councils:[4,2],
  porcelain:[4,3], credit:[5,2], atlas:[4,3], passage:[5,2], escort:[6,2], coast:[5,3]
};
export const trialLetters = Object.entries(DISPATCHES).map(([id, {port, title}]) => {
  const [fame, gold] = premiums[id];
  return {id, port, title, fame, gold, good:GOODS[PORTS[port].gift]};
});

export const trialGoals = [
  {round:2, name:'开通海路', art:'explore', unit:'枚凭证', counts:[2,3,4,5],
    detail:'数全队已拿到的港口凭证。同港各船分别算，「双得」只算一枚。', reward:'每船 +2 补给，上限 8'},
  {round:5, name:'通使西洋', art:'diplomacy', unit:'个缔约港', counts:[5,6,6,7],
    detail:'至少一港在古里或更西。同港有多枚船印也只算一港。', reward:'每船 +2 金'},
  {round:8, name:'满载归朝', art:'sell', unit:'张商票', counts:[2,3,5,6],
    detail:'至少一张来自古里或更西。同港各船的票都算，「双得」也算。', reward:'随后检查共同胜负'}
];
export const trialVictory = '至少 2 枚御印，且过半船队已复命并停在刘家港。';
export const trialTributes = TRIBUTES.map(id => GOODS[id]).join('、');
export const trialReport = `第 6–8 轮在刘家港交 1 件方物（${trialTributes}），得 4 声望。横放角色卡。每船限一次。`;
const seats = [2,3,4,5];
const countsRow = (label, counts) => `<tr><th>${label}</th>${counts.map(n=>`<td>${n}</td>`).join('')}</tr>`;
export const trialGoalTable = `<table><thead>${countsRow('人数', seats)}</thead><tbody>
  ${trialGoals.map(g=>countsRow(g.round+' 轮 · '+g.unit.slice(1), g.counts)).join('')}
  ${countsRow('回刘家港且已复命', seats.map(n=>Math.floor(n/2)+1))}
</tbody></table>`;

function court(card, product) {
  const emperor = card('edict', '终局 · 两项都要达成', product('emperor'), '明成祖朱棣',
    `<p><strong>${trialVictory}</strong></p><p>第 6–8 轮，在刘家港花 1 点交 1 件方物，得 4 声望。横放角色卡，每船限一次。</p>`);
  const orders = trialGoals.map(g=>card('edict', `第 ${g.round} 轮末 · 2 / 3 / 4 / 5 人`, product(g.art), g.name,
    `<p><strong>至少 ${g.counts.join(' / ')} ${g.unit}</strong></p><p>${g.detail}</p><p><strong>御印 ×1</strong>　${g.reward}</p>`));
  return `<div class="card-grid">${emperor}${orders.join('')}</div>
  <div class="trial-court">
    <section><h3>按人数读一列</h3>${trialGoalTable}
      <p>第 5、8 轮各须含古里或更西。<br>范围为古里、忽鲁谟斯、亚丁、木骨都束。</p></section>
    <section><h3>批诏时只查当期</h3>
      <p>把三诏依次叠放，「开通海路」朝上。进度从开局累计。轮末推印后，达标就把 1 枚御印放到皇帝卡上，领取牌面奖励。未达标无赏。移走本诏，照常继续。</p>
      <h3>终局只数御印和船</h3>
      <p>例如四人已拿两印，还要有三艘船停在刘家港且各自横放了角色卡。已复命又出海的船，回港后才算。达标后，所有返航者都可争胜。</p>
      <p><strong>复命方物</strong>　${trialTributes}，交任一件。</p></section>
  </div>`;
}

export const trialSetup = `
  <article><h3>开局翻三封国书</h3>
    <p>拼好海图，随机选首席。每人抽角色，按卡领取资源，再领丝绸 ×2、船棋、同色标记和速查卡。船棋放刘家港，角色卡竖放，凭证先放一旁。船匠另领第 8 页修船卡。</p>
    <p>海峡、印度洋、西部各翻一封国书，放对应港，整局留在原处。合洗第 10、15 页密函，每人抽二选一，另一封暗弃。</p></article>
  <article><h3>每轮翻一张事件</h3>
    <p>事件背面朝上放在海图八格。「风平浪静」放 1，「归航风浪」放 8，其余混洗放 2–7。按序翻开，只有刚翻的牌生效。前四轮向西顺风，后四轮向东顺风。</p>
    <p>每轮从同一首席起顺时针各行动一次。每人 3 点，用完或提前结束就换人。末席把新船印上推一格，第 2、5、8 轮末批诏。</p></article>`;

export const trialDispatch = [
  '02', '国书', 'diplomacy', '看上排有没有船印，再看自己有没有商票',
  '红栏看上排。按海图献礼或免礼。上排无印，缔约照常得声望，再加红栏声望。同轮缔约的船都能领。上排有印，缔约只按海图结算。',
  '绿栏整局有效。每船只在拿到当地商票时检查一次。卖的是指定货，加领绿栏金币。首次卖错货，之后不补领。其他船照常检查。'
];

const guide = supplement => `
  <div class="trial-guide">
    <h2>八轮拿两印，过半船队带方物回刘家港复命。</h2>
    <div class="rule-set">
      <article><h3>国书不收走</h3>
        <p>海峡、印度洋、西部各抽一封放到对应港。按海图献礼或免礼。上排「友港」格空时，同轮缔约的船都加领红栏声望。</p>
        <p>新船印放下排，轮末上推。上排有印后只看绿栏，仍可按海图正常缔约。</p></article>
      <article><h3>领商票时看绿栏</h3>
        <p>每船在每港首次卖货得商票。此时若卖出国书指定货，加领绿栏金币。之后不再检查。每船独立领取。</p>
        <p>例如占城有「开埠互市」，即使已是友港，乙首次在这里卖货时卖锡，仍多得 3 金。若乙先卖丝绸，再卖锡，就只按正常售价结算。</p></article>
      <article><h3>每个港只拿一枚凭证</h3>
        <p>卖货看「商票」，探索看「线索」。拿对应港名的凭证，把要用的字转到上边。两项都完成时转到「双得」，同时算 1 张商票和 1 条线索。</p>
        <p>重复卖货照常收款，不再转动凭证。横放角色卡表示已复命，船棋始终留在实际位置。</p></article>
      <article><h3>按格翻事件</h3>
        <p>「风平浪静」放 1，「归航风浪」放 8，中间六张洗混，全部盖住。每轮翻下一格，数字最大的明牌就是本轮事件。只执行这张牌。</p>
        <p>每轮从固定首席顺时针行动，每人 3 点。第 2、5、8 轮末依次查凭证、缔约港、商票。每达成一诏得一枚御印。</p></article>
    </div>
    <p><b>共同胜利</b>　${trialVictory}第 6–8 轮在刘家港花 1 点交 1 件方物复命，得 4 声望。详见完整包第 9 页。</p>
    ${supplement ? '<p><b>补印范围</b>　仅含速查、国书、事件。首次试玩需完整物料包及八张海图。</p>'
      : '<p><b>查找物料</b>　事件第 3 页，凭证第 5 页，规则第 7 页，密函第 10、15 页，桌面速查第 11 页，国书第 18 页。</p>'}
    <p><b>打印</b>　拼板用八张竖向 A4，每张裁至 198 × 285 毫米，排成两行四列。用不透光纸打印事件与密函，沿外框裁切。</p>
    <div class="calibration">打印校准 · 两端间距 50 mm</div>
  </div>`;

export const trialActions = [
  ['coin', '贸易', '买或卖 1 件，货舱上限 4 件。本港特产不能卖回，收购品按标价，其余外来货 3 金。每船在每个海外港首次售货拿 1 张商票。此时卖出国书指定货，加领绿栏金币。'],
  ['supply', '购买补给', '付 1 金领 3 补给。船匠、轮初友港、丰收之年各多领 1，可叠加，上限 8。'],
  ['seal', '缔约', '每船每港一次。按海图所示献礼或免礼，放船印。上排无印时再看国书红栏，见第 11 页。'],
  ['book', '探索', '每船每港一次。得 1 声望和该港线索。已有商票时把凭证转为「双得」。']
];

export const trialTrade = [
  '03','贸易与交换','sell','与港口买卖花 1 点，船与船互换免费',
  '每点买或卖 1 件。卖出的货直接归库，同种货不降价。每船在每个海外港首次售货拿 1 张当地商票。已有线索就把凭证转成「双得」。',
  '轮到你时，可与同一海外港的船自由议价。各方可给金币、补给和一种货。抵消同类后，双方都有付出就免费，单向给付由你花 1 点。口头约定不算实物，不强制履行。'
];

export const portRows = [
  ['hormuz', 'adan', 'calicut', 'champa'],
  ['mogadishu', 'ceylon', 'sumatra', 'melaka']
];

export const trialWording = text => text.replace(/(?<!海)外港/g, '海外港');

// The chart and the reference sheet use the same prices, awards and waivers.
export function trialPort(id) {
  const port = PORTS[id], leader = LEADERS[id];
  return {
    ...port, leader: leader.name, title: leader.title, story: VOYAGES[id],
    buyText: GOODS[port.good] + ' ' + port.buy + ' 金',
    sellText: GOODS[port.gift] + ' ' + port.sell + ' 金',
    offering: GOODS[port.gift], giftFame: award(id, port.fame),
    waiver: id === 'melaka' ? '本船在马六甲售过货' : trialWording(leader.sharedNeed || leader.need),
    waiverFame: award(id, port.fame, true), gold: returnsGold(id),
    distance: homewardRoute({version:13}, id).length - 1
  };
}

export const trialPay = [
  [8,5,0], [8,5,1], [12,5,0], [8,5,1], [8,5,0]
];

export const trialRepair = '轮到你时，在海外港可选一艘补给为 0 或 1 的同港船（含自己），为它补 2。帮别人修船，自己另得 1 声望。用后翻扣此卡。';
export const trialMission = {
  name:'两港双得', text:'在两个不同海外港分别完成售货和探索。',
  hint:'把两枚港口凭证转到「双得」。'
};

function credential(name, mark, sample = false) {
  return `<div class="${sample ? 'sample-pass' : 'cut trial-pass'}">
    <span>商票</span><span>线索</span><span>双得</span>
    <strong>${name}</strong><small>${mark}</small>
  </div>`;
}

export function trialProofs(names, marks, seal) {
  return marks.map((mark,i) => `<article class="trial-kit role-${i}">
    <section><b>${mark}</b>${seal(i).repeat(8)}</section>
    ${names.map(name=>credential(name,mark)).join('')}
  </article>`).join('') +
    '<p class="board-note">每人 8 枚船印和 8 枚港口凭证。凭证先放一旁。首次售货或探索时拿取对应港，读最上边的字。两项都做过就转到「双得」。</p>';
}

export function trialSheets({page, card, product, regionNames}) {
  const eventCards = trialEvents.map(([name, text]) =>
    `<article class="cut trial-weather"><h3>${name}</h3><p>${text}</p></article>`).join('');

  const regions = INVITATION_REGIONS.map((ports, i) => {
    const slips = trialLetters.filter(c => ports.includes(c.port)).map(c => `
      <article class="cut trial-slip">
        <div>${regionNames[i]} · ${PORTS[c.port].name}</div>
        <h3>${c.title}</h3><b>缔约 +${c.fame} 声望</b>
        <footer>首售${c.good} +${c.gold} 金</footer>
      </article>`);
    return '<div class="trial-region">' + slips.join('') + '</div>';
  });

  return {
    court: number => page(number, '大明永乐 · 三道诏令', '裁下上方四张卡 · 下方留作全桌速查', court(card, product)),
    overview: () => `<div class="trial-register">${portRows.flat().map(id => {
      const port = trialPort(id);
      return `<article>
        ${product('leader-' + id)}
        <section><h3>${port.name} <small>${port.title} · ${port.leader}</small></h3>
        <p>${port.story}</p></section>
      </article>`;
    }).join('')}</div>
    <p class="board-note">向西航行　刘家港 → 占城或马六甲、占城 → 马六甲 → 苏门答腊 → 锡兰 → 古里 → 亚丁或忽鲁谟斯、亚丁 → 忽鲁谟斯或木骨都束。反向为向东。</p>`,
    events: number => page(number, '八轮事件', '每张 42 × 30 毫米 · 裁下八张 · 背面须不透光',
      `<div class="trial-weather-grid">${eventCards}</div>
      <div class="trial-clock"><h3>摆在海图对应数字下方，背面朝上</h3>
        <p>1 放「风平浪静」　·　2 至 7 洗混后随机放　·　8 放「归航风浪」</p>
        <p>每轮翻一张，数字最大的明牌生效。轮末把船印上推，遇「批诏」检查诏令。</p>
        <p>前四轮向西顺风，后四轮向东顺风。遇风浪可交回 1 件货抵消额外消耗。</p>
      </div>
      <div class="trial-demo role-0">
        <section><h3>凭证示例 · 无需裁切</h3><p>读最上边的字。先完成哪项就转向哪项。两项都完成后转到「双得」，各算一次。</p></section>
        ${['仅卖货','仅探索','两项都完成'].map(label=>`<figure>${credential('占城','指',true)}<figcaption>${label}</figcaption></figure>`).join('')}
      </div>`),
    letters: number => page(number, '国书', '每行一个海域 · 每封 44 × 44 毫米 · 各抽一封，整局留在对应港',
      regions.join('') + '<p class="trial-hint">红栏　上排无印时缔约生效　　｜　　绿栏　每船在该港拿商票时检查一次</p>'),
    guide: (number, supplement = false) => page(number, '开局翻牌试摆版', '2–5 人 · 标准局 · A4 横向单面打印 · 原尺寸 100%', guide(supplement))
  };
}
