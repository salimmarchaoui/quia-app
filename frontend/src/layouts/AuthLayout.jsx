export default function AuthLayout({ children }) {
  return (
    <div className="container">
      <div className="card">{children}</div>
    </div>
  );
}