function doGet(e) {
  var action = e.parameter.action;
  
  if (action === 'getQuiz') {
    var sheetId = e.parameter.sheetId;
    if (!sheetId) return ContentService.createTextOutput(JSON.stringify({success: false, error: "Missing sheetId"})).setMimeType(ContentService.MimeType.JSON);
    var result = getQuizDataNative(sheetId);
    return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
  }
  
  if (e.parameter.page === 'teacher') {
    return HtmlService.createHtmlOutputFromFile('teacher')
        .setTitle('Teacher Dashboard')
        .addMetaTag('viewport', 'width=device-width, initial-scale=1')
        .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  } else if (e.parameter.page === 'avatar') {
    return HtmlService.createHtmlOutputFromFile('avatar')
        .setTitle('Avatar Studio')
        .addMetaTag('viewport', 'width=device-width, initial-scale=1')
        .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  } else {
    return HtmlService.createHtmlOutputFromFile('student')
        .setTitle('Gamified Quiz')
        .addMetaTag('viewport', 'width=device-width, initial-scale=1')
        .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  }
}

function doPost(e) {
  try {
    var payload = JSON.parse(e.postData.contents);
    if (payload.action === 'create') {
      var result = createQuizNative(payload.quizTitle, payload.quizData, payload.gachaConfig, payload.masterDbId);
      return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
    }
    else if (payload.action === 'submit') {
      var result = submitNative(payload.sheetId, payload.name, payload.score, payload.totalQuestions, payload.answers, payload.email);
      return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
    }
    else if (payload.action === 'register') {
      var result = registerNative(payload.masterDbId, payload.email, payload.name, payload.password);
      return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
    }
    else if (payload.action === 'login') {
      var result = loginNative(payload.masterDbId, payload.email, payload.password);
      return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
    }
    return ContentService.createTextOutput(JSON.stringify({success: false, error: "Unknown action"})).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({success: false, error: err.toString()})).setMimeType(ContentService.MimeType.JSON);
  }
}

function _initMasterDb(masterDbId) {
  if (!masterDbId) return null;
  try {
    var db = SpreadsheetApp.openById(masterDbId);
    var userSheet = db.getSheetByName('Users');
    if (!userSheet) {
      userSheet = db.insertSheet('Users');
      userSheet.getRange("A1:D1").setValues([["Email", "Name", "Password", "InventoryJSON"]]);
      userSheet.getRange("A1:D1").setFontWeight("bold");
    }
    return userSheet;
  } catch(e) {
    return null;
  }
}

function registerNative(masterDbId, email, name, password) {
  var userSheet = _initMasterDb(masterDbId);
  if (!userSheet) return { success: false, error: "Master Database tidak valid atau belum disetting oleh guru." };
  
  var data = userSheet.getDataRange().getValues();
  for (var i=1; i<data.length; i++) {
    if (data[i][0] === email) return { success: false, error: "Email sudah terdaftar. Silakan gunakan mode Login." };
  }
  userSheet.appendRow([email, name, password, "[]"]);
  return { success: true, name: name };
}

function loginNative(masterDbId, email, password) {
  var userSheet = _initMasterDb(masterDbId);
  if (!userSheet) return { success: false, error: "Master Database tidak valid." };
  
  var data = userSheet.getDataRange().getValues();
  for (var i=1; i<data.length; i++) {
    if (data[i][0] === email) {
      if (data[i][2] === password) return { success: true, name: data[i][1], inventory: JSON.parse(data[i][3] || "[]") };
      else return { success: false, error: "Password salah!" };
    }
  }
  return { success: false, error: "Email tidak ditemukan. Silakan gunakan mode Register." };
}

