const DEFAULT_BACKEND_BASE = "https://rs7vip8vmn.us-east-1.awsapprunner.com";

console.log(process.env.BACKEND_BASE_URL);
console.log("process.env.BACKEND_BASE_URL");


export function getBackendBaseUrl() {
  const fromEnv = (process.env.BACKEND_BASE_URL || "").trim();

  console.log(process.env.BACKEND_BASE_URL);
  const value = fromEnv || DEFAULT_BACKEND_BASE;
  return value.replace(/\/+$/, "");
}

export function getAuthVerifyUrl() {
  console.log(process.env.BACKEND_BASE_URL);

  return `${getBackendBaseUrl()}/api/auth/verify`;
}

export function getAuthMeUrl() {
  console.log(process.env.BACKEND_BASE_URL);

  return `${getBackendBaseUrl()}/api/auth/me`;
}

export function getAuthRegisterUrl() {
  console.log(process.env.BACKEND_BASE_URL);

  return `${getBackendBaseUrl()}/api/auth/register`;
}

export function getAuthConfirmSignUpUrl() {
  console.log(process.env.BACKEND_BASE_URL);

  return `${getBackendBaseUrl()}/api/auth/confirm-signup`;
}

export function getAuthResendCodeUrl() {
  console.log(process.env.BACKEND_BASE_URL);

  return `${getBackendBaseUrl()}/api/auth/resend-code`;
}

export function getAuthLoginUrl() {
  console.log(process.env.BACKEND_BASE_URL);

  return `${getBackendBaseUrl()}/api/auth/login`;
}

// ── NEW: Forgot Password ──────────────────────────────────
export function getAuthForgotPasswordUrl() {
  return `${getBackendBaseUrl()}/api/auth/forgot-password`;
}

export function getAuthConfirmForgotPasswordUrl() {
  return `${getBackendBaseUrl()}/api/auth/confirm-forgot-password`;
}

// ── Media ─────────────────────────────────────────────────
export function getMediaImageUploadUrl() {
  return `${getBackendBaseUrl()}/api/media/images/upload-url`;
}

export function getMediaImageFetchUrl() {
  return `${getBackendBaseUrl()}/api/media/images/fetch-url`;
}

export function getMediaVideoUploadUrl() {
  return `${getBackendBaseUrl()}/api/media/videos/upload-url`;
}

export function getMediaVideoFetchUrl() {
  return `${getBackendBaseUrl()}/api/media/videos/fetch-url`;
}

export function getMediaVideoMultipartInitUrl() {
  return `${getBackendBaseUrl()}/api/media/videos/multipart/init`;
}

export function getMediaVideoMultipartPartUrl() {
  return `${getBackendBaseUrl()}/api/media/videos/multipart/part-url`;
}

export function getMediaVideoMultipartCompleteUrl() {
  return `${getBackendBaseUrl()}/api/media/videos/multipart/complete`;
}

export function getMediaVideoMultipartAbortUrl() {
  return `${getBackendBaseUrl()}/api/media/videos/multipart/abort`;
}
