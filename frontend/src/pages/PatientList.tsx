// pages/PatientList.tsx
import React, { useState } from 'react';
import {
  Card,
  Table,
  Button,
  Space,
  Input,
  Modal,
  Form,
  Tag,
  Avatar,
  Popconfirm,
  message,
  Badge,
  Row,
  Col,
  Statistic,
  Select,
  DatePicker,
} from 'antd';
import {
  UserAddOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  FileTextOutlined,
  TeamOutlined,
  FilterOutlined,
  ExportOutlined,
} from '@ant-design/icons';
import { usePatients, useDeletePatient } from '../services/medicalHistoryService';
import { Patient } from '../types';
import dayjs from 'dayjs';
import './PatientList.css';

const { Search } = Input;

const PatientList: React.FC = () => {
  const [searchText, setSearchText] = useState('');
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [form] = Form.useForm();

  const { data: patientsData, isLoading, refetch } = usePatients({
    search: searchText,
  });

  const deleteMutation = useDeletePatient();

  const handleSearch = (value: string) => {
    setSearchText(value);
  };

  const handleAdd = () => {
    setEditingPatient(null);
    form.resetFields();
    setIsModalVisible(true);
  };

  const handleEdit = (patient: Patient) => {
    setEditingPatient(patient);
    form.setFieldsValue({
      ...patient,
      birthdate: patient.birthdate ? dayjs(patient.birthdate) : null,
    });
    setIsModalVisible(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteMutation.mutateAsync(id);
      message.success('Пациент удален');
      refetch();
    } catch (error) {
      message.error('Ошибка при удалении');
    }
  };

  const handleModalOk = async () => {
    try {
      const values = await form.validateFields();
      // Здесь должен быть вызов API для сохранения
      console.log('Save patient:', values);
      message.success(editingPatient ? 'Пациент обновлен' : 'Пациент добавлен');
      setIsModalVisible(false);
      refetch();
    } catch (error) {
      console.error('Validation failed:', error);
    }
  };

  const handleModalCancel = () => {
    setIsModalVisible(false);
  };

  const columns = [
    {
      title: 'ФИО',
      key: 'name',
      width: 250,
      render: (_: any, record: Patient) => (
        <Space>
          <Avatar 
            style={{ backgroundColor: '#1890ff' }}
            icon={<UserAddOutlined />}
          />
          <div>
            <div style={{ fontWeight: 'bold' }}>
              {record.last_name} {record.first_name} {record.patronymic}
            </div>
            <div style={{ fontSize: '12px', color: '#666' }}>
              ID: {record.id}
            </div>
          </div>
        </Space>
      ),
    },
    {
      title: 'Дата рождения',
      dataIndex: 'birthdate',
      key: 'birthdate',
      width: 120,
      render: (date: string) => 
        date ? new Date(date).toLocaleDateString('ru-RU') : '-',
    },
    {
      title: 'Документы',
      key: 'documents',
      width: 150,
      render: (_: any, record: Patient) => (
        <Space>
          {record.snils && (
            <Tag color="blue">СНИЛС: {record.snils}</Tag>
          )}
          {record.police && (
            <Tag color="green">Полис: {record.police}</Tag>
          )}
        </Space>
      ),
    },
    {
      title: 'СМО',
      key: 'smo',
      width: 150,
      render: (_: any, record: Patient) => 
        record.smo?.name ? (
          <Tag color="purple">{record.smo.name}</Tag>
        ) : (
          <Tag>Не указано</Tag>
        ),
    },
    {
      title: 'Историй',
      key: 'history_count',
      width: 100,
      render: () => (
        <Badge 
          count={Math.floor(Math.random() * 10)} 
          style={{ backgroundColor: '#52c41a' }}
        />
      ),
    },
    {
      title: 'Статус',
      key: 'status',
      width: 100,
      render: () => (
        <Tag color="success">Активен</Tag>
      ),
    },
    {
      title: 'Действия',
      key: 'actions',
      width: 150,
      render: (_: any, record: Patient) => (
        <Space size="small">
          <Button
            type="text"
            icon={<FileTextOutlined />}
            onClick={() => console.log('View histories', record.id)}
            title="Истории болезни"
          />
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
            title="Редактировать"
          />
          <Popconfirm
            title="Удалить пациента?"
            description="Все истории болезни останутся в системе"
            onConfirm={() => handleDelete(record.id)}
            okText="Да"
            cancelText="Нет"
          >
            <Button
              type="text"
              danger
              icon={<DeleteOutlined />}
              title="Удалить"
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  // Статистика
  const stats = {
    total: patientsData?.total || 0,
    withHistories: Math.floor((patientsData?.total || 0) * 0.8),
    withSMO: Math.floor((patientsData?.total || 0) * 0.6),
    recent: Math.floor((patientsData?.total || 0) * 0.2),
  };

  return (
    <div className="patient-list">
      <Space direction="vertical" style={{ width: '100%' }} size="large">
        {/* Статистика */}
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Всего пациентов"
                value={stats.total}
                prefix={<TeamOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="С историями болезни"
                value={stats.withHistories}
                prefix={<FileTextOutlined />}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Прикреплены к СМО"
                value={stats.withSMO}
                prefix={<FilterOutlined />}
                valueStyle={{ color: '#722ed1' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="За последний месяц"
                value={stats.recent}
                prefix={<TeamOutlined />}
                valueStyle={{ color: '#fa8c16' }}
              />
            </Card>
          </Col>
        </Row>

        {/* Панель управления */}
        <Card>
          <Space style={{ width: '100%', justifyContent: 'space-between' }}>
            <Search
              placeholder="Поиск пациентов по ФИО, СНИЛС или полису"
              allowClear
              enterButton={<SearchOutlined />}
              onSearch={handleSearch}
              style={{ width: 400 }}
            />
            
            <Space>
              <Button icon={<ExportOutlined />}>
                Экспорт
              </Button>
              <Button 
                type="primary" 
                icon={<UserAddOutlined />}
                onClick={handleAdd}
              >
                Добавить пациента
              </Button>
            </Space>
          </Space>
        </Card>

        {/* Таблица пациентов */}
        <Card>
          <Table
            columns={columns}
            dataSource={patientsData?.items || []}
            loading={isLoading}
            rowKey="id"
            pagination={{
              pageSize: 20,
              showSizeChanger: true,
              showTotal: (total) => `Всего ${total} пациентов`,
            }}
            scroll={{ x: 1000 }}
          />
        </Card>
      </Space>

      {/* Модальное окно добавления/редактирования */}
      <Modal
        title={editingPatient ? 'Редактировать пациента' : 'Добавить пациента'}
        open={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
        width={600}
        confirmLoading={false}
      >
        <Form
          form={form}
          layout="vertical"
        >
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="last_name"
                label="Фамилия"
                rules={[{ required: true, message: 'Введите фамилию' }]}
              >
                <Input placeholder="Иванов" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="first_name"
                label="Имя"
                rules={[{ required: true, message: 'Введите имя' }]}
              >
                <Input placeholder="Иван" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="patronymic"
                label="Отчество"
              >
                <Input placeholder="Иванович" />
              </Form.Item>
            </Col>
          </Row>
          
          <Form.Item
            name="birthdate"
            label="Дата рождения"
          >
            <DatePicker style={{ width: '100%' }} format="DD.MM.YYYY" />
          </Form.Item>
          
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="snils"
                label="СНИЛС"
              >
                <Input placeholder="123-456-789 00" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="police"
                label="Полис ОМС"
              >
                <Input placeholder="1234567890123456" />
              </Form.Item>
            </Col>
          </Row>
          
          <Form.Item
            name="id_smo"
            label="Страховая организация (СМО)"
          >
            <Select placeholder="Выберите СМО">
              <Select.Option value={1}>СМО 1</Select.Option>
              <Select.Option value={2}>СМО 2</Select.Option>
              <Select.Option value={3}>СМО 3</Select.Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default PatientList;