import { networkInterfaces } from 'node:os';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const expoCli = require.resolve('expo/bin/cli');

function ipv4() {
  const found = [];
  for (const [name, addrs] of Object.entries(networkInterfaces())) {
    for (const addr of addrs ?? []) {
      if (addr.family !== 'IPv4' || addr.internal) continue;
      found.push({ name, address: addr.address });
    }
  }
  return found;
}

function isVpn(address) {
  return address.startsWith('198.18.') || address.startsWith('198.19.');
}

function isUsb(address) {
  return address.startsWith('169.254.');
}

function isLan(address) {
  return (
    address.startsWith('192.168.') ||
    address.startsWith('10.') ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(address)
  );
}

function pickHost() {
  const list = ipv4().filter((item) => !isVpn(item.address));
  const lan = list.find((item) => isLan(item.address) && !isUsb(item.address));
  if (lan) return lan;
  const usb = list.find((item) => isUsb(item.address));
  if (usb) return usb;
  return list[0];
}

const tunnel = process.argv.includes('--tunnel');
const host = pickHost();

if (!tunnel && host) {
  process.env.REACT_NATIVE_PACKAGER_HOSTNAME = host.address;
  console.log(`Metro host: ${host.address} (${host.name})`);
} else if (!tunnel) {
  console.log('Не нашёл LAN/USB IP — Expo выберет адрес сам. Если таймаут: выключи VPN или npm run start:tunnel');
}

const args = ['start', '--dev-client'];
if (tunnel) {
  args.push('--tunnel');
} else {
  args.push('--offline');
}

const child = spawn(process.execPath, [expoCli, ...args], {
  stdio: 'inherit',
  env: process.env,
});
child.on('exit', (code) => process.exit(code ?? 0));
