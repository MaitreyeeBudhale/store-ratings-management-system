// Vanilla JS validators. Each returns an error string, or "" when valid.

export const validateName = (v) => {
  const s = v.trim();
  if (s.length < 20 || s.length > 60) return "Name must be 20–60 characters.";
  return "";
};

export const validateEmail = (v) => {
  const s = v.trim();
  if (!s) return "Enter your email address.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s))
    return "Enter a valid email, like name@example.com.";
  return "";
};

export const validateAddress = (v) => {
  if (!v.trim()) return "Enter your address.";
  if (v.length > 400) return "Address can be at most 400 characters.";
  return "";
};

export const validatePassword = (v) => {
  if (v.length < 8 || v.length > 16) return "Password must be 8–16 characters.";
  if (!/[A-Z]/.test(v)) return "Add at least one uppercase letter.";
  if (!/[^A-Za-z0-9\s]/.test(v))
    return "Add at least one special character, like ! @ # $.";
  return "";
};

// Run a map of { field: validatorFn } against values; returns { field: error }
export const runValidators = (values, rules) =>
  Object.fromEntries(
    Object.entries(rules).map(([k, fn]) => [k, fn(values[k] ?? "")]),
  );

export const hasErrors = (errors) => Object.values(errors).some(Boolean);
