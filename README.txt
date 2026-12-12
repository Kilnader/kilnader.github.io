KILNADER GAMES — GitHub Pages + Firebase

WHAT'S INCLUDED
- Original Kilnader Games design, bilingual English/Arabic layout and visual style.
- Google sign-in.
- Developer-only add/edit/remove controls for e4462767@gmail.com.
- Public game detail pages and public comments.
- Firestore security rules: only the verified developer email can change games; signed-in Google users can post comments; users can delete their own comments; the developer can moderate all comments.

IMPORTANT: Firebase setup is required before sign-in, cloud games and comments work.

1) CREATE FIREBASE PROJECT
- Open https://console.firebase.google.com/ and create a project.
- Add a Web App to the project and copy its Firebase config.
- Open Authentication > Sign-in method and enable Google.
- In Authentication > Settings > Authorized domains, add:
  kilnader.github.io
- Open Firestore Database and create a database (production mode is fine).

2) ADD YOUR FIREBASE CONFIG
- Open firebase-config.js.
- Replace every PASTE_ value with the matching value from Firebase Project settings > Your apps > SDK setup and configuration.
- Keep the quotes and commas. Do not publish private service-account credentials; this file uses the public web-app config only.

3) APPLY DATABASE SECURITY RULES
- In Firebase Console > Firestore Database > Rules, replace the rules with the complete contents of firestore.rules and click Publish.
- The admin identity is fixed to e4462767@gmail.com and must have a verified Google email.
- Never remove the Firestore rules or replace them with allow read, write: if true.

4) PUBLISH ON GITHUB PAGES
- Upload the contents of this folder to the root of your GitHub Pages repository (not the outer ZIP folder).
- Keep firebase-config.js, firestore.rules, games.js, index.html and images/ in their shown locations.
- Commit and push. Wait for GitHub Pages to deploy.

5) ADD GAMES
- Sign in using e4462767@gmail.com.
- The + Add game button appears only for the developer account.
- Add the game name, English/Arabic descriptions, genre, platforms, HTTPS game URL and optional cover path such as images/my-game.jpg.
- Upload cover images into the images/ folder in the GitHub repository first.
- Edit and Remove controls appear only to the developer.

6) COMMENTS
- Visitors can read comments without signing in.
- A visitor must sign in with Google to post a comment.
- Users can delete their own comments; the developer can remove any comment.

NOTES
- The Firestore database stores games and comments; GitHub Pages serves the static site.
- Firebase web config is designed to be public. Actual protection is enforced by Firestore Security Rules, not by hiding buttons in JavaScript.
- Existing games.js remains supported as the original static data file, but once Firebase is configured the Firestore games collection is the live source.
- This project uses Firebase's browser SDK from Google's gstatic CDN, so visitors need an internet connection.