function getQuizDataNative(sheetId) {
  try {
    var ss = SpreadsheetApp.openById(sheetId);
    var configSheet = ss.getSheetByName('QuizConfig');
    if (!configSheet) throw new Error("QuizConfig sheet not found.");
    
    var dataStr = configSheet.getRange("A2").getValue();
    var masterDbId = configSheet.getRange("D2").getValue() || null;
    return { success: true, quizData: JSON.parse(dataStr), masterDbId: masterDbId };
  } catch (err) {
    return { success: false, error: err.toString() };
  }
}

function createQuizNative(quizTitle, quizData, gachaConfig, masterDbId) {
  try {
    var ss = SpreadsheetApp.create(quizTitle || 'Gamified Quiz');
    var sheetId = ss.getId();
    
    var configSheet = ss.getSheets()[0];
    configSheet.setName('QuizConfig');
    configSheet.getRange("A1:D2").setValues([
      ["Quiz JSON Data", "Gacha Config", "Super Rare Claimed", "Master DB ID"], 
      [JSON.stringify(quizData), JSON.stringify(gachaConfig || {}), "AVAILABLE", masterDbId || ""]
    ]);
    
    var respSheet = ss.insertSheet('Responses');
    var headers = ["Timestamp", "Student Name", "Email", "Score", "Gacha Item"];
    for (var i = 0; i < quizData.length; i++) headers.push("Q" + (i+1));
    respSheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    respSheet.getRange(1, 1, 1, headers.length).setFontWeight("bold");
    respSheet.setFrozenRows(1);
    configSheet.hideSheet();
    
    return { success: true, sheetUrl: ss.getUrl(), sheetId: sheetId, shareUrl: ScriptApp.getService().getUrl() + "?id=" + sheetId };
  } catch (err) { return { success: false, error: err.toString() }; }
}

function submitNative(sheetId, name, score, total, answers, email) {
  try {
    var ss = SpreadsheetApp.openById(sheetId);
    var respSheet = ss.getSheetByName('Responses');
    var configSheet = ss.getSheetByName('QuizConfig');
    if (!respSheet || !configSheet) throw new Error("Missing required sheets.");
    
    var gachaConfigStr = configSheet.getRange("B2").getValue();
    var gachaConfig = gachaConfigStr ? JSON.parse(gachaConfigStr) : null;
    var masterDbId = configSheet.getRange("D2").getValue();
    var awardedItem = null;

    if (gachaConfig) {
      var scorePct = (score / total) * 100;
      var category = "trash";
      if (scorePct >= 90) {
        var claimStatus = configSheet.getRange("C2").getValue();
        var isSuperRareClaimed = (claimStatus === "CLAIMED" || claimStatus === true || claimStatus === "TRUE");
        if (!isSuperRareClaimed && gachaConfig.superRare && gachaConfig.superRare.length > 0) {
          if (Math.random() < 0.20) { category = "superRare"; configSheet.getRange("C2").setValue("CLAIMED"); } else { category = "rare"; }
        } else { category = "rare"; }
      } else if (scorePct >= 70) { category = "mid"; }
      
      var possibleItems = gachaConfig[category];
      if (possibleItems && possibleItems.length > 0) {
         awardedItem = { category: category, url: possibleItems[Math.floor(Math.random() * possibleItems.length)] };
      }
    }

    if (awardedItem && masterDbId && email) {
       var userSheet = _initMasterDb(masterDbId);
       if (userSheet) {
          var data = userSheet.getDataRange().getValues();
          for (var i=1; i<data.length; i++) {
            if (data[i][0] === email) {
               var inv = JSON.parse(data[i][3] || "[]");
               inv.push(awardedItem.url);
               userSheet.getRange(i+1, 4).setValue(JSON.stringify(inv));
               break;
            }
          }
       }
    }
    
    var rowData = [new Date(), name, email || "Unknown", score + " / " + total];
    if (awardedItem) rowData.push(awardedItem.category); else rowData.push("");
    rowData = rowData.concat(answers);
    respSheet.appendRow(rowData);
    return { success: true, gachaItem: awardedItem };
  } catch (err) { return { success: false, error: err.toString() }; }
}
