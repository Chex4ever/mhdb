// frontend\src\pages\SearchPage.tsx
import React, { useState, useRef } from "react";
import {
  Card,
  Row,
  Col,
  Space,
  Button,
  Input,
  Table,
  Tag,
  Alert,
  Modal,
  Form,
  Select,
  DatePicker,
  Switch,
  Upload,
  message,
  Typography,
  Badge,
  Tabs,
  Empty,
} from "antd";
import {
  SearchOutlined,
  FileTextOutlined,
  TeamOutlined,
  WarningOutlined,
  ExportOutlined,
  ImportOutlined,
  ReloadOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
  PrinterOutlined,
  DownloadOutlined,
  ClearOutlined,
} from "@ant-design/icons";
import SearchBar, { SearchParams } from "../components/SearchBar";
import MedicalHistoryTable from "../components/MedicalHistoryTable";
import {
  useMedicalHistories,
  medicalHistoryService,
} from "../services/medicalHistoryService";
import { MedicalHistory } from "../types";
import "./SearchPage.css";

const { Title, Text } = Typography;
const { TabPane } = Tabs;
const { Option } = Select;

const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useState<SearchParams>({});
  const [advancedSearch, setAdvancedSearch] = useState(false);
  const [selectedRows, setSelectedRows] = useState<MedicalHistory[]>([]);
  const [exportModalVisible, setExportModalVisible] = useState(false);
  const [batchModalVisible, setBatchModalVisible] = useState(false);
  const [importModalVisible, setImportModalVisible] = useState(false);
  const [activeTab, setActiveTab] = useState("basic");
  const [form] = Form.useForm();
  const [exportForm] = Form.useForm();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    data: searchResults,
    isLoading,
    refetch,
  } = useMedicalHistories(searchParams);

  const handleSearch = (params: SearchParams) => {
    console.log("Search params:", params);
    setSearchParams(params);
  };

  const handleReset = () => {
    setSearchParams({});
    form.resetFields();
  };

  const handleRowSelection = (
    selectedRowKeys: React.Key[],
    selectedRows: MedicalHistory[]
  ) => {
    setSelectedRows(selectedRows);
  };

  const handleExport = async () => {
    try {
      const values = await exportForm.validateFields();
      const blob = await medicalHistoryService.exportToExcel({
        ...searchParams,
        ...values,
      });

      // Создаем ссылку для скачивания
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `export_${new Date().toISOString().slice(0, 10)}.xlsx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      setExportModalVisible(false);
      message.success("Экспорт завершен успешно");
    } catch (error) {
      message.error("Ошибка при экспорте");
    }
  };

  const handleImport = async (file: File) => {
    try {
      await medicalHistoryService.importFromMIS(file);
      message.success("Импорт завершен успешно");
      setImportModalVisible(false);
      refetch();
    } catch (error) {
      message.error("Ошибка при импорте");
    }
    return false;
  };

  const handleBatchOperation = (operation: string) => {
    if (selectedRows.length === 0) {
      message.warning("Выберите хотя бы одну запись");
      return;
    }

    switch (operation) {
      case "print":
        // Логика печати
        message.info(`Печать ${selectedRows.length} записей`);
        break;
      case "mark_death":
        // Логика отметки смертельных случаев
        message.info(`Отметить ${selectedRows.length} как смертельные`);
        break;
      case "update_location":
        // Логика обновления местоположения
        setBatchModalVisible(true);
        break;
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // Статистика поиска
  const searchStats = {
    found: searchResults?.total || 0,
    deaths: searchResults?.items?.filter((item) => item.trup).length || 0,
    duplicates:
      searchResults?.items?.filter((item) => item.duplicate_check).length || 0,
    pendingScans:
      searchResults?.items?.filter(
        (item) => item.trup && item.scan_conclusion !== "done"
      ).length || 0,
  };

  const rowSelection = {
    onChange: handleRowSelection,
    selectedRowKeys: selectedRows.map((row) => `${row.year}-${row.number}`),
  };

  // Сохраненные поисковые запросы
  const savedSearches = [
    { id: 1, name: "Смертельные случаи за месяц", query: { trup: true } },
    { id: 2, name: "ИБ без сканов", query: { with_scan: false } },
    {
      id: 3,
      name: "Хирургическое отделение",
      query: { department: "хирургия" },
    },
    { id: 4, name: "Дубликаты", query: { duplicate_check: true } },
  ];

  return (
    <div className="search-page">
      <Space direction="vertical" style={{ width: "100%" }} size="large">
        {/* Заголовок */}
        <Card>
          <Row justify="space-between" align="middle">
            <Col>
              <Title level={2} style={{ margin: 0 }}>
                <SearchOutlined /> Расширенный поиск
              </Title>
              <Text type="secondary">
                Поиск по всем параметрам историй болезни
              </Text>
            </Col>
            <Col>
              <Space>
                <Button
                  icon={<ImportOutlined />}
                  onClick={() => setImportModalVisible(true)}
                >
                  Импорт из МИС
                </Button>
                <Button
                  icon={<ExportOutlined />}
                  onClick={() => setExportModalVisible(true)}
                >
                  Экспорт
                </Button>
              </Space>
            </Col>
          </Row>
        </Card>

        {/* Сохраненные поиски */}
        <Card title="Сохраненные поисковые запросы">
          <Space wrap>
            {savedSearches.map((search) => (
              <Tag
                key={search.id}
                color="blue"
                style={{ cursor: "pointer", padding: "4px 8px" }}
                onClick={() => setSearchParams(search.query)}
              >
                {search.name}
              </Tag>
            ))}
          </Space>
        </Card>

        {/* Панель поиска */}
        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          <TabPane tab="Быстрый поиск" key="basic">
            <SearchBar
              onSearch={handleSearch}
              onReset={handleReset}
              loading={isLoading}
              initialValues={searchParams}
              showAdvanced={advancedSearch}
              onToggleAdvanced={() => setAdvancedSearch(!advancedSearch)}
            />
          </TabPane>

          <TabPane tab="Расширенный поиск" key="advanced">
            <Card>
              <Form
                form={form}
                layout="vertical"
                onFinish={handleSearch}
                initialValues={searchParams}
              >
                <Row gutter={[16, 16]}>
                  <Col span={8}>
                    <Form.Item name="number" label="Номер ИБ">
                      <Input placeholder="Введите номер" />
                    </Form.Item>
                  </Col>
                  <Col span={8}>
                    <Form.Item name="year" label="Год">
                      <Select placeholder="Выберите год" allowClear>
                        {Array.from(
                          { length: 10 },
                          (_, i) => new Date().getFullYear() - i
                        ).map((year) => (
                          <Option key={year} value={year}>
                            {year}
                          </Option>
                        ))}
                      </Select>
                    </Form.Item>
                  </Col>
                  <Col span={8}>
                    <Form.Item name="department" label="Отделение">
                      <Select placeholder="Все отделения" allowClear showSearch>
                        <Option value="терапия">Терапия</Option>
                        <Option value="хирургия">Хирургия</Option>
                        <Option value="кардиология">Кардиология</Option>
                        <Option value="неврология">Неврология</Option>
                        <Option value="гинекология">Гинекология</Option>
                      </Select>
                    </Form.Item>
                  </Col>
                </Row>

                <Row gutter={[16, 16]}>
                  <Col span={12}>
                    <Form.Item name="patient_name" label="ФИО пациента">
                      <Input placeholder="Иванов Иван Иванович" />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item name="ds" label="Диагноз">
                      <Input placeholder="Введите диагноз" />
                    </Form.Item>
                  </Col>
                </Row>

                <Row gutter={[16, 16]}>
                  <Col span={8}>
                    <Form.Item name="date_in_start" label="Дата поступления с">
                      <DatePicker style={{ width: "100%" }} />
                    </Form.Item>
                  </Col>
                  <Col span={8}>
                    <Form.Item name="date_in_end" label="по">
                      <DatePicker style={{ width: "100%" }} />
                    </Form.Item>
                  </Col>
                  <Col span={8}>
                    <Form.Item name="payment_type" label="Тип оплаты">
                      <Select placeholder="Все типы" allowClear>
                        <Option value="oms">ОМС</Option>
                        <Option value="budget">Бюджет</Option>
                        <Option value="other">Другое</Option>
                      </Select>
                    </Form.Item>
                  </Col>
                </Row>

                <Row gutter={[16, 16]}>
                  <Col span={6}>
                    <Form.Item
                      name="trup"
                      label="Смертельный случай"
                      valuePropName="checked"
                    >
                      <Switch />
                    </Form.Item>
                  </Col>
                  <Col span={6}>
                    <Form.Item
                      name="duplicate_check"
                      label="Дубль"
                      valuePropName="checked"
                    >
                      <Switch />
                    </Form.Item>
                  </Col>
                  <Col span={6}>
                    <Form.Item
                      name="scan_conclusion"
                      label="Скан заключения"
                      valuePropName="checked"
                    >
                      <Switch checkedChildren="Есть" unCheckedChildren="Нет" />
                    </Form.Item>
                  </Col>
                  <Col span={6}>
                    <Form.Item name="defect_code" label="Код дефекта">
                      <Input placeholder="Код" />
                    </Form.Item>
                  </Col>
                </Row>

                <Form.Item>
                  <Space>
                    <Button
                      type="primary"
                      htmlType="submit"
                      icon={<SearchOutlined />}
                    >
                      Поиск
                    </Button>
                    <Button onClick={handleReset} icon={<ClearOutlined />}>
                      Сбросить
                    </Button>
                  </Space>
                </Form.Item>
              </Form>
            </Card>
          </TabPane>
        </Tabs>

        {/* Статистика результатов */}
        {searchStats.found > 0 && (
          <Card>
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={6}>
                <StatisticCard
                  title="Найдено записей"
                  value={searchStats.found}
                  color="#1890ff"
                  icon={<FileTextOutlined />}
                />
              </Col>
              <Col xs={24} sm={6}>
                <StatisticCard
                  title="Смертельных случаев"
                  value={searchStats.deaths}
                  color="#f5222d"
                  icon={<WarningOutlined />}
                />
              </Col>
              <Col xs={24} sm={6}>
                <StatisticCard
                  title="Возможных дублей"
                  value={searchStats.duplicates}
                  color="#faad14"
                  icon={<TeamOutlined />}
                />
              </Col>
              <Col xs={24} sm={6}>
                <StatisticCard
                  title="Без сканов"
                  value={searchStats.pendingScans}
                  color="#ff4d4f"
                  icon={<FileExcelOutlined />}
                />
              </Col>
            </Row>
          </Card>
        )}

        {/* Результаты поиска */}
        <Card
          title={
            <Space>
              <SearchOutlined />
              <span>Результаты поиска</span>
              {searchStats.found > 0 && (
                <Badge
                  count={searchStats.found}
                  style={{ backgroundColor: "#52c41a" }}
                />
              )}
            </Space>
          }
          extra={
            <Space>
              <Text type="secondary">
                Выбрано: {selectedRows.length} из {searchStats.found}
              </Text>
              {selectedRows.length > 0 && (
                <>
                  <Button
                    icon={<PrinterOutlined />}
                    onClick={() => handleBatchOperation("print")}
                  >
                    Печать
                  </Button>
                  <Button
                    icon={<FilePdfOutlined />}
                    onClick={() => handleBatchOperation("mark_death")}
                  >
                    Отметить смерти
                  </Button>
                  <Button
                    type="primary"
                    icon={<DownloadOutlined />}
                    onClick={() => handleBatchOperation("update_location")}
                  >
                    Групповое действие
                  </Button>
                </>
              )}
            </Space>
          }
        >
          {searchStats.found === 0 && !isLoading ? (
            <Empty
              description="Ничего не найдено"
              image={Empty.PRESENTED_IMAGE_SIMPLE}
            />
          ) : (
            <MedicalHistoryTable
              data={searchResults?.items || []}
              loading={isLoading}
              rowSelection={rowSelection}
              showActions={true}
            />
          )}
        </Card>

        {/* Быстрые действия */}
        <Card title="Быстрые действия">
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={8}>
              <Button
                block
                icon={<FileExcelOutlined />}
                onClick={handlePrint}
                size="large"
              >
                Печать результатов
              </Button>
            </Col>
            <Col xs={24} sm={8}>
              <Button
                block
                icon={<ExportOutlined />}
                onClick={() => setExportModalVisible(true)}
                size="large"
              >
                Экспорт в Excel
              </Button>
            </Col>
            <Col xs={24} sm={8}>
              <Button
                block
                icon={<ReloadOutlined />}
                onClick={() => refetch()}
                size="large"
              >
                Обновить данные
              </Button>
            </Col>
          </Row>
        </Card>
      </Space>

      {/* Модальное окно экспорта */}
      <Modal
        title="Экспорт данных"
        open={exportModalVisible}
        onOk={handleExport}
        onCancel={() => setExportModalVisible(false)}
        width={500}
      >
        <Form
          form={exportForm}
          layout="vertical"
          initialValues={{
            format: "excel",
            include_all: true,
          }}
        >
          <Form.Item name="format" label="Формат экспорта">
            <Select>
              <Option value="excel">Excel (.xlsx)</Option>
              <Option value="csv">CSV (.csv)</Option>
              <Option value="pdf">PDF (.pdf)</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="include_all"
            label="Данные для экспорта"
            valuePropName="checked"
          >
            <Switch
              checkedChildren="Все поля"
              unCheckedChildren="Только основные"
            />
          </Form.Item>

          <Form.Item
            name="with_scans"
            label="Включить сканы"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>

          <Alert
            type="info"
            message="Экспорт может занять несколько минут в зависимости от объема данных"
            showIcon
          />
        </Form>
      </Modal>

      {/* Модальное окно импорта */}
      <Modal
        title="Импорт из МИС"
        open={importModalVisible}
        onOk={() => fileInputRef.current?.click()}
        onCancel={() => setImportModalVisible(false)}
        width={500}
      >
        <Space direction="vertical" style={{ width: "100%" }}>
          <Alert
            type="info"
            message="Поддерживаемые форматы: Excel (.xlsx, .xls), CSV (.csv)"
            showIcon
          />

          <Upload
            accept=".xlsx,.xls,.csv"
            beforeUpload={handleImport}
            showUploadList={false}
          >
            <Button icon={<ImportOutlined />} block size="large">
              Выберите файл для импорта
            </Button>
          </Upload>

          <Text type="secondary">
            Файл должен содержать следующие колонки: Год, № ИБ, ФИО, Отделение,
            Диагноз, Дата поступления, Дата выписки
          </Text>
        </Space>
      </Modal>

      {/* Модальное окно групповых операций */}
      <Modal
        title="Групповое обновление"
        open={batchModalVisible}
        onOk={() => {
          // Логика сохранения
          setBatchModalVisible(false);
          message.success("Обновление выполнено");
        }}
        onCancel={() => setBatchModalVisible(false)}
        width={400}
      >
        <Form layout="vertical">
          <Form.Item label="Действие">
            <Select placeholder="Выберите действие">
              <Option value="update_location">Обновить местоположение</Option>
              <Option value="mark_scanned">Отметить сканы</Option>
              <Option value="add_comment">Добавить комментарий</Option>
            </Select>
          </Form.Item>
          <Form.Item label="Новое местоположение">
            <Select placeholder="Выберите местоположение">
              <Option value="archive">Архив</Option>
              <Option value="department">Отделение</Option>
              <Option value="smo">СМО</Option>
              <Option value="morgue">Морг</Option>
            </Select>
          </Form.Item>
          <Alert
            type="warning"
            message={`Будет обновлено ${selectedRows.length} записей`}
            showIcon
          />
        </Form>
      </Modal>
    </div>
  );
};

// Компонент статистики
const StatisticCard: React.FC<{
  title: string;
  value: number;
  color: string;
  icon: React.ReactNode;
}> = ({ title, value, color, icon }) => (
  <Card size="small">
    <Space direction="vertical" align="center" style={{ width: "100%" }}>
      <div style={{ fontSize: 32, color }}>{value}</div>
      <Text type="secondary">{title}</Text>
      <div style={{ color, fontSize: 20 }}>{icon}</div>
    </Space>
  </Card>
);

export default SearchPage;
