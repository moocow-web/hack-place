import { App } from '@slack/bolt';
import { config } from 'dotenv';
import sharp, { OutputInfo } from 'sharp';

config();

const app = new App({
  token: process.env.SLACK_OAUTH!,  
  appToken: process.env.SLACK_APP_TOKEN!,   
  socketMode: true,
});



async function draw(
  x: number,
  y: number,
  color: [number, number, number],
  indexR = (x * 3) - 3 + (y * 1920),
  indexG = (x * 3) - 2 + (y * 1920),
  indexB = (x * 3) - 1 + (y * 1920)
) {
  const { data, info } = await sharp('place.png')
    .extract({ left: x, top: y, width: 480, height: 480 })
    .raw()
    .toBuffer({ resolveWithObject: true });

  console.log('Drawing pixel at', x, y, 'with color', color);
}

(async () => {
  await app.start(process.env.PORT || 3000);
  console.log('hack-place is running!');
})();