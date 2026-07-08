const fs = require('fs');
const vm = require('vm');

describe('res function', () => {
  let context;

  beforeEach(() => {
    // Mock ContentService
    const ContentService = {
      MimeType: {
        JSON: 'JSON'
      },
      createTextOutput: jest.fn().mockImplementation((content) => {
        return {
          content,
          setMimeType: jest.fn().mockImplementation(function (mimeType) {
            this.mimeType = mimeType;
            return this;
          })
        };
      })
    };

    context = {
      ContentService: ContentService,
      JSON: JSON
    };

    vm.createContext(context);
    const code = fs.readFileSync('code.gs', 'utf8');
    vm.runInContext(code, context);
  });

  test('should return formatted JSON response with status and message', () => {
    const result = context.res('success', 'Test message');

    expect(context.ContentService.createTextOutput).toHaveBeenCalledWith(
      JSON.stringify({ status: 'success', message: 'Test message' })
    );
    expect(result.content).toBe(JSON.stringify({ status: 'success', message: 'Test message' }));
    expect(result.mimeType).toBe('JSON');
  });

  test('should include userObj in output if provided', () => {
    const userObj = { name: 'John Doe', role: 'Admin' };
    const result = context.res('success', 'Login successful', userObj);

    expect(context.ContentService.createTextOutput).toHaveBeenCalledWith(
      JSON.stringify({ status: 'success', message: 'Login successful', user: userObj })
    );
    expect(result.content).toBe(JSON.stringify({ status: 'success', message: 'Login successful', user: userObj }));
    expect(result.mimeType).toBe('JSON');
  });

  test('should handle null/empty userObj gracefully', () => {
    const result = context.res('error', 'Something went wrong', null);

    expect(context.ContentService.createTextOutput).toHaveBeenCalledWith(
      JSON.stringify({ status: 'error', message: 'Something went wrong' })
    );
    expect(result.content).toBe(JSON.stringify({ status: 'error', message: 'Something went wrong' }));
  });
});
