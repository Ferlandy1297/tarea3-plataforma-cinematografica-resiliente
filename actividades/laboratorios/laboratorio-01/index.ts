export function login(user: string, password: string): boolean {
  const validUser = "admin";
  const validPassword = "1234";

  return user.trim().toLowerCase() === validUser && password.trim() === validPassword;
}
