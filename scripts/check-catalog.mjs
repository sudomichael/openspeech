import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
const models=JSON.parse(await readFile('data/models.json','utf8'));
const ids=new Set();let samples=0;
for(const model of models){
  assert.match(model.id,/^[a-z0-9-]+$/);assert(!ids.has(model.id),`Duplicate ${model.id}`);ids.add(model.id);
  assert(!model.voices.length||model.voices.some(v=>v.id===model.default_voice),`${model.id}: missing default voice`);
  assert(/^\d{4}-\d\d-\d\d$/.test(model.checked_on)&&model.publisher,`${model.id}: missing check date or publisher`);
  assert(model.vram_gb===null||Number.isFinite(model.vram_gb)&&model.vram_gb>=0,`${model.id}: invalid VRAM`);
  if(model.added_at){assert(model.reviewed_at&&model.sources?.length>=2,`${model.id}: missing review evidence`);assert(model.best_for&&model.limitations,`${model.id}: missing decision notes`);}
  for(const source of model.sources??[])assert(new URL(source.url).protocol==='https:');
  if(model.commercial_use && model.commercial_use !== 'unreviewed') {
    assert(['permissive','conditional','noncommercial','unresolved'].includes(model.commercial_use));
    assert(model.license_review?.sources?.length && model.license_review?.checked_at, `${model.id}: commercial status lacks evidence`);
    for(const url of model.license_review.sources) assert(new URL(url).protocol==='https:');
  }
  for(const voice of model.voices)for(const [script,src]of Object.entries(voice.samples)){
    assert(['neutral','emotional','numbers'].includes(script));if(!src)continue;
    assert(src.startsWith(`/samples/${model.id}/`) || (model.id === 'kokoro-82m' && src.startsWith('/samples/kokoro-hosted-v1/')),`${model.id}: reused another version's sample`);
    assert(!src.includes('..'));await access(`public${src}`);samples++;
  }
}
for(const model of models)if(model.newer_model_id)assert(ids.has(model.newer_model_id),`${model.id}: broken newer-version link`);
console.log(`Validated ${models.length} models and ${samples} sample paths.`);
