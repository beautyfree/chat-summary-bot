import {test} from 'node:test';
import assert from 'node:assert/strict';
import {config} from '../tools/config.mjs';
const demo={WORKER_NAME:'example-worker',D1_NAME:'example-db',D1_ID:['00000000','0000','0000','0000','0'.repeat(12)].join('-'),QUEUE_NAME:'example-queue'};
test('deploy configuration only on production branch, no partial provisioning',()=>{
  assert.throws(()=>config(demo,true));
  assert.throws(()=>config({...demo,WORKERS_CI:'1',WORKERS_CI_BRANCH:'feature'},true));
  assert.throws(()=>config({...demo,D1_ID:''}));
  assert.throws(()=>config({...demo,QUEUE_NAME:'../bad'}));
  const result=config({...demo,WORKERS_CI:'1',WORKERS_CI_BRANCH:'main',TELEGRAM_BOT_TOKEN:'dummy'},true);
  assert.equal(result.keep_vars,true);
  assert.equal(result.preview_urls,false);
  assert.equal(result.name,demo.WORKER_NAME);
  assert.equal(result.d1_databases[0].database_id,demo.D1_ID);
  for(const q of Object.values(result.queues))assert.equal(q[0].queue,demo.QUEUE_NAME);
  assert.deepEqual(result.triggers.crons,['0 17 * * *','0 9 * * SUN']);
  assert.doesNotMatch(JSON.stringify(result),/dummy|__[A-Z_]+__/);
});
