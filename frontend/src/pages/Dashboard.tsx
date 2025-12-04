// frontend\src\pages\Dashboard.tsx
import React from "react";
import {
  Row,
  Col,
  Card,
  Statistic,
  Table,
  Progress,
  Alert,
  Timeline,
  Tag,
  Button,
  Space,
  Typography,
  Calendar,
  Badge,
  List,
  Flex,
} from "antd";
import {
  ArrowUpOutlined,
  ArrowDownOutlined,
  FileTextOutlined,
  TeamOutlined,
  WarningOutlined,
  ClockCircleOutlined,
  DownloadOutlined,
  CalendarOutlined,
  BarChartOutlined,
  PieChartOutlined,
  DashboardOutlined,
} from "@ant-design/icons";
import { useMedicalHistories } from "../services/medicalHistoryService";
import SearchBar from "../components/SearchBar";
import MedicalHistoryTable from "../components/MedicalHistoryTable";
import "./Dashboard.css";
import type { Dayjs } from "dayjs";

const { Title, Text } = Typography;

const Dashboard: React.FC = () => {
  const { data: recentHistories, isLoading } = useMedicalHistories({
    page: 1,
    size: 5,
    sort_by: "date_out",
    sort_order: "desc",
  });

  // Статистика (в реальности получать из API)
  const stats = {
    totalHistories: 1245,
    monthlyHistories: 89,
    deaths: 12,
    duplicates: 5,
    pendingScans: 8,
    recentAdditions: 23,
  };

  const monthlyData = [
    { month: "Янв", histories: 85 },
    { month: "Фев", histories: 92 },
    { month: "Мар", histories: 78 },
    { month: "Апр", histories: 95 },
    { month: "Май", histories: 88 },
    { month: "Июн", histories: 105 },
  ];

  // Департаментная статистика
  const departmentStats = [
    { name: "Терапия", value: 45, color: "#1890ff" },
    { name: "Хирургия", value: 25, color: "#52c41a" },
    { name: "Кардиология", value: 15, color: "#faad14" },
    { name: "Неврология", value: 10, color: "#f5222d" },
    { name: "Гинекология", value: 5, color: "#722ed1" },
  ];

  // Последние действия
  const recentActivities = [
    {
      id: 1,
      action: "Добавлена новая ИБ",
      details: "№1234/2024 - Иванов И.И.",
      time: "10 минут назад",
      user: "Администратор",
      type: "add",
    },
    {
      id: 2,
      action: "Обновлены данные ИБ",
      details: "№1233/2024 - Петров П.П.",
      time: "30 минут назад",
      user: "Врач-эксперт",
      type: "update",
    },
    {
      id: 3,
      action: "Загружен скан заключения",
      details: "№1230/2024 (смертельный случай)",
      time: "1 час назад",
      user: "Секретарь",
      type: "scan",
    },
    {
      id: 4,
      action: "Выявлен дубль ИБ",
      details: "№1228/2024 - Сидоров С.С.",
      time: "2 часа назад",
      user: "Система",
      type: "warning",
    },
    {
      id: 5,
      action: "Экспорт данных",
      details: "Отчет за месяц в Excel",
      time: "3 часа назад",
      user: "Администратор",
      type: "export",
    },
  ];

  // Срочные задачи
  const urgentTasks = [
    {
      id: 1,
      task: "Проверить ИБ №1234/2024",
      priority: "high",
      due: "Сегодня",
    },
    {
      id: 2,
      task: "Загрузить скан заключения ИБ №1230/2024",
      priority: "high",
      due: "Сегодня",
    },
    {
      id: 3,
      task: "Ответить на запрос СМО",
      priority: "medium",
      due: "Завтра",
    },
    {
      id: 4,
      task: "Обновить данные по пациентам",
      priority: "low",
      due: "Неделя",
    },
  ];

  // Календарь событий - исправленная версия для Ant Design v5
  const getListData = (date: Dayjs) => {
    let listData: { type: "success" | "warning" | "error"; content: string }[] =
      [];

    // Примерные данные для календаря
    if (date.date() === 8) {
      listData = [
        { type: "warning", content: "Срок по ИБ №1230" },
        { type: "success", content: "Встреча с СМО" },
      ];
    }
    if (date.date() === 10) {
      listData = [{ type: "warning", content: "Отчетный день" }];
    }
    if (date.date() === 15) {
      listData = [{ type: "error", content: "Последний день месяца" }];
    }
    return listData;
  };

  const cellRender = (current: Dayjs, info: { type: string }) => {
    if (info.type === "date") {
      const listData = getListData(current);
      return (
        <ul
          className="events"
          style={{ padding: 0, margin: 0, listStyle: "none" }}
        >
          {listData.map((item) => (
            <li
              key={item.content}
              style={{ fontSize: "12px", lineHeight: "1.2" }}
            >
              <Badge status={item.type} text={item.content} />
            </li>
          ))}
        </ul>
      );
    }
    return null;
  };

  return (
    <div className="dashboard">
      <Space direction="vertical" style={{ width: "100%" }} size="large">
        {/* Заголовок и быстрые действия */}
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} md={16}>
            <Flex align="center" gap={8}>
              <DashboardOutlined style={{ fontSize: "24px" }} />
              <Title level={2} style={{ margin: 0 }}>
                Панель управления
              </Title>
            </Flex>
            <Text type="secondary">
              Система учета медицинских историй болезни
            </Text>
          </Col>
          <Col xs={24} md={8} style={{ textAlign: "right" }}>
            <Space wrap>
              <Button icon={<DownloadOutlined />}>Экспорт отчета</Button>
              <Button type="primary">Быстрый поиск</Button>
            </Space>
          </Col>
        </Row>

        {/* Быстрый поиск */}
        <Card>
          <SearchBar
            onSearch={(params) => console.log("Search:", params)}
            showAdvanced={false}
          />
        </Card>

        {/* Статистика */}
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Всего историй"
                value={stats.totalHistories}
                prefix={<FileTextOutlined />}
                suffix={
                  <Tag
                    color="green"
                    icon={<ArrowUpOutlined />}
                    style={{ marginLeft: 8 }}
                  >
                    +12%
                  </Tag>
                }
                valueStyle={{ color: "#1890ff" }}
              />
              <Progress
                percent={75}
                size="small"
                status="active"
                style={{ marginTop: 8 }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="За текущий месяц"
                value={stats.monthlyHistories}
                prefix={<CalendarOutlined />}
                valueStyle={{ color: "#52c41a" }}
              />
              <div style={{ marginTop: 8 }}>
                <Text type="secondary">
                  На 15% больше, чем в прошлом месяце
                </Text>
              </div>
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Смертельных случаев"
                value={stats.deaths}
                prefix={<WarningOutlined />}
                valueStyle={{ color: "#f5222d" }}
              />
              <div style={{ marginTop: 8 }}>
                {stats.pendingScans > 0 ? (
                  <Alert
                    message={`${stats.pendingScans} без сканов`}
                    type="warning"
                    showIcon
                    style={{ fontSize: "12px", padding: "4px 8px" }}
                  />
                ) : (
                  <Alert
                    message="Все сканы загружены"
                    type="success"
                    showIcon
                    style={{ fontSize: "12px", padding: "4px 8px" }}
                  />
                )}
              </div>
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Выявлено дублей"
                value={stats.duplicates}
                prefix={<TeamOutlined />}
                valueStyle={{ color: "#faad14" }}
              />
              <div style={{ marginTop: 8 }}>
                <Button type="link" size="small">
                  Проверить все
                </Button>
              </div>
            </Card>
          </Col>
        </Row>

        {/* Графики и таблицы */}
        <Row gutter={[16, 16]}>
          <Col xs={24} lg={16}>
            <Card
              title={
                <Flex align="center" gap={8}>
                  <BarChartOutlined />
                  <span>Последние истории болезни</span>
                </Flex>
              }
              extra={
                <Button type="link" size="small">
                  Смотреть все
                </Button>
              }
            >
              <MedicalHistoryTable
                data={recentHistories?.items || []}
                loading={isLoading}
                pagination={false}
                scroll={{ x: 800 }}
              />
            </Card>
          </Col>
          <Col xs={24} lg={8}>
            <Card
              title={
                <Flex align="center" gap={8}>
                  <PieChartOutlined />
                  <span>Распределение по отделениям</span>
                </Flex>
              }
            >
              <div style={{ height: 300 }}>
                {departmentStats.map((dept) => (
                  <div key={dept.name} style={{ marginBottom: 16 }}>
                    <Flex justify="space-between" align="center">
                      <Text>{dept.name}</Text>
                      <Text strong>{dept.value}%</Text>
                    </Flex>
                    <Progress
                      percent={dept.value}
                      strokeColor={dept.color}
                      size="small"
                      showInfo={false}
                    />
                  </div>
                ))}
              </div>
            </Card>
          </Col>
        </Row>

        {/* Нижний ряд */}
        <Row gutter={[16, 16]}>
          <Col xs={24} md={12}>
            <Card
              title={
                <Flex align="center" gap={8}>
                  <ClockCircleOutlined />
                  <span>Последние действия</span>
                </Flex>
              }
            >
              <Timeline>
                {recentActivities.map((activity) => (
                  <Timeline.Item
                    key={activity.id}
                    color={
                      activity.type === "warning"
                        ? "orange"
                        : activity.type === "add"
                          ? "green"
                          : activity.type === "update"
                            ? "blue"
                            : "gray"
                    }
                  >
                    <Space direction="vertical" size={2}>
                      <Text strong>{activity.action}</Text>
                      <Text type="secondary">{activity.details}</Text>
                      <Space>
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          {activity.time} • {activity.user}
                        </Text>
                        {activity.type === "warning" && (
                          <Tag
                            color="orange"
                            style={{
                              fontSize: "12px",
                              padding: "0 4px",
                              height: "20px",
                            }}
                          >
                            Требует внимания
                          </Tag>
                        )}
                      </Space>
                    </Space>
                  </Timeline.Item>
                ))}
              </Timeline>
            </Card>
          </Col>

          <Col xs={24} md={12}>
            <Card
              title={
                <Flex align="center" gap={8}>
                  <CalendarOutlined />
                  <span>Календарь событий</span>
                </Flex>
              }
            >
              <Calendar
                fullscreen={false}
                cellRender={cellRender}
                headerRender={({ value }) => (
                  <div style={{ padding: 8, textAlign: "center" }}>
                    <Title level={4} style={{ margin: 0 }}>
                      {value.format("MMMM YYYY")}
                    </Title>
                  </div>
                )}
              />
            </Card>
          </Col>
        </Row>

        {/* Срочные задачи */}
        <Card
          title={
            <Flex align="center" gap={8}>
              <WarningOutlined />
              <span>Срочные задачи</span>
            </Flex>
          }
          type="inner"
        >
          <List
            dataSource={urgentTasks}
            renderItem={(item) => (
              <List.Item
                actions={[
                  <Button type="link" size="small">
                    Выполнить
                  </Button>,
                ]}
              >
                <List.Item.Meta
                  avatar={
                    <Badge
                      color={
                        item.priority === "high"
                          ? "red"
                          : item.priority === "medium"
                            ? "orange"
                            : "blue"
                      }
                    />
                  }
                  title={item.task}
                  description={`Срок: ${item.due}`}
                />
              </List.Item>
            )}
          />
        </Card>

        {/* Уведомления */}
        <Alert
          message="Системное уведомление"
          description="Завтра, 10:00 - плановое обновление системы. Система будет недоступна около 30 минут."
          type="info"
          showIcon
          closable
        />
      </Space>
    </div>
  );
};

export default Dashboard;
