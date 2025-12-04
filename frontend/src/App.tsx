// frontend/src/App.tsx
import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ConfigProvider, App as AntdApp } from "antd";
import ruRU from "antd/locale/ru_RU";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import Layout from "./components/Layout";
import MedicalHistoryList from "./pages/MedicalHistoryList";
import MedicalHistoryDetail from "./pages/MedicalHistoryDetail";
import PatientList from "./pages/PatientList";
import Dashboard from "./pages/Dashboard";
import SearchPage from "./pages/SearchPage";
import ImportPage from "./pages/ImportPage";
import "./App.css";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 минут
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ConfigProvider
        locale={ruRU}
        theme={{
          token: {
            colorPrimary: "#1890ff",
            borderRadius: 6,
            colorLink: "#1890ff",
          },
          components: {
            Table: {
              headerBg: "#fafafa",
              headerColor: "#000000",
              headerBorderRadius: 8,
            },
            Card: {
              borderRadiusLG: 8,
            },
            Button: {
              borderRadius: 6,
            },
          },
        }}
      >
        <AntdApp>
          <Router>
            <Layout>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route
                  path="/medical-histories"
                  element={<MedicalHistoryList />}
                />
                <Route
                  path="/medical-history/:year/:number"
                  element={<MedicalHistoryDetail />}
                />
                <Route path="/patients" element={<PatientList />} />
                <Route path="/search" element={<SearchPage />} />
                <Route path="/import" element={<ImportPage />} />
                <Route path="*" element={<div>Страница не найдена</div>} />
              </Routes>
            </Layout>
          </Router>
        </AntdApp>
      </ConfigProvider>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}

export default App;
