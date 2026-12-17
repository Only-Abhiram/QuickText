# QuickText

QuickText helps move snippets between devices without turning WhatsApp, Slack, Telegram, or other chat spaces into temporary clipboard storage. Instead of messaging yourself just to copy text from your phone to your computer (or between other devices), create a short-lived room, share its link or QR code, and retrieve the text where you need it.

Each room has a six-character code made from lowercase letters and digits, making it easy to type or share aloud without switching letter case. Rooms expire after 10 minutes, keeping this quick transfer separate from your ongoing conversations.

## Features

- Create a room with a shareable six-character code, or open a room using its code.
- Add, edit, copy, and remove text blocks (up to 100 per room).
- Share the room URL or QR code.
- Refresh to load the latest saved version; changes are shared when saved.
- Detect conflicting saves so one person's changes do not silently overwrite another's.
- Show a room-expiration countdown. The API rejects expired rooms even if MongoDB's TTL cleanup has not run yet.
- No account required. Anyone with a room's link or code can access it.

## Known limitations

- Rooms expire 10 minutes after creation; the lifetime is fixed.
- Anyone with a room link can view and edit its text. There is no user authentication or access control.
- Synchronization is manual: changes become available after saving, and other users must select **Refresh** to retrieve the latest version. Real-time synchronization is not implemented.

## Screenshots

<p align="center">
  <img src="frontend/screenshots/homePage.png" alt="QuickText home page" width="48%" />
  <img src="frontend/screenshots/roomPage.png" alt="QuickText text-sharing room" width="48%" />
</p>

## Technologies

- **Frontend:** React 18, React Router, Vite, Tailwind CSS, `qrcode.react`
- **Backend:** Node.js, Express, Mongoose
- **Database:** MongoDB

## Architecture

The React single-page app calls the Express REST API. Mongoose stores rooms and their ordered text blocks in MongoDB. In development, Vite proxies `/api` requests to the backend.

```text
Browser (React + Vite) -- /api/rooms --> Express API --> Mongoose --> MongoDB
                            ^                 |
                            +-- Vite proxy ---+
```

The API provides:

| Method | Route | Purpose |
| --- | --- | --- |
| `POST` | `/api/rooms` | Create a room |
| `GET` | `/api/rooms/:code` | Load a room |
| `PUT` | `/api/rooms/:code` | Save text blocks using the current room version |
| `GET` | `/api/health` | Check API health |

Rooms have a MongoDB TTL index for cleanup and an explicit expiration check in API reads and saves. Saves include a version number; if the stored version has changed, the API returns a conflict and the client can refresh before saving again.

## Setup and installation

### Requirements

- Node.js 20.19 or newer
- MongoDB, running locally or available through a connection URI

Clone the repository, then install dependencies in each app directory:

```sh
git clone https://github.com/Only-Abhiram/QuickText.git
cd QuickText

cd backend
npm install
cd ..

cd frontend
npm install
cd ..
```

Configure the backend by creating `backend/.env`:

```dotenv
MONGO_URI=mongodb://127.0.0.1:27017/quicktext [your mongodb connection string]
PORT=5000
```

Start MongoDB before launching the backend. During local development, the frontend uses Vite's `/api` proxy to reach `http://localhost:5000`, so no frontend environment file is needed.

## Run the application

In one terminal, start the API:

```sh
cd backend
npm run dev
```

In a second terminal, start the frontend:

```sh
cd frontend
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). For a production frontend bundle, run `npm run build` from `frontend`.

## Short demo

[Watch the QuickText video demo](https://drive.google.com/file/d/1Q8nlHDGi2Sn0owoi9s1OR-wMNzY9BNTA/view?usp=sharing).

1. Select **Share text** to create a room.
2. Add or edit text blocks, then select **Save changes**.
3. Share the displayed link or QR code with another person.
4. Open the link in another browser to view the saved text; select **Refresh** to load later saves.
5. The room expires 10 minutes after it was created.

## AI development experience

Code0 uses GitHub Copilot as its AI provider. It has been a helpful coding partner for exploring the codebase and moving from ideas to focused changes, with the developer reviewing the results. During development, it was used to:

1. Document code and explain existing frontend and backend flows.
2. Investigate and resolve bugs across the frontend and backend.
3. Plan component responsibilities and function boundaries across both sides of the application.
4. Review implementation details and help keep the project documentation aligned with the code.
5. Prepare and push the project to its GitHub repository.
