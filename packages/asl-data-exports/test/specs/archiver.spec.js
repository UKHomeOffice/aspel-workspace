const assert = require('assert');
const path = require('path');
const { PassThrough } = require('stream');
const archiver = require('archiver');
const Zip = require('jszip');
const { BufferListStream } = require('bl');

const resolveFromArchiver = name => require.resolve(`${name}/package.json`, {
  // eslint-disable-next-line n/no-extraneous-require
  paths: [path.dirname(require.resolve('archiver-utils/package.json', {
    paths: [path.dirname(require.resolve('archiver/package.json'))]
  }))]
});

const zipToBuffer = zip => new Promise((resolve, reject) => {
  const sink = new BufferListStream();
  zip.on('error', reject);
  sink.on('finish', () => resolve(sink.slice()));
  sink.on('error', reject);
  zip.pipe(sink);
});

describe('archiver zip creation', () => {

  test('zips streamed and buffered CSV content as the exporters do', async () => {
    const streamed = new PassThrough();
    const zip = archiver('zip');
    const result = zipToBuffer(zip);

    zip.append(streamed, { name: 'streamed.csv' });
    zip.append('a,b\n1,2\n', { name: 'buffered.csv' });
    zip.finalize();

    streamed.write('x,y\n');
    streamed.end('3,4\n');

    const archive = await Zip.loadAsync(await result);
    assert.deepStrictEqual(Object.keys(archive.files).sort(), ['buffered.csv', 'streamed.csv']);
    assert.strictEqual(await archive.file('streamed.csv').async('string'), 'x,y\n3,4\n');
    assert.strictEqual(await archive.file('buffered.csv').async('string'), 'a,b\n1,2\n');
  });

  test('archiver-utils glob helper still expands patterns', () => {
    const { file } = require(path.dirname(resolveFromArchiver('archiver-utils')));
    const matches = file.expand({ cwd: path.resolve(__dirname, '../..') }, '*.json', '!package-lock.json');
    assert.ok(matches.includes('package.json'));
    assert.ok(!matches.includes('package-lock.json'));
  });

  test('archiver-utils uses a glob release without known vulnerabilities', () => {
    const { version } = require(resolveFromArchiver('glob'));
    const [major, minor, patch] = version.split('.').map(Number);
    const atLeast = major > 14 || (major === 14 && (minor > 0 || patch >= 6));
    assert.ok(atLeast, `glob ${version} is older than 14.0.6`);
  });

});
