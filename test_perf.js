// Mock Google Apps Script SpreadsheetApp
const MOCK_ROWS = 10000;
let getValuesCalls = 0;
let getSheetCalls = 0;
let mockSheet = {
    getDataRange: function() {
        return {
            getValues: function() {
                getValuesCalls++;
                let rows = [];
                rows.push(["Header 0", "Header 1", "Header 2", "Header 3", "Header 4", "Header 5", "Header 6", "Header 7", "Header 8", "Header 9", "Header 10", "Header 11", "Header 12"]);
                for (let i = 1; i < MOCK_ROWS; i++) {
                    let phone = "123456789" + i;
                    rows.push([i, "Emp-"+i, "Name-"+i, phone, "Pass", "Staff", "Active", "...", "...", "...", "...", "{}", "URL"]);
                }
                return rows;
            }
        };
    },
    getRange: function(row, col) {
        return {
            setValue: function(val) { /* do nothing */ }
        };
    },
    deleteRow: function(row) { /* do nothing */ }
};

let ss = {
    getSheetByName: function(name) {
        getSheetCalls++;
        return mockSheet;
    }
};

function res(status, msg) { return { status, msg }; }

function testOld(action, data) {
    if (action == "updatePermissions") { var sheet=ss.getSheetByName("Users"); var rows=sheet.getDataRange().getValues(); for(var i=1;i<rows.length;i++){ if(rows[i][3].toString()===data.phone.toString()){ sheet.getRange(i+1,12).setValue(data.newPermissions); return res("success","Settings Updated!"); } } }
    if (action == "deleteStaff") { var sheet=ss.getSheetByName("Users"); var rows=sheet.getDataRange().getValues(); for(var i=1;i<rows.length;i++){ if(rows[i][3].toString()===data.phone.toString()){ sheet.deleteRow(i+1); return res("success","Staff Deleted!"); } } }
    if (action == "updateStaffRole") { var sheet=ss.getSheetByName("Users"); var rows=sheet.getDataRange().getValues(); for(var i=1;i<rows.length;i++){ if(rows[i][3].toString()===data.phone.toString()){ sheet.getRange(i+1,6).setValue(data.newRole); return res("success","Role Updated!"); } } }
    if (action == "toggleStaffStatus") { var sheet=ss.getSheetByName("Users"); var rows=sheet.getDataRange().getValues(); for(var i=1;i<rows.length;i++){ if(rows[i][3].toString()===data.phone.toString()){ var newStatus=rows[i][6]==="Active"?"Blocked":"Active"; sheet.getRange(i+1,7).setValue(newStatus); return res("success","Status updated"); } } }
}

function testNew(action, data) {
    if (["updatePermissions", "deleteStaff", "updateStaffRole", "toggleStaffStatus"].includes(action)) {
        var sheet = ss.getSheetByName("Users");
        var rows = sheet.getDataRange().getValues();
        var targetPhone = data.phone.toString();
        for (var i = 1; i < rows.length; i++) {
            if (rows[i][3].toString() === targetPhone) {
                if (action == "updatePermissions") { sheet.getRange(i + 1, 12).setValue(data.newPermissions); return res("success", "Settings Updated!"); }
                if (action == "deleteStaff") { sheet.deleteRow(i + 1); return res("success", "Staff Deleted!"); }
                if (action == "updateStaffRole") { sheet.getRange(i + 1, 6).setValue(data.newRole); return res("success", "Role Updated!"); }
                if (action == "toggleStaffStatus") { var newStatus = rows[i][6] === "Active" ? "Blocked" : "Active"; sheet.getRange(i + 1, 7).setValue(newStatus); return res("success", "Status updated"); }
            }
        }
    }
}

let target = "123456789" + (MOCK_ROWS - 1); // Worst case
let iters = 200;

console.log("Warming up...");
testOld("toggleStaffStatus", { phone: target });
testNew("toggleStaffStatus", { phone: target });

getValuesCalls = 0;
let start = performance.now();
for(let i=0; i<iters; i++) {
    // Testing Old for an action that falls through all previous if conditions
    // Actually, in testOld, if action="toggleStaffStatus", it checks all 4 if conditions.
    // It doesn't use `else if`. However, because it matches "toggleStaffStatus", it evaluates the first 3 if conditions, which are false.
    // Then it evaluates the 4th, which is true.
    testOld("toggleStaffStatus", { phone: target });
}
let end = performance.now();
console.log(`Old Time: ${end - start} ms`);
console.log(`Old getValuesCalls: ${getValuesCalls}`);

getValuesCalls = 0;
start = performance.now();
for(let i=0; i<iters; i++) {
    testNew("toggleStaffStatus", { phone: target });
}
end = performance.now();
console.log(`New Time: ${end - start} ms`);
console.log(`New getValuesCalls: ${getValuesCalls}`);
