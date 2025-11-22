import fs from 'fs';
import path from 'path';

const root = path.resolve('./src');
const appJs = path.join(root, 'app.js');
const routesDir = path.join(root, 'routes');
const docsPath = path.join(root, 'docs', 'openapi.json');

function readFile(p) {
  try { return fs.readFileSync(p, 'utf8'); } catch (e) { return null; }
}

const appContent = readFile(appJs);
if (!appContent) { console.error('Cannot read src/app.js'); process.exit(1); }

// find imports from ./routes
const importRegex = /import\s+(\w+)\s+from\s+['"](\.\/routes\/.+?)['"];?/g;
const imports = {}; // varName -> relativePath
let m;
while (m = importRegex.exec(appContent)) {
  imports[m[1]] = m[2];
}

// find app.use mounts: app.use('/api/..', varName)
const useRegex = /app\.use\(\s*['"](\/[^'"]+)['"]\s*,\s*(\w+)\s*\)/g;
const mounts = {}; // routeFileRelative -> mountPath
while (m = useRegex.exec(appContent)) {
  const mountPath = m[1];
  const varName = m[2];
  const rel = imports[varName];
  if (rel) mounts[rel] = mountPath;
}

// For every file in routesDir, parse router.<method>('path', ...)
const routeFiles = fs.readdirSync(routesDir).filter(f => f.endsWith('.js'));
const methods = ['get','post','put','patch','delete'];
const codeRoutes = [];
for (const file of routeFiles) {
  const filePath = path.join(routesDir, file);
  const content = readFile(filePath);
  if (!content) continue;
  // find router.<method>( 'path'
  const regex = /router\.(get|post|put|patch|delete)\(\s*(['\"]).+?\2/g;
  const methodRegex = /router\.(get|post|put|patch|delete)\(\s*(['\"])(.*?)\2/g;
  let mm;
  while (mm = methodRegex.exec(content)) {
    const method = mm[1].toLowerCase();
    const routePath = mm[3];
    // determine mount prefix
    // find import name for this file
    // mapper: imports have values like './routes/auth.routes.js' or './routes/auth.routes.js'
    const relImportPath = './routes/' + file;
    const mount = mounts[relImportPath] || mounts['./routes/' + file] || mounts['./routes/' + file.replace('./','')];
    const prefix = mount || '<<unmounted>>';
    // compute full path
    let full = prefix;
    if (!routePath.startsWith('/')) {
      full = (prefix.endsWith('/') ? prefix.slice(0,-1) : prefix) + '/' + routePath;
    } else {
      full = prefix + routePath;
    }
  // normalize double slashes
  full = full.replace(/\\\\/g, '/');
  full = full.replace(/\/\//g, '/');
  // convert express-style :param to OpenAPI {param}
  full = full.replace(/:([A-Za-z0-9_]+)/g, '{$1}');
    codeRoutes.push({ method, path: full, file });
  }
}

// load openapi.json
const docsContent = readFile(docsPath);
if (!docsContent) { console.error('Cannot read openapi.json at', docsPath); process.exit(1); }
const openapi = JSON.parse(docsContent);
const docPaths = Object.keys(openapi.paths || {});

// compare
const codePathSet = new Set(codeRoutes.map(r => r.path));
const docPathSet = new Set(docPaths);

const inCodeNotDoc = [...codePathSet].filter(p => !docPathSet.has(p));
const inDocNotCode = [...docPathSet].filter(p => !codePathSet.has(p));

console.log('Detected route files:', routeFiles.join(', '));
console.log('\nRoutes discovered in code (method path count):', codeRoutes.length);
for (const r of codeRoutes) console.log(` - ${r.method.toUpperCase()} ${r.path}  (defined in ${r.file})`);

console.log('\nPaths present in OpenAPI spec:', docPaths.length);
for (const p of docPaths) console.log(` - ${p}`);

console.log('\nRoutes present in code but missing from docs:', inCodeNotDoc.length);
for (const p of inCodeNotDoc) console.log(' -', p);

console.log('\nPaths present in docs but not found in code:', inDocNotCode.length);
for (const p of inDocNotCode) console.log(' -', p);

if (inCodeNotDoc.length === 0 && inDocNotCode.length === 0) {
  console.log('\nOK: code routes and OpenAPI paths appear to match.');
} else {
  console.log('\nDiscrepancies found.');
}
