// Configuration
const SPREADSHEET_ID = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
const SHEET_NAME = 'Sheet1'; // Change this if you renamed your sheet
const BATCH_SIZE = 100; // Number of threads to process per run

/**
 * One-time setup to store your spreadsheet ID securely
 * Each user runs this once with their own spreadsheet ID
 * 
 * INSTRUCTIONS:
 * 1. Replace 'YOUR_SPREADSHEET_ID_HERE' with your actual spreadsheet ID
 * 2. Run this function once
 * 3. After running, you can remove or comment out your spreadsheet ID from this function
 */
function setSpreadsheetId() {
  const spreadsheetId = 'YOUR_SPREADSHEET_ID_HERE'; // Replace with your spreadsheet ID
  PropertiesService.getScriptProperties().setProperty('SPREADSHEET_ID', spreadsheetId);
  Logger.log('Spreadsheet ID saved successfully!');
}

/**
 * Main function to process and label emails
 * Run this function manually or set up a time-based trigger
 */
function processEmails() {
  try {
    Logger.log('Starting email processing...');
    
    // Check if spreadsheet ID is configured
    if (!SPREADSHEET_ID) {
      throw new Error('Spreadsheet ID not configured. Please run setSpreadsheetId() first.');
    }
    
    // Get labeling rules from the spreadsheet
    const rules = getLabelingRules();
    Logger.log(`Loaded ${rules.length} labeling rules`);
    
    // Process unread emails
    const threads = GmailApp.search('is:unread', 0, BATCH_SIZE);
    Logger.log(`Found ${threads.length} unread threads to process`);
    
    let labeledCount = 0;
    
    // Process each thread
    threads.forEach(thread => {
      const messages = thread.getMessages();
      const firstMessage = messages[0];
      const sender = firstMessage.getFrom();
      
      // Extract email address from sender (handles "Name <email@domain.com>" format)
      const senderEmail = extractEmail(sender);
      
      // Check if sender matches any rule
      rules.forEach(rule => {
        if (senderEmail.toLowerCase() === rule.senderEmail.toLowerCase()) {
          const label = getOrCreateLabel(rule.labelName);
          label.addToThread(thread);
          Logger.log(`Labeled thread "${thread.getFirstMessageSubject()}" with "${rule.labelName}"`);
          labeledCount++;
        }
      });
    });
    
    Logger.log(`Processing complete. Labeled ${labeledCount} threads.`);
    
  } catch (error) {
    Logger.log(`Error: ${error.message}`);
    throw error;
  }
}

/**
 * Reads labeling rules from the Google Sheet
 * Returns an array of objects with labelName and senderEmail
 */
function getLabelingRules() {
  try {
    const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = spreadsheet.getSheetByName(SHEET_NAME);
    
    if (!sheet) {
      throw new Error(`Sheet "${SHEET_NAME}" not found`);
    }
    
    // Get all data from the sheet (skip header row)
    const data = sheet.getDataRange().getValues();
    const rules = [];
    
    // Start from row 1 (index 1) to skip headers
    for (let i = 1; i < data.length; i++) {
      const labelName = data[i][0];
      const senderEmail = data[i][1];
      
      // Skip empty rows
      if (labelName && senderEmail) {
        rules.push({
          labelName: labelName.toString().trim(),
          senderEmail: senderEmail.toString().trim()
        });
      }
    }
    
    return rules;
    
  } catch (error) {
    Logger.log(`Error reading spreadsheet: ${error.message}`);
    throw error;
  }
}

/**
 * Gets an existing label or creates it if it doesn't exist
 * Supports nested labels (e.g., "Work/Projects")
 */
function getOrCreateLabel(labelName) {
  let label = GmailApp.getUserLabelByName(labelName);
  
  if (!label) {
    label = GmailApp.createLabel(labelName);
    Logger.log(`Created new label: "${labelName}"`);
  }
  
  return label;
}

/**
 * Extracts email address from sender string
 * Handles formats like "Name <email@domain.com>" or just "email@domain.com"
 */
function extractEmail(sender) {
  const match = sender.match(/<(.+?)>/);
  return match ? match[1] : sender;
}

/**
 * Sets up a time-based trigger to run automatically
 * Run this function once to set up automatic processing
 */
function setupTrigger() {
  // Delete existing triggers to avoid duplicates
  const triggers = ScriptApp.getProjectTriggers();
  triggers.forEach(trigger => {
    if (trigger.getHandlerFunction() === 'processEmails') {
      ScriptApp.deleteTrigger(trigger);
    }
  });
  
  // Create new trigger to run every 15 minutes
  ScriptApp.newTrigger('processEmails')
    .timeBased()
    .everyMinutes(15)
    .create();
  
  Logger.log('Trigger set up successfully. Emails will be processed every 15 minutes.');
}

/**
 * Removes the automatic trigger
 * Run this if you want to stop automatic processing
 */
function removeTrigger() {
  const triggers = ScriptApp.getProjectTriggers();
  triggers.forEach(trigger => {
    if (trigger.getHandlerFunction() === 'processEmails') {
      ScriptApp.deleteTrigger(trigger);
    }
  });
  
  Logger.log('Trigger removed. Automatic processing stopped.');
}