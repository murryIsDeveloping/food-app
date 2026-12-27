/* The recipe files the app looks for. A missing or broken one is skipped. Used by index.html and sw.js. */
self.RECIPE_FILES = [
  '01-italian-pasta', '02-italian-mains', '03-chinese-stirfry', '04-chinese-more', '05-japanese-korean', '06-thai',
  '07-vietnamese', '08-malay-indo-filipino', '09-indian-curries', '10-comfort-world', '11-slow-cooker'
].map(n => 'data/recipes/' + n + '.js');
