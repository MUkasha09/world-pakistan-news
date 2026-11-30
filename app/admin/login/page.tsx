import { login } from "../actions";

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <div className="panel" style={{ maxWidth: 380, margin: "60px auto" }}>
      <h1>Newsroom login</h1>
      {error && <div className="notice err">{error}</div>}
      <form action={login}>
        <label htmlFor="pw">Password</label>
        <input id="pw" type="password" name="password" autoFocus required />
        <p><button className="btn" type="submit">Log in</button></p>
      </form>
    </div>
  );
}
