// frontend\src\pages\ImportPage.tsx
import React, { useState, useRef } from "react";
import {
  Card,
  Row,
  Col,
  Space,
  Button,
  Upload,
  Table,
  Progress,
  Alert,
  Tag,
  Typography,
  Steps,
  Descriptions,
  Modal,
  message,
  Timeline,
  Statistic,
  Badge,
  Tooltip,
} from "antd";
import {
  UploadOutlined,
  FileExcelOutlined,
  CheckCircleOutlined,
  WarningOutlined,
  CloseCircleOutlined,
  DownloadOutlined,
  HistoryOutlined,
  ReloadOutlined,
  EyeOutlined,
} from "@ant-design/icons";
import type { UploadProps, UploadFile } from "antd/es/upload/interface";
import { medicalHistoryService } from "../services/medicalHistoryService";
import "./ImportPage.css";

const { Title, Text, Paragraph } = Typography;

interface ImportResult {
  total: number;
  success: number;
  failed: number;
  duplicates: number;
  errors: Array<{
    row: number;
    error: string;
    data: any;
  }>;
  warnings: Array<{
    row: number;
    warning: string;
    data: any;
  }>;
}

interface ImportHistory {
  id: number;
  filename: string;
  date: string;
  status: "success" | "partial" | "failed";
  total: number;
  imported: number;
  user: string;
}

