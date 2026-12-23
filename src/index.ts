import { App } from '@slack/bolt';
import { config } from 'dotenv';
import sharp, { OutputInfo } from 'sharp';

config();

// Defines slack app params
const app = new App({
  token: process.env.SLACK_OAUTH!,  
  appToken: process.env.SLACK_APP_TOKEN!,   
  socketMode: true,
});

const channel = process.env.SLACK_CHANNEL!;

async function draw(
  x: number,
  y: number,
  color: [number, number, number],
) {
  // Gets raw buffer data from image. By default, place.png
  const { data: Place, info } = await sharp('place.png')
    .extract({ left: x, top: y, width: 480, height: 480 })
    .raw()
    .toBuffer({ resolveWithObject: true });
  // Converts X and Y coords to raw index (number in buffer data)
  const indexR = (x * 3) - 3 + (y * 1920),
  indexG = (x * 3) - 2 + (y * 1920),
  indexB = (x * 3) - 1 + (y * 1920);
  // Writes raw pixel data to buffer
  Place[indexR] = color[0];
  Place[indexG] = color[1];
  Place[indexB] = color[2];

  console.log('Drawing pixel at', x, y, 'with color', color);
  await sharp(Place, {
    raw: {
      width: 480,
      height: 480,
      channels: 3,
    },
  })
  
    .toFile('place.png');
}


app.command('/echo', async ({ command, ack, client, respond }) => {
  // Acknowledge command request
  await ack();

  await respond(`Pixel drawn with args: ${command.text}`);
  await client.filesUploadV2({
    channel_id: channel,
    file: 'place.png',
    filename: 'place.png',
    filetype: 'png',
  });
});

(async () => {
  await app.start(process.env.PORT || 3000);
  console.log('hack-place is running! pls dont draw.. interesting things');
})();