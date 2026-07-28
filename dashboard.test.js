const fs = require('fs');
const path = require('path');

const html = fs.readFileSync(path.resolve(__dirname, './dashboard.html'), 'utf8');

// A simple mock for DOM testing
class MockElement {
    constructor(id) {
        this.id = id;
        this.value = '0';
        this.innerText = '';
    }
}

describe('calcCash', () => {
    let elements = {};

    beforeEach(() => {
        elements = {
            n500: new MockElement('n500'),
            n200: new MockElement('n200'),
            n100: new MockElement('n100'),
            n50: new MockElement('n50'),
            n20: new MockElement('n20'),
            n10: new MockElement('n10'),
            cashReceived: new MockElement('cashReceived'),
            cashReturn: new MockElement('cashReturn'),
        };

        // Mock document.getElementById
        global.document = {
            getElementById: jest.fn((id) => elements[id] || new MockElement(id))
        };

        global.currentBillAmount = 0;

        // Extract the calcCash function dynamically from the HTML file
        // This ensures we are testing the actual code and not a hardcoded copy
        const scriptMatch = html.match(/function calcCash\(\) \{[\s\S]*?\}/);
        if (!scriptMatch) {
            throw new Error('calcCash function not found in dashboard.html');
        }
        const calcCashScript = scriptMatch[0];

        // Evaluate and attach it to the global scope
        eval(`global.calcCash = ${calcCashScript.replace('function calcCash()', 'function()')}`);
    });

    test('should calculate total correctly with multiple denominations', () => {
        global.currentBillAmount = 1000;
        elements['n500'].value = '2';
        elements['n100'].value = '1';

        global.calcCash();

        expect(elements['cashReceived'].innerText).toBe('₹ 1100');
        expect(elements['cashReturn'].innerText).toBe('₹ 100');
    });

    test('should return 0 when total is exactly bill amount', () => {
        global.currentBillAmount = 500;
        elements['n500'].value = '1';

        global.calcCash();

        expect(elements['cashReceived'].innerText).toBe('₹ 500');
        expect(elements['cashReturn'].innerText).toBe('₹ 0');
    });

    test('should return 0 when total is less than bill amount', () => {
        global.currentBillAmount = 1000;
        elements['n500'].value = '1'; // Only 500 paid

        global.calcCash();

        expect(elements['cashReceived'].innerText).toBe('₹ 500');
        expect(elements['cashReturn'].innerText).toBe('₹ 0');
    });

    test('should handle empty string as zero', () => {
        global.currentBillAmount = 0;
        elements['n500'].value = '';
        elements['n100'].value = '1'; // 100 total

        global.calcCash();

        expect(elements['cashReceived'].innerText).toBe('₹ 100');
        expect(elements['cashReturn'].innerText).toBe('₹ 100');
    });
});
