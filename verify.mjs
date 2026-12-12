// Check the selected records offline. The optional argument names a NEW directory.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const [destination, extra] = process.argv.slice(2);
assert.equal(extra, undefined, 'Usage: node verify.mjs [new-directory]');
const here = fileURLToPath(new URL('.', import.meta.url));
const file = 'market-mind.meaning-model.json';
const read = name => readFileSync(join(here, name));
const files = ['README.md', 'case.json', file, 'verify.mjs'];
const checksums = files.map(name => createHash('sha256').update(read(name)).digest('hex') + '  ' + name);
assert.equal(read('SHA256SUMS').toString(), checksums.join('\n') + '\n', 'File checksums differ');

const { forecast, breadth, followUp, sourceCheckpoints } = JSON.parse(read('case.json'));
const bundle = JSON.parse(read(file));
assert.equal(bundle.schema, 'meaning-model-construction-history/v2');
assert.equal(bundle.models.length, 1);
assert.equal(bundle.revisions.length, 1);
const [{ modelHash, definition: model }] = bundle.models;
const [{ graphHash, definition: graph }] = bundle.revisions;
assert.equal(graphHash, bundle.headGraphHash);
assert.equal(graph.source.model_hash, modelHash);
const { normalized_cuts: cuts, events, event_relations: relations } = model.meaning_model;
const index = rows => {
  const map = new Map(rows.map(row => [row.id, row]));
  assert.equal(map.size, rows.length, 'Duplicate ID');
  return map;
};
const byCut = index(cuts), byEvent = index(events);
assert.equal(cuts.length, 292);
for (const cut of cuts) {
  assert.equal(cut.unit, 'probability');
  assert.ok(byEvent.has(cut.parent_event_id));
  assert.equal(new Set(cut.answers.map(a => a.key)).size, cut.answers.length);
  assert.ok(cut.answers.every(a => Number.isFinite(a.weight) && a.weight >= 0 && a.weight <= 1));
  assert.ok(Math.abs(cut.answers.reduce((n, a) => n + a.weight, 0) - 1) < 1e-12, cut.id);
}
const links = relations.filter(r => r.kind === 'realizes_forecast');
assert.equal(links.length, 30);
assert.equal(new Set(links.map(r => r.forecast_answer.cut_id)).size, 30);
assert.equal(new Set(links.map(r => r.target_event_id)).size, 23);
for (const link of links) {
  const cut = byCut.get(link.forecast_answer.cut_id);
  assert.equal(link.source_event_id, cut.parent_event_id);
  assert.ok(byEvent.has(link.target_event_id));
  assert.ok(cut.answers.some(a => a.key === link.forecast_answer.answer_key));
}
const opening = sourceCheckpoints[0], closing = sourceCheckpoints.at(-1);
assert.deepEqual(sourceCheckpoints.map(c => c.revision), [1112, 1129, 1139]);
assert.ok(sourceCheckpoints.every(c => c.forecastCuts === cuts.length && c.answerLinks === links.length));
assert.equal(closing.processes - opening.processes, 179);
assert.equal(closing.datedValues - opening.datedValues, 12559);
console.log('292 distributions, 30 answer links, 23 outcome events. Source totals are reported checkpoints.');

