import { once } from 'node:events';
import { createServer } from 'node:net';
import { createInterface } from 'node:readline';
import { describe, expect, it } from 'vitest';
import { NutClient } from './nutClient';

async function withServer(
  denied: string,
  run: (client: NutClient, port: number, commands: string[]) => Promise<void>,
) {
  const commands: string[] = [];
  const server = createServer(socket => {
    createInterface({ input: socket }).on('line', line => {
      const verb = line.split(' ')[0];
      commands.push(verb);
      if (verb === denied) socket.write('ERR ACCESS-DENIED\n');
      else if (line === 'LIST VAR ups') {
        socket.write('BEGIN LIST VAR ups\nVAR ups ups.status "OL"\nEND LIST VAR ups\n');
      } else socket.write('OK\n');
    });
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const address = server.address();
  const client = new NutClient();
  try {
    if (!address || typeof address === 'string') throw new Error('Missing TCP port');
    await run(client, address.port, commands);
  } finally {
    await client.close();
    server.close();
  }
}

const options = { host: '127.0.0.1', upsName: 'ups' };
const credentials = { username: 'viewer', password: 'test-only' };

describe('NUT connection', () => {
  it('reports denied LOGIN and allows a separate read-only connection', async () => {
    await withServer('LOGIN', async (client, port, commands) => {
      await expect(client.connect({ ...options, port, ...credentials }))
        .rejects.toMatchObject({ name: 'NutLoginDeniedError' });
      expect(commands).toEqual(['USERNAME', 'PASSWORD', 'LOGIN']);
      await client.connect({ ...options, port });
      expect(await client.listVariables('ups')).toEqual({ 'ups.status': 'OL' });
      expect(commands).toEqual(['USERNAME', 'PASSWORD', 'LOGIN', 'LIST']);
    });
  });

  it.each(['USERNAME', 'PASSWORD'])('does not expose arguments on %s failure', async verb => {
    await withServer(verb, async (client, port) => {
      await expect(client.connect({ ...options, port, ...credentials }))
        .rejects.toMatchObject({ message: `${verb} failed: ERR ACCESS-DENIED` });
    });
  });

  it('propagates read errors even after successful login', async () => {
    await withServer('LIST', async (client, port, commands) => {
      await client.connect({ ...options, port, ...credentials });
      await expect(client.listVariables('ups')).rejects.toThrow('LIST VAR failed: ERR ACCESS-DENIED');
      expect(commands).toEqual(['USERNAME', 'PASSWORD', 'LOGIN', 'LIST']);
    });
  });
});
