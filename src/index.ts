import { App } from '@slack/bolt';
import { config } from 'dotenv';

config();

const app = new App({
  token: process.env.SLACK_OAUTH!,  
  appToken: process.env.SLACK_APP_TOKEN!,   
  socketMode: true,
});


(async () => {
  await app.start(process.env.PORT || 3000);
  console.log('hack-place is running!');
})();