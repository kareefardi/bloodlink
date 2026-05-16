# BLOODLINK

A starter website and progressive web app for blood donation awareness, registration, and donor connection.

## Setup

1. Install dependencies

```bash
npm install
```

2. Run the development server

```bash
npm run dev
```

3. Build for production

```bash
npm run build
```

4. Preview the production build

```bash
npm run preview
```

## Features

- React + TypeScript frontend
- Tailwind CSS design
- PWA support with install prompt
- Creative blood donation landing page layout

## Server webhook (SendGrid) — quick email notifications

This project includes a minimal example server that forwards notification requests to SendGrid. It's optional and useful to send emergency emails from the app.

1. Install optional server dependencies:

```bash
npm install express @sendgrid/mail
```

2. Set environment variables (your SendGrid API key and verified sender):

```bash
export SENDGRID_API_KEY=your_key_here
export SENDER_EMAIL=verified@yourdomain.com
```

3. Start the small server:

```bash
npm run start-server
```

4. From the frontend, call the webhook. The app ships a helper at `src/api/sendNotification.ts`. Example usage:

```ts
import { sendNotification } from './api/sendNotification';

sendNotification({
	to: 'recipient@example.com',
	subject: 'Urgent blood request',
	text: 'We need type O+ at Hospital X',
});
```

Notes:
- The example server simulates sending when `SENDGRID_API_KEY` is not present.
- For SMS, integrate Twilio in a similar server endpoint.
- For production, secure the endpoint (API keys, authentication) and run on HTTPS.
