// Environment variable validation
export function validateEnv() {
  const required = ["DATABASE_URL", "JWT_SECRET"]

  const missing = required.filter((key) => !process.env[key])

  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(", ")}`)
  }

  // Validate JWT_SECRET length
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length < 32) {
    console.warn("[Security Warning] JWT_SECRET should be at least 32 characters long")
  }
}

// Call this at app startup
if (typeof window === "undefined") {
  try {
    validateEnv()
  } catch (error) {
    console.error("Environment validation failed:", error)
  }
}
