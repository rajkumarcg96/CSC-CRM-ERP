const { performance } = require('perf_hooks');

// Mock DOM
class MockOption {
    constructor(value) {
        this.value = value;
    }
}
class MockSelect {
    constructor() {
        this.options = [];
        this.innerHTML = "";
    }
    addOption(val) {
        this.options.push(new MockOption(val));
    }
}

const listSize = 1000;
const d = { user: { list: Array.from({length: listSize}, (_, i) => `group${i}`) } };

function runBaseline() {
    let sel1 = new MockSelect();
    let sel2 = new MockSelect();
    // populate sel2 with some initial options
    for (let i=0; i<500; i++) sel2.addOption(`group${i}`);

    const start = performance.now();

    sel1.innerHTML = "";
    d.user.list.forEach(g => {
        sel1.innerHTML += `<option value="${g}">${g}</option>`;
        if(!Array.from(sel2.options).map(o=>o.value).includes(g)) {
            sel2.innerHTML += `<option value="${g}">${g}</option>`;
            sel2.addOption(g); // simulate adding to options
        }
    });

    return performance.now() - start;
}

function runOptimized() {
    let sel1 = new MockSelect();
    let sel2 = new MockSelect();
    for (let i=0; i<500; i++) sel2.addOption(`group${i}`);

    const start = performance.now();

    sel1.innerHTML = "";
    let existingSel2Values = new Set(Array.from(sel2.options).map(o=>o.value));
    d.user.list.forEach(g => {
        sel1.innerHTML += `<option value="${g}">${g}</option>`;
        if(!existingSel2Values.has(g)) {
            sel2.innerHTML += `<option value="${g}">${g}</option>`;
            sel2.addOption(g);
            existingSel2Values.add(g);
        }
    });

    return performance.now() - start;
}

let baseTotal = 0, optTotal = 0;
const iter = 10;
for(let i=0; i<iter; i++) {
    baseTotal += runBaseline();
    optTotal += runOptimized();
}

console.log(`Baseline Avg: ${(baseTotal/iter).toFixed(2)} ms`);
console.log(`Optimized Avg: ${(optTotal/iter).toFixed(2)} ms`);
console.log(`Improvement: ${(baseTotal/optTotal).toFixed(2)}x`);
