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
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  // Converts X and Y coords to raw index (number in buffer data)
  const indexR = (x * 4) - 4 + (y * 1920),
  indexG = (x * 4) - 3 + (y * 1920),
  indexB = (x * 4) - 2 + (y * 1920),
  indexA = (x * 4) - 1 + (y * 1920);
  // Writes raw pixel data to buffer
  Place[indexR] = color[0];
  Place[indexG] = color[1];
  Place[indexB] = color[2];
  Place[indexA] = 255;

  console.log('Drawing pixel at', x, y, 'with color', color);
  await sharp(Place, {
    raw: {
      width: 480,
      height: 480,
      channels: 4,
    },
  })
  
    .toFile('place.png');
}


app.command('/draw_place', async ({ command, ack, client, respond }) => {
  // Acknowledge command request
  await ack();

  const args: Record<string, string> = {};
  const parts = command.text.trim().split(/\s+/);

  for (const part of parts) {
    const [key, value] = part.split('=');
    if (key && value) {
      args[key] = value;
    }
  }
  const x = Number(args.x);
  const y = Number(args.y);
  const r = Number(args.r);
  const g = Number(args.g);
  const b = Number(args.b);

  draw(x, y, [r, g, b]);
  await respond(`Pixel drawn with args: ${JSON.stringify(args)}`);
  await client.filesUploadV2({
    channel_id: channel,
    file: 'place.png',
    filename: 'place.png',
  });
});

app.command('/view_place', async ({ command, ack, client, respond }) => {
  // Acknowledge command request
  await ack();
  await client.filesUploadV2({
    channel_id: channel,
    file: 'place.png',
    filename: 'place.png',
  });
});
(async () => {
  await app.start(process.env.PORT || 3000);
  console.log('hack-place is running! pls dont draw.. interesting things');
})();