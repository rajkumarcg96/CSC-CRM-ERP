const { doPost, res } = require('./code.gs');

describe('doPost Error Path', () => {
  it('should return an error response for malformed JSON', () => {
    // We need to mock ContentService since res() uses it
    global.ContentService = {
      createTextOutput: jest.fn().mockReturnThis(),
      setMimeType: jest.fn().mockReturnThis(),
      MimeType: { JSON: 'JSON' }
    };

    const invalidE = {
      postData: {
        contents: "malformed json"
      }
    };

    const response = doPost(invalidE);

    expect(ContentService.createTextOutput).toHaveBeenCalled();
    const outputArg = ContentService.createTextOutput.mock.calls[0][0];
    const outputObj = JSON.parse(outputArg);

    expect(outputObj.status).toBe('error');
    expect(outputObj.message).toMatch(/Server Error/);
  });
});
