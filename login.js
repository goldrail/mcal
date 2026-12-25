// login.js = the google button and everything u see when u log in or out
import * as store from "./store.js";
import * as cloud from "./cloud.js";
import { esc, toast, openSheet, closeSheet, sheetTop } from "./helpers.js";

const G = '<svg class="g" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
export const googleButton = () => (cloud.canLogin ? `<button type="button" class="google" data-google>${G}Continue with Google</button>` : "");
export const PRIVACY = "Logging in saves your diary online, including your weight, so it matches on every device. Other users can't see it, but the person who runs mcal can.";

export function accountCard() {
  if (!cloud.canLogin) return "";
  const me = cloud.user();
  if (store.place !== "google" || !me) return `<h2>Your account</h2><div class="card text"><p>Log in to see the same diary on your phone and computer.</p>${googleButton()}<p class="note">${PRIVACY}</p></div>`;
  return `<h2>Your account</h2><div class="card text"><p><b>${esc(me.displayName || "Logged in")}</b><small>${esc(me.email || "")}</small></p>
    <div class="row"><button class="soft" data-logout>Log out</button><button class="link" data-askdelete>Delete my account</button></div></div>`;
}

let busy = false;
// setup.js gives this a function, so it knows when to carry on with the questions
export async function login(after = () => {}) {
  if (busy) return;
  busy = true;
  try {
    const oldStuff = await store.signIn();
    if (oldStuff) {
      openSheet(`${sheetTop("Move your diary?")}<p class="ask">There's already a diary on this device from before you logged in. If it's yours, add it to your account.</p>
        <div class="stack"><button class="main" data-movein>Add it to my account</button><button class="soft" data-close>No, leave it here</button></div>`, "low");
    } else { after(); toast("You're logged in"); }
  } catch (e) {
    console.error(e);
    const why = cloud.whyNot(e);
    if (why) toast(why);
  } finally { busy = false; }
}

async function tryIt(b, work, oops) {
  b.disabled = true;
  try { await work(); } catch (e) { console.error(e); if (cloud.whyNot(e)) toast(oops); } finally { b.disabled = false; }
}
export const LOGIN_CLICKS = {
  movein: (d, b) => tryIt(b, async () => { await store.moveIn(); closeSheet(); toast("Added to your account"); }, "That didn't finish. Your diary is still on this device, so log out and in to try again."),
  logout: (d, b) => tryIt(b, store.signOut, "Couldn't log out. Try again."),
  askdelete: () => openSheet(`${sheetTop("Delete your account?")}<p class="ask">This deletes your diary, weights and plan from every device. You can't undo it. Google will ask you to log in once more first.</p>
    <div class="stack"><button class="main bad" data-reallydelete>Delete everything</button><button class="soft" data-close>Keep my account</button></div>`, "low"),
  reallydelete: (d, b) => tryIt(b, store.deleteAccount, "That didn't finish. Try again."),
};
store.onSaveError(() => toast("That didn't save online. Try again in a minute."));
