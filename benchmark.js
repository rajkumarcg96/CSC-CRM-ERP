const rows = [[]]; // 0 index
for (let i = 0; i < 50000; i++) {
    rows.push(["Group" + (i % 500)]); // 500 unique groups, duplicated 100 times
}

const list1 = ["General", "VIP", "B2B / Partner"];
const start1 = performance.now();
for (var i = 1; i < rows.length; i++) { if(rows[i][0] && !list1.includes(rows[i][0])) list1.push(rows[i][0]); }
const end1 = performance.now();
console.log(`Baseline: ${end1 - start1} ms`);

const list2 = ["General", "VIP", "B2B / Partner"];
const start2 = performance.now();
var seen = new Set(list2);
for (var i = 1; i < rows.length; i++) {
  var val = rows[i][0];
  if(val && !seen.has(val)) {
    seen.add(val);
    list2.push(val);
  }
}
const end2 = performance.now();
console.log(`Optimized: ${end2 - start2} ms`);
