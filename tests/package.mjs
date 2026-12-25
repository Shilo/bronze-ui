import assert from 'node:assert/strict';
import { readFile, readdir, mkdir, writeFile, mkdtempDisposable } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import os from 'node:os';

const root = process.cwd();
const npm = process.env.npm_execpath;
assert.ok(npm, 'Run with npm test');
const run = (args, cwd = root) => execFileSync(process.execPath, [npm, ...args], {
  cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit']
});
const manifest = JSON.parse(await readFile('package.json', 'utf8'));
await mkdir('.evidence', { recursive: true });
const [pack] = JSON.parse(run(['pack', '--json', '--ignore-scripts', '--pack-destination', '.evidence']));
assert.equal(pack.name, '@shilobuff/bronze-ui');
assert.equal(pack.version, manifest.version);
const files = new Set(pack.files.map(file => file.path));
for (const file of ['LICENSE', 'NOTICE.md', 'README.md', 'package.json', 'dist/Field.svelte.d.ts']) {
  assert.ok(files.has(file), file);
}
for (const file of files) {
  assert.match(file, /^(LICENSE|NOTICE\.md|README\.md|package\.json|styles\/[\w-]+\.(css|d\.ts)|dist\/[\w-]+\.(js|svelte|(?:svelte\.)?d\.ts))$/);
}
for (const entry of Object.values(manifest.exports)) {
  for (const target of typeof entry === 'string' ? [entry] : Object.values(entry)) {
    assert.ok(files.has(target.slice(2)), 'Missing export target ' + target);
  }
}

const archive = path.join(root, '.evidence', pack.filename);
const install = ['install', '--ignore-scripts', '--no-audit', '--no-fund'];
await using workspace = await mkdtempDisposable(path.join(os.tmpdir(), 'bronze-ui-consumer-'));
const consumer = workspace.path;
const packageFile = path.join(consumer, 'package.json');
await writeFile(packageFile, JSON.stringify({ name: 'bronze-css-consumer', private: true, type: 'module' }));
run([...install, archive], consumer);
const require = createRequire(packageFile);
const installed = require(pack.name + '/package.json');
assert.equal(installed.name, pack.name);
assert.equal(installed.version, manifest.version);
assert.equal(installed.license, 'MIT');
assert.equal(installed.publishConfig.access, 'public');
assert.equal(installed.publishConfig.registry, 'https://registry.npmjs.org/');
assert.equal(installed.dependencies, undefined);
for (const peer of ['svelte', '@lucide/svelte']) {
  assert.equal(installed.peerDependenciesMeta[peer].optional, true);
  assert.throws(() => require.resolve(peer), { code: 'MODULE_NOT_FOUND' });
}
for (const name of ['tokens.css', 'components.css', 'base.css', 'style.css']) {
  assert.ok(require.resolve(pack.name + '/' + name));
}

// Existing GitHub consumers can keep their dependency key and change only the archive URL.
await using legacy = await mkdtempDisposable(path.join(os.tmpdir(), 'bronze-ui-legacy-'));
const legacyFile = path.join(legacy.path, 'package.json');
await writeFile(legacyFile, JSON.stringify({
  private: true, dependencies: { '@shilo/bronze-ui': 'file:' + archive.replaceAll('\\', '/') }
}));
run(install, legacy.path);
const legacyRequire = createRequire(legacyFile);
assert.equal(legacyRequire('@shilo/bronze-ui/package.json').name, pack.name);
for (const name of ['style.css', 'svelte']) assert.ok(legacyRequire.resolve('@shilo/bronze-ui/' + name));
for(const name of ['ChoiceGroup','Dialog','Help']){const code=await readFile(path.join(root,'dist',name+'.svelte'),'utf8');assert.ok(!/<button(?![^>]*type="button")[^>]*>/.test(code),name+' form-safe buttons');}
const css=await readFile('styles/components.css','utf8');assert.ok(!/^body\s*\{|^svg\s*\{|^h1[,\s{]/m.test(css),'No document resets in component entry');
console.log('Package archive and clean CSS-only consumer passed: '+pack.size+' bytes, '+pack.files.length+' files.');

// Compile a genuine isolated tarball consumer with both explicitly installed Svelte peers.
const tools = ['svelte', '@lucide/svelte', 'vite', '@sveltejs/vite-plugin-svelte', 'svelte-check', 'typescript'];
run([...install, ...tools.map(name => name + '@' + manifest.devDependencies[name])], consumer);
await writeFile(path.join(consumer,'tsconfig.json'),JSON.stringify({compilerOptions:{strict:true,target:'ES2023',module:'ESNext',moduleResolution:'bundler',noEmit:true,skipLibCheck:true},include:['*.svelte','*.ts']}));
await writeFile(path.join(consumer,'App.svelte'),`<script lang="ts">import {ChoiceGroup,Field,Help,Notice,Dialog,edgeFade,stickyFade,scrollToTop} from '@shilobuff/bronze-ui/svelte';let value=$state<string>();let open=$state(false);let list=$state<HTMLElement>();const jump=(el:HTMLElement)=>list&&scrollToTop(list,el);</script><div class="bu-edge-fade" {@attach edgeFade({axis:'x'})}></div><div bind:this={list} {@attach stickyFade({inside:10,outside:10})}><button type="button" onclick={e=>jump(e.currentTarget)}>Top</button></div><ChoiceGroup label="Choices" options={['One','Two']} bind:value/><Field label="Name">{#snippet children(attrs)}<input {...attrs}/>{/snippet}</Field><Help label="Help" text="Details"/><Notice title="Ready"/><Notice class="bu-toast" tone="warning" onactivate={async () => {}} ondismiss={() => {}}>Saved changes</Notice><Dialog bind:open title="Review"><p>Review</p></Dialog>`);
await writeFile(path.join(consumer,'Indicator.svelte'),'<script lang="ts">import {Notice,Ring} from "@shilobuff/bronze-ui/svelte";</script><Ring value={37} size={16} class="mine" /><Notice>{#snippet indicator()}<Ring />{/snippet}Downloading...</Notice>');
await writeFile(path.join(consumer,'main.ts'),"import {mount} from 'svelte';import App from './App.svelte';import '@shilobuff/bronze-ui/style.css';mount(App,{target:document.body});");
await writeFile(path.join(consumer,'index.html'),'<script type="module" src="/main.ts"></script>');
await writeFile(path.join(consumer,'vite.config.mjs'),"import {svelte} from '@sveltejs/vite-plugin-svelte';export default {plugins:[svelte({configFile:false})]};");
run(['exec','--','svelte-check','--tsconfig','./tsconfig.json'],consumer);run(['exec','--','vite','build'],consumer);
console.log('Isolated packed Svelte + strict TypeScript consumer compiled successfully.');

// Minifiers may collapse a standard declaration that precedes its prefixed alias; Chromium needs the standard one.
const assets=path.join(consumer,'dist','assets'),builtCss=(await Promise.all((await readdir(assets)).filter(f=>f.endsWith('.css')).map(f=>readFile(path.join(assets,f),'utf8')))).join('\n');
assert.match(builtCss,/\.bu-floating\{[^}]*[;{]backdrop-filter:blur\(/,'Minified floating material keeps the standard backdrop-filter');
console.log('Minified consumer CSS keeps standard backdrop-filter.');
