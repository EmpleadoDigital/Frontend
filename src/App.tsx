import { QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { queryClient } from '@/core/query/query-client';

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={
              <div className="min-h-screen flex items-center justify-center bg-[#F6F7F9] p-6">
                <div className="rounded-2xl border border-[#D9DADC] bg-white p-8 shadow-sm text-center max-w-md">
                  <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#2B2D31] text-[#FFC93C] font-extrabold text-xl">
                    ED
                  </div>
                  <h1 className="text-xl font-bold text-[#2B2D31]">
                    Empleado Digital
                  </h1>
                  <p className="mt-2 text-sm text-[#2B2D31]/70">
                    Arquitectura base inicializada correctamente.
                  </p>
                </div>
              </div>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
