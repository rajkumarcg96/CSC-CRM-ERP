const { performance } = require('perf_hooks');

// Generate large fake rows
const rows = [[]]; // header
for (let i = 0; i < 50000; i++) {
    rows.push(['Group' + (i % 500)]); // 500 unique groups
}

function originalApproach() {
    var list = ["General", "VIP", "B2B / Partner"];
    for (var i = 1; i < rows.length; i++) {
        if(rows[i][0] && !list.includes(rows[i][0])) list.push(rows[i][0]);
    }
    return list;
}

function optimizedApproach() {
    var list = ["General", "VIP", "B2B / Partner"];
    var set = new Set(list);
    for (var i = 1; i < rows.length; i++) {
        if(rows[i][0] && !set.has(rows[i][0])) {
            set.add(rows[i][0]);
            list.push(rows[i][0]); // Or spread Set to array later
        }
    }
    return list;
}

function optimizedApproach2() {
    var list = ["General", "VIP", "B2B / Partner"];
    var set = new Set(list);
    for (var i = 1; i < rows.length; i++) {
        if(rows[i][0]) {
            set.add(rows[i][0]);
        }
    }
    return Array.from(set);
}

const t0 = performance.now();
originalApproach();
const t1 = performance.now();
console.log("Original:", t1 - t0, "ms");

const t2 = performance.now();
optimizedApproach();
const t3 = performance.now();
console.log("Optimized (push to list):", t3 - t2, "ms");

const t4 = performance.now();
optimizedApproach2();
const t5 = performance.now();
console.log("Optimized (Array.from):", t5 - t4, "ms");
