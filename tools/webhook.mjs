import {randomBytes} from 'node:crypto';
import {spawnSync} from 'node:child_process';

// Run locally after the initial deployment. Never put tokens in arguments.
const token=process.env.TELEGRAM_BOT_TOKEN;
const secret=randomBytes(32).toString('hex');
async function telegram(method,params={}){
  const res=await fetch('https://api.telegram.org/bot'+token+'/'+method,{
    method:'POST',redirect:'error',headers:{'content-type':'application/json'},
    body:JSON.stringify(params),signal:AbortSignal.timeout(15000)
  });
  const data=await res.json();
  if(!data.ok)throw Error();
  return data.result;
}
try{
  const base=new URL(process.env.WORKER_URL);
  if(base.protocol!=='https:' || base.username || base.password || !token)throw Error();
  const target=new URL('/telegram',base.origin).href;
  const info=await telegram('getWebhookInfo');
  if(info.url && info.url!==target)throw Error();
  const env={...process.env};
  delete env.TELEGRAM_BOT_TOKEN;
  const upload=spawnSync('node_modules/.bin/wrangler',['secret','put','WEBHOOK_SECRET','--config','wrangler.generated.json'],{input:secret,env,stdio:['pipe','ignore','ignore']});
  if(upload.status!==0)throw Error();
  await telegram('setWebhook',{url:target,secret_token:secret,allowed_updates:['message','edited_message']});
  if((await telegram('getWebhookInfo')).url!==target)throw Error();
  console.log('Webhook configured.');
}catch{
  console.error('Check the deployed Worker, existing webhook, token and Wrangler login. Retry after fixing configuration.');
  process.exitCode=1;
}
