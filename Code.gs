/* *******************************************************
 * [SPX] DANH SÁCH KIỂM TRA HÀNG NGÀY - Phiên bản nâng cao với Quyền và Quyền hạn
 * Phiên bản: 2.5 - Tháng 10 năm 2025
 *
 * Đặc trưng:
 * - Xác thực tài khoản Google (Session.getActiveUser())
 * - Phân quyền theo vai trò (Quản trị viên/Người dùng)
 * - Kiểm soát truy cập dựa trên trung tâm
 * - Ghi nhật ký kiểm tra đầy đủ
 * - Các mô-đun nâng cao: Quản trị, Báo cáo, Đánh dấu, Nhật ký truy cập
 * ******************************************************* */

/* ====== CẤU HÌNH ====== */
var SPREADSHEET_ID = '1xW0gt54PxtywL-gOgwJ325Sdl3F2-cu5LGs6mO3ai1o'; // CẬP NHẬT ĐIỀU NÀY

var SHEET_NAMES = {
  DATA: 'ChecklistData',
  NOTES: 'NotesData',
  TEMPLATE: 'TaskTemplate',
  TPL_BY_HUB: 'TaskTemplateByHub',
  PRESENCE: 'Presence',
  AUDIT: 'AuditLog',
  CONFIG: 'UIConfig',
  PERMISSIONS: 'UserPermissions', // MỚI
  REPORT_CACHE: 'ReportCache', // MỚI
  QA: 'QAData' // MỚI - Mô-đun hỏi đáp
};

// Hàm helper để format date
function formatDate(date) {
  if (!date) return '';
  try {
    if (typeof date === 'string') return date;
    return Utilities.formatDate(new Date(date), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss');
  } catch (e) {
    return String(date);
  }
}

// Hàm ping để test
function ping() {
  return 'pong';
}

// Hàm doGet - Entry point
function doGet(e) {
  var template = HtmlService.createTemplateFromFile('index');
  var html = template.evaluate();

  return html
    .setTitle('[SPX] DANH SÁCH KIỂM TRA HÀNG NGÀY')
    .setFaviconUrl('https://images.seeklogo.com/logo-png/49/1/spx-express-indonesia-logo-png_seeklogo-499970.png')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

// Hàm whoami - Kiểm tra người dùng hiện tại
function whoami() {
  try {
    var user = Session.getActiveUser();
    var email = user.getEmail();

    if (!email) {
      return { error: 'Không được xác thực' };
    }

    return {
      email: email,
      role: 'admin', // Tạm thời set admin để test
      hubs: ['ALL'],
      displayName: email.split('@')[0],
      photoUrl: ''
    };

  } catch (e) {
    Logger.log('whoami error: ' + e.toString());
    return { error: 'Lỗi xác thực: ' + e.toString() };
  }
}

// Hàm setupSheets - Thiết lập các sheets cần thiết
function setupSheets() {
  try {
    var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    var currentUser = Session.getActiveUser();
    var userEmail = currentUser.getEmail() || 'admin@example.com';
    var displayName = userEmail.split('@')[0];

    // Tạo sheet DATA nếu chưa có
    if (!ss.getSheetByName(SHEET_NAMES.DATA)) {
      var dataSheet = ss.insertSheet(SHEET_NAMES.DATA);
      dataSheet.appendRow(['StorageKey', 'Data', 'LastModified', 'ModifiedBy']);
      Logger.log('Created DATA sheet');
    }

    // Tạo sheet PERMISSIONS nếu chưa có
    if (!ss.getSheetByName(SHEET_NAMES.PERMISSIONS)) {
      var permSheet = ss.insertSheet(SHEET_NAMES.PERMISSIONS);
      permSheet.appendRow(['Email', 'Hub', 'Role', 'Active', 'DisplayName', 'PhotoUrl', 'LastAccess', 'CreatedAt']);
      permSheet.appendRow([userEmail, 'ALL', 'admin', 'TRUE', displayName, '', new Date(), new Date()]);
      Logger.log('Created PERMISSIONS sheet with admin: ' + userEmail);
    }

    // Tạo sheet TEMPLATE nếu chưa có
    if (!ss.getSheetByName(SHEET_NAMES.TEMPLATE)) {
      var tplSheet = ss.insertSheet(SHEET_NAMES.TEMPLATE);
      tplSheet.appendRow(['Category', 'Text', 'IsLead', 'Link', 'Info']);
      tplSheet.appendRow(['Đầu Ca', 'Chấm công', 'TRUE', '', 'Kiểm tra hệ thống chấm công']);
      Logger.log('Created TEMPLATE sheet');
    }

    // Tạo các sheet khác
    if (!ss.getSheetByName(SHEET_NAMES.AUDIT)) {
      var auditSheet = ss.insertSheet(SHEET_NAMES.AUDIT);
      auditSheet.appendRow(['Timestamp', 'Email', 'Action', 'Hub', 'Details', 'SessionInfo']);
      Logger.log('Created AUDIT sheet');
    }

    if (!ss.getSheetByName(SHEET_NAMES.CONFIG)) {
      var configSheet = ss.insertSheet(SHEET_NAMES.CONFIG);
      configSheet.appendRow(['Key', 'Value']);
      configSheet.appendRow(['app_name', '[SPX] DANH SÁCH KIỂM TRA HÀNG NGÀY']);
      Logger.log('Created CONFIG sheet');
    }

    Logger.log('Setup completed successfully');
    return 'Setup hoàn tất';

  } catch (e) {
    Logger.log('setupSheets error: ' + e.toString());
    throw e;
  }
}
