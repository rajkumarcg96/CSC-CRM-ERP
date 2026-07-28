const crypto = require('crypto');
const fs = require('fs');

global.PropertiesService = {
  getScriptProperties: () => ({
    getProperty: (key) => 'default_secret'
  })
};

global.Utilities = {
  computeHmacSha256Signature: (value, key) => {
    const hmac = crypto.createHmac('sha256', key);
    hmac.update(value);
    return hmac.digest(); // Return buffer (byte array equivalent)
  },
  base64EncodeWebSafe: (buffer) => {
    return buffer.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
};

let usersSheetData = [
  ["Headers", "ID", "Name", "Phone", "Password", "Role", "Status"],
  ["1", "EMP-1001", "Alice Plain", "1234567890", "plain123", "Admin", "Active"],
  ["2", "EMP-1002", "Bob Hashed", "0987654321", global.Utilities.base64EncodeWebSafe(global.Utilities.computeHmacSha256Signature("hash123", "default_secret")), "Manager", "Active"],
];

let appendedRows = [];
let setValuesLog = [];

global.SpreadsheetApp = {
  getActiveSpreadsheet: () => ({
    getSheetByName: (name) => {
      if (name === "Users") {
        return {
          getDataRange: () => ({
            getValues: () => usersSheetData
          }),
          getLastRow: () => usersSheetData.length,
          appendRow: (row) => {
            appendedRows.push(row);
          },
          getRange: (row, col) => ({
            setValue: (val) => {
              setValuesLog.push({row, col, val});
            }
          })
        };
      }
      return null;
    }
  })
};

global.ContentService = {
  MimeType: { JSON: 'JSON' },
  createTextOutput: (text) => ({
    setMimeType: (type) => text
  })
};

// Load the code.gs script
const codeGs = fs.readFileSync('code.gs', 'utf8');
eval(codeGs);

function testLogin(phone, password, expectedStatus) {
  const e = {
    postData: {
      contents: JSON.stringify({
        action: 'login',
        data: { phone, password }
      })
    }
  };
  const result = JSON.parse(doPost(e));
  if (result.status !== expectedStatus) {
    throw new Error(`Login failed for ${phone}: expected ${expectedStatus}, got ${result.status}`);
  }
  return result;
}

function testAddUser() {
  const e = {
    postData: {
      contents: JSON.stringify({
        action: 'addUser',
        data: {
          fullName: 'Charlie New',
          phone: '1112223333',
          password: 'newpassword',
          role: 'Operator',
          fName: '', email: '', idNum: '', photoData: ''
        }
      })
    }
  };
  const result = JSON.parse(doPost(e));
  if (result.status !== 'success') {
    throw new Error(`AddUser failed`);
  }
}

try {
  console.log("Testing plaintext login (migration)...");
  testLogin("1234567890", "plain123", "success");
  if (setValuesLog.length === 0 || setValuesLog[0].val !== global.Utilities.base64EncodeWebSafe(global.Utilities.computeHmacSha256Signature("plain123", "default_secret"))) {
    throw new Error("Migration failed to write hashed password!");
  }
  console.log("Plaintext login and migration passed.");

  console.log("Testing hashed login...");
  testLogin("0987654321", "hash123", "success");
  console.log("Hashed login passed.");

  console.log("Testing wrong password...");
  testLogin("0987654321", "wrong123", "error");
  console.log("Wrong password test passed.");

  console.log("Testing addUser...");
  testAddUser();
  if (appendedRows.length === 0) {
    throw new Error("AddUser failed to append row.");
  }
  const expectedHash = global.Utilities.base64EncodeWebSafe(global.Utilities.computeHmacSha256Signature("newpassword", "default_secret"));
  if (appendedRows[0][4] !== expectedHash) {
    throw new Error(`AddUser stored incorrect password. Expected ${expectedHash}, got ${appendedRows[0][4]}`);
  }
  console.log("AddUser passed.");

  console.log("All tests passed!");
} catch (err) {
  console.error("Test failed:", err);
  process.exit(1);
}
