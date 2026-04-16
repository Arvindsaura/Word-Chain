const fs = require('fs');
const https = require('https');

async function fetchList(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => resolve(data.split('\n').map(w => w.trim().toLowerCase()).filter(w => w.length >= 3 && w.length <= 8 && /^[a-z]+$/.test(w))));
      res.on('error', reject);
    });
  });
}

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'that', 'this', 'with', 'from', 'your', 'have', 'more',
  'was', 'will', 'about', 'has', 'but', 'our', 'other', 'they', 'site', 'may',
  'what', 'which', 'their', 'news', 'any', 'there', 'when', 'who', 'web', 'also',
  'how', 'were', 'been', 'would', 'some', 'these', 'its', 'than', 'find', 'just',
  'over', 'into', 'used', 'most', 'data', 'them', 'should', 'such', 'please', 'available',
  'copyright', 'after', 'software', 'where', 'info', 'rights', 'public', 'through', 'each', 'she',
  'privacy', 'only', 'very', 'read', 'been', 'were', 'their', 'when', 'there', 'about',
  'than', 'them', 'these', 'they', 'this', 'that', 'which', 'within', 'between', 'before',
  'during', 'without', 'under', 'again', 'against', 'above', 'below', 'once', 'because', 'however',
  'could', 'should', 'would', 'must', 'shall', 'might', 'ought', 'whose', 'whom', 'being',
  'does', 'done', 'doing', 'goes', 'gone', 'going', 'been', 'seem', 'says', 'said'
]);

async function buildMassivePool() {
  console.log('Fetching word lists...');
  const commonWords = await fetchList('https://raw.githubusercontent.com/first20hours/google-10000-english/master/20k.txt');
  
  // Filter for: 
  // 1. Length 3-8
  // 2. Alphabetic only
  // 3. NOT a stop word
  const allWords = Array.from(new Set(commonWords.filter(w => !STOP_WORDS.has(w))));
  
  console.log(`Pool size: ${allWords.length} meaningful words.`);
  
  // Split into 10 virtual pools
  const pools = [];
  const poolSize = Math.floor(allWords.length / 10);
  
  for (let i = 0; i < 10; i++) {
    pools.push({
      id: i,
      name: `POOL ${i + 1}`,
      words: allWords.slice(i * poolSize, (i + 1) * poolSize)
    });
  }
  
  fs.writeFileSync('./server/massiveWords.json', JSON.stringify(pools));
  console.log('Created ./server/massiveWords.json');
}

buildMassivePool();
