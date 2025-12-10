export function validateRequired<T extends Record<string, any>>(
  data: T,
  fields: (keyof T)[]
): { isValid: boolean; missing: string[] } {
  const missing: string[] = [];

  for (const field of fields) {
    if (data[field] === undefined || data[field] === null || data[field] === "") {
      missing.push(String(field));
    }
  }

  return {
    isValid: missing.length === 0,
    missing,
  };
}

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function validatePhone(phone: string): boolean {
  const phoneRegex = /^\+?[\d\s-()]+$/;
  return phoneRegex.test(phone);
}

