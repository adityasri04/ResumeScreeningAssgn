# OpenAI API Key Setup

## Quick Setup

To use the Resume Screening Tool, you need to add your OpenAI API key.

### Step 1: Get Your API Key

1. Go to https://platform.openai.com/api-keys
2. Sign in or create an account
3. Click "Create new secret key"
4. Copy the key (it starts with `sk-`)

### Step 2: Add the Key to Your Project

Edit the file: `backend/.env`

Replace this line:
```
OPENAI_API_KEY=your_openai_api_key_here
```

With your actual key:
```
OPENAI_API_KEY=sk-your-actual-key-here
```

### Step 3: Restart the Backend

The backend will automatically reload, but if it doesn't, restart it:

```bash
# Stop the current backend (Ctrl+C in the terminal running it)
# Then restart:
cd backend
npm run dev
```

### Step 4: Test

1. Refresh your browser at http://localhost:3000
2. Try uploading a resume again
3. It should now work!

## Troubleshooting

### "OpenAI API key not configured" Error

- Make sure the `.env` file is in the `backend/` directory
- Make sure the key starts with `sk-`
- Make sure there are no extra spaces or quotes around the key
- Restart the backend server after adding the key

### "Insufficient quota" Error

- Check your OpenAI account has credits
- Visit https://platform.openai.com/account/billing

### Still Not Working?

1. Check the backend logs for detailed error messages
2. Verify the `.env` file format is correct
3. Make sure you're editing the right `.env` file (in `backend/` directory)

