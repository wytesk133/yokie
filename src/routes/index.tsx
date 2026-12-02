import { Modal } from "../components/modal";
import { Show, createMemo, createSignal } from "solid-js";
import {
  MAX_USER_NAME_LENGTH,
  loginChallenge,
  loginVerify,
  registerChallenge,
  registerVerify,
} from "../server/authentication";
import { maybeSkipLogin } from "../server/client_session";
import { usePageTitle } from "../components/page_title";
import { videoDark, videoLight } from "./index.module.css";
import welcomeVideoLight from "../assets/welcome-light.mp4";
import welcomeVideoDark from "../assets/welcome-dark.mp4";

function toBase64Url(arrayBuffer: ArrayBuffer): string {
  return new Uint8Array(arrayBuffer).toBase64({ alphabet: "base64url", omitPadding: true });
}

export default function WelcomePage() {
  usePageTitle(() => "Welcome");
  const shouldSkipLogin = createMemo(() => maybeSkipLogin());
  const [errorMessage, setErrorMessage] = createSignal("");
  const [isModalOpen, setIsModalOpen] = createSignal(false);
  const [nameInput, setNameInput] = createSignal("");
  const formError = createMemo(() => {
    if (nameInput().length === 0) return "";
    if (nameInput().trim().length === 0) return "Name cannot be empty";
    if (nameInput().length >= MAX_USER_NAME_LENGTH) return "SIX-SEVEN";
    const regex = /^[A-Za-z ]+$/;
    const isValid = regex.test(nameInput());
    return isValid ? "" : "Name cannot contain invalid characters";
  });

  async function handleLogin(): Promise<void> {
    setErrorMessage("");

    const payload = await loginChallenge();
    if (!payload) {
      setErrorMessage("Server failure");
      return;
    }

    const credential = await navigator.credentials.get({
      publicKey: PublicKeyCredential.parseRequestOptionsFromJSON(payload),
    });
    if (
      !credential ||
      !(credential instanceof PublicKeyCredential) ||
      !(credential.response instanceof AuthenticatorAssertionResponse) ||
      !credential.response.userHandle
    ) {
      setErrorMessage("Client failure");
      return;
    }

    const errorCode = await loginVerify({
      credentialId: credential.id,
      userId: toBase64Url(credential.response.userHandle!),
      authenticatorData: toBase64Url(credential.response.authenticatorData),
      clientDataJSON: toBase64Url(credential.response.clientDataJSON),
      signature: toBase64Url(credential.response.signature),
    });
    if (typeof errorCode === "number") {
      setErrorMessage(`Server failure ${errorCode}`);
      return;
    }
  }

  async function handleRegister(): Promise<void> {
    setErrorMessage("");

    const payload = await registerChallenge({ rawUserName: nameInput() });
    if (!payload) {
      setErrorMessage("Server failure");
      return;
    }

    const credential = await navigator.credentials.create({
      publicKey: PublicKeyCredential.parseCreationOptionsFromJSON(payload),
    });
    if (
      !credential ||
      !(credential instanceof PublicKeyCredential) ||
      !(credential.response instanceof AuthenticatorAttestationResponse) ||
      !credential.response.getPublicKey()
    ) {
      setErrorMessage("Client failure");
      return;
    }

    const errorCode = await registerVerify({
      challenge: payload.challenge,
      rawUserName: nameInput(),
      credentialId: credential.id,
      userId: payload.user.id,
      publicKey: toBase64Url(credential.response.getPublicKey()!),
      publicKeyAlgorithm: credential.response.getPublicKeyAlgorithm(),
    });
    if (typeof errorCode === "number") {
      setErrorMessage(`Server failure ${errorCode}`);
      return;
    }
  }

  function showRegistrationForm() {
    setErrorMessage("");
    setNameInput("");
    setIsModalOpen(true);
  }

  function dismissRegistrationForm() {
    setErrorMessage("");
    setNameInput("");
    setIsModalOpen(false);
  }

  return (
    <Show when={shouldSkipLogin() === false}>
      <div>
        <video
          class={videoLight}
          src={welcomeVideoLight}
          autoplay
          muted
          loop
          playsinline
          tabindex="-1"
        />
        <video
          class={videoDark}
          src={welcomeVideoDark}
          autoplay
          muted
          loop
          playsinline
          tabindex="-1"
        />
      </div>
      <Show when={errorMessage().length !== 0 && !isModalOpen()}>
        <p>{errorMessage()}</p>
      </Show>
      <p>
        <button onClick={() => handleLogin()}>Sign in</button>
      </p>
      <p>
        <button onClick={() => showRegistrationForm()}>Register</button>
      </p>
      <Modal open={isModalOpen()}>
        <p>
          <button onClick={() => dismissRegistrationForm()}>Close</button>
        </p>
        <Show when={errorMessage().length !== 0}>
          <p>{errorMessage()}</p>
        </Show>
        <p>What's your name?</p>
        <p>
          <input
            type="text"
            autocomplete="off"
            maxlength={MAX_USER_NAME_LENGTH}
            value={nameInput()}
            onInput={(e) => setNameInput(e.currentTarget.value)}
          />
        </p>
        <p>{formError()}</p>
        <p>
          <button
            disabled={nameInput().length === 0 || formError().length !== 0}
            onClick={() => handleRegister()}
          >
            Register with Passkey
          </button>
        </p>
      </Modal>
    </Show>
  );
}
