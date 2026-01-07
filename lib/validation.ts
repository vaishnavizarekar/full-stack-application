export function validateEmail(email: string): { valid: boolean; error?: string } {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!email) return { valid: false, error: "Email is required" }
  if (!emailRegex.test(email)) return { valid: false, error: "Invalid email format" }
  return { valid: true }
}

export function validatePassword(password: string): { valid: boolean; error?: string } {
  if (!password) return { valid: false, error: "Password is required" }
  if (password.length < 8) return { valid: false, error: "Password must be at least 8 characters" }
  if (password.length > 16) return { valid: false, error: "Password must not exceed 16 characters" }
  if (!/[A-Z]/.test(password)) return { valid: false, error: "Password must include at least one uppercase letter" }
  if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password)) {
    return { valid: false, error: "Password must include at least one special character" }
  }
  return { valid: true }
}

export function validateName(name: string): { valid: boolean; error?: string } {
  if (!name) return { valid: false, error: "Name is required" }
  if (name.length < 20) return { valid: false, error: "Name must be at least 20 characters" }
  if (name.length > 60) return { valid: false, error: "Name must not exceed 60 characters" }
  return { valid: true }
}

export function validateAddress(address: string): { valid: boolean; error?: string } {
  if (address && address.length > 400) {
    return { valid: false, error: "Address must not exceed 400 characters" }
  }
  return { valid: true }
}

export function validateStoreName(name: string): { valid: boolean; error?: string } {
  if (!name) return { valid: false, error: "Store name is required" }
  if (name.length < 20) return { valid: false, error: "Store name must be at least 20 characters" }
  if (name.length > 60) return { valid: false, error: "Store name must not exceed 60 characters" }
  return { valid: true }
}

export function validateStoreAddress(address: string): { valid: boolean; error?: string } {
  if (!address) return { valid: false, error: "Store address is required" }
  if (address.length > 400) {
    return { valid: false, error: "Store address must not exceed 400 characters" }
  }
  return { valid: true }
}
