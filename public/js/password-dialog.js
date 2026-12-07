import { checkPassword, setPassword } from "./api.js";

const $ = (id) => document.getElementById(id);

// Resolves true when unlocked, false when cancelled.
export function askPassword() {
  const dialog = $("pw-dialog");
  const input = $("pw-input");
  const error = $("pw-error");
  const form = $("pw-form");
  input.value = "";
  error.textContent = "";
  input.removeAttribute("aria-invalid");

  return new Promise((resolve) => {
    let unlocked = false;
    const cleanup = () => {
      form.removeEventListener("submit", onSubmit);
      $("pw-cancel").removeEventListener("click", onCancel);
      dialog.removeEventListener("close", onClose);
    };
    const onClose = () => { cleanup(); resolve(unlocked); };
    const onCancel = () => dialog.close();
    async function onSubmit(e) {
      e.preventDefault();
      const password = input.value;
      try {
        await checkPassword(password);
        setPassword(password);
        unlocked = true;
        dialog.close();
      } catch (err) {
        error.textContent =
          err.status === 401 ? "That password is not right."
          : err.status === 500 ? "Saving is not set up yet. Ask the site owner to set the organizer password."
          : "Could not check the password. Check your connection and try again.";
        input.setAttribute("aria-invalid", "true");
        input.focus();
      }
    }
    form.addEventListener("submit", onSubmit);
    $("pw-cancel").addEventListener("click", onCancel);
    dialog.addEventListener("close", onClose);
    dialog.showModal();
    input.focus();
  });
}
