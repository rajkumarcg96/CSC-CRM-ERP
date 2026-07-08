const { performance } = require('perf_hooks');

function benchOld(rows) {
  var list = ["General", "VIP", "B2B / Partner"];
  for (var i = 1; i < rows.length; i++) {
    if(rows[i][0] && !list.includes(rows[i][0])) {
      list.push(rows[i][0]);
    }
  }
  return list;
}

function benchNew(rows) {
  var list = ["General", "VIP", "B2B / Partner"];
  var listSet = new Set(list);
  for (var i = 1; i < rows.length; i++) {
    if(rows[i][0] && !listSet.has(rows[i][0])) {
      listSet.add(rows[i][0]);
      list.push(rows[i][0]);
    }
  }
  return list;
}

// Generate test data
const rows = [[]]; // header
for (let i = 0; i < 50000; i++) {
  // Add some duplicates and some unique
  rows.push([`Group_${i % 1000}`]);
}

const startOld = performance.now();
benchOld(rows);
const endOld = performance.now();
console.log(`Old implementation took ${endOld - startOld} ms`);

const startNew = performance.now();
benchNew(rows);
const endNew = performance.now();
console.log(`New implementation took ${endNew - startNew} ms`);
