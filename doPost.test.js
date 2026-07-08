const { doPost } = require('./code.gs');

describe('doPost API tests', () => {
  beforeEach(() => {
    // Mock ContentService
    global.ContentService = {
      MimeType: { JSON: 'JSON' },
      createTextOutput: jest.fn().mockImplementation((content) => ({
        setMimeType: jest.fn().mockImplementation((mimeType) => ({
          content,
          mimeType,
        })),
      })),
    };

    // Mock SpreadsheetApp
    global.SpreadsheetApp = {
      getActiveSpreadsheet: jest.fn().mockReturnValue({
        getSheetByName: jest.fn().mockImplementation((sheetName) => {
          if (sheetName === 'Users') {
            return {
              getDataRange: jest.fn().mockReturnValue({
                getValues: jest.fn().mockReturnValue([
                  ['ID', 'EmpId', 'Name', 'Phone', 'Password', 'Role', 'Status', 'Date', 'FName', 'Email', 'IdNum', 'Permissions', 'Photo'], // Header row
                  [1, 'EMP-1001', 'John Doe', '1234567890', 'pass123', 'Admin', 'Active', '2023-01-01', 'Doe', 'john@test.com', 'ID1', 'all', ''],
                  [2, 'EMP-1002', 'Jane Doe', '0987654321', 'pass456', 'Manager', 'Blocked', '2023-01-01', 'Doe', 'jane@test.com', 'ID2', 'all', ''],
                ]),
              }),
            };
          }
          return null;
        }),
      }),
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  test('login - success', () => {
    const e = {
      postData: {
        contents: JSON.stringify({
          action: 'login',
          data: { phone: '1234567890', password: 'pass123' },
        }),
      },
    };

    const result = doPost(e);
    const parsedContent = JSON.parse(result.content);

    expect(parsedContent.status).toBe('success');
    expect(parsedContent.message).toBe('Login Successful');
    expect(parsedContent.user).toEqual({
      name: 'John Doe',
      role: 'Admin',
      permissions: 'all'
    });
    expect(result.mimeType).toBe('JSON');
  });

  test('login - invalid credentials (wrong password)', () => {
    const e = {
      postData: {
        contents: JSON.stringify({
          action: 'login',
          data: { phone: '1234567890', password: 'wrongpass' },
        }),
      },
    };

    const result = doPost(e);
    const parsedContent = JSON.parse(result.content);

    expect(parsedContent.status).toBe('error');
    expect(parsedContent.message).toBe('Galat Mobile Number ya Password!');
  });

  test('login - invalid credentials (wrong phone)', () => {
    const e = {
      postData: {
        contents: JSON.stringify({
          action: 'login',
          data: { phone: '1111111111', password: 'pass123' },
        }),
      },
    };

    const result = doPost(e);
    const parsedContent = JSON.parse(result.content);

    expect(parsedContent.status).toBe('error');
    expect(parsedContent.message).toBe('Galat Mobile Number ya Password!');
  });

  test('login - blocked account', () => {
    const e = {
      postData: {
        contents: JSON.stringify({
          action: 'login',
          data: { phone: '0987654321', password: 'pass456' },
        }),
      },
    };

    const result = doPost(e);
    const parsedContent = JSON.parse(result.content);

    expect(parsedContent.status).toBe('error');
    expect(parsedContent.message).toBe('Account Blocked hai!');
  });

  test('server error handling', () => {
     // Mock getActiveSpreadsheet to return an object where getSheetByName throws an error
     // The try-catch block is after getActiveSpreadsheet, so the error must be thrown inside the try block
     global.SpreadsheetApp.getActiveSpreadsheet = jest.fn().mockReturnValue({
         getSheetByName: jest.fn().mockImplementation(() => {
             throw new Error('Some mock error');
         })
     });

     const e = {
      postData: {
        contents: JSON.stringify({
          action: 'login',
          data: { phone: '1234567890', password: 'pass123' },
        }),
      },
    };

    const result = doPost(e);
    const parsedContent = JSON.parse(result.content);

    expect(parsedContent.status).toBe('error');
    expect(parsedContent.message).toContain('Server Error');
  });
});