const ImportPage: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [previewData, setPreviewData] = useState<any[]>([]);
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [previewModalVisible, setPreviewModalVisible] = useState(false);
  const [historyModalVisible, setHistoryModalVisible] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // История импорта (в реальности из API)
  const importHistory: ImportHistory[] = [
    {
      id: 1,
      filename: "export_2024-01-15.xlsx",
      date: "15.01.2024 10:30",
      status: "success",
      total: 150,
      imported: 150,
      user: "admin",
    },
    {
      id: 2,
      filename: "mis_export_2024-01-14.csv",
      date: "14.01.2024 14:20",
      status: "partial",
      total: 200,
      imported: 198,
      user: "expert",
    },
    {
      id: 3,
      filename: "data_2024-01-13.xls",
      date: "13.01.2024 09:15",
      status: "failed",
      total: 100,
      imported: 0,
      user: "admin",
    },
    {
      id: 4,
      filename: "export_2024-01-12.xlsx",
      date: "12.01.2024 16:45",
      status: "success",
      total: 180,
      imported: 180,
      user: "secretary",
    },
  ];

  // Шаги импорта
  const steps = [
    {
      title: "Выбор файла",
      description: "Загрузите файл из МИС",
    },
    {
      title: "Предпросмотр",
      description: "Проверьте данные перед импортом",
    },
    {
      title: "Импорт",
      description: "Загрузка данных в систему",
    },
    {
      title: "Результат",
      description: "Итоги импорта",
    },
  ];

  // Обработка загрузки файла
  const handleUpload: UploadProps["customRequest"] = async (options) => {
    const { file, onSuccess, onError } = options;

    setUploading(true);
    setCurrentStep(1);

    try {
      // Предпросмотр данных (в реальности парсинг файла)
      const preview = await parseFileForPreview(file as File);
      setPreviewData(preview);

      if (onSuccess) {
        onSuccess("ok");
      }
    } catch (error) {
      console.error("Upload error:", error);
      if (onError) {
        onError(new Error("Ошибка загрузки файла"));
      }
      message.error("Ошибка при загрузке файла");
    } finally {
      setUploading(false);
    }
  };

  // Парсинг файла для предпросмотра
  const parseFileForPreview = async (file: File): Promise<any[]> => {
    return new Promise((resolve) => {
      // Имитация парсинга файла
      setTimeout(() => {
        const mockData = [
          {
            year: 2024,
            number: 1234,
            patient_name: "Иванов И.И.",
            department: "Терапия",
            diagnosis: "Грипп",
          },
          {
            year: 2024,
            number: 1235,
            patient_name: "Петров П.П.",
            department: "Хирургия",
            diagnosis: "Аппендицит",
          },
          {
            year: 2024,
            number: 1236,
            patient_name: "Сидоров С.С.",
            department: "Кардиология",
            diagnosis: "Гипертония",
          },
          {
            year: 2024,
            number: 1237,
            patient_name: "Кузнецова А.В.",
            department: "Гинекология",
            diagnosis: "Беременность",
          },
          {
            year: 2024,
            number: 1238,
            patient_name: "Васильев В.В.",
            department: "Неврология",
            diagnosis: "Мигрень",
          },
        ];
        resolve(mockData);
      }, 1000);
    });
  };

  // Начало импорта
  const handleStartImport = async () => {
    if (fileList.length === 0) {
      message.warning("Выберите файл для импорта");
      return;
    }

    setCurrentStep(2);
    setUploading(true);

    try {
      const file = fileList[0].originFileObj as File;
      const result = await medicalHistoryService.importFromMIS(file);

      // Имитация результата импорта
      const mockResult: ImportResult = {
        total: 150,
        success: 145,
        failed: 5,
        duplicates: 3,
        errors: [
          { row: 15, error: "Некорректный номер ИБ", data: { number: "abc" } },
          { row: 32, error: "Отсутствует год", data: { year: null } },
          {
            row: 78,
            error: "Дубликат записи",
            data: { year: 2024, number: 1234 },
          },
        ],
        warnings: [
          { row: 5, warning: "Отсутствует диагноз", data: { ds: null } },
          {
            row: 42,
            warning: "Некорректная дата",
            data: { date_in: "2024-13-45" },
          },
        ],
      };

      setImportResult(mockResult);
      setCurrentStep(3);
      message.success("Импорт завершен");
    } catch (error) {
      message.error("Ошибка при импорте");
      setCurrentStep(0);
    } finally {
      setUploading(false);
    }
  };

  // Колонки для предпросмотра
  const previewColumns = [
    {
      title: "Год",
      dataIndex: "year",
      key: "year",
    },
    {
      title: "№ ИБ",
      dataIndex: "number",
      key: "number",
    },
    {
      title: "ФИО пациента",
      dataIndex: "patient_name",
      key: "patient_name",
    },
    {
      title: "Отделение",
      dataIndex: "department",
      key: "department",
    },
    {
      title: "Диагноз",
      dataIndex: "diagnosis",
      key: "diagnosis",
    },
  ];

  // Колонки для ошибок
  const errorColumns = [
    {
      title: "Строка",
      dataIndex: "row",
      key: "row",
      width: 80,
    },
    {
      title: "Ошибка",
      dataIndex: "error",
      key: "error",
      render: (error: string) => (
        <Tag color="red" icon={<CloseCircleOutlined />}>
          {error}
        </Tag>
      ),
    },
    {
      title: "Данные",
      dataIndex: "data",
      key: "data",
      render: (data: any) => (
        <Tooltip title={JSON.stringify(data, null, 2)}>
          <Button type="text" icon={<EyeOutlined />} size="small">
            Показать
          </Button>
        </Tooltip>
      ),
    },
  ];

  // Свойства Upload компонента
  const uploadProps: UploadProps = {
    name: "file",
    accept: ".xlsx,.xls,.csv",
    fileList,
    beforeUpload: (file) => {
      setFileList([file]);
      return false;
    },
    customRequest: handleUpload,
    onRemove: () => {
      setFileList([]);
      setPreviewData([]);
      setCurrentStep(0);
    },
  };

  // Статистика импорта
  const getImportStats = () => {
    if (!importResult) return null;

    const successPercent = Math.round(
      (importResult.success / importResult.total) * 100
    );
    const failedPercent = Math.round(
      (importResult.failed / importResult.total) * 100
    );

    return (
      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={24} sm={8}>
          <Statistic
            title="Всего записей"
            value={importResult.total}
            prefix={<FileExcelOutlined />}
            valueStyle={{ color: "#1890ff" }}
          />
        </Col>
        <Col xs={24} sm={8}>
          <Statistic
            title="Успешно импортировано"
            value={importResult.success}
            prefix={<CheckCircleOutlined />}
            valueStyle={{ color: "#52c41a" }}
          />
          <Progress percent={successPercent} status="active" size="small" />
        </Col>
        <Col xs={24} sm={8}>
          <Statistic
            title="Ошибки"
            value={importResult.failed}
            prefix={<CloseCircleOutlined />}
            valueStyle={{ color: "#f5222d" }}
          />
          <Progress percent={failedPercent} status="exception" size="small" />
        </Col>
      </Row>
    );
  };

  return (
    <div className="import-page">
      <Space direction="vertical" style={{ width: "100%" }} size="large">
        {/* Заголовок */}
        <Card>
          <Row justify="space-between" align="middle">
            <Col>
              <Title level={2} style={{ margin: 0 }}>
                <UploadOutlined /> Импорт данных из МИС
              </Title>
              <Text type="secondary">
                Загрузка данных из медицинской информационной системы
              </Text>
            </Col>
            <Col>
              <Space>
                <Button
                  icon={<HistoryOutlined />}
                  onClick={() => setHistoryModalVisible(true)}
                >
                  История импорта
                </Button>
                <Button
                  icon={<DownloadOutlined />}
                  href="/templates/import_template.xlsx"
                  download
                >
                  Скачать шаблон
                </Button>
              </Space>
            </Col>
          </Row>
        </Card>

        {/* Шаги импорта */}
        <Card>
          <Steps current={currentStep} items={steps} />
        </Card>

        {/* Область загрузки файла */}
        {currentStep === 0 && (
          <Card>
            <Space direction="vertical" style={{ width: "100%" }} size="large">
              <Alert
                type="info"
                message="Требования к файлу"
                description={
                  <ul>
                    <li>Формат: Excel (.xlsx, .xls) или CSV (.csv)</li>
                    <li>Кодировка: UTF-8 (для CSV файлов)</li>
                    <li>Максимальный размер: 50 MB</li>
                    <li>
                      Обязательные колонки: Год, № ИБ, ФИО пациента, Отделение
                    </li>
                  </ul>
                }
                showIcon
              />

              <div className="upload-area">
                <Upload.Dragger {...uploadProps}>
                  <p className="ant-upload-drag-icon">
                    <FileExcelOutlined />
                  </p>
                  <p className="ant-upload-text">
                    Перетащите файл сюда или нажмите для выбора
                  </p>
                  <p className="ant-upload-hint">
                    Поддерживаются файлы Excel и CSV
                  </p>
                </Upload.Dragger>
              </div>
            </Space>
          </Card>
        )}

        {/* Предпросмотр данных */}
        {currentStep === 1 && previewData.length > 0 && (
          <Card
            title={
              <Space>
                <EyeOutlined />
                <span>Предпросмотр данных</span>
                <Tag color="blue">Первые 5 записей</Tag>
              </Space>
            }
            extra={
              <Space>
                <Button
                  icon={<ReloadOutlined />}
                  onClick={() => setCurrentStep(0)}
                >
                  Выбрать другой файл
                </Button>
                <Button
                  type="primary"
                  onClick={handleStartImport}
                  loading={uploading}
                >
                  Начать импорт
                </Button>
              </Space>
            }
          >
            <Table
              columns={previewColumns}
              dataSource={previewData}
              pagination={false}
              size="small"
              bordered
            />

            <Alert
              type="warning"
              message="Проверьте данные перед импортом"
              description="Убедитесь, что все необходимые поля заполнены корректно"
              style={{ marginTop: 16 }}
              showIcon
            />
          </Card>
        )}

        {/* Процесс импорта */}
        {currentStep === 2 && (
          <Card>
            <Space
              direction="vertical"
              style={{ width: "100%" }}
              align="center"
            >
              <Progress
                type="circle"
                percent={uploading ? 75 : 100}
                status={uploading ? "active" : "success"}
              />

              <Title level={3} style={{ marginTop: 24 }}>
                {uploading ? "Идет импорт данных..." : "Импорт завершен!"}
              </Title>

              <Text type="secondary">
                {uploading
                  ? "Пожалуйста, не закрывайте страницу до завершения процесса"
                  : "Данные успешно загружены в систему"}
              </Text>

              {uploading && (
                <Timeline style={{ marginTop: 24 }}>
                  <Timeline.Item color="green">Парсинг файла</Timeline.Item>
                  <Timeline.Item color="green">Валидация данных</Timeline.Item>
                  <Timeline.Item color="blue">
                    Импорт в базу данных
                  </Timeline.Item>
                  <Timeline.Item color="gray">Создание записей</Timeline.Item>
                </Timeline>
              )}
            </Space>
          </Card>
        )}

        {/* Результаты импорта */}
        {currentStep === 3 && importResult && (
          <Card>
            <Title level={3}>
              <CheckCircleOutlined /> Результаты импорта
            </Title>

            {getImportStats()}

            {/* Ошибки и предупреждения */}
            <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
              {importResult.errors.length > 0 && (
                <Col xs={24} lg={12}>
                  <Card
                    title={
                      <Space>
                        <CloseCircleOutlined />
                        <span>Ошибки импорта</span>
                        <Badge
                          count={importResult.errors.length}
                          style={{ backgroundColor: "#f5222d" }}
                        />
                      </Space>
                    }
                    size="small"
                  >
                    <Table
                      columns={errorColumns}
                      dataSource={importResult.errors}
                      pagination={{ pageSize: 5 }}
                      size="small"
                    />
                  </Card>
                </Col>
              )}

              {importResult.warnings.length > 0 && (
                <Col xs={24} lg={12}>
                  <Card
                    title={
                      <Space>
                        <WarningOutlined />
                        <span>Предупреждения</span>
                        <Badge
                          count={importResult.warnings.length}
                          style={{ backgroundColor: "#faad14" }}
                        />
                      </Space>
                    }
                    size="small"
                  >
                    <ul>
                      {importResult.warnings.map((warning, index) => (
                        <li key={index}>
                          <Text type="warning">
                            Строка {warning.row}: {warning.warning}
                          </Text>
                        </li>
                      ))}
                    </ul>
                  </Card>
                </Col>
              )}
            </Row>

            {/* Действия после импорта */}
            <Space
              style={{ marginTop: 24, width: "100%", justifyContent: "center" }}
            >
              <Button
                type="primary"
                icon={<ReloadOutlined />}
                onClick={() => {
                  setCurrentStep(0);
                  setImportResult(null);
                  setPreviewData([]);
                  setFileList([]);
                }}
              >
                Новый импорт
              </Button>
              <Button
                icon={<EyeOutlined />}
                onClick={() => setPreviewModalVisible(true)}
              >
                Показать все импортированные данные
              </Button>
            </Space>
          </Card>
        )}

        {/* Справка по импорту */}
        <Card title="Справка">
          <Descriptions column={1} bordered size="small">
            <Descriptions.Item label="Обязательные поля">
              Год, № ИБ, ФИО пациента, Отделение, Дата поступления
            </Descriptions.Item>
            <Descriptions.Item label="Опциональные поля">
              Отчество, Дата рождения, Полис, СНИЛС, Диагноз, Дата выписки,
              Исход
            </Descriptions.Item>
            <Descriptions.Item label="Формат дат">
              ДД.ММ.ГГГГ или ГГГГ-ММ-ДД
            </Descriptions.Item>
            <Descriptions.Item label="Кодировки">
              Excel: любая, CSV: UTF-8
            </Descriptions.Item>
          </Descriptions>
        </Card>
      </Space>

      {/* Модальное окно истории импорта */}
      <Modal
        title="История импорта"
        open={historyModalVisible}
        onCancel={() => setHistoryModalVisible(false)}
        width={800}
        footer={null}
      >
        <Table
          columns={[
            {
              title: "Файл",
              dataIndex: "filename",
              key: "filename",
              render: (filename: string) => (
                <Space>
                  <FileExcelOutlined />
                  <Text strong>{filename}</Text>
                </Space>
              ),
            },
            {
              title: "Дата",
              dataIndex: "date",
              key: "date",
            },
            {
              title: "Статус",
              dataIndex: "status",
              key: "status",
              render: (status: string) => {
                const statusConfig: Record<
                  string,
                  { color: string; icon: React.ReactNode; text: string }
                > = {
                  success: {
                    color: "green",
                    icon: <CheckCircleOutlined />,
                    text: "Успешно",
                  },
                  partial: {
                    color: "orange",
                    icon: <WarningOutlined />,
                    text: "Частично",
                  },
                  failed: {
                    color: "red",
                    icon: <CloseCircleOutlined />,
                    text: "Ошибка",
                  },
                };
                const config = statusConfig[status];
                return (
                  <Tag color={config.color} icon={config.icon}>
                    {config.text}
                  </Tag>
                );
              },
            },
            {
              title: "Статистика",
              key: "stats",
              render: (_, record) => (
                <Text>
                  {record.imported}/{record.total}
                </Text>
              ),
            },
            {
              title: "Пользователь",
              dataIndex: "user",
              key: "user",
            },
            {
              title: "Действия",
              key: "actions",
              render: () => (
                <Button type="link" size="small">
                  Детали
                </Button>
              ),
            },
          ]}
          dataSource={importHistory}
          pagination={false}
        />
      </Modal>

      {/* Модальное окно предпросмотра всех данных */}
      <Modal
        title="Импортированные данные"
        open={previewModalVisible}
        onCancel={() => setPreviewModalVisible(false)}
        width={1000}
        footer={null}
      >
        <Alert
          type="info"
          message="Показаны только успешно импортированные записи"
          style={{ marginBottom: 16 }}
        />
        <Table
          columns={previewColumns}
          dataSource={previewData}
          pagination={{ pageSize: 10 }}
        />
      </Modal>
    </div>
  );
};

export default ImportPage;