const rows = forecast.calculations, bands = ['down', 'middle', 'up'];
assert.deepEqual(rows.map(r => r.step), ['issued', 'elapsedOnly', 'reprice', 'current']);
const issue = byCut.get(forecast.cut);
assert.ok(!links.some(l => l.forecast_answer.cut_id === issue.id));
assert.equal(Date.parse(forecast.deadline) - Date.parse(forecast.reference), 7 * 86400000);
assert.ok(Date.parse(forecast.reference) < Date.parse(forecast.issued));
assert.ok(Date.parse(forecast.issued) < Date.parse(forecast.reviewed));
assert.ok(Date.parse(forecast.reviewed) < Date.parse(forecast.deadline));
assert.deepEqual(forecast.boundariesPercent, [-5, 5]);
assert.equal(forecast.windowSeconds, 900);
for (const key of bands) assert.equal(issue.answers.find(a => a.key === key).weight, rows[0][key]);
assert.equal(issue.answers.find(a => a.key === 'remainder').weight, 0);
for (const row of rows) {
  const weights = bands.map(key => row[key]);
  assert.ok(weights.every(w => Number.isFinite(w) && w >= 0 && w <= 1));
  assert.ok(Math.abs(weights.reduce((a, b) => a + b) - 1) < 1e-12);
  console.log(row.step.padEnd(13), ...weights.map(w => (w * 100).toFixed(2) + '%'));
}
const notes = index(graph.nodes);
const note = id => JSON.parse(notes.get(id).text);
assert.deepEqual(note('december.calculations').data.calculations, rows);
assert.equal(followUp.length, 9);
assert.equal(followUp.find(q => q.number === 4).status, 'investigated');
assert.equal(new Set(followUp.map(q => q.number)).size, 9);
assert.equal(followUp.filter(q => q.status === 'partial').length, 8);
for (const q of followUp) {
  const id = 'december.q' + q.number;
  assert.equal(notes.get(id).title, q.question);
  assert.equal(note(id).text, q.summary);
  assert.equal(note(id).data.status, q.status);
}
const metrics = new Map(model.value_series.map(s => [s.process_id, s.points]));
assert.equal(model.value_series.length, 404);
assert.equal(metrics.size, 404);
assert.equal(model.processes.length, metrics.size + 1);
const subjects = new Map();
let n = 0;
for (const [id, points] of metrics) {
  if (id.startsWith('p.bitcoin.market.breadth.')) continue;
  const [, subject, dimension] = id.match(/^p\.([a-z0-9-]+)\.(ledger|governance|use|meaning)$/);
  if (!subjects.has(subject)) subjects.set(subject, new Set());
  subjects.get(subject).add(dimension);
  assert.ok(points.length && points.every(p => p.value >= 0 && p.value <= 10 && Number.isFinite(p.time)));
  n += points.length;
}
assert.equal(subjects.size, 100);
assert.ok([...subjects.values()].every(s => s.size === 4));
assert.equal(n, 7825);
assert.equal(breadth.peers.length, 28);
assert.equal(new Set(breadth.peers.map(p => p.symbol)).size, 28);
assert.ok(breadth.peers.every(p => [p.rose, p.fixed, p.trailedWBTC].every(v => typeof v === 'boolean')));
assert.equal(Date.parse(breadth.end) - Date.parse(breadth.start), 12734000);
for (const [set, size] of [['ten', 10], ['wide', 28]]) {
  const peers = breadth.peers.filter(p => set === 'wide' || p.fixed);
  assert.equal(peers.length, size);
  const counts = [];
  for (const [key, suffix] of [['rose', 'positive'], ['trailedWBTC', 'btc-led']]) {
    const points = metrics.get('p.bitcoin.market.breadth.' + set + '-' + suffix);
    const count = peers.filter(p => p[key]).length;
    assert.equal(points.length, 1);
    assert.equal(points[0].value, count);
    counts.push(count);
  }
  console.log(size + ' peers, ' + counts[0] + ' rose, WBTC outpaced ' + counts[1] + '.');
}
console.log('Checks passed for 7,825 assessments and nine follow-ups.');

if (destination !== undefined) {
  const { MEANING_MODEL_ROOT: root, LIFE_SIM_ENGINE_BIN: bin } = process.env;
  assert.ok(root && bin, 'Set MEANING_MODEL_ROOT and LIFE_SIM_ENGINE_BIN to local paths.');
  const src = name => pathToFileURL(resolve(root, 'mcp-server', 'src', name)).href;
  const dest = resolve(destination);
  mkdirSync(dest, { mode: 0o700 });
  const store = join(dest, 'market-mind.sqlite');
  process.env.LIFE_SIM_STATE_FILE = store;
  process.env.LIFE_SIM_ENGINE_BIN = resolve(bin);
  const { LifeSimulationService } = await import(src('service.mjs'));
  const { importConstructionHistory } = await import(src('construction-record.mjs'));
  const service = new LifeSimulationService();
  try {
    await service.initialize();
    const result = await importConstructionHistory(service, { requestId: 'research.import', sourcePath: join(here, file) });
    assert.equal(result.verified, true);
    assert.equal(result.headGraphHash, graphHash);
    const saved = await service.inspectModel({ modelHash, includeDefinition: true });
    assert.deepEqual(saved.model, model);
    const view = await service.queryNarrativeGraph({
      graphHash, expectedGraphHash: graphHash, mode: 'full', includeContent: true, accessScopes: ['public']
    });
    assert.equal(view.graph.source.model_hash, modelHash);
    assert.equal(view.nodes.length, graph.nodes.length);
    assert.equal(view.edges.length, graph.edges.length);
    for (const node of view.nodes) assert.equal(node.text, notes.get(node.id).text);
    console.log('Verified native import', store, '\nModel', modelHash, '\nGraph', graphHash);
  } finally {
    await service.close();
  }
}
