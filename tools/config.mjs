import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

export function config(env, production=false) {
  if ((production || env.WORKERS_CI || env.CI) &&
      (env.WORKERS_CI !== '1' || env.WORKERS_CI_BRANCH !== 'main')) {
    throw Error('Production requires Workers Builds on main');
  }
  const cfg=JSON.parse(readFileSync(new URL('../wrangler.template.json', import.meta.url)));
  const name=/^[a-z0-9][a-z0-9_-]{0,62}$/;
  const uuid=/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
  for(const key of ['WORKER_NAME','D1_NAME','D1_ID','QUEUE_NAME']){
    if(!env[key] || !(key==='D1_ID'?uuid:name).test(env[key]))throw Error('Missing or invalid '+key);
  }
  cfg.name=env.WORKER_NAME;
  cfg.d1_databases[0].database_name=env.D1_NAME;
  cfg.d1_databases[0].database_id=env.D1_ID;
  cfg.queues.producers[0].queue=cfg.queues.consumers[0].queue=env.QUEUE_NAME;
  return cfg;
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const result=config(process.env,process.argv.includes('--production'));
  writeFileSync(new URL('../wrangler.generated.json',import.meta.url), JSON.stringify(result), {mode:0o600});
}
