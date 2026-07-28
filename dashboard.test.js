const fs = require('fs');
const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');

describe('calcTotal', () => {
    let dom;
    let window;
    let document;

    beforeEach(() => {
        const html = fs.readFileSync(path.resolve(__dirname, 'dashboard.html'), 'utf8');

        // Suppress unhandled jsdom errors like navigation, etc.
        const virtualConsole = new VirtualConsole();
        virtualConsole.on("error", () => {
          // No-op to skip console errors
        });
        virtualConsole.on("warn", () => {
          // No-op
        });

        dom = new JSDOM(html, {
            runScripts: 'dangerously',
            url: 'http://localhost',
            virtualConsole,
            beforeParse(win) {
                // Mock localStorage
                win.localStorage = {
                    getItem: jest.fn((key) => {
                        if (key === 'gyanRole') return 'Admin';
                        if (key === 'gyanUser') return 'testUser';
                        if (key === 'gyanToken') return 'mockToken';
                        return null;
                    }),
                    setItem: jest.fn(),
                    removeItem: jest.fn()
                };

                // Mock fetch to avoid "fetch is not defined" error
                win.fetch = jest.fn(() => Promise.resolve({
                    json: () => Promise.resolve({ status: "success", user: { list: [] } })
                }));
            }
        });
        window = dom.window;
        document = window.document;
    });

    test('should calculate total correctly with valid numbers', () => {
        document.getElementById('tAppFee').value = '100';
        document.getElementById('tBankFee').value = '50';
        document.getElementById('tServFee').value = '25';

        window.calcTotal();

        expect(document.getElementById('tTotal').value).toBe('175');
    });

    test('should handle empty fields as 0', () => {
        document.getElementById('tAppFee').value = '';
        document.getElementById('tBankFee').value = '50';
        document.getElementById('tServFee').value = '';

        window.calcTotal();

        expect(document.getElementById('tTotal').value).toBe('50');
    });

    test('should handle non-numeric inputs as 0', () => {
        document.getElementById('tAppFee').value = 'abc';
        document.getElementById('tBankFee').value = '50';
        document.getElementById('tServFee').value = 'xyz';

        window.calcTotal();

        expect(document.getElementById('tTotal').value).toBe('50');
    });

    test('should handle negative numbers', () => {
        document.getElementById('tAppFee').value = '-10';
        document.getElementById('tBankFee').value = '50';
        document.getElementById('tServFee').value = '0';

        window.calcTotal();

        expect(document.getElementById('tTotal').value).toBe('40');
    });
});
