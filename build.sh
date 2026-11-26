#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"
mkdir -p dist

node - <<'NODE'
const fs = require('fs');

const html  = fs.readFileSync('index.html', 'utf8');
const three = fs.readFileSync('three.min.js', 'utf8').trim();
const phys  = fs.readFileSync('car-physics.js', 'utf8').trim();

const out = html
  .replace('<script src="three.min.js"></script>', '<script>\n' + three + '\n</script>')
  .replace('<script src="car-physics.js"></script>', '<script>\n' + phys + '\n</script>');

fs.writeFileSync('dist/race-car-3d.html', out);
console.log('build: dist/race-car-3d.html  ' + (out.length / 1024).toFixed(0) + ' KB');
NODE
