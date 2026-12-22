import test from 'node:test';
import assert from 'node:assert/strict';
import { PORTS, DEPARTURE_PORT, homewardRoute } from '../public/game.js';
import { LEADERS } from '../public/leaders.js';
import { trialMission, trialRepair, trialGoals, trialGoalTable, trialVictory, trialLetters, trialDispatch, trialReport, trialPay, trialProofs, trialEvents, portRows, trialPort, trialWording, trialSheets, trialSetup, trialActions, trialTrade } from '../public/print-trial.js';

const pages = trialSheets({
  page: (n, title, hint, body) => body,
  card: (kind, top, art, title, body) => [kind, top, art, title, body].join(' '),
  shipMarks: ['指','贸','通','记','匠'],
  regionNames: ['海峡','印度洋','西部'],
  product: asset => '[' + asset + ']'
});

test('拼板与纪事页覆盖八个海外港，马六甲与其他港使用同一套条件', () => {
  const ids = Object.keys(PORTS).filter(id => id !== DEPARTURE_PORT);
  assert.deepEqual(portRows.map(row => row.length), [4, 4]);
  assert.deepEqual(portRows.flat().sort(), ids.sort());
  const overview = pages.overview();
  for (const id of ids) {
    const port = trialPort(id);
    assert.ok(overview.includes(LEADERS[id].name));
    assert.ok(overview.includes('[leader-' + id + ']'));
    assert.ok(port.buyText.includes(PORTS[id].buy + ' 金'));
    assert.ok(port.sellText.includes(PORTS[id].sell + ' 金'));
    assert.equal(port.distance, homewardRoute({version:13}, id).length - 1);
    assert.doesNotMatch(port.waiver, /(?<!海)外港/);
  }
  assert.equal(trialWording('海外港、外港'), '海外港、海外港');
  assert.match(trialActions.find(([,name]) => name === '贸易')[2], /每个海外港首次售货拿 1 张商票/);
  assert.equal(trialPort('melaka').waiver,'本船在马六甲售过货');
  assert.match(LEADERS.melaka.need,/官厂/);
});

test('试摆版移除建厂，船匠使用独立修船卡', () => {
  const actions = Object.fromEntries(trialActions.map(([,name,rule]) => [name,rule]));
  assert.match(actions.贸易, /买或卖 1 件/);
  assert.deepEqual(Object.keys(actions), ['贸易','购买补给','缔约','探索']);
  assert.match(actions.购买补给, /船匠.*各多领 1.*上限 8/);
  assert.match(trialRepair, /0 或 1.*含自己.*补 2.*1 声望.*翻扣/);
  assert.match(trialSetup, /船匠另领第 8 页修船卡/);
  assert.equal(trialMission.name, '两港双得');
  assert.match(trialMission.text, /两个不同海外港.*售货和探索/);
  const instructions = [trialSetup, ...trialTrade, pages.guide(19), pages.court(9), trialReport, trialRepair, ...Object.values(trialMission), ...Object.values(actions)].join(' ');
  assert.doesNotMatch(instructions, /首领卡|港口卡|停泊卡|前两轮|第 3 张多得|报价标记|官厂|建厂|设厂|督造粮台|首席标记/);
  assert.match(instructions, /达成一诏得一枚御印/);
});

test('三封国书分区抽取，贸易与缔约同牌，资格各自判断', () => {
  const letters = pages.letters(18);
  assert.equal((letters.match(/class="trial-region"/g) || []).length, 3);
  assert.equal((letters.match(/<footer>首售.*?金<\/footer>/g) || []).length, 16);
  assert.equal((letters.match(/缔约 \+[2-6] 声望/g) || []).length, 16);
  assert.doesNotMatch(trialSetup + pages.guide(19), /商会求购|交货标记|轮次标记|收走这些港/);
  assert.match(pages.guide(19), /只在|之后不再检查/);
});

test('每船只有八枚凭证和八枚船印', () => {
  const html = trialProofs(portRows.flat(), ['指','贸','通','记','匠'], () => '船印格');
  assert.equal(html.match(/class="cut trial-pass"/g).length, 40);
  for (const word of ['商票','线索','双得']) assert.equal(html.split('<span>'+word+'</span>').length-1,40);
  assert.equal(html.match(/船印格/g).length,40);
  assert.doesNotMatch(html, /官厂|建厂/);
});

test('开局奖励和八个事件格的顺序', () => {
  assert.deepEqual(trialPay, [[8,5,0],[8,5,1],[12,5,0],[8,5,1],[8,5,0]]);
  assert.equal(trialEvents.length, 8);
  assert.equal(trialEvents[0][0], '风平浪静');
  assert.equal(trialEvents.at(-1)[0], '归航风浪');
  assert.equal(pages.events(3).match(/class="cut trial-weather"/g).length, 8);
});

test('海图示例和国书使用同一份奖励，首售与缔约不再依赖附加条件', () => {
  const letters = pages.letters(18);
  assert.equal(new Set(trialLetters.map(c => c.id)).size, 16);
  for (const {port, title, fame, good, gold} of trialLetters) {
    assert.equal(good, trialPort(port).offering);
    assert.ok(letters.includes(`<h3>${title}</h3><b>缔约 +${fame} 声望</b>`));
    assert.ok(letters.includes(`<footer>首售${good} +${gold} 金</footer>`));
  }
  assert.doesNotMatch([letters, ...trialDispatch, pages.guide(19)].join(' '), /迎使|附加赏|探索过该港也可免礼/);
  assert.match(pages.guide(19), /开埠互市.*卖锡.*3 金/);
});

test('三诏按期结算，皇帝卡与速查按同一列数已复命的返航船', () => {
  const court = pages.court(9);
  assert.deepEqual(trialGoals.map(g => [g.round,...g.counts]), [[2,2,3,4,5],[5,5,6,6,7],[8,2,3,5,6]]);
  assert.equal((court.match(/御印 ×1/g) || []).length, 3);
  assert.ok(court.includes(trialVictory) && pages.guide(19).includes(trialVictory));
  assert.ok(court.includes(trialGoalTable));
  assert.match(court, /开通海路.*?凭证.*?双得」只算一枚/s);
  assert.ok(trialGoalTable.includes('回刘家港且已复命</th><td>2</td><td>2</td><td>3</td><td>3</td>'));
  for (const goal of trialGoals.slice(1)) assert.match(goal.detail, /古里或更西/);
  assert.match(trialReport, /香料、宝石、瓷器、珍珠、乳香/);
  assert.doesNotMatch(court + trialReport, /马六甲|将功补过|按第三诏/);
});
