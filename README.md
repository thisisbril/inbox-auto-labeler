# Inbox Auto-Labeler

A Google Apps Script that automatically labels your Gmail inbox based on sender email addresses. Manage your labeling rules in a Google Sheet without touching any code!

## Features

- 🏷️ **Automatic labeling** based on sender email addresses
- 📊 **Google Sheet integration** for easy rule management (no code changes needed)
- 🔄 **Automatic processing** every 15 minutes via triggers
- ✨ **Auto-creates labels** if they don't exist
- 🎯 **Batch processing** to stay within Gmail API quotas
- 🔒 **Secure** - keeps your credentials private using Script Properties

## Prerequisites

- A Google account with Gmail
- Node.js installed on your computer
- Basic familiarity with command line/terminal

## Setup Instructions

### 1. Install clasp (Google Apps Script CLI)

```bash
npm install -g @google/clasp
```

### 2. Enable Google Apps Script API

1. Go to [script.google.com/home/usersettings](https://script.google.com/home/usersettings)
2. Turn on "Google Apps Script API"

### 3. Login to clasp

```bash
clasp login
```

### 4. Clone This Repository

```bash
git clone https://github.com/thisisbril/inbox-auto-labeler.git
cd inbox-auto-labeler
```

### 5. Create a New Apps Script Project

```bash
clasp create --type standalone --title "Inbox Auto Labeler"
```

### 6. Create Your Labeling Rules Spreadsheet

1. Go to [sheets.google.com](https://sheets.google.com)
2. Create a new blank spreadsheet
3. Name it "Inbox Labeling Rules"
4. In the first row, add these headers:
   - Column A: **Label Name**
   - Column B: **Sender Email**
5. Add your labeling rules starting from row 2:

| Label Name | Sender Email |
|------------|--------------|
| Newsletters | newsletter@example.com |
| Social Media | notify@linkedin.com |
| Banking | alerts@yourbank.com |

6. Copy the spreadsheet ID from the URL (the long string between `/d/` and `/edit`)

### 7. Configure Your Spreadsheet ID

1. Open `Code.js` in your editor
2. In the `setSpreadsheetId()` function, replace `'YOUR_SPREADSHEET_ID_HERE'` with your actual spreadsheet ID
3. Save the file

### 8. Deploy to Google Apps Script

```bash
clasp push
```

### 9. Set Up the Script

1. Go to [script.google.com](https://script.google.com)
2. Open your "Gmail Auto Labeler" project
3. Run the `setSpreadsheetId` function first (grant permissions when asked)
4. Run the `processEmails` function to test it manually
5. Run the `setupTrigger` function to enable automatic processing every 15 minutes

### 10. Clean Up (Important for Security)

After running `setSpreadsheetId`:
1. Go back to `Code.js`
2. Change the spreadsheet ID in `setSpreadsheetId()` back to `'YOUR_SPREADSHEET_ID_HERE'`
3. Push again: `clasp push`

This ensures your personal spreadsheet ID doesn't remain in your local code.

## Usage

### Adding New Rules

Simply add new rows to your Google Sheet with the label name and sender email. No code changes needed!

### Manual Processing

In the Apps Script editor, run the `processEmails` function anytime you want to manually process your inbox.

### Stopping Automatic Processing

Run the `removeTrigger` function in the Apps Script editor.

## How It Works

1. The script reads labeling rules from your Google Sheet
2. It searches for unread emails in your inbox (processes 100 at a time)
3. For each email, it checks if the sender matches any rule
4. If there's a match, it applies the corresponding label
5. If the label doesn't exist, it creates it automatically
6. The trigger runs this process every 15 minutes

## Configuration

You can customize these settings in `Code.js`:

- `SHEET_NAME`: The name of your sheet (default: 'Sheet1')
- `BATCH_SIZE`: Number of threads to process per run (default: 100)
- Trigger frequency: Modify in `setupTrigger()` (default: every 15 minutes)

## Troubleshooting

**"Spreadsheet ID not configured" error:**
- Make sure you've run the `setSpreadsheetId()` function first

**No emails being labeled:**
- Check that your spreadsheet has the correct headers
- Verify sender email addresses match exactly (case-insensitive)
- Check the execution logs in Apps Script editor for details

**Permission errors:**
- Re-run the script and grant all requested permissions
- Make sure the spreadsheet is accessible with your Google account

## Future Enhancements

Some ideas for extending this project:
- Keyword-based labeling (check email subject/body)
- Subject line pattern matching
- Mark emails as read after labeling
- Archive emails after labeling
- Exclusion rules (don't label from certain senders)

## Contributing

Feel free to fork this repository and submit pull requests with improvements!

## License

MIT License - feel free to use this for personal or commercial projects.

## Author

Created as a learning project to automate Gmail inbox organization.

---

**Note:** This script processes only unread emails to avoid re-processing. If you want to label existing emails, temporarily modify the search query in `processEmails()` from `'is:unread'` to your desired criteria.