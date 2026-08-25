import { pathToFileURL } from 'node:url';
import { generateUuid, inspectUuid, UuidParseError } from './uuid.ts';

interface CliOptions {
  command: 'inspect' | 'generate' | 'help';
  uuid: string | null;
  json: boolean;
}

function usage(): string {
  return [
    'uuidtool - generate and inspect UUIDs',
    '',
    'Usage:',
    '  uuidtool --generate [--json]',
    '  uuidtool --inspect <uuid> [--json]',
    '  uuidtool --help',
  ].join('\n');
}

function parseArgs(argv: string[]): CliOptions {
  if (argv.length === 0 || argv.includes('--help')) {
    return { command: 'help', uuid: null, json: false };
  }
  const json = argv.includes('--json');
  if (argv.includes('--generate')) {
    return { command: 'generate', uuid: null, json };
  }
  const inspectIndex = argv.indexOf('--inspect');
  if (inspectIndex === -1) {
    throw new UuidParseError('expected --inspect, --generate, or --help');
  }
  const uuid = argv[inspectIndex + 1];
  if (!uuid || uuid.startsWith('--')) {
    throw new UuidParseError('--inspect requires a UUID value');
  }
  return { command: 'inspect', uuid, json };
}

function printInspection(value: string, json: boolean): void {
  const info = inspectUuid(value);
  if (json) {
    console.log(JSON.stringify(info, null, 2));
    return;
  }
  console.log(`UUID:      ${info.canonical}`);
  console.log(`Version:   ${info.versionLabel}`);
  console.log(`Variant:   ${info.variant} (${info.variantBits})`);
  if (info.timestamp) {
    console.log(`Timestamp: ${info.timestamp}`);
  }
}

export function main(argv: string[] = process.argv.slice(2)): number {
  try {
    const options = parseArgs(argv);
    if (options.command === 'help') {
      console.log(usage());
      return 0;
    }
    if (options.command === 'generate') {
      const value = generateUuid();
      if (options.json) {
        console.log(JSON.stringify({ uuid: value }));
      } else {
        console.log(value);
      }
      return 0;
    }
    printInspection(options.uuid as string, options.json);
    return 0;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'unknown error';
    console.error(message);
    return 2;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = main();
}
