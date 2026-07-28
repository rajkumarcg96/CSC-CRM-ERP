const { res } = require('./code.gs');

describe('res function', () => {
  let mockSetMimeType;
  let mockCreateTextOutput;

  beforeEach(() => {
    mockSetMimeType = jest.fn().mockImplementation(function(mimeType) {
      this.mimeType = mimeType;
      return this;
    });

    mockCreateTextOutput = jest.fn().mockImplementation(function(text) {
      return {
        text: text,
        setMimeType: mockSetMimeType
      };
    });

    global.ContentService = {
      MimeType: {
        JSON: 'application/json'
      },
      createTextOutput: mockCreateTextOutput
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should return correct response without userObj', () => {
    const response = res('success', 'Operation successful');

    const expectedOutput = JSON.stringify({ status: 'success', message: 'Operation successful' });

    expect(mockCreateTextOutput).toHaveBeenCalledWith(expectedOutput);
    expect(response.text).toBe(expectedOutput);
    expect(mockSetMimeType).toHaveBeenCalledWith('application/json');
    expect(response.mimeType).toBe('application/json');
  });

  it('should return correct response with userObj', () => {
    const user = { id: 1, name: 'Test User' };
    const response = res('success', 'User found', user);

    const expectedOutput = JSON.stringify({ status: 'success', message: 'User found', user: user });

    expect(mockCreateTextOutput).toHaveBeenCalledWith(expectedOutput);
    expect(response.text).toBe(expectedOutput);
    expect(mockSetMimeType).toHaveBeenCalledWith('application/json');
    expect(response.mimeType).toBe('application/json');
  });
});
