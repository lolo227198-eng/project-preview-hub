import { cp, mkdir, rm, stat } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
export async function prepareAssetPack(root = process.cwd()) {
  const source = resolve(root, 'public/audio/murattal');
  const built = resolve(root, 'dist/client/audio/murattal');
  const destination = resolve(root, 'android/recitations/src/main/assets/audio/murattal');
  await stat(source);
  await stat(resolve(root, 'dist/client/index.html'));
  await rm(destination, { recursive: true, force: true });
  await mkdir(destination, { recursive: true });
  await cp(source, destination, { recursive: true });
  await rm(built, { recursive: true, force: true });
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await prepareAssetPack();
  console.log('Recitations prepared for Google Play fast-follow delivery.');
}
