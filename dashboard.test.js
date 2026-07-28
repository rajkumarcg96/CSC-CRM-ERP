const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

describe('calcBankingTotal', () => {
    let window;
    let document;

    beforeEach(() => {
        // Read the HTML file content
        const html = fs.readFileSync(path.resolve(__dirname, 'dashboard.html'), 'utf8');

        // Setup JSDOM
        const dom = new JSDOM(html, {
            runScripts: "dangerously",
            url: "http://localhost/", // Prevent some jsdom warnings
            beforeParse(window) {
                // Mock localStorage for inline scripts that execute immediately
                window.localStorage = {
                    getItem: () => null,
                    setItem: () => {},
                    removeItem: () => {},
                    clear: () => {}
                };
            }
        });

        // Hide jsdom virtual console errors (mostly due to missing external resources)
        dom.window._virtualConsole.removeAllListeners("jsdomError");
        dom.window._virtualConsole.on("jsdomError", () => {}); // Catch and ignore

        window = dom.window;
        document = window.document;
    });

    test('should calculate total correctly with valid inputs', () => {
        const bankAmt = document.getElementById('bankAmt');
        const bankCharge = document.getElementById('bankCharge');
        const bankTotal = document.getElementById('bankTotal');

        bankAmt.value = "100";
        bankCharge.value = "10";

        window.calcBankingTotal();

        expect(bankTotal.value).toBe("110");
    });

    test('should handle empty inputs as 0', () => {
        const bankAmt = document.getElementById('bankAmt');
        const bankCharge = document.getElementById('bankCharge');
        const bankTotal = document.getElementById('bankTotal');

        bankAmt.value = "";
        bankCharge.value = "";

        window.calcBankingTotal();

        expect(bankTotal.value).toBe("0");
    });

    test('should handle non-numeric inputs gracefully (treat as 0 by Number())', () => {
        const bankAmt = document.getElementById('bankAmt');
        const bankCharge = document.getElementById('bankCharge');
        const bankTotal = document.getElementById('bankTotal');

        bankAmt.value = "abc";
        bankCharge.value = "def";

        window.calcBankingTotal();

        expect(bankTotal.value).toBe("0"); // Number("abc") is NaN, NaN || 0 is 0
    });

    test('should handle mixed inputs (valid and empty/invalid)', () => {
        const bankAmt = document.getElementById('bankAmt');
        const bankCharge = document.getElementById('bankCharge');
        const bankTotal = document.getElementById('bankTotal');

        bankAmt.value = "500";
        bankCharge.value = "invalid";

        window.calcBankingTotal();

        expect(bankTotal.value).toBe("500");

        bankAmt.value = "";
        bankCharge.value = "50";

        window.calcBankingTotal();

        expect(bankTotal.value).toBe("50");
    });

    test('should handle decimal inputs correctly', () => {
        const bankAmt = document.getElementById('bankAmt');
        const bankCharge = document.getElementById('bankCharge');
        const bankTotal = document.getElementById('bankTotal');

        bankAmt.value = "100.50";
        bankCharge.value = "5.25";

        window.calcBankingTotal();

        expect(bankTotal.value).toBe("105.75");
    });
});
