const { performance } = require('perf_hooks');

// Mock data
const data = { phone: "1234567890", password: "password123" };
const rows = [["Header0", "Header1", "Header2", "Header3", "Header4", "Header5", "Header6", "Header7", "Header8", "Header9", "Header10", "Header11"]];
for (let i = 0; i < 10000; i++) {
  rows.push(["", "", "Name", "9999999999", "wrongpassword", "Role", "Active", "", "", "", "", ""]);
}
rows.push(["", "", "Target", "1234567890", "password123", "User", "Active", "", "", "", "", ""]);

function runBaseline() {
  const start = performance.now();
  for (let iter = 0; iter < 100; iter++) {
    for (let i = 1; i < rows.length; i++) {
      if (rows[i][3].toString().trim() == data.phone.toString().trim() && rows[i][4].toString().trim() == data.password.toString().trim()) {
        if(rows[i][6] !== "Active") continue;
        // break inner loop as if returning
        break;
      }
    }
  }
  return performance.now() - start;
}

function runOptimized() {
  const start = performance.now();
  for (let iter = 0; iter < 100; iter++) {
    const targetPhone = data.phone.toString().trim();
    const targetPassword = data.password.toString().trim();
    for (let i = 1; i < rows.length; i++) {
      if (rows[i][3].toString().trim() == targetPhone && rows[i][4].toString().trim() == targetPassword) {
        if(rows[i][6] !== "Active") continue;
        // break inner loop as if returning
        break;
      }
    }
  }
  return performance.now() - start;
}

const baselineTime = runBaseline();
const optimizedTime = runOptimized();

console.log(`Baseline time: ${baselineTime.toFixed(2)} ms`);
console.log(`Optimized time: ${optimizedTime.toFixed(2)} ms`);
console.log(`Improvement: ${(((baselineTime - optimizedTime) / baselineTime) * 100).toFixed(2)}%`);
