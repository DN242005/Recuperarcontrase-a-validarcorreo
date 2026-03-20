const gmailRegex = /^[^\s@]+@gmail\.com$/i;

export const passwordPolicyDescription =
  "Mínimo 8 caracteres, al menos 1 mayúscula, 1 minúscula, 1 número y 1 símbolo.";

export const isValidGmail = (email) => gmailRegex.test((email || "").trim());

export const isStrongPassword = (password) => {
  if (typeof password !== "string") {
    return false;
  }

  const hasMinLength = password.length >= 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);

  return hasMinLength && hasUppercase && hasLowercase && hasNumber && hasSymbol;
};

export const validateRegisterPayload = ({ firstName, lastName, email, password }) => {
  const errors = [];

  if (!firstName || !firstName.trim()) {
    errors.push("El nombre es obligatorio.");
  }

  if (!lastName || !lastName.trim()) {
    errors.push("El apellido es obligatorio.");
  }

  if (!email || !email.trim()) {
    errors.push("El correo es obligatorio.");
  } else if (!isValidGmail(email)) {
    errors.push("El correo debe tener formato válido @gmail.com.");
  }

  if (!password) {
    errors.push("La contraseña es obligatoria.");
  } else if (!isStrongPassword(password)) {
    errors.push(`La contraseña no cumple política: ${passwordPolicyDescription}`);
  }

  return errors;
};

export const validateLoginPayload = ({ email, password }) => {
  const errors = [];

  if (!email || !email.trim()) {
    errors.push("El correo es obligatorio.");
  } else if (!isValidGmail(email)) {
    errors.push("El correo debe tener formato válido @gmail.com.");
  }

  if (!password) {
    errors.push("La contraseña es obligatoria.");
  }

  return errors;
};

export const validateForgotPayload = ({ email }) => {
  const errors = [];

  if (!email || !email.trim()) {
    errors.push("El correo es obligatorio.");
  } else if (!isValidGmail(email)) {
    errors.push("El correo debe tener formato válido @gmail.com.");
  }

  return errors;
};

export const validateResetPayload = ({ token, password, confirmPassword }) => {
  const errors = [];

  if (!token || !token.trim()) {
    errors.push("El token es obligatorio.");
  }

  if (!password) {
    errors.push("La nueva contraseña es obligatoria.");
  } else if (!isStrongPassword(password)) {
    errors.push(`La contraseña no cumple política: ${passwordPolicyDescription}`);
  }

  if (!confirmPassword) {
    errors.push("La confirmación de contraseña es obligatoria.");
  } else if (password !== confirmPassword) {
    errors.push("La confirmación no coincide con la contraseña.");
  }

  return errors;
};

// --- NUEVA VALIDACIÓN PARA CAMBIO DE CORREO ---
export const validateChangeEmailPayload = ({ currentEmail, newEmail }) => {
  const errors = [];

  if (!newEmail || !newEmail.trim()) {
    errors.push("El nuevo correo es obligatorio.");
  } else if (!isValidGmail(newEmail)) {
    errors.push("El nuevo correo debe tener formato válido @gmail.com.");
  }

  if (currentEmail && newEmail && currentEmail.toLowerCase() === newEmail.trim().toLowerCase()) {
    errors.push("El nuevo correo debe ser diferente al actual.");
  }

  return errors;
};