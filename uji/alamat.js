// Alamat game yang diuji: index.html di akar repo (bisa diganti lewat GAME_FILE).
const path = require('path');
const BERKAS = process.env.GAME_FILE || path.resolve(__dirname, '..', 'index.html');
module.exports = { BERKAS, GAME: 'file://' + BERKAS };
