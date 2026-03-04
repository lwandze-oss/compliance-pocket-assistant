# SA Compliance Pocket Assistant

Mobile-first compliance app for South African SMMEs.
SARS deadlines · POPIA scanner · Labour Law chatbot · PayShap/Paystack payments

---

## Deploy to Vercel (Step-by-step)

### Step 1 — Create a GitHub account
Go to https://github.com and sign up for free.

### Step 2 — Create a new repository
1. Click the green **"New"** button on GitHub
2. Name it: `compliance-pocket-assistant`
3. Set it to **Public**
4. Click **"Create repository"**

### Step 3 — Upload the files
1. Click **"uploading an existing file"** on the repo page
2. Drag and drop the entire contents of this folder
3. Click **"Commit changes"**

### Step 4 — Deploy on Vercel
1. Go to https://vercel.com and click **"Sign up with GitHub"**
2. Click **"New Project"**
3. Select your `compliance-pocket-assistant` repo
4. Click **"Deploy"** — no settings to change
5. In ~2 minutes you'll get a live link like: `compliance-pocket-assistant.vercel.app`

### Step 5 — Add your Paystack keys (once approved)
1. In Vercel, go to your project → **Settings → Environment Variables**
2. Add: `VITE_PAYSTACK_PUBLIC_KEY` = your Paystack public key (starts with `pk_live_...`)
3. Redeploy — your app will now accept real payments

---

## Local development

```bash
npm install
npm run dev
```
Then open http://localhost:5173

---

## File structure

```
compliance-app/
├── index.html          ← App entry point
├── vite.config.js      ← Build config
├── vercel.json         ← Vercel routing
├── package.json        ← Dependencies
├── public/
│   └── manifest.json   ← PWA (installable on phone)
└── src/
    ├── main.jsx        ← React root
    └── App.jsx         ← Full app (edit this file)
```

---

## Adding Paystack (when you're ready)

In `src/App.jsx`, find the `PremiumTab` component and replace the demo payment handler with:

```js
// 1. Add Paystack script to index.html:
// <script src="https://js.paystack.co/v1/inline.js"></script>

// 2. Replace handlePaystack() with:
function handlePaystack(email) {
  const handler = window.PaystackPop.setup({
    key: import.meta.env.VITE_PAYSTACK_PUBLIC_KEY,
    email: email,
    amount: 19900, // R199 in kobo/cents
    currency: 'ZAR',
    ref: 'PRO-' + Math.floor(Math.random() * 1000000000),
    callback: function(response) {
      // Verify on your backend then unlock premium
      console.log('Payment ref:', response.reference);
    },
    onClose: function() {
      console.log('Payment window closed');
    }
  });
  handler.openIframe();
}
```

---

Built with React + Vite · Claude AI · Vercel
