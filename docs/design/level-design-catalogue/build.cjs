'use strict';
const fs = require('node:fs');
const path = require('node:path');

const { archetypes, elements, setPieces, loops, artGrammar } = require('./patterns.cjs');
const { planetMatrix } = require('./planet-matrix.cjs');

const data = {
  schemaVersion: 1,
  ticket: 'TRI-121',
  description: 'Explicit 5-Layer Level Design Pattern Catalogue & 13-Planet Overhaul Matrix',
  counts: {
    archetypes: archetypes.length,
    elements: elements.length,
    setPieces: setPieces.length,
    loops: loops.length,
    artGrammarRules: artGrammar.rules.length,
    planetMatrixEntries: planetMatrix.length
  },
  archetypes,
  elements,
  setPieces,
  loops,
  artGrammar,
  planetMatrix
};

fs.writeFileSync(
  path.join(__dirname, 'catalogue.json'),
  JSON.stringify(data, null, 2) + '\n',
  'utf8'
);

const template = fs.readFileSync(path.join(__dirname, 'template.html'), 'utf8');
const html = template.replace(
  '/*CATALOGUE_DATA*/',
  JSON.stringify(data).replace(/</g, '\\u003c')
);
fs.writeFileSync(path.join(__dirname, 'catalogue.html'), html, 'utf8');

console.log(
  `Built 5-layer level design catalogue: ${archetypes.length} archetypes, ` +
  `${elements.length} elements, ${setPieces.length} set-pieces, ${loops.length} loops, ` +
  `${artGrammar.rules.length} art grammar rules, ${planetMatrix.length} planet matrix entries.`
);
