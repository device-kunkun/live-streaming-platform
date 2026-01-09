// 简单脚本：通过 OBS WebSocket 自动配置推流服务器和 StreamKey
// 前提：OBS 已开启 obs-websocket（默认端口 4455），并设置了密码
// 使用示例：
//   npm run set-obs-stream -- --key <streamKey> --server rtmp://localhost/live --password <obsPassword>
// server 默认 rtmp://localhost/live，password 默认空（若 OBS 未设置密码）

const { OBSWebSocket } = require('obs-websocket-js');

const args = process.argv.slice(2);
const getArg = (flag) => {
  const idx = args.indexOf(flag);
  if (idx !== -1 && idx + 1 < args.length) return args[idx + 1];
  return null;
};

const streamKey = getArg('--key');
const server = getArg('--server') || 'rtmp://localhost/live';
const password = getArg('--password') || '';
const host = getArg('--host') || 'ws://127.0.0.1:4455';

if (!streamKey) {
  console.error('请提供 --key 参数作为 streamKey');
  process.exit(1);
}

async function main() {
  const obs = new OBSWebSocket();
  try {
    await obs.connect(host, password);
    console.log(`已连接 OBS WebSocket ${host}`);

    await obs.call('SetStreamServiceSettings', {
      type: 'rtmp_custom',
      settings: {
        server,
        key: streamKey,
        use_auth: false
      }
    });
    console.log(`已设置 OBS 推流服务器=${server}, streamKey=${streamKey}`);
  } catch (err) {
    console.error('配置失败:', err.message || err);
    process.exit(1);
  } finally {
    obs.disconnect();
  }
}

main();
