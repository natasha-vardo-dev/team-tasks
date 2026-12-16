export default function LoginPage() {
  return (
    <main className="login">
      <section className="page login__card">
        <h1 className="page__title">Log in to Team Tasks</h1>

        <form className="form">
          <label className="field">
            <span>Email</span>
            <input type="email" name="email" autoComplete="email" required />
          </label>

          <label className="field">
            <span>Password</span>
            <input type="password" name="password" autoComplete="current-password" required />
          </label>

          <button type="submit" className="btn btn--primary">
            Log in
          </button>
        </form>
      </section>
    </main>
  );
}
