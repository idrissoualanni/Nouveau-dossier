const fs = require('fs');
const path = require('path');

function walk(dir, callback) {
  try {
    fs.readdirSync(dir).forEach( f => {
      let dirPath = path.join(dir, f);
      let isDirectory = fs.statSync(dirPath).isDirectory();
      isDirectory ? walk(dirPath, callback) : callback(path.join(dir, f));
    });
  } catch (e) {
    console.error('Error walking directory:', dir, e.message);
  }
};

walk('apps/web/src', (filePath) => {
  if (filePath.endsWith('.tsx') || filePath.endsWith('.css')) {
    try {
      let content = fs.readFileSync(filePath, 'utf8');
      let newContent = content.replace(/blue-600/g, 'primary')
                              .replace(/blue-500/g, 'primary')
                              .replace(/bg-slate-950/g, 'bg-background')
                              .replace(/from-slate-950/g, 'from-background')
                              .replace(/to-slate-950/g, 'to-background')
                              .replace(/via-slate-950/g, 'via-background')
                              .replace(/border-slate-950/g, 'border-background');
      if (content !== newContent) {
        fs.writeFileSync(filePath, newContent, 'utf8');
        console.log('Updated: ' + filePath);
      }
    } catch (e) {
      console.error('Error processing file:', filePath, e.message);
    }
  }
});
