// Production server: serves the built game from dist/ (run `npm run build` first).
const path = require('path');
const fs = require('fs');
const express = require('express');

const app = express();
const PORT = process.env.PORT || 3000;
const DIST = path.join(__dirname, 'dist');

if (!fs.existsSync(path.join(DIST, 'index.html'))) {
  console.error('dist/ not found. Run "npm run build" first.');
  process.exit(1);
}

app.use(express.static(DIST, { maxAge: '1h', index: 'index.html' }));

// SPA fallback: any unknown route returns the game shell.
app.get('/{*splat}', (req, res) => {
  res.sendFile(path.join(DIST, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Digital Detective running at http://localhost:${PORT}`);
});
