// frontend/src/components/DashboardLayout.jsx
export default function DashboardLayout({ children }) {
  return (
    <div className="min-h-screen bg-gray-100">
      <main className="max-w-6xl mx-auto p-6">
        {children}
      </main>
    </div>
  );
}
