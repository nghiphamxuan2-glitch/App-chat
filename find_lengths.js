const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      if (!file.includes('node_modules') && !file.includes('.git') && !file.includes('dist')) {
        results = results.concat(walk(file));
      }
    } else if (file.endsWith('.tsx') || file.endsWith('.ts')) {
      const content = fs.readFileSync(file, 'utf8');
      const lines = content.split('\n');
      lines.forEach((line, i) => {
        if (line.includes('.length')) {
          results.push(`${file}:${i+1}: ${line.trim()}`);
        }
      });
    }
  });
  return results;
}

const lines = walk('./components');
const withoutSafe = lines.filter(l => !l.includes('?.length') && !l.includes('|| []).length') && !l.includes('length === 0') && !l.includes('length > 0'));
console.log("ALL FILES WITH LENGTH PROPS:");
withoutSafe.forEach(l => console.log(l));
