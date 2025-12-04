// frontend\src\pages\MedicalHistoryList.tsx
import React from "react";
import { Card, Spin, Alert } from "antd";
import { useQuery } from "@tanstack/react-query";
import MedicalHistoryTable from "../components/MedicalHistoryTable";
import SearchBar from "../components/SearchBar";
import { useMedicalHistories } from "../services/medicalHistoryService";

const MedicalHistoryList: React.FC = () => {
  const { data, isLoading, error } = useMedicalHistories();

  if (isLoading) return <Spin size="large" />;
  if (error) return <Alert type="error" message="Ошибка загрузки данных" />;

  return (
    <Card title="Истории болезней">
      <SearchBar onSearch={() => {}} />
      <MedicalHistoryTable data={data?.items || []} />
    </Card>
  );
};

export default MedicalHistoryList;
