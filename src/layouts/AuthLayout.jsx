export default function AuthLayout({ children }) {
  return (
    <main className="grid min-h-dvh place-items-center bg-canvas p-4">
      {children}
    </main>
  );
}
